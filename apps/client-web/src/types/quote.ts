export interface QuoteStep {
  step: number;
  action: 'approve' | 'burn' | 'attestation' | 'mint';
  description: string;
  contractAddress?: string;
  tokenAddress?: string;
  method?: string;
  params?: Record<string, string>;
  estimatedWaitSeconds?: number;
}

export interface QuoteToken {
  address: string;
  symbol: string;
  decimals: number;
  icon?: string;
}

export interface Quote {
  fromChainId: number;
  toChainId: number;
  fromChainName: string;
  toChainName: string;
  symbol: string;
  amount: string;
  amountDisplay: string;
  exchangeRate: string;
  estimatedReceiveAmount: string;
  estimatedReceiveDisplay: string;
  estimatedTime: number;
  estimatedTimeDisplay: string;
  gasFeeUsd: string;
  priceImpact: string;
  steps: QuoteStep[];
  fromToken: QuoteToken;
  toToken: QuoteToken;
}
