export interface CurrencyTag {
  tagName: string;
  tagLogo: string;
}

export interface Token {
  id: number;
  chainId: number;
  chainName: string;
  symbol: string;
  aliasName: string;
  address: string;
  decimals: number;
  icon: string;
  onChainName: string;
  currencyTags: CurrencyTag[];
}
