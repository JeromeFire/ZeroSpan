export interface BridgeTransaction {
  id: string;
  fromChainId: number;
  toChainId: number;
  fromToken: string;
  toToken: string;
  amount: string;
  status: BridgeStatus;
  txHash: string;
  createdAt: string;
}

export type BridgeStatus = 'pending' | 'confirming' | 'completed' | 'failed';

export interface BridgeParams {
  fromChainId: number;
  toChainId: number;
  fromTokenAddress: string;
  toTokenAddress: string;
  amount: string;
  recipient?: string;
}
