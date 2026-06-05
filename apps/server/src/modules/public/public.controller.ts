import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { ChainService } from '../chain/chain.service';
import { TokenService } from '../token/token.service';
import { QuoteService } from '../bridge/services/quote.service';
import { Public } from '../auth/auth.decorator';

@ApiTags('客户端接口')
@Controller('client')
export class PublicController {
  constructor(
    private chainService: ChainService,
    private tokenService: TokenService,
    private quoteService: QuoteService,
  ) {}

  @Get('chains')
  @Public()
  @ApiOperation({ summary: '获取所有链（客户端用）' })
  async getAllChains() {
    const chains = await this.chainService.findAll();
    return {
      code: 200,
      data: chains,
      message: 'success',
    };
  }

  @Get('tokens')
  @Public()
  @ApiOperation({ summary: '获取所有代币（客户端用）' })
  @ApiQuery({ name: 'chainId', required: false, type: Number, description: '按链ID筛选' })
  @ApiQuery({ name: 'symbol', required: false, type: String, description: '按代币符号筛选' })
  async getAllTokens(
    @Query('chainId') chainId?: number,
    @Query('symbol') symbol?: string,
  ) {
    let tokens;

    if (chainId) {
      tokens = await this.tokenService.findByChainId(chainId);
    } else if (symbol) {
      tokens = await this.tokenService.findBySymbol(symbol);
    } else {
      tokens = await this.tokenService.findAll();
    }

    return {
      code: 200,
      data: tokens,
      message: 'success',
    };
  }

  @Get('quote')
  @Public()
  @ApiOperation({ summary: '获取跨链报价' })
  @ApiQuery({ name: 'fromChainId', required: true, type: Number, description: '源链ID' })
  @ApiQuery({ name: 'toChainId', required: true, type: Number, description: '目标链ID' })
  @ApiQuery({ name: 'amount', required: true, type: String, description: '跨链金额' })
  @ApiQuery({ name: 'amountDisplay', required: false, type: String, description: '显示金额' })
  async getQuote(
    @Query('fromChainId') fromChainId: number,
    @Query('toChainId') toChainId: number,
    @Query('amount') amount: string,
    @Query('amountDisplay') amountDisplay?: string,
  ) {
    const quote = await this.quoteService.getQuote(fromChainId, toChainId, amount, amountDisplay);
    return {
      code: 200,
      data: quote,
      message: 'success',
    };
  }

  @Get('cctp2/chains')
  @Public()
  @ApiOperation({ summary: '获取支持CCTP2的链列表' })
  async getCctp2Chains() {
    const chains = await this.chainService.findAll();
    const cctp2Chains = chains.filter(chain => chain.cctp2);
    return {
      code: 200,
      data: cctp2Chains,
      message: 'success',
    };
  }

  @Get('cctp2/tokens')
  @Public()
  @ApiOperation({ summary: '获取USDC代币列表' })
  @ApiQuery({ name: 'chainId', required: false, type: Number, description: '按链ID筛选' })
  async getCctp2Tokens(@Query('chainId') chainId?: number) {
    let tokens;

    if (chainId) {
      tokens = await this.tokenService.findByChainId(chainId);
    } else {
      tokens = await this.tokenService.findAll();
    }

    // 只返回USDC代币
    const usdcTokens = tokens.filter(token => token.symbol === 'USDC');

    return {
      code: 200,
      data: usdcTokens,
      message: 'success',
    };
  }
}
