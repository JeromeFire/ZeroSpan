import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { arbitrum, avalanche, base, linea, mainnet, optimism, polygon, sonic, unichain } from 'wagmi/chains';

export const config = getDefaultConfig({
  appName: 'ZeroSpan',
  projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || 'YOUR_PROJECT_ID',
  chains: [mainnet, optimism, arbitrum, base, polygon, avalanche, linea, sonic, unichain],
  ssr: true,
});
