// Circle Domain ID 映射
export const CCTP2_DOMAINS: Record<number, number> = {
  1: 0,       // Ethereum
  10: 2,      // Optimism
  42161: 3,   // Arbitrum
  8453: 6,    // Base
  137: 7,     // Polygon
  43114: 1,   // Avalanche
  // 以下需要确认实际 domain ID
  59144: 10,  // Linea
  146: 11,    // Sonic
  130: 12,    // Unichain
};

// 预估跨链时间（秒）
export function getEstimatedTime(fromChainId: number, toChainId: number): number {
  const hasSpecialChain = [59144, 130, 792703809].some(
    (id) => id === fromChainId || id === toChainId,
  );

  if (hasSpecialChain) return 1200; // 20 分钟
  return 900; // 15 分钟（标准 EVM 链间）
}

// Gas 费用估算（USD）
export const GAS_FEE_ESTIMATES: Record<string, string> = {
  '1': '2.50',      // Ethereum
  '10': '0.15',     // Optimism
  '42161': '0.10',  // Arbitrum
  '8453': '0.10',   // Base
  '137': '0.05',    // Polygon
  '43114': '0.30',  // Avalanche
};

export function getGasFeeEstimate(chainId: number): string {
  return GAS_FEE_ESTIMATES[String(chainId)] || '0.50';
}

// 格式化跨链时间显示
export function formatEstimatedTime(seconds: number): string {
  const minutes = Math.ceil(seconds / 60);
  return `约 ${minutes} 分钟`;
}

// 将地址转换为 bytes32 格式（用于 CCTP2 的 mintRecipient）
export function addressToBytes32(address: string): string {
  // 去掉 0x 前缀，补零到 64 位
  const stripped = address.startsWith('0x') ? address.slice(2) : address;
  return '0x' + stripped.padStart(64, '0');
}
