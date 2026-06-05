'use client';

import type { BridgeOrder } from '@/types/order';
import { OrderCard } from './OrderCard';

interface OrderListProps {
  orders: BridgeOrder[];
  isLoading?: boolean;
}

function SkeletonCard() {
  return (
    <div className="relative rounded-2xl border border-surface-border bg-surface-muted/80 backdrop-blur-xl p-4 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-white/[0.03] to-transparent pointer-events-none" />
      <div className="relative space-y-3">
        <div className="flex items-center justify-between">
          <div className="h-3 w-32 rounded bg-surface-border animate-pulse" />
          <div className="h-5 w-16 rounded-full bg-surface-border animate-pulse" />
        </div>
        <div className="h-4 w-48 rounded bg-surface-border animate-pulse" />
        <div className="flex items-center justify-between">
          <div className="h-6 w-36 rounded bg-surface-border animate-pulse" />
          <div className="h-3 w-16 rounded bg-surface-border animate-pulse" />
        </div>
        <div className="h-3 w-40 rounded bg-surface-border animate-pulse" />
      </div>
    </div>
  );
}

export function OrderList({ orders, isLoading = false }: OrderListProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <SkeletonCard key={`skeleton-${i}`} />
        ))}
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <svg className="w-12 h-12 text-content-muted/30 mb-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
          <rect x="9" y="3" width="6" height="4" rx="1" />
          <line x1="9" y1="12" x2="15" y2="12" />
          <line x1="9" y1="16" x2="13" y2="16" />
        </svg>
        <p className="text-sm text-content-muted">暂无跨链记录</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {orders.map((order) => (
        <OrderCard key={order.orderNo} order={order} />
      ))}
    </div>
  );
}
