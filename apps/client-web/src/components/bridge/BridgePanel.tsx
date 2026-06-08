'use client';

import { memo } from 'react';
import { TokenSelectorButton } from './TokenSelectorButton';

interface BridgePanelProps {
  type: 'from' | 'to';
  walletAddress?: string;
  tokenSymbol: string;
  tokenIcon: string;
  chainName: string;
  chainIcon: string;
  amount: string;
  usdValue: string;
  balance?: string;
  onAmountChange?: (amount: string) => void;
  onTokenClick?: () => void;
}

export const BridgePanel = memo(function BridgePanel({
  type,
  walletAddress = '0x1234...5678',
  tokenSymbol,
  tokenIcon,
  chainName,
  chainIcon,
  amount,
  usdValue,
  balance,
  onAmountChange,
  onTokenClick,
}: BridgePanelProps) {
  const isFrom = type === 'from';

  return (
    <div className="relative rounded-2xl border border-surface-border bg-surface-muted/80 backdrop-blur-xl p-4 overflow-hidden">
      {/* 玻璃质感高光 */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/[0.03] to-transparent pointer-events-none" />

      {/* 第一层：买/卖 + 钱包地址 */}
      <div className="relative flex items-center justify-between mb-3">
        <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wider uppercase bg-primary/10 text-primary border border-primary/20">
          {isFrom ? '卖出' : '买入'}
        </span>
        <div className="flex items-center gap-1.5 text-sm text-content-muted">
          <div className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
          <span className="font-mono text-[11px]">{walletAddress}</span>
          <button
            type="button"
            className="ml-1 p-1 rounded-md hover:bg-white/5 text-content-muted hover:text-content transition-all duration-200"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
            </svg>
          </button>
        </div>
      </div>

      {/* 第二层：金额输入 + Chain/Token 选择 */}
      <div className="relative flex items-center gap-3">
        {/* 左侧：金额输入 */}
        <div className="flex-1 min-w-0">
          {isFrom ? (
            <input
              type="text"
              inputMode="decimal"
              placeholder="0.00"
              value={amount}
              onChange={(e) => {
                const val = e.target.value;
                // 允许空值、数字、小数点，且只能有一个小数点
                if (val === '' || /^\d*\.?\d*$/.test(val)) {
                  onAmountChange?.(val);
                }
              }}
              className="w-full text-3xl font-semibold font-[family-name:var(--font-display)] bg-transparent outline-none text-content placeholder:text-content-muted/30 focus:placeholder:text-content-muted/50 transition-colors duration-200"
            />
          ) : (
            <div className="w-full text-3xl font-semibold font-[family-name:var(--font-display)] text-content">
              {amount || '0.00'}
            </div>
          )}
        </div>

        {/* 右侧：Chain/Token 选择按钮 */}
        <TokenSelectorButton
          tokenSymbol={tokenSymbol}
          tokenIcon={tokenIcon}
          chainName={chainName}
          chainIcon={chainIcon}
          onClick={onTokenClick}
        />
      </div>

      {/* 第三层 */}
      <div className="relative flex items-center justify-between mt-3">
        {/* 左侧：USD 估值 */}
        <span className="text-xs text-content-muted">
          ≈ <span className="text-content font-medium">${usdValue}</span>
        </span>

        {/* 右侧：FROM 显示余额和百分比按钮，TO 不显示 */}
        {isFrom && balance && (
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-content-muted mr-1">
              余额: <span className="text-content font-medium">{balance}</span> {tokenSymbol}
            </span>
            {[25, 50, 100].map((percent) => (
              <button
                key={percent}
                type="button"
                className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-primary/10 text-primary hover:bg-primary/20 border border-primary/20 hover:border-primary/40 transition-all duration-200"
              >
                {percent === 100 ? 'MAX' : `${percent}%`}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
});
