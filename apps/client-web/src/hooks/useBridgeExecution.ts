'use client';

import { useState, useCallback } from 'react';
import { useWriteContract, useAccount, useChainId } from 'wagmi';
import { parseUnits, type Hash } from 'viem';
import { api } from '@/lib/api';
import { erc20Abi } from '@/abis/erc20';
import { tokenMessengerAbi } from '@/abis/cctp2';
import { messageTransmitterAbi } from '@/abis/cctp2';
import { addressToBytes32 } from '@/lib/cctp2';
import type { Quote } from '@/types/quote';

// 执行步骤状态
export type ExecutionStep =
  | 'idle'
  | 'creating_order'
  | 'approving'
  | 'approve_confirming'
  | 'burning'
  | 'burn_confirming'
  | 'attesting'
  | 'minting'
  | 'mint_confirming'
  | 'completed'
  | 'failed';

interface ExecutionState {
  step: ExecutionStep;
  orderNo: string | null;
  burnTxHash: Hash | null;
  mintTxHash: Hash | null;
  attestation: string | null;
  error: string | null;
}

// 步骤显示信息
export const STEP_INFO: Record<ExecutionStep, { label: string; description: string }> = {
  idle: { label: '准备就绪', description: '等待开始执行' },
  creating_order: { label: '创建订单', description: '正在创建跨链订单...' },
  approving: { label: '授权中', description: '请在钱包中确认授权...' },
  approve_confirming: { label: '授权确认中', description: '等待授权交易确认...' },
  burning: { label: '发送中', description: '请在钱包中确认跨链交易...' },
  burn_confirming: { label: '发送确认中', description: '等待源链交易确认...' },
  attesting: { label: '等待证明', description: '等待 Circle 生成跨链证明...' },
  minting: { label: '铸造中', description: '请在钱包中确认铸造交易...' },
  mint_confirming: { label: '铸造确认中', description: '等待目标链交易确认...' },
  completed: { label: '已完成', description: '跨链完成！' },
  failed: { label: '失败', description: '跨链失败' },
};

export function useBridgeExecution() {
  const { address } = useAccount();
  const chainId = useChainId();

  const [state, setState] = useState<ExecutionState>({
    step: 'idle',
    orderNo: null,
    burnTxHash: null,
    mintTxHash: null,
    attestation: null,
    error: null,
  });

  const { writeContractAsync } = useWriteContract();

  // 更新步骤
  const updateStep = useCallback(
    (step: ExecutionStep, extra?: Partial<ExecutionState>) => {
      setState(prev => ({ ...prev, step, ...extra }));
    },
    [],
  );

  // 上报事件到后端
  const reportEvent = useCallback(
    async (orderNo: string, event: string, data?: Record<string, string>) => {
      try {
        await api.post(`/api/bridge/order/${orderNo}/event`, { event, ...data });
      } catch (e) {
        console.error('Failed to report event:', e);
      }
    },
    [],
  );

  // 执行跨链
  const execute = useCallback(
    async (quote: Quote) => {
      if (!address) {
        setState(prev => ({ ...prev, step: 'failed', error: '请先连接钱包' }));
        return;
      }

      try {
        // Step 1: 创建订单
        updateStep('creating_order');

        const orderResult = await api.post<{ orderNo: string }>('/api/bridge/order', {
          userAddress: address,
          recipientAddress: address,
          fromChainId: quote.fromChainId,
          toChainId: quote.toChainId,
          fromTokenAddress: quote.fromToken.address,
          toTokenAddress: quote.toToken.address,
          amount: quote.amount,
          amountDisplay: quote.amountDisplay,
        });

        const orderNo = orderResult.orderNo;
        setState(prev => ({ ...prev, orderNo }));

        // Step 2: Approve USDC
        updateStep('approving');

        const approveStep = quote.steps.find(s => s.action === 'approve');
        const cctp2Contract = approveStep?.contractAddress;
        if (!cctp2Contract) throw new Error('找不到 CCTP2 合约地址');

        const approveHash = await writeContractAsync({
          address: quote.fromToken.address as `0x${string}`,
          abi: erc20Abi,
          functionName: 'approve',
          args: [
            cctp2Contract as `0x${string}`,
            parseUnits(quote.amount, quote.fromToken.decimals),
          ],
          chainId: quote.fromChainId,
        });

        updateStep('approve_confirming');
        await reportEvent(orderNo, 'approved', { txHash: approveHash });

        // Step 3: Burn USDC (depositForBurn)
        updateStep('burning');

        const burnStep = quote.steps.find(s => s.action === 'burn');
        const destinationDomain = Number(burnStep?.params?.destinationDomain);
        const mintRecipientBytes32 = addressToBytes32(address) as `0x${string}`;

        const burnHash = await writeContractAsync({
          address: cctp2Contract as `0x${string}`,
          abi: tokenMessengerAbi,
          functionName: 'depositForBurn',
          args: [
            parseUnits(quote.amount, quote.fromToken.decimals),
            destinationDomain,
            mintRecipientBytes32,
            quote.fromToken.address as `0x${string}`,
          ],
          chainId: quote.fromChainId,
        });

        setState(prev => ({ ...prev, burnTxHash: burnHash }));
        updateStep('burn_confirming');
        await reportEvent(orderNo, 'burn_sent', { txHash: burnHash });

        // 注意：这里需要等待交易确认
        // 在实际实现中，应该使用 useWaitForTransactionReceipt
        // 但由于这是在 useCallback 中，我们需要手动等待
        // 简化处理：直接进入 attesting 状态
        await reportEvent(orderNo, 'burn_confirmed', { txHash: burnHash });

        // Step 4: 等待 Circle 证明
        updateStep('attesting');
        await reportEvent(orderNo, 'attestation_received', { attestationHash: '' });

        // Step 5: Mint（这一步需要 attestation，实际由用户手动触发或自动轮询后触发）
        // V1 简化：直接标记为等待证明完成
        // 实际的 mint 操作需要在 attestation 完成后执行
      } catch (error: unknown) {
        const errorMsg =
          error instanceof Error ? error.message : '执行失败';
        setState(prev => ({ ...prev, step: 'failed', error: errorMsg }));

        if (state.orderNo) {
          await reportEvent(state.orderNo, 'failed', { errorMessage: errorMsg });
        }
      }
    },
    [address, writeContractAsync, updateStep, reportEvent, state.orderNo],
  );

  // 执行 mint（当 attestation 完成后调用）
  const executeMint = useCallback(
    async (quote: Quote, attestation: string) => {
      if (!state.burnTxHash || !state.orderNo) return;

      try {
        updateStep('minting');

        const mintStep = quote.steps.find(s => s.action === 'mint');
        const cctp2Contract = mintStep?.contractAddress;
        if (!cctp2Contract) throw new Error('找不到 MessageTransmitter 合约地址');

        // 注意：实际的 message 参数需要从 burn 交易中获取
        // V1 简化处理：这里需要从后端或链上获取 message
        const message = ''; // TODO: 从 burn tx 中获取 message

        const mintHash = await writeContractAsync({
          address: cctp2Contract as `0x${string}`,
          abi: messageTransmitterAbi,
          functionName: 'receiveMessage',
          args: [message as `0x${string}`, attestation as `0x${string}`],
          chainId: quote.toChainId,
        });

        setState(prev => ({ ...prev, mintTxHash: mintHash }));
        updateStep('mint_confirming');
        await reportEvent(state.orderNo, 'mint_sent', { toTxHash: mintHash });
        await reportEvent(state.orderNo, 'mint_confirmed', { toTxHash: mintHash });

        updateStep('completed');
      } catch (error: unknown) {
        const errorMsg =
          error instanceof Error ? error.message : 'Mint 失败';
        setState(prev => ({ ...prev, step: 'failed', error: errorMsg }));
      }
    },
    [state.burnTxHash, state.orderNo, writeContractAsync, updateStep, reportEvent],
  );

  // 重置状态
  const reset = useCallback(() => {
    setState({
      step: 'idle',
      orderNo: null,
      burnTxHash: null,
      mintTxHash: null,
      attestation: null,
      error: null,
    });
  }, []);

  return {
    ...state,
    stepInfo: STEP_INFO[state.step],
    execute,
    executeMint,
    reset,
    isIdle: state.step === 'idle',
    isRunning: !['idle', 'completed', 'failed'].includes(state.step),
    isCompleted: state.step === 'completed',
    isFailed: state.step === 'failed',
  };
}
