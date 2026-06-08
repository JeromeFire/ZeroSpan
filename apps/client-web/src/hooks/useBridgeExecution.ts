'use client';

import { useState, useCallback } from 'react';
import { useWriteContract, useAccount, usePublicClient, useSwitchChain } from 'wagmi';
import { type Hash, keccak256, toBytes, createPublicClient, http } from 'viem';
import { mainnet, optimism, arbitrum, base, polygon, avalanche } from 'viem/chains';
import { api } from '@/lib/api';
import { erc20Abi } from '@/abis/erc20';
import { tokenMessengerAbi, messageTransmitterAbi } from '@/abis/cctp2';
import { addressToBytes32, CCTP2_DOMAINS } from '@/lib/cctp2';
import type { Quote } from '@/types/quote';

// 目标链 MessageTransmitterV2 合约地址
const MESSAGE_TRANSMITTER_ADDRESS = '0x81D40F21F12A8F0E3252Bccb954D722d4c464B64';

// Iris API 地址
const IRIS_API_BASE = 'https://iris-api.circle.com';

// chainId → viem chain 映射
const CHAIN_MAP: Record<number, any> = {
  1: mainnet,
  10: optimism,
  42161: arbitrum,
  8453: base,
  137: polygon,
  43114: avalanche,
};

// 执行步骤状态
export type ExecutionStep =
  | 'idle'
  | 'creating_order'
  | 'approving'
  | 'approve_confirming'
  | 'burning'
  | 'burn_confirming'
  | 'waiting_attestation'
  | 'waiting_mint'
  | 'completed'
  | 'failed';

interface ExecutionState {
  step: ExecutionStep;
  orderNo: string | null;
  burnTxHash: Hash | null;
  mintTxHash: Hash | null;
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
  waiting_attestation: { label: '等待证明', description: '等待 Circle 生成跨链证明...' },
  waiting_mint: { label: '等待到账', description: 'Circle Relayer 正在自动铸造 USDC...' },
  completed: { label: '已完成', description: '跨链完成！' },
  failed: { label: '失败', description: '跨链失败' },
};

export function useBridgeExecution() {
  const { address } = useAccount();
  const { switchChainAsync } = useSwitchChain();
  const [state, setState] = useState<ExecutionState>({
    step: 'idle',
    orderNo: null,
    burnTxHash: null,
    mintTxHash: null,
    error: null,
  });

  const { writeContractAsync } = useWriteContract();
  const publicClient = usePublicClient();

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

  // 轮询 Iris API 获取 attestation
  const pollAttestation = useCallback(
    async (txHash: string, srcDomain: number): Promise<any> => {
      const url = `${IRIS_API_BASE}/v2/messages/${srcDomain}?transactionHash=${txHash}`;
      console.log('[Attestation] 开始轮询 Iris API:', url);

      for (let i = 0; i < 120; i++) {
        try {
          const res = await fetch(url);
          if (res.ok) {
            const data = await res.json();
            const msg = data.messages?.[0];
            if (msg?.status === 'complete') {
              console.log('[Attestation] 已获取证明');
              return msg;
            }
          }
        } catch (e) {
          console.warn('[Attestation] 轮询异常:', e);
        }
        await new Promise(r => setTimeout(r, 5000));
      }
      throw new Error('获取证明超时');
    },
    [],
  );

  // 轮询目标链 usedNonces 检查 mint 状态
  const pollMintStatus = useCallback(
    async (message: string, toChainId: number): Promise<void> => {
      const messageHash = keccak256(toBytes(message));
      console.log('[Mint] 开始轮询目标链 usedNonces, messageHash:', messageHash);

      const chain = CHAIN_MAP[toChainId];
      if (!chain) throw new Error(`不支持的链: ${toChainId}`);

      const client = createPublicClient({
        chain,
        transport: http(),
      });

      for (let i = 0; i < 120; i++) {
        try {
          const result = await client.readContract({
            address: MESSAGE_TRANSMITTER_ADDRESS as `0x${string}`,
            abi: messageTransmitterAbi,
            functionName: 'usedNonces',
            args: [messageHash],
          });

          if (result === true) {
            console.log('[Mint] nonce 已使用，Relayer mint 已完成');
            return;
          }
        } catch (e) {
          console.warn('[Mint] 轮询异常:', e);
        }
        await new Promise(r => setTimeout(r, 5000));
      }
      throw new Error('等待 mint 超时');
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
        await switchChainAsync({ chainId: quote.fromChainId });
        const orderPayload = {
          userAddress: address,
          recipientAddress: address,
          fromChainId: quote.fromChainId,
          toChainId: quote.toChainId,
          fromTokenAddress: quote.fromToken.address,
          toTokenAddress: quote.toToken.address,
          amount: quote.amount,
          amountDisplay: quote.amountDisplay,
        };
        console.log('[Bridge] 创建订单，请求数据:', orderPayload);

        const orderResult = await api.post<{ orderNo: string }>('/api/bridge/order', orderPayload);
        console.log('[Bridge] 订单创建成功:', orderResult);

        const orderNo = orderResult.orderNo;
        setState(prev => ({ ...prev, orderNo }));

        // Step 2: Approve USDC
        updateStep('approving');

        const approveStep = quote.steps.find(s => s.action === 'approve');
        const cctp2Contract = approveStep?.contractAddress;
        if (!cctp2Contract) throw new Error('找不到 CCTP2 合约地址');

        const amountBigInt = BigInt(quote.amount);

        const approveHash = await writeContractAsync({
          address: quote.fromToken.address as `0x${string}`,
          abi: erc20Abi,
          functionName: 'approve',
          args: [
            cctp2Contract as `0x${string}`,
            amountBigInt,
          ],
          chainId: quote.fromChainId,
        });

        updateStep('approve_confirming');
        await reportEvent(orderNo, 'approved', { txHash: approveHash });

        if (!publicClient) throw new Error('无法获取公共客户端');
        const approveReceipt = await publicClient.waitForTransactionReceipt({
          hash: approveHash,
        });
        if (approveReceipt.status !== 'success') {
          throw new Error('USDC 授权交易失败');
        }

        // Step 3: Burn USDC (depositForBurn)
        updateStep('burning');

        const burnStep = quote.steps.find(s => s.action === 'burn');
        const destinationDomain = Number(burnStep?.params?.destinationDomain);
        const mintRecipientBytes32 = addressToBytes32(address) as `0x${string}`;

        const maxFee = BigInt(500);
        const minFinalityThreshold = 1000;

        const burnHash = await writeContractAsync({
          address: cctp2Contract as `0x${string}`,
          abi: tokenMessengerAbi,
          functionName: 'depositForBurn',
          args: [
            amountBigInt,
            destinationDomain,
            mintRecipientBytes32,
            quote.fromToken.address as `0x${string}`,
            '0x0000000000000000000000000000000000000000000000000000000000000000' as `0x${string}`,
            maxFee,
            minFinalityThreshold,
          ],
          chainId: quote.fromChainId,
        });

        setState(prev => ({ ...prev, burnTxHash: burnHash }));
        updateStep('burn_confirming');
        await reportEvent(orderNo, 'burn_sent', { txHash: burnHash });

        const receipt = await publicClient.waitForTransactionReceipt({
          hash: burnHash,
        });

        if (receipt.status !== 'success') {
          throw new Error('Burn 交易执行失败');
        }

        await reportEvent(orderNo, 'burn_confirmed', { txHash: burnHash });

        // Step 4: 等待 Circle 生成证明
        updateStep('waiting_attestation');
        const srcDomain = CCTP2_DOMAINS[quote.fromChainId];
        if (srcDomain === undefined) throw new Error(`不支持的源链: ${quote.fromChainId}`);

        const attestationData = await pollAttestation(burnHash, srcDomain);

        // Step 5: 等待 Relayer 自动完成 mint
        updateStep('waiting_mint');
        await pollMintStatus(attestationData.message, quote.toChainId);

        // 完成
        updateStep('completed');
        await reportEvent(orderNo, 'completed');

      } catch (error: unknown) {
        const errorMsg =
          error instanceof Error ? error.message : '执行失败';
        console.error('[Bridge] 执行失败:', errorMsg, error);
        setState(prev => ({ ...prev, step: 'failed', error: errorMsg }));

        if (state.orderNo) {
          await reportEvent(state.orderNo, 'failed', { errorMessage: errorMsg });
        }
      }
    },
    [address, writeContractAsync, publicClient, updateStep, reportEvent, state.orderNo, switchChainAsync, pollAttestation, pollMintStatus],
  );

  // 重置状态
  const reset = useCallback(() => {
    setState({
      step: 'idle',
      orderNo: null,
      burnTxHash: null,
      mintTxHash: null,
      error: null,
    });
  }, []);

  return {
    ...state,
    stepInfo: STEP_INFO[state.step],
    execute,
    reset,
    isIdle: state.step === 'idle',
    isRunning: !['idle', 'completed', 'failed'].includes(state.step),
    isCompleted: state.step === 'completed',
    isFailed: state.step === 'failed',
  };
}
