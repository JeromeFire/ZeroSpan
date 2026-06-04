import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Token } from './entities/token.entity';
import { CreateTokenDto } from './dto/create-token.dto';
import { UpdateTokenDto } from './dto/update-token.dto';

@Injectable()
export class TokenService {
  constructor(
    @InjectRepository(Token)
    private tokenRepository: Repository<Token>,
  ) {}

  /**
   * 分页查询 Token 列表
   */
  async findPaginated(query: {
    page?: number;
    pageSize?: number;
    symbol?: string;
    chainId?: number;
    status?: number;
  }) {
    const { page = 1, pageSize = 10, symbol, chainId, status } = query;

    const qb = this.tokenRepository.createQueryBuilder('token');

    if (symbol) {
      qb.andWhere('token.symbol LIKE :symbol', { symbol: `%${symbol}%` });
    }

    if (chainId !== undefined) {
      qb.andWhere('token.chainId = :chainId', { chainId });
    }

    if (status !== undefined) {
      qb.andWhere('token.status = :status', { status });
    }

    qb.orderBy('token.id', 'ASC');

    const [list, total] = await qb
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();

    return { list, total, current: page, pageSize };
  }

  /**
   * 查询所有 Token
   */
  async findAll(): Promise<Token[]> {
    return this.tokenRepository.find({ where: { status: 1 }, order: { chainId: 'ASC', id: 'ASC' } });
  }

  /**
   * 根据链ID查询 Token
   */
  async findByChainId(chainId: number): Promise<Token[]> {
    return this.tokenRepository.find({ where: { chainId, status: 1 }, order: { id: 'ASC' } });
  }

  /**
   * 根据代币符号查询 Token
   */
  async findBySymbol(symbol: string): Promise<Token[]> {
    return this.tokenRepository.find({ where: { symbol, status: 1 }, order: { chainId: 'ASC', id: 'ASC' } });
  }

  /**
   * 根据 ID 查询
   */
  async findById(id: number): Promise<Token | null> {
    return this.tokenRepository.findOne({ where: { id } });
  }

  /**
   * 创建 Token
   */
  async create(createTokenDto: CreateTokenDto): Promise<Token> {
    const token = this.tokenRepository.create(createTokenDto);
    return this.tokenRepository.save(token);
  }

  /**
   * 更新 Token
   */
  async update(id: number, updateTokenDto: UpdateTokenDto): Promise<Token> {
    const token = await this.findById(id);
    if (!token) {
      throw new NotFoundException('Token不存在');
    }
    Object.assign(token, updateTokenDto);
    return this.tokenRepository.save(token);
  }

  /**
   * 删除 Token
   */
  async delete(id: number): Promise<void> {
    const token = await this.findById(id);
    if (!token) {
      throw new NotFoundException('Token不存在');
    }
    await this.tokenRepository.remove(token);
  }

  /**
   * 批量导入 Token
   */
  async batchImport(tokens: CreateTokenDto[]): Promise<{ success: number; failed: number }> {
    let success = 0;
    let failed = 0;

    for (const tokenDto of tokens) {
      try {
        const token = this.tokenRepository.create(tokenDto);
        await this.tokenRepository.save(token);
        success++;
      } catch (error) {
        failed++;
        console.error(`导入Token失败: ${tokenDto.symbol}`, error.message);
      }
    }

    return { success, failed };
  }

  /**
   * 获取导入模板
   */
  getTemplate(): Partial<Token>[] {
    return [
      {
        chainId: 1,
        chainName: 'EthereumMainnet',
        symbol: 'ETH',
        aliasName: 'ETH',
        address: '0x0000000000000000000000000000000000000000',
        decimals: 18,
        icon: 'https://example.com/icon.png',
        onChainName: 'ETH',
        currencyTags: [{ tagName: 'Gas', tagLogo: 'https://example.com/tag.png' }],
        status: 1,
      },
    ];
  }
}
