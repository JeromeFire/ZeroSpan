'use client';

import { useQuery } from '@tanstack/react-query';
import { CCTP2_DOMAINS } from '@/lib/cctp2';

// 主网用 production API，测试网用 sandbox API
const IRIS_API_BASE = 'https://iris-api.circle.com';

// Circle 官方 CCTP V2 Attestation 响应格式
interface AttestationMessage {
  message: string;
  attestation: string;
  status: string;
  forwardTxHash?: string; // Relayer 自动 mint 的目标链交易哈希
}

interface AttestationResponse {
  messages: AttestationMessage[];
}

async function fetchAttestation(
  txHash: string,
  srcDomain: number,
): Promise<AttestationMessage | null> {
  const url = `${IRIS_API_BASE}/v2/messages/${srcDomain}?transactionHash=${txHash}`;
  const res = await fetch(url);

  if (!res.ok) {
    if (res.status === 404) {
      return null;
    }
    throw new Error(`Attestation API error: ${res.status}`);
  }

  const data: AttestationResponse = await res.json();
  return data.messages?.[0] ?? null;
}

/**
 * 轮询 Circle Iris API 获取 CCTP V2 跨链证明
 * @param txHash - burn 交易的 txHash
 * @param fromChainId - 源链的 chainId（用于获取 CCTP domain）
 */
export function useAttestation(txHash: string | null | undefined, fromChainId: number | undefined) {
  const srcDomain = fromChainId ? CCTP2_DOMAINS[fromChainId] : undefined;

  return useQuery({
    queryKey: ['attestation-v2', txHash, srcDomain],
    queryFn: () => fetchAttestation(txHash!, srcDomain!),
    enabled: !!txHash && srcDomain !== undefined,
    refetchInterval: (query) => {
      const data = query.state.data;
      // attestation 已获取 → 停止轮询（mint 状态由 useMintStatus 检查）
      if (data?.status === 'complete') return false;
      // attestation 还没生成 → 继续轮询
      return 5_000;
    },
    retry: 120, // 最多重试 120 次（约 10 分钟）
    staleTime: 0,
  });
}
