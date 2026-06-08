import { arbitrum, avalanche, base, linea, mainnet, optimism, polygon, sonic, unichain } from 'wagmi/chains';
import type { Chain } from 'viem/chains';

export const supportedChains: Chain[] = [
  mainnet,
  optimism,
  arbitrum,
  base,
  polygon,
  avalanche,
  linea,
  sonic,
  unichain,
];

export const chainIdToName: Record<number, string> = {
  1: 'Ethereum',
  10: 'Optimism',
  42161: 'Arbitrum',
  8453: 'Base',
  137: 'Polygon',
  43114: 'Avalanche',
  59144: 'Linea',
  146: 'Sonic',
  130: 'Unichain',
};
