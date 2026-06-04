'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { Chain } from '@/types/chain';

export function useChains() {
  return useQuery({
    queryKey: ['chains'],
    queryFn: () => api.get<Chain[]>('/api/client/chains'),
  });
}
