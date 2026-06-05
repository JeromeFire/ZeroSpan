'use client';

import { useQuery } from '@tanstack/react-query';

const IRIS_API_BASE = 'https://iris-api.circle.com';
const IRIS_SANDBOX_API_BASE = 'https://iris-api-sandbox.circle.com';

// 根据环境选择 API
const getIrisApiBase = () => {
  // 测试网用 sandbox，主网用 production
  // V1 暂用 sandbox
  return IRIS_SANDBOX_API_BASE;
};

interface AttestationResponse {
  attestation: string;
  status: 'pending' | 'complete';
}

async function fetchAttestation(txHash: string): Promise<AttestationResponse> {
  const base = getIrisApiBase();
  const res = await fetch(`${base}/attestations/${txHash}`);

  if (!res.ok) {
    // 如果是 404，说明证明还未生成
    if (res.status === 404) {
      return { attestation: '', status: 'pending' };
    }
    throw new Error(`Attestation API error: ${res.status}`);
  }

  return res.json();
}

export function useAttestation(txHash: string | null | undefined) {
  return useQuery({
    queryKey: ['attestation', txHash],
    queryFn: () => fetchAttestation(txHash!),
    enabled: !!txHash,
    refetchInterval: (query) => {
      if (query.state.data?.status === 'complete') return false;
      return 10_000; // 每 10 秒轮询
    },
    retry: 60, // 最多重试 60 次
    staleTime: 0,
  });
}
