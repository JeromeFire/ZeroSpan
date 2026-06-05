'use client';

import { OrderList } from '@/components/bridge/OrderList';
import type { BridgeOrder } from '@/types/order';

const MOCK_ORDERS: BridgeOrder[] = [
  {
    orderNo: 'BRG-20240605-001',
    userAddress: '0x1234567890abcdef1234567890abcdef12345678',
    fromChainId: 1,
    fromChainName: 'Ethereum',
    toChainId: 137,
    toChainName: 'Polygon',
    symbol: 'USDC',
    amountDisplay: '1,000.00',
    fromTxHash: '0xabc123def456abc123def456abc123def456abc123def456abc123def456abc1',
    toTxHash: '0x789xyz012abc789xyz012abc789xyz012abc789xyz012abc789xyz012abc789x',
    status: 6,
    gasFee: '0.85',
    exchangeRate: '1.00',
    createTime: '2024-06-05 14:30:22',
  },
  {
    orderNo: 'BRG-20240605-002',
    userAddress: '0x1234567890abcdef1234567890abcdef12345678',
    fromChainId: 1,
    fromChainName: 'Ethereum',
    toChainId: 42161,
    toChainName: 'Arbitrum',
    symbol: 'USDC',
    amountDisplay: '500.00',
    fromTxHash: '0xdef456abc789def456abc789def456abc789def456abc789def456abc789def4',
    status: 3,
    gasFee: '0.42',
    exchangeRate: '1.00',
    createTime: '2024-06-05 15:45:10',
  },
  {
    orderNo: 'BRG-20240605-003',
    userAddress: '0x1234567890abcdef1234567890abcdef12345678',
    fromChainId: 137,
    fromChainName: 'Polygon',
    toChainId: 1,
    toChainName: 'Ethereum',
    symbol: 'USDC',
    amountDisplay: '2,500.00',
    status: 9,
    gasFee: '1.20',
    errorMessage: '目标链合约调用失败: 超出 gas limit',
    createTime: '2024-06-05 16:20:05',
  },
];

export default function OrdersPage() {
  return (
    <div className="min-h-screen bg-surface">
      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* 页面标题 */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold font-[family-name:var(--font-display)] text-content">
            跨链记录
          </h1>
          <p className="text-sm text-content-muted mt-1">
            查看您的跨链交易历史
          </p>
        </div>

        {/* 订单列表 */}
        <OrderList orders={MOCK_ORDERS} isLoading={false} />
      </div>
    </div>
  );
}
