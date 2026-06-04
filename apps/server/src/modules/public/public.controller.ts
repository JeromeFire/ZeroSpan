import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { ChainService } from '../chain/chain.service';
import { TokenService } from '../token/token.service';
import { Public } from '../auth/auth.decorator';

@ApiTags('客户端接口')
@Controller('client')
export class PublicController {
  constructor(
    private chainService: ChainService,
    private tokenService: TokenService,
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
}
