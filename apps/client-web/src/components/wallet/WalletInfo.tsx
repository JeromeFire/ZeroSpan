'use client';

import { useAccount, useBalance } from 'wagmi';
import { truncateAddress, formatAmount } from '@/lib/utils';

export function WalletInfo() {
  const { address, isConnected, chain } = useAccount();
  const { data: balance } = useBalance({ address });

  if (!isConnected || !address) {
    return null;
  }

  return (
    <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-800">
      <div className="flex items-center justify-between">
        <span className="text-sm text-gray-500">钱包地址</span>
        <span className="text-sm font-medium">{truncateAddress(address, 6)}</span>
      </div>
      <div className="mt-2 flex items-center justify-between">
        <span className="text-sm text-gray-500">网络</span>
        <span className="text-sm font-medium">{chain?.name || '未知'}</span>
      </div>
      {balance && (
        <div className="mt-2 flex items-center justify-between">
          <span className="text-sm text-gray-500">余额</span>
          <span className="text-sm font-medium">
            {formatAmount(balance.formatted)} {balance.symbol}
          </span>
        </div>
      )}
    </div>
  );
}
