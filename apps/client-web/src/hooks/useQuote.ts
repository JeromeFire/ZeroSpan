'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { Quote } from '@/types/quote';

export function useQuote(fromChainId?: number, toChainId?: number, amount?: string, amountDisplay?: string) {
  return useQuery({
    queryKey: ['quote', fromChainId, toChainId, amount],
    queryFn: () =>
      api.get<Quote>(
        `/api/client/quote?fromChainId=${fromChainId}&toChainId=${toChainId}&amount=${amount}${amountDisplay ? `&amountDisplay=${amountDisplay}` : ''}`,
      ),
    enabled: !!fromChainId && !!toChainId && !!amount && amount !== '0' && amount !== '',
    staleTime: 0,          // 不缓存，总是获取最新
    refetchInterval: 8_000, // 每 8 秒自动刷新
    retry: 1,
  });
}
