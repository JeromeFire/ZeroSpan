export type OrderStatus = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 9;

export interface BridgeOrder {
  orderNo: string;
  userAddress: string;
  fromChainId: number;
  fromChainName: string;
  toChainId: number;
  toChainName: string;
  symbol: string;
  amountDisplay: string;
  fromTxHash?: string;
  toTxHash?: string;
  status: OrderStatus;
  gasFee?: string;
  exchangeRate?: string;
  errorMessage?: string;
  createTime: string;
}

export const ORDER_STATUS_MAP: Record<OrderStatus, { label: string; color: string }> = {
  0: { label: '待执行', color: 'text-gray-500' },
  1: { label: '已授权', color: 'text-blue-500' },
  2: { label: '发送中', color: 'text-blue-500' },
  3: { label: '等待证明', color: 'text-yellow-500' },
  4: { label: '铸造中', color: 'text-blue-500' },
  5: { label: '已铸造', color: 'text-green-500' },
  6: { label: '已完成', color: 'text-green-600' },
  9: { label: '失败', color: 'text-red-500' },
};
