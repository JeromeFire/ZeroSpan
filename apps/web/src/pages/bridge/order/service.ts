import { request } from '@umijs/max';

export interface OrderItem {
  id: string;
  orderNo: string;
  userAddress: string;
  recipientAddress: string;
  fromChainId: number;
  fromChainName: string;
  toChainId: number;
  toChainName: string;
  fromTokenAddress: string;
  toTokenAddress: string;
  symbol: string;
  amount: string;
  amountDisplay: string;
  fromTxHash: string | null;
  toTxHash: string | null;
  attestationHash: string | null;
  fromDomain: number;
  toDomain: number;
  gasFee: string | null;
  exchangeRate: string | null;
  status: number;
  errorMessage: string | null;
  createTime: string;
  updateTime: string;
}

export interface OrderListResult {
  list: OrderItem[];
  total: number;
  current: number;
  pageSize: number;
}

/** 获取订单列表 GET /api/bridge/admin/orders */
export async function getOrderList(params: {
  page?: number;
  pageSize?: number;
  userAddress?: string;
  status?: number;
}) {
  return request<OrderListResult>('/api/bridge/admin/orders', {
    method: 'GET',
    params,
  });
}
