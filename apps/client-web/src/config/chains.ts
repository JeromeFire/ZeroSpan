import { arbitrum, base, mainnet, optimism, polygon } from 'wagmi/chains';
import type { Chain } from 'viem/chains';

export const supportedChains: Chain[] = [
  mainnet,
  arbitrum,
  polygon,
  optimism,
  base,
];

export const chainIdToName: Record<number, string> = {
  1: 'Ethereum',
  42161: 'Arbitrum',
  137: 'Polygon',
  10: 'Optimism',
  8453: 'Base',
};
