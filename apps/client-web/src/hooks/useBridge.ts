'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { BridgeParams, BridgeTransaction } from '@/types/bridge';

export function useBridge() {
  const [txHash, setTxHash] = useState<string | null>(null);

  const bridgeMutation = useMutation({
    mutationFn: (params: BridgeParams) => api.post<BridgeTransaction>('/api/bridge', params),
    onSuccess: (data) => {
      setTxHash(data.txHash);
    },
  });

  return {
    bridge: bridgeMutation.mutate,
    isLoading: bridgeMutation.isPending,
    error: bridgeMutation.error,
    txHash,
    reset: () => {
      bridgeMutation.reset();
      setTxHash(null);
    },
  };
}
