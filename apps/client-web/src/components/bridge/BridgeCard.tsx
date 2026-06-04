'use client';

import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { BridgePanel } from './BridgePanel';
import { SlippageSettings } from './SlippageSettings';
import { TokenSelectorDialog } from './TokenSelectorDialog';
import { useChains, useTokens } from '@/hooks';

interface SelectedToken {
  symbol: string;
  icon: string;
  chainName: string;
  chainIcon: string;
}

export function BridgeCard() {
  const [fromAmount, setFromAmount] = useState('');
  const [toAmount, setToAmount] = useState('');
  const [slippage, setSlippage] = useState(0.5);
  const [isAutoSlippage, setIsAutoSlippage] = useState(true);
  const shouldReduceMotion = useReducedMotion();

  // 从 API 获取链和代币数据
  const { data: chains = [], isLoading: chainsLoading } = useChains();
  const { data: tokens = [], isLoading: tokensLoading } = useTokens();

  // Dialog 状态
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogTarget, setDialogTarget] = useState<'from' | 'to'>('from');
  const [selectedChainId, setSelectedChainId] = useState(1);

  // 选中的 Token 状态
  const [fromToken, setFromToken] = useState<SelectedToken>({
    symbol: 'ETH',
    icon: 'https://cdn.fireflylabs.app/public/token/eth_logo.png',
    chainName: 'Ethereum',
    chainIcon: 'https://cdn.fireflylabs.app/public/chain/ethereum.png',
  });
  const [toToken, setToToken] = useState<SelectedToken>({
    symbol: 'ETH',
    icon: 'https://cdn.fireflylabs.app/public/token/eth_logo.png',
    chainName: 'Ethereum',
    chainIcon: 'https://cdn.fireflylabs.app/public/chain/ethereum.png',
  });

  // 打开 Dialog
  const handleOpenDialog = (target: 'from' | 'to') => {
    setDialogTarget(target);
    setDialogOpen(true);
  };

  // 选择 Token
  const handleTokenSelect = (token: { address: string; symbol: string; name: string; icon: string; chainId: number; price?: number }) => {
    const chain = chains.find((c) => c.chainId === token.chainId);
    if (!chain) return;

    const selected: SelectedToken = {
      symbol: token.symbol,
      icon: token.icon,
      chainName: chain.aliasName,
      chainIcon: chain.icon || '',
    };

    if (dialogTarget === 'from') {
      setFromToken(selected);
    } else {
      setToToken(selected);
    }
  };

  // 动画配置 - ease-out 缓动
  const easeOut = [0.25, 0.46, 0.45, 0.94];

  // 容器动画
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.1,
      },
    },
  };

  // 子元素动画 - 从 scale(0.95) 浮现
  const itemVariants = {
    hidden: {
      opacity: 0,
      y: 15,
      scale: 0.97,
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.25,
        ease: easeOut,
      },
    },
  };

  // 减少动画时的配置
  const reducedVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { duration: 0.1 },
    },
  };

  const variants = shouldReduceMotion ? reducedVariants : itemVariants;

  return (
    <>
      <motion.div
        className="w-full"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* 顶部操作栏 */}
        <motion.div
          className="flex items-center justify-between mb-4"
          variants={variants}
        >
          {/* 左侧：跨链按钮 */}
          <button
            type="button"
            className="px-4 py-1.5 rounded-full text-xs font-semibold bg-primary text-primary-foreground cursor-pointer transition-all duration-150 ease-out hover:bg-primary-hover active:scale-95"
          >
            跨链
          </button>

          {/* 右侧：设置按钮 */}
          <SlippageSettings
            slippage={slippage}
            isAuto={isAutoSlippage}
            onSlippageChange={setSlippage}
            onAutoChange={setIsAutoSlippage}
          />
        </motion.div>

        {/* 卡片容器 */}
        <div className="relative">
          {/* 背景光晕 */}
          <motion.div
            className="absolute -inset-4 bg-primary/5 blur-3xl rounded-3xl pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          />

          {/* 主卡片 */}
          <div className="relative flex flex-col gap-3">
            {/* FROM 面板 - 相对定位容器 */}
            <motion.div className="relative" variants={variants}>
              <BridgePanel
                type="from"
                walletAddress="0x1234...5678"
                tokenSymbol={fromToken.symbol}
                tokenIcon={fromToken.icon}
                chainName={fromToken.chainName}
                chainIcon={fromToken.chainIcon}
                amount={fromAmount}
                usdValue="0.00"
                balance="1.5"
                onAmountChange={setFromAmount}
                onTokenClick={() => handleOpenDialog('from')}
              />

              {/* 向下箭头 - 绝对定位在 FROM 底部 */}
              <div className="absolute -bottom-[20px] left-1/2 -translate-x-1/2 z-20">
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
            </motion.div>

            {/* TO 面板 */}
            <motion.div variants={variants}>
              <BridgePanel
                type="to"
                walletAddress="0x1234...5678"
                tokenSymbol={toToken.symbol}
                tokenIcon={toToken.icon}
                chainName={toToken.chainName}
                chainIcon={toToken.chainIcon}
                amount={toAmount}
                usdValue="0.00"
                onTokenClick={() => handleOpenDialog('to')}
              />
            </motion.div>

            {/* 底部按钮 */}
            <motion.div variants={variants}>
              <button
                type="button"
                className="w-full rounded-xl py-3.5 text-sm font-semibold text-primary-foreground bg-primary hover:bg-primary-hover transition-all duration-200 hover:shadow-lg hover:shadow-primary/20 active:scale-[0.98]"
              >
                连接钱包开始跨链
              </button>
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* Token 选择 Dialog */}
      <TokenSelectorDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        chains={chains.map(c => ({ id: c.chainId, name: c.aliasName, icon: c.icon || '' }))}
        tokens={tokens.map(t => ({ address: t.address, symbol: t.symbol, name: t.onChainName || t.symbol, icon: t.icon || '', chainId: t.chainId }))}
        selectedChainId={selectedChainId}
        selectedTokenAddress={dialogTarget === 'from' ? fromToken.symbol : toToken.symbol}
        onChainSelect={setSelectedChainId}
        onTokenSelect={handleTokenSelect}
      />
    </>
  );
}
