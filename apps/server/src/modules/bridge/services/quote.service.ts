import { Injectable, BadRequestException } from '@nestjs/common';
import { ChainService } from '../../chain/chain.service';
import { TokenService } from '../../token/token.service';

// Gas费用估算（按链ID）
const GAS_FEE_MAP: Record<string, string> = {
  '1': '2.50',       // Ethereum
  '10': '0.15',      // Optimism
  '42161': '0.10',   // Arbitrum
  '8453': '0.10',    // Base
  '137': '0.05',     // Polygon
  '43114': '0.30',   // Avalanche
};

// Solana Chain ID
const SOLANA_CHAIN_ID = 1399811149;
// Starknet Chain ID
const STARKNET_CHAIN_ID = 1;

@Injectable()
export class QuoteService {
  constructor(
    private chainService: ChainService,
    private tokenService: TokenService,
  ) {}

  /**
   * 获取跨链报价
   */
  async getQuote(fromChainId: number, toChainId: number, amount: string, amountDisplay?: string) {
    // 1. 查询源链和目标链信息
    const fromChain = await this.chainService.findById(fromChainId);
    if (!fromChain) {
      throw new BadRequestException('源链不存在');
    }

    const toChain = await this.chainService.findById(toChainId);
    if (!toChain) {
      throw new BadRequestException('目标链不存在');
    }

    // 2. 校验两条链都有 cctp2 地址
    if (!fromChain.cctp2) {
      throw new BadRequestException('源链未配置CCTP2地址');
    }
    if (!toChain.cctp2) {
      throw new BadRequestException('目标链未配置CCTP2地址');
    }

    // 3. 查询两条链的 USDC Token
    const fromTokens = await this.tokenService.findByChainId(fromChainId);
    const fromUsdc = fromTokens.find(t => t.symbol === 'USDC');
    if (!fromUsdc) {
      throw new BadRequestException('源链未找到USDC代币');
    }

    const toTokens = await this.tokenService.findByChainId(toChainId);
    const toUsdc = toTokens.find(t => t.symbol === 'USDC');
    if (!toUsdc) {
      throw new BadRequestException('目标链未找到USDC代币');
    }

    // 4. 校验 amount > 0 并格式化可读金额
    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      throw new BadRequestException('金额必须大于0');
    }

    // 将最小单位金额转换为可读金额（如 1000000000 → 1000.000000）
    const decimals = fromUsdc.decimals || 6;
    const readableAmount = (amountNum / Math.pow(10, decimals)).toFixed(Math.min(decimals, 6));

    // 5. 计算估算时间
    let estimatedTime = 900; // 默认15分钟（EVM链间）

    const isSolana = fromChainId === SOLANA_CHAIN_ID || toChainId === SOLANA_CHAIN_ID;
    const isStarknet = fromChainId === STARKNET_CHAIN_ID || toChainId === STARKNET_CHAIN_ID;

    if (isStarknet) {
      estimatedTime = 1800; // 30分钟
    } else if (isSolana) {
      estimatedTime = 1200; // 20分钟
    }

    const estimatedTimeDisplay = `约 ${Math.round(estimatedTime / 60)} 分钟`;

    // 6. Gas费用估算
    const gasFeeUsd = GAS_FEE_MAP[String(fromChainId)] || '0.50';

    // 7. 构建报价对象
    return {
      // 扁平化字段（前端直接使用）
      fromChainId: fromChain.chainId,
      toChainId: toChain.chainId,
      fromChainName: fromChain.aliasName,
      toChainName: toChain.aliasName,
      symbol: 'USDC',

      // 嵌套结构（供详细展示）
      fromChain: {
        chainId: fromChain.chainId,
        name: fromChain.name,
        aliasName: fromChain.aliasName,
        icon: fromChain.icon,
        domain: fromChain.domain,
      },
      toChain: {
        chainId: toChain.chainId,
        name: toChain.name,
        aliasName: toChain.aliasName,
        icon: toChain.icon,
        domain: toChain.domain,
      },
      fromToken: {
        address: fromUsdc.address,
        symbol: fromUsdc.symbol,
        decimals: fromUsdc.decimals,
        icon: fromUsdc.icon,
      },
      toToken: {
        address: toUsdc.address,
        symbol: toUsdc.symbol,
        decimals: toUsdc.decimals,
        icon: toUsdc.icon,
      },
      amount,
      amountDisplay: amountDisplay || readableAmount,
      exchangeRate: '1.0000000000',
      estimatedReceiveAmount: amount,
      estimatedReceiveDisplay: amountDisplay || readableAmount,
      estimatedTime,
      estimatedTimeDisplay,
      gasFeeUsd,
      priceImpact: '0.0000',
      steps: [
        {
          step: 1,
          action: 'approve',
          description: '授权 USDC 给 CCTPV2 合约',
          contractAddress: fromChain.depositContract,
          tokenAddress: fromUsdc.address,
        },
        {
          step: 2,
          action: 'burn',
          description: '在源链燃烧 USDC',
          contractAddress: fromChain.depositContract,
          method: 'depositForBurn',
          params: {
            amount,
            destinationDomain: String(toChain.domain),
            burnToken: fromUsdc.address,
            destinationCaller: '0x0000000000000000000000000000000000000000000000000000000000000000',
            maxFee: '500', // 0.0005 USDC（Circle 官方示例值）
            minFinalityThreshold: '1000', // Fast Transfer（≤1000 为 Fast, ≥2000 为 Standard）
          },
        },
        {
          step: 3,
          action: 'attestation',
          description: '等待 Circle 生成跨链证明',
          estimatedWaitSeconds: estimatedTime,
        },
        {
          step: 4,
          action: 'mint',
          description: '在目标链铸造 USDC',
          contractAddress: toChain.cctp2,
        },
      ],
    };
  }
}
