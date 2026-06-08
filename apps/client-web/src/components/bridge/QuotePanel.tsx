'use client';

import { useState, memo, useCallback } from 'react';
import type { Quote } from '@/types/quote';

interface QuotePanelProps {
  quote: Quote | null;
  isLoading?: boolean;
}

export const QuotePanel = memo(function QuotePanel({ quote, isLoading = false }: QuotePanelProps) {
  const [expanded, setExpanded] = useState(false);

  const toggleExpanded = useCallback(() => {
    setExpanded(prev => !prev);
  }, []);

  if (isLoading) {
    return (
      <div className="relative rounded-2xl border border-surface-border bg-surface-muted/80 backdrop-blur-xl p-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-white/[0.03] to-transparent pointer-events-none" />
        <div className="relative flex items-center justify-between">
          <div className="h-3 w-32 rounded bg-surface-border animate-pulse" />
          <div className="h-3 w-24 rounded bg-surface-border animate-pulse" />
        </div>
      </div>
    );
  }

  if (!quote) return null;

  return (
    <div className="relative rounded-2xl border border-surface-border bg-surface-muted/80 backdrop-blur-xl p-4 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-white/[0.03] to-transparent pointer-events-none" />

      <div className="relative">
        {/* 摘要行 - 一行展示 */}
        <div className="flex items-center justify-between">
          {/* 左边：比价 */}
          <span className="text-xs text-content-muted">
            1 {quote.fromToken.symbol} = {quote.exchangeRate} {quote.toToken.symbol}
          </span>

          {/* 右边：时间 + Gas */}
          <div className="flex items-center gap-3">
            <span className="text-xs text-content-muted">
              {quote.estimatedTimeDisplay}
            </span>
            <span className="text-xs text-content-muted">
              Gas ${quote.gasFeeUsd}
            </span>
          </div>
        </div>

        {/* 展开区域 */}
        {expanded && (
          <div className="mt-3 pt-3 border-t border-surface-border space-y-2">
            <div className="flex items-center justify-between py-1">
              <span className="text-xs text-content-muted">价格影响</span>
              <span className="text-xs font-medium text-content">{quote.priceImpact}%</span>
            </div>

            <div className="flex items-center justify-between py-1">
              <span className="text-xs text-content-muted">预计收到</span>
              <span className="text-sm font-semibold text-primary">
                {quote.estimatedReceiveDisplay} {quote.toToken.symbol}
              </span>
            </div>

            {/* 平台收费 */}
            <div className="flex items-center justify-between py-1">
              <span className="text-xs text-content-muted">平台收费</span>
              <span className="text-xs font-semibold text-success">免费</span>
            </div>
          </div>
        )}

        {/* 展开/收起按钮 */}
        <button
          type="button"
          onClick={toggleExpanded}
          className="w-full flex items-center justify-center gap-1 mt-2 py-1 text-[11px] text-content-muted hover:text-primary transition-colors"
        >
          <span>{expanded ? '收起详情' : '查看详情'}</span>
          <svg
            className={`w-3 h-3 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>
      </div>
    </div>
  );
});
