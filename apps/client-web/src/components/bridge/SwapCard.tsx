'use client';

import { useState, useCallback } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { useAccount } from 'wagmi';

// Figma 设计中的图片资源
const imgTokenEth = 'https://www.figma.com/api/mcp/asset/ca4b9254-fbf9-40cd-8589-401c8119bf6c';
const imgTokenUsdc = 'https://www.figma.com/api/mcp/asset/8911d991-67a4-4410-9d94-df45bee11731';
const imgChainBase = 'https://www.figma.com/api/mcp/asset/3e1e8f9a-fda5-447f-8f07-1fb0992ff001';
const imgChainEthereum = 'https://www.figma.com/api/mcp/asset/e8bfef2c-9a75-4748-b431-7289c295e886';
const imgChevronDown = 'https://www.figma.com/api/mcp/asset/fc23cedc-3e58-4f52-be7f-5af06e4f316b';
const imgArrowDown = 'https://www.figma.com/api/mcp/asset/87b11524-7a50-419b-b72e-3a5d56c2950a';
const imgClock = 'https://www.figma.com/api/mcp/asset/8a3b798d-c4a4-4c7d-b9b9-41158d7dd63f';
const imgGasPump = 'https://www.figma.com/api/mcp/asset/2badbcc1-b832-436f-859f-5cf0c26ac2f5';
const imgSwapArrows = 'https://www.figma.com/api/mcp/asset/10ad1a68-d382-4c86-b6ba-2a8949117ce1';
const imgSlippage = 'https://www.figma.com/api/mcp/asset/fd265128-76e7-4323-bf22-8eb83f487fd1';

// 代币图标组件
function TokenIcon({ src, className = '' }: { src: string; className?: string }) {
  return (
    <img
      alt=""
      className={`absolute inset-0 max-w-none object-cover pointer-events-none rounded-full size-full ${className}`}
      src={src}
    />
  );
}

// 链图标组件
function ChainIcon({ src, className = '' }: { src: string; className?: string }) {
  return (
    <img
      alt=""
      className={`absolute inset-0 max-w-none object-cover pointer-events-none rounded-full size-full ${className}`}
      src={src}
    />
  );
}

// 代币选择器按钮
interface TokenSelectorProps {
  tokenSymbol: string;
  tokenIcon: string;
  chainName: string;
  chainIcon: string;
  onClick?: () => void;
}

function TokenSelector({ tokenSymbol, tokenIcon, chainName, chainIcon, onClick }: TokenSelectorProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-3 pl-2 pr-3 py-1.5 rounded-[39px] bg-surface-muted h-12 transition-all duration-200 hover:bg-surface-border active:scale-95"
    >
      {/* 代币图标 */}
      <div className="relative shrink-0 size-8 rounded-full overflow-hidden">
        <TokenIcon src={tokenIcon} />
        {/* 链图标叠加 */}
        <div className="absolute -bottom-0.5 -right-0.5 size-3.5 rounded-full border-2 border-surface-muted overflow-hidden">
          <ChainIcon src={chainIcon} />
        </div>
      </div>

      {/* 代币信息 */}
      <div className="flex flex-col items-start justify-center">
        <span className="text-sm font-medium text-content leading-6">{tokenSymbol}</span>
        <span className="text-xs text-content-muted leading-4">{chainName}</span>
      </div>

      {/* 下拉箭头 */}
      <img alt="" className="size-5" src={imgChevronDown} />
    </button>
  );
}

// 百分比快捷按钮
interface PercentButtonProps {
  label: string;
  onClick?: () => void;
}

function PercentButton({ label, onClick }: PercentButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center justify-center h-4 px-1 py-0.5 rounded-full bg-surface-muted border border-white/5 text-[10px] text-content-muted transition-all duration-150 hover:border-primary/30 hover:text-primary active:scale-95"
    >
      {label}
    </button>
  );
}

// Swap 面板
interface SwapPanelProps {
  type: 'sell' | 'buy';
  walletAddress: string;
  amount: string;
  tokenSymbol: string;
  tokenIcon: string;
  chainName: string;
  chainIcon: string;
  usdValue: string;
  balance: string;
  onAmountChange?: (value: string) => void;
  onTokenClick?: () => void;
}

function SwapPanel({
  type,
  walletAddress,
  amount,
  tokenSymbol,
  tokenIcon,
  chainName,
  chainIcon,
  usdValue,
  balance,
  onAmountChange,
  onTokenClick,
}: SwapPanelProps) {
  return (
    <div className="flex flex-col gap-3 p-4 rounded-2xl bg-surface-muted w-full">
      {/* 顶部：类型标签 + 钱包地址 */}
      <div className="flex items-center gap-1.5 w-full">
        <span className="flex-1 text-sm text-content-muted">{type === 'sell' ? 'Sell' : 'Buy'}</span>
        <div className="flex items-center gap-1">
          <div className="relative size-4 rounded-full overflow-hidden">
            <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-full size-full" src={imgTokenEth} />
          </div>
          <span className="text-sm font-medium text-primary">{walletAddress}</span>
          <img alt="" className="size-4" src={imgChevronDown} />
        </div>
      </div>

      {/* 金额输入/显示 */}
      <div className="flex items-center justify-between w-full">
        <div className="flex flex-col justify-center">
          <input
            type="text"
            value={amount}
            onChange={e => onAmountChange?.(e.target.value)}
            readOnly={type === 'buy'}
            className="bg-transparent text-3xl font-medium text-content outline-none w-full placeholder:text-content-muted/50"
            placeholder={type === 'sell' ? '0' : ''}
          />
        </div>
        <TokenSelector
          tokenSymbol={tokenSymbol}
          tokenIcon={tokenIcon}
          chainName={chainName}
          chainIcon={chainIcon}
          onClick={onTokenClick}
        />
      </div>

      {/* 底部：法币价值 + 余额 */}
      <div className="flex items-center justify-between w-full">
        <span className="text-xs text-content-muted">≈ ${usdValue}</span>
        <div className="flex items-center gap-3">
          {type === 'sell' && (
            <div className="flex items-center gap-1">
              <PercentButton label="75%" />
              <PercentButton label="MAX" />
            </div>
          )}
          <span className="text-xs text-content-muted">
            Balance {balance || '0.00'}
          </span>
        </div>
      </div>
    </div>
  );
}

// 主组件
export function SwapCard() {
  const { address, isConnected } = useAccount();
  const [fromAmount, setFromAmount] = useState('20');
  const [slippage, setSlippage] = useState(0.5);
  const [isAutoSlippage, setIsAutoSlippage] = useState(true);
  const shouldReduceMotion = useReducedMotion();

  // 钱包地址格式化
  const formattedAddress = address
    ? `${address.slice(0, 6)}...${address.slice(-4)}`
    : '0x66..8ac1';

  // 动画配置
  const easeOut = [0.25, 0.46, 0.45, 0.94];
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.1 },
    },
  };
  const itemVariants = {
    hidden: { opacity: 0, y: 15, scale: 0.97 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { duration: 0.25, ease: easeOut },
    },
  };
  const reducedVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: 0.1 } },
  };
  const variants = shouldReduceMotion ? reducedVariants : itemVariants;

  // 模拟报价数据（实际应从 API 获取）
  const mockQuote = {
    rate: '1 ETH ≈ 4,292.52 USDC',
    estimatedTime: '≈ 6s',
    gasFee: '< $0.01',
  };

  const handleSwap = useCallback(() => {
    // TODO: 实现实际的 swap 逻辑
    console.log('Swap clicked', { fromAmount, slippage, isAutoSlippage });
  }, [fromAmount, slippage, isAutoSlippage]);

  return (
    <motion.div
      className="w-full"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <div className="flex flex-col gap-2.5 items-start w-full">
        {/* 面板容器 */}
        <div className="flex flex-col gap-1 items-center justify-center w-full">
          {/* Sell 面板 */}
          <motion.div className="w-full" variants={variants}>
            <SwapPanel
              type="sell"
              walletAddress={formattedAddress}
              amount={fromAmount}
              tokenSymbol="USDC"
              tokenIcon={imgTokenUsdc}
              chainName="Base"
              chainIcon={imgChainBase}
              usdValue="19.99"
              balance="0.0065"
              onAmountChange={setFromAmount}
            />
          </motion.div>

          {/* 中间箭头按钮 */}
          <motion.div className="relative w-full flex items-center justify-center -my-2.5 z-10" variants={variants}>
            <button
              type="button"
              className="flex items-center justify-center size-8 p-3 rounded-lg bg-surface-muted border-4 border-background shadow-md hover:shadow-primary/20 hover:border-primary/30 transition-all duration-200 active:scale-95"
            >
              <img alt="" className="size-5 rotate-90" src={imgArrowDown} />
            </button>
          </motion.div>

          {/* Buy 面板 */}
          <motion.div className="w-full" variants={variants}>
            <SwapPanel
              type="buy"
              walletAddress={formattedAddress}
              amount="0.0063607"
              tokenSymbol="ETH"
              tokenIcon={imgTokenEth}
              chainName="Ethereum"
              chainIcon={imgChainEthereum}
              usdValue="19.89"
              balance="0.0065"
            />
          </motion.div>
        </div>

        {/* Swap 按钮 */}
        <motion.div className="w-full" variants={variants}>
          <button
            type="button"
            onClick={handleSwap}
            className="w-full h-[54px] rounded-full bg-primary text-primary-foreground font-medium text-base flex items-center justify-center px-4 py-1.5 transition-all duration-200 hover:bg-primary-hover hover:shadow-lg hover:shadow-primary/20 active:scale-[0.98] btn-shimmer btn-glow"
          >
            Swap
          </button>
        </motion.div>

        {/* 报价面板 */}
        <motion.div
          className="w-full bg-background border border-line rounded-xl p-4 flex flex-col gap-2"
          variants={variants}
        >
          {/* 汇率行 */}
          <div className="flex items-center gap-1 w-full">
            <img alt="" className="size-3.5" src={imgSwapArrows} />
            <span className="flex-1 text-base font-medium text-content">{mockQuote.rate}</span>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                <img alt="" className="size-3.5" src={imgClock} />
                <span className="text-sm font-medium text-content">{mockQuote.estimatedTime}</span>
              </div>
              <div className="flex items-center gap-1">
                <img alt="" className="size-3.5" src={imgGasPump} />
                <span className="text-sm font-medium text-content">{mockQuote.gasFee}</span>
              </div>
            </div>
            <button
              type="button"
              className="flex items-center justify-center p-4 rounded-md border border-line size-6 transition-all duration-150 hover:border-primary/30 active:scale-95"
            >
              <img alt="" className="size-4.5" src={imgSwapArrows} />
            </button>
          </div>

          {/* 滑点行 */}
          <div className="flex items-center gap-1 w-full">
            <img alt="" className="size-3.5" src={imgSlippage} />
            <span className="flex-1 text-sm text-content-muted">slippage</span>
            <div className="flex items-center h-5 px-1 rounded bg-surface-muted">
              <span className="text-xs text-primary capitalize">
                {isAutoSlippage ? 'auto' : 'custom'}
              </span>
            </div>
            <span className="text-sm font-medium text-content">{slippage}%</span>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
