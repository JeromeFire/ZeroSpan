'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { Token } from '@/types/token';

export function useTokens(chainId?: number) {
  return useQuery({
    queryKey: ['tokens', chainId],
    queryFn: () => api.get<Token[]>(`/api/client/tokens${chainId ? `?chainId=${chainId}` : ''}`),
  });
}
