'use client';

import { useReadContract } from 'wagmi';
import { erc20Abi } from '@/abis/erc20';
import { formatUnits } from 'viem';

export function useTokenBalance(
  tokenAddress: `0x${string}` | undefined,
  chainId: number | undefined,
  userAddress: `0x${string}` | undefined,
  decimals: number = 6,
) {
  const result = useReadContract({
    address: tokenAddress,
    abi: erc20Abi,
    functionName: 'balanceOf',
    args: userAddress ? [userAddress] : undefined,
    chainId,
    query: {
      enabled: !!userAddress && !!tokenAddress && !!chainId,
      refetchInterval: 15_000,
    },
  });

  const balance = result.data ? formatUnits(result.data, decimals) : undefined;
  const balanceFormatted = balance ? Number(balance).toFixed(4) : undefined;

  return {
    ...result,
    balance,
    balanceFormatted,
  };
}
