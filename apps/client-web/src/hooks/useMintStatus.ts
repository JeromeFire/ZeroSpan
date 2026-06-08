'use client';

import { useReadContract } from 'wagmi';
import { keccak256, toBytes } from 'viem';
import { messageTransmitterAbi } from '@/abis/cctp2';

// MessageTransmitterV2 合约地址（各链相同）
const MESSAGE_TRANSMITTER_ADDRESS = '0x81D40F21F12A8F0E3252Bccb954D722d4c464B64';

/**
 * 轮询目标链上的 MessageTransmitter.usedNonces，检查消息是否已被处理
 * @param message - Circle Iris API 返回的 message 字节
 * @param toChainId - 目标链 chainId
 * @param enabled - 是否启用轮询
 */
export function useMintStatus(
  message: string | null | undefined,
  toChainId: number | undefined,
  enabled: boolean,
) {
  // 计算 messageHash = keccak256(message)
  const messageHash = message ? keccak256(toBytes(message)) : undefined;

  const result = useReadContract({
    address: MESSAGE_TRANSMITTER_ADDRESS as `0x${string}`,
    abi: messageTransmitterAbi,
    functionName: 'usedNonces',
    args: messageHash ? [messageHash] : undefined,
    chainId: toChainId,
    query: {
      enabled: enabled && !!messageHash && !!toChainId,
      refetchInterval: (query) => {
        // 如果 nonce 已被使用，停止轮询
        if (query.state.data === true) return false;
        // 否则每 5 秒轮询一次
        return 5_000;
      },
    },
  });

  return {
    isMinted: result.data === true,
    isLoading: result.isLoading,
    error: result.error,
  };
}
