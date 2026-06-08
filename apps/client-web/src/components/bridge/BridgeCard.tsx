'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useAccount, useSwitchChain } from 'wagmi';
import { useConnectModal } from '@rainbow-me/rainbowkit';
import { parseUnits } from 'viem';
import { gsap, useGSAP } from '@/lib/gsap';
import { BridgePanel } from './BridgePanel';
import { SlippageSettings } from './SlippageSettings';
import { TokenSelectorDialog } from './TokenSelectorDialog';
import { QuotePanel } from './QuotePanel';
import { ExecutionStepper } from './ExecutionStepper';
import { useChains, useTokens } from '@/hooks';
import { useQuote } from '@/hooks/useQuote';
import { useTokenBalance } from '@/hooks/useTokenBalance';
import { useBridgeExecution, type ExecutionStep } from '@/hooks/useBridgeExecution';
import { DEFAULT_FROM_CHAIN_ID, DEFAULT_TO_CHAIN_ID } from '@/lib/constants';

// CCTPV2 支持的链 ID（用于过滤）
const CCTP2_CHAIN_IDS = new Set([
  1, 10, 42161, 8453, 137, 43114, 59144, 146, 130, 792703809,
]);

interface SelectedToken {
  symbol: string;
  icon: string;
  chainName: string;
  chainIcon: string;
  address: string;
  chainId: number;
  decimals: number;
}

// 将详细步骤映射到 Stepper 步骤
function mapToStepperStep(step: ExecutionStep): 'idle' | 'approving' | 'burning' | 'attesting' | 'minting' | 'completed' | 'failed' {
  switch (step) {
    case 'idle':
    case 'creating_order':
      return 'idle';
    case 'approving':
    case 'approve_confirming':
      return 'approving';
    case 'burning':
    case 'burn_confirming':
      return 'burning';
    case 'waiting_attestation':
      return 'attesting';
    case 'waiting_mint':
      return 'minting';
    case 'completed':
      return 'completed';
    case 'failed':
      return 'failed';
  }
}

export function BridgeCard() {
  const { address, isConnected } = useAccount();
  const { openConnectModal } = useConnectModal();
  const { switchChain } = useSwitchChain();
  const containerRef = useRef<HTMLDivElement>(null);
  const dialogOverlayRef = useRef<HTMLDivElement>(null);
  const dialogContentRef = useRef<HTMLDivElement>(null);
  const [fromAmount, setFromAmount] = useState('');
  const [debouncedAmount, setDebouncedAmount] = useState('');
  const [slippage, setSlippage] = useState(0.5);
  const [isAutoSlippage, setIsAutoSlippage] = useState(true);
  const [executionDialogOpen, setExecutionDialogOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // 输入防抖：500ms 后才更新报价查询金额
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedAmount(fromAmount);
    }, 500);
    return () => clearTimeout(timer);
  }, [fromAmount]);

  // 从 API 获取链和代币数据
  const { data: allChains = [] } = useChains();
  const { data: allTokens = [] } = useTokens();

  // 过滤 CCTPV2 支持的链
  const cctp2Chains = allChains.filter(c => CCTP2_CHAIN_IDS.has(c.chainId));

  // Dialog 状态
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogTarget, setDialogTarget] = useState<'from' | 'to'>('from');
  const [selectedChainId, setSelectedChainId] = useState(DEFAULT_FROM_CHAIN_ID);

  // 选中的 Token 状态
  const [fromToken, setFromToken] = useState<SelectedToken | null>(null);
  const [toToken, setToToken] = useState<SelectedToken | null>(null);

  // 默认选中配置的链的 USDC
  useEffect(() => {
    if (cctp2Chains.length > 0 && allTokens.length > 0 && !fromToken) {
      const defaultFromChain = cctp2Chains.find(c => c.chainId === DEFAULT_FROM_CHAIN_ID) || cctp2Chains[0];
      const usdcToken = allTokens.find(
        t => t.chainId === defaultFromChain.chainId && t.symbol === 'USDC',
      );
      if (usdcToken) {
        setFromToken({
          symbol: usdcToken.symbol,
          icon: usdcToken.icon || '',
          chainName: defaultFromChain.aliasName,
          chainIcon: defaultFromChain.icon || '',
          address: usdcToken.address,
          chainId: defaultFromChain.chainId,
          decimals: usdcToken.decimals,
        });
      }
    }
    if (cctp2Chains.length > 0 && allTokens.length > 0 && !toToken) {
      const defaultToChain = cctp2Chains.find(c => c.chainId === DEFAULT_TO_CHAIN_ID) || cctp2Chains[1] || cctp2Chains[0];
      const usdcToken = allTokens.find(
        t => t.chainId === defaultToChain.chainId && t.symbol === 'USDC',
      );
      if (usdcToken) {
        setToToken({
          symbol: usdcToken.symbol,
          icon: usdcToken.icon || '',
          chainName: defaultToChain.aliasName,
          chainIcon: defaultToChain.icon || '',
          address: usdcToken.address,
          chainId: defaultToChain.chainId,
          decimals: usdcToken.decimals,
        });
      }
    }
  }, [cctp2Chains, allTokens, fromToken, toToken]);

  // 读取 From Token 余额
  const { balanceFormatted: fromBalance } = useTokenBalance(
    fromToken?.address as `0x${string}` | undefined,
    fromToken?.chainId,
    address,
    fromToken?.decimals ?? 6,
  );

  // 读取 To Token 余额
  const { balanceFormatted: toBalance } = useTokenBalance(
    toToken?.address as `0x${string}` | undefined,
    toToken?.chainId,
    address,
    toToken?.decimals ?? 6,
  );

  // 报价 - 将金额转换为最小单位（使用防抖后的金额）
  const amountInSmallestUnit =
    fromToken && debouncedAmount && Number(debouncedAmount) > 0
      ? parseUnits(debouncedAmount, fromToken.decimals).toString()
      : undefined;

  const amountDisplay = debouncedAmount && Number(debouncedAmount) > 0 ? debouncedAmount : undefined;

  // 跨链执行
  const execution = useBridgeExecution();

  // 报价（执行中停止轮询）
  const { data: quote, isLoading: quoteLoading, refetch: quoteRefetch } = useQuote(
    fromToken?.chainId,
    toToken?.chainId,
    amountInSmallestUnit,
    amountDisplay,
    !execution.isRunning,
  );

  // GSAP 入场动画
  useGSAP(() => {
    if (!containerRef.current) return;

    const tl = gsap.timeline({ defaults: { duration: 0.25, ease: 'power2.out' } });

    tl.fromTo('.bridge-header',
      { opacity: 0, y: -10 },
      { opacity: 1, y: 0 }
    )
    .fromTo('.bridge-from-panel',
      { opacity: 0, y: 15, scale: 0.97 },
      { opacity: 1, y: 0, scale: 1 },
      '-=0.15'
    )
    .fromTo('.bridge-arrow',
      { opacity: 0, scale: 0.5 },
      { opacity: 1, scale: 1 },
      '-=0.1'
    )
    .fromTo('.bridge-to-panel',
      { opacity: 0, y: 15, scale: 0.97 },
      { opacity: 1, y: 0, scale: 1 },
      '-=0.1'
    )
    .fromTo('.bridge-quote',
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0 },
      '-=0.1'
    )
    .fromTo('.bridge-button',
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0 },
      '-=0.1'
    )
    .fromTo('.bridge-glow',
      { opacity: 0 },
      { opacity: 1, duration: 0.8 },
      0
    );

    return () => {
      tl.kill();
    };
  }, { scope: containerRef });

  // 弹窗动画
  useEffect(() => {
    if (executionDialogOpen && dialogOverlayRef.current && dialogContentRef.current) {
      const tl = gsap.timeline();
      tl.fromTo(dialogOverlayRef.current,
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 0.2 }
      ).from(dialogContentRef.current,
        { opacity: 0, scale: 0.95, y: 20, duration: 0.3, ease: 'back.out(1.7)' },
        '-=0.1'
      );

      return () => {
        tl.kill();
      };
    }
  }, [executionDialogOpen]);

  // 弹框打开时给 header 添加模糊效果
  useEffect(() => {
    const header = document.querySelector('header');
    if (!header) return;
    if (executionDialogOpen) {
      header.style.backdropFilter = 'blur(12px)';
      header.style.backgroundColor = 'rgba(var(--surface-rgb, 255,255,255), 0.3)';
    } else {
      header.style.backdropFilter = '';
      header.style.backgroundColor = '';
    }
    return () => {
      if (header) {
        header.style.backdropFilter = '';
        header.style.backgroundColor = '';
      }
    };
  }, [executionDialogOpen]);

  // 打开 Dialog
  const handleOpenDialog = (target: 'from' | 'to') => {
    setDialogTarget(target);
    setDialogOpen(true);
  };

  // 选择 Token
  const handleTokenSelect = (token: {
    address: string;
    symbol: string;
    name: string;
    icon: string;
    chainId: number;
    price?: number;
  }) => {
    const chain = allChains.find(c => c.chainId === token.chainId);
    if (!chain) return;

    const fullToken = allTokens.find(
      t => t.address === token.address && t.chainId === token.chainId,
    );

    const selected: SelectedToken = {
      symbol: token.symbol,
      icon: token.icon,
      chainName: chain.aliasName,
      chainIcon: chain.icon || '',
      address: token.address,
      chainId: token.chainId,
      decimals: fullToken?.decimals ?? 6,
    };

    if (dialogTarget === 'from') {
      // 不允许 from 和 to 选择同一条链
      if (toToken && toToken.chainId === selected.chainId) {
        setToToken(null);
      }
      setFromToken(selected);
      // 切换钱包到对应链
      if (isConnected) {
        try {
          switchChain({ chainId: selected.chainId });
        } catch (e) {
          console.warn('切换链失败:', e);
        }
      }
    } else {
      if (fromToken && fromToken.chainId === selected.chainId) {
        setFromToken(null);
      }
      setToToken(selected);
    }
  };

  // 执行跨链
  const handleExecute = useCallback(async () => {
    if (!quote || !isConnected) return;
    await execution.execute(quote);
  }, [quote, isConnected, execution]);

  // 刷新报价
  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await quoteRefetch();
    } finally {
      setIsRefreshing(false);
    }
  }, [quoteRefetch]);

  // 确认跨链
  const handleConfirm = useCallback(() => {
    handleExecute();
  }, [handleExecute]);

  // 按钮状态
  const getButtonText = (): string => {
    if (!isConnected) return '连接钱包开始跨链';
    if (execution.isRunning) return execution.stepInfo.label;
    if (execution.isCompleted) return '跨链完成';
    if (execution.isFailed) return '跨链失败';
    if (!fromToken || !toToken) return '选择链和代币';
    if (!fromAmount || Number(fromAmount) <= 0) return '输入跨链金额';
    if (fromBalance && Number(fromAmount) > Number(fromBalance)) return '余额不足';
    if (quoteLoading) return '获取报价中...';
    if (!quote) return '获取报价失败';
    return '开始跨链';
  };

  const isButtonDisabled = (): boolean => {
    if (!isConnected) return false; // 连接钱包按钮始终可点
    if (execution.isRunning) return true;
    if (!fromToken || !toToken) return true;
    if (!fromAmount || Number(fromAmount) <= 0) return true;
    if (fromBalance && Number(fromAmount) > Number(fromBalance)) return true;
    if (quoteLoading) return true;
    if (!quote) return true;
    return false;
  };

  const handleButtonClick = () => {
    if (!isConnected) {
      openConnectModal?.();
      return;
    }
    if (execution.isFailed || execution.isCompleted) {
      execution.reset();
      setFromAmount('');
      return;
    }
    setExecutionDialogOpen(true);
  };

  return (
    <>
      <div ref={containerRef} className="w-full">
        {/* 顶部操作栏 */}
        <div className="bridge-header flex items-center justify-between mb-4">
          <button
            type="button"
            className="px-4 py-1.5 rounded-full text-xs font-semibold bg-primary text-primary-foreground cursor-pointer transition-all duration-150 ease-out hover:bg-primary-hover active:scale-95"
          >
            跨链
          </button>
          <div className="flex items-center gap-2">
            <SlippageSettings
              slippage={slippage}
              isAuto={isAutoSlippage}
              onSlippageChange={setSlippage}
              onAutoChange={setIsAutoSlippage}
            />
            {quote && (
              <button
                type="button"
                onClick={handleRefresh}
                disabled={isRefreshing}
                className="p-1.5 rounded-full text-content-muted hover:text-primary hover:bg-surface-muted transition-all duration-150 active:scale-95 disabled:opacity-50"
                title="刷新报价"
              >
                <svg
                  className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                  <path d="M3 3v5h5" />
                  <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
                  <path d="M21 21v-5h-5" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* 卡片容器 */}
        <div className="relative">
          {/* 背景光晕 */}
          <div className="bridge-glow absolute -inset-4 bg-primary/5 blur-3xl rounded-3xl pointer-events-none" />

          {/* 主卡片 */}
          <div className="relative flex flex-col gap-3">
            {/* FROM 面板 */}
            <div className="bridge-from-panel relative">
              <BridgePanel
                type="from"
                walletAddress={address ? `${address.slice(0, 6)}...${address.slice(-4)}` : '未连接'}
                tokenSymbol={fromToken?.symbol ?? 'USDC'}
                tokenIcon={fromToken?.icon ?? ''}
                chainName={fromToken?.chainName ?? '选择链'}
                chainIcon={fromToken?.chainIcon ?? ''}
                amount={execution.isRunning || execution.isCompleted || execution.isFailed ? '' : fromAmount}
                usdValue={fromAmount && quote ? (Number(fromAmount) * 1).toFixed(2) : '0.00'}
                balance={fromBalance}
                onAmountChange={setFromAmount}
                onTokenClick={() => handleOpenDialog('from')}
              />

              {/* 向下箭头 */}
              <div className="bridge-arrow absolute -bottom-[20px] left-1/2 -translate-x-1/2 z-20">
                <button
                  type="button"
                  className="group p-2 rounded-lg border border-surface-border bg-surface-muted shadow-md hover:shadow-primary/20 hover:border-primary/30 transition-all duration-200 active:scale-95"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="text-content-muted group-hover:text-primary transition-colors duration-150"
                  >
                    <path
                      d="M12 5V19M12 19L5 12M12 19L19 12"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>
            </div>

            {/* TO 面板 */}
            <div className="bridge-to-panel">
              <BridgePanel
                type="to"
                walletAddress={address ? `${address.slice(0, 6)}...${address.slice(-4)}` : '未连接'}
                tokenSymbol={toToken?.symbol ?? 'USDC'}
                tokenIcon={toToken?.icon ?? ''}
                chainName={toToken?.chainName ?? '选择链'}
                chainIcon={toToken?.chainIcon ?? ''}
                amount={quote?.estimatedReceiveDisplay ?? ''}
                usdValue={quote?.estimatedReceiveDisplay ? (Number(quote.estimatedReceiveDisplay) * 1).toFixed(2) : '0.00'}
                balance={toBalance}
                onTokenClick={() => handleOpenDialog('to')}
              />
            </div>

            {/* 报价面板 */}
            {fromAmount && Number(fromAmount) > 0 && fromToken && toToken && (
              <div className="bridge-quote">
                <QuotePanel quote={quote ?? null} isLoading={quoteLoading} />
              </div>
            )}

            {/* 底部按钮 */}
            <div className="bridge-button">
              <button
                type="button"
                disabled={isButtonDisabled()}
                onClick={handleButtonClick}
                className={`w-full rounded-xl py-3.5 text-sm font-semibold transition-all duration-200 active:scale-[0.98] ${execution.isRunning
                  ? 'bg-primary/70 text-primary-foreground cursor-wait'
                  : execution.isCompleted
                    ? 'bg-success text-white hover:bg-success/90'
                    : execution.isFailed
                      ? 'bg-red-500 text-white hover:bg-red-600'
                      : isButtonDisabled()
                        ? 'bg-surface-border text-content-muted cursor-not-allowed'
                        : 'text-primary-foreground bg-primary hover:bg-primary-hover hover:shadow-lg hover:shadow-primary/20 btn-shimmer btn-glow'
                  }`}
              >
                {getButtonText()}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Token 选择 Dialog */}
      <TokenSelectorDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        chains={cctp2Chains.map(c => ({
          id: c.chainId,
          name: c.aliasName,
          icon: c.icon || '',
        }))}
        tokens={allTokens
          .filter(t => t.symbol === 'USDC' && CCTP2_CHAIN_IDS.has(t.chainId))
          .map(t => ({
            address: t.address,
            symbol: t.symbol,
            name: t.onChainName || t.symbol,
            icon: t.icon || '',
            chainId: t.chainId,
          }))}
        selectedChainId={selectedChainId}
        selectedTokenAddress={dialogTarget === 'from' ? fromToken?.address ?? '' : toToken?.address ?? ''}
        onChainSelect={setSelectedChainId}
        onTokenSelect={handleTokenSelect}
      />

      {/* 跨链执行弹窗 */}
      {executionDialogOpen && quote && createPortal(
        <div
          ref={dialogOverlayRef}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm"
          onClick={() => {
            if (!execution.isRunning) {
              setExecutionDialogOpen(false);
              if (execution.isFailed || execution.isCompleted) {
                execution.reset();
                setFromAmount('');
              }
            }
          }}
        >
          <div
            ref={dialogContentRef}
            className="relative w-[500px] max-w-[90vw] rounded-2xl border border-surface-border bg-surface-muted p-5 shadow-2xl"
            onClick={e => e.stopPropagation()}
          >
            <div className="absolute inset-0 bg-gradient-to-b from-white/[0.03] to-transparent pointer-events-none rounded-2xl" />

            <div className="relative space-y-4">
              {/* 标题栏 */}
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-content">跨链执行</h3>
                <button
                  type="button"
                  onClick={() => {
                    setExecutionDialogOpen(false);
                    if (execution.isFailed || execution.isCompleted) {
                      execution.reset();
                      setFromAmount('');
                    }
                  }}
                  className="p-1 rounded-lg text-content-muted hover:text-content hover:bg-surface-border transition-colors"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>

              {/* 交易信息 - 横向 Row 布局 */}
              <div className="flex items-center justify-between">
                {/* From 侧 */}
                <div className="flex items-center gap-2">
                  <div className="relative w-10 h-10">
                    {fromToken?.icon && (
                      <img src={fromToken.icon} className="w-10 h-10 rounded-full" alt="" />
                    )}
                    {fromToken?.chainIcon && (
                      <img src={fromToken.chainIcon} className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 border-surface-muted" alt="" />
                    )}
                  </div>
                  <div>
                    <div className="text-xs text-content-muted">{quote.fromChainName}</div>
                    <div className="text-sm font-semibold text-content">{fromAmount} {quote.fromToken.symbol}</div>
                  </div>
                </div>

                {/* 中间箭头 */}
                <svg className="w-5 h-5 text-content-muted mx-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>

                {/* To 侧 */}
                <div className="flex items-center gap-2">
                  <div>
                    <div className="text-xs text-content-muted text-right">{quote.toChainName}</div>
                    <div className="text-sm font-semibold text-content text-right">{quote.estimatedReceiveDisplay} {quote.toToken.symbol}</div>
                  </div>
                  <div className="relative w-10 h-10">
                    {toToken?.icon && (
                      <img src={toToken.icon} className="w-10 h-10 rounded-full" alt="" />
                    )}
                    {toToken?.chainIcon && (
                      <img src={toToken.chainIcon} className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 border-surface-muted" alt="" />
                    )}
                  </div>
                </div>
              </div>

              {/* ExecutionStepper */}
              <ExecutionStepper
                currentStep={mapToStepperStep(execution.step)}
                txHashes={{
                  burn: execution.burnTxHash ?? undefined,
                  mint: execution.mintTxHash ?? undefined,
                }}
                error={execution.error ?? undefined}
              />

              {/* 错误提示 */}
              {execution.error && (
                <div className="rounded-lg bg-red-500/10 border border-red-500/20 p-3">
                  <p className="text-xs text-red-500 line-clamp-3">{execution.error.split('\n')[0]}</p>
                </div>
              )}

              {/* 底部按钮 */}
              <div className="flex gap-3 pt-1">
                {!execution.isRunning && (
                  <button
                    type="button"
                    onClick={() => {
                      setExecutionDialogOpen(false);
                      if (execution.isFailed || execution.isCompleted) {
                        execution.reset();
                        setFromAmount('');
                      }
                    }}
                    className="flex-1 rounded-xl py-2.5 text-sm font-medium border border-surface-border text-content-muted hover:text-content hover:border-content-muted transition-all duration-200 active:scale-95"
                  >
                    {execution.isCompleted || execution.isFailed ? '关闭' : '取消'}
                  </button>
                )}
                {!execution.isRunning && !execution.isCompleted && !execution.isFailed && (
                  <button
                    type="button"
                    onClick={handleConfirm}
                    className="flex-1 rounded-xl py-2.5 text-sm font-semibold bg-primary text-primary-foreground hover:bg-primary-hover transition-all duration-200 active:scale-95 btn-shimmer"
                  >
                    确认执行
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
