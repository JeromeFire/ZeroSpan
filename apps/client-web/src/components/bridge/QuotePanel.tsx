'use client';

import { useState } from 'react';
import type { Quote } from '@/types/quote';

interface QuotePanelProps {
  quote: Quote | null;
  isLoading?: boolean;
}

export function QuotePanel({ quote, isLoading = false }: QuotePanelProps) {
  const [expanded, setExpanded] = useState(false);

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

            {/* 平台免费提示 */}
            <div className="flex items-center gap-1.5 py-1">
              <svg className="w-3.5 h-3.5 text-success" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
              <span className="text-xs text-success font-medium">平台免费提供跨链服务</span>
            </div>
          </div>
        )}

        {/* 展开/收起按钮 */}
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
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
}
