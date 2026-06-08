'use client';

import { useState, memo, useCallback } from 'react';
import type { BridgeOrder } from '@/types/order';
import { ORDER_STATUS_MAP } from '@/types/order';

interface OrderCardProps {
  order: BridgeOrder;
}

export const OrderCard = memo(function OrderCard({ order }: OrderCardProps) {
  const [expanded, setExpanded] = useState(false);
  const statusInfo = ORDER_STATUS_MAP[order.status];

  const toggleExpanded = useCallback(() => {
    setExpanded(prev => !prev);
  }, []);

  return (
    <div className="relative rounded-2xl border border-surface-border bg-surface-muted/80 backdrop-blur-xl p-4 overflow-hidden hover:border-primary/30 transition-colors duration-200">
      {/* 玻璃质感高光 */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/[0.03] to-transparent pointer-events-none" />

      <div className="relative">
        {/* 第一行：订单编号 + 状态 */}
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-mono text-content-muted">{order.orderNo}</span>
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full bg-surface-border/50 ${statusInfo.color}`}>
            {statusInfo.label}
          </span>
        </div>

        {/* 第二行：From → To */}
        <div className="flex items-center gap-2 mb-2">
          <span className="text-sm font-medium text-content">{order.fromChainName}</span>
          <svg className="w-4 h-4 text-content-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="5" y1="12" x2="19" y2="12" />
            <polyline points="12 5 19 12 12 19" />
          </svg>
          <span className="text-sm font-medium text-content">{order.toChainName}</span>
        </div>

        {/* 第三行：金额 + 代币 */}
        <div className="flex items-center justify-between mb-2">
          <span className="text-lg font-semibold font-[family-name:var(--font-display)] text-content">
            {order.amountDisplay} {order.symbol}
          </span>
        </div>

        {/* 展开区域：时间 + Gas + 交易哈希 + 错误信息 */}
        {expanded && (
          <div className="mt-2 pt-3 border-t border-surface-border space-y-2">
            {/* 时间 + Gas */}
            <div className="flex items-center justify-between">
              <span className="text-xs text-content-muted">{order.createTime}</span>
              {order.gasFee && (
                <span className="text-xs text-content-muted">
                  Gas: <span className="text-content">${order.gasFee}</span>
                </span>
              )}
            </div>

            {/* 交易哈希 */}
            {(order.fromTxHash || order.toTxHash) && (
              <div className="flex items-center gap-2">
                {order.fromTxHash && (
                  <a
                    href={`https://etherscan.io/tx/${order.fromTxHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] text-primary hover:underline"
                  >
                    源交易
                  </a>
                )}
                {order.toTxHash && (
                  <a
                    href={`https://etherscan.io/tx/${order.toTxHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] text-primary hover:underline"
                  >
                    目标交易
                  </a>
                )}
              </div>
            )}

            {/* 错误信息 */}
            {order.status === 9 && order.errorMessage && (
              <p className="text-xs text-red-500">{order.errorMessage}</p>
            )}
          </div>
        )}

        {/* 展开/收起按钮 */}
        <button
          type="button"
          onClick={toggleExpanded}
          className="w-full flex items-center justify-center gap-1 mt-2 pt-2 border-t border-surface-border text-[11px] text-content-muted hover:text-primary transition-colors"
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
