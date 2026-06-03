import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Chain } from './entities/chain.entity';
import { CreateChainDto } from './dto/create-chain.dto';
import { UpdateChainDto } from './dto/update-chain.dto';

@Injectable()
export class ChainService {
  constructor(
    @InjectRepository(Chain)
    private chainRepository: Repository<Chain>,
  ) {}

  /**
   * 分页查询 Chain 列表
   */
  async findPaginated(query: {
    page?: number;
    pageSize?: number;
    name?: string;
    status?: number;
  }) {
    const { page = 1, pageSize = 10, name, status } = query;

    const qb = this.chainRepository.createQueryBuilder('chain');

    if (name) {
      qb.andWhere('(chain.name LIKE :name OR chain.aliasName LIKE :name)', {
        name: `%${name}%`,
      });
    }

    if (status !== undefined) {
      qb.andWhere('chain.status = :status', { status });
    }

    qb.orderBy('chain.chainId', 'ASC');

    const [list, total] = await qb
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();

    return { list, total, current: page, pageSize };
  }

  /**
   * 根据 chainId 查询
   */
  async findById(chainId: number): Promise<Chain | null> {
    return this.chainRepository.findOne({ where: { chainId } });
  }

  /**
   * 查询所有 Chain（不分页）
   */
  async findAll(): Promise<Chain[]> {
    return this.chainRepository.find({ order: { chainId: 'ASC' } });
  }

  /**
   * 创建 Chain
   */
  async create(createChainDto: CreateChainDto): Promise<Chain> {
    const chain = this.chainRepository.create(createChainDto);
    return this.chainRepository.save(chain);
  }

  /**
   * 更新 Chain
   */
  async update(chainId: number, updateChainDto: UpdateChainDto): Promise<Chain> {
    const chain = await this.findById(chainId);
    if (!chain) {
      throw new NotFoundException('Chain不存在');
    }
    Object.assign(chain, updateChainDto);
    return this.chainRepository.save(chain);
  }

  /**
   * 删除 Chain
   */
  async delete(chainId: number): Promise<void> {
    const chain = await this.findById(chainId);
    if (!chain) {
      throw new NotFoundException('Chain不存在');
    }
    await this.chainRepository.remove(chain);
  }

  /**
   * 批量导入 Chain
   */
  async batchImport(chains: CreateChainDto[]): Promise<{ success: number; failed: number }> {
    let success = 0;
    let failed = 0;

    for (const chainDto of chains) {
      try {
        const chain = this.chainRepository.create(chainDto);
        await this.chainRepository.save(chain);
        success++;
      } catch (error) {
        failed++;
        console.error(`导入Chain失败: ${chainDto.name}`, error.message);
      }
    }

    return { success, failed };
  }

  /**
   * 获取导入模板
   */
  getTemplate(): Partial<Chain>[] {
    return [
      {
        chainId: 1,
        netCode: 1,
        name: 'EthereumMainnet',
        aliasName: 'Ethereum',
        icon: 'https://example.com/chain.png',
        explorer: 'https://etherscan.io/',
        depositContract: '0x0000000000000000000000000000000000000000',
        cctp1: '0x0000000000000000000000000000000000000000',
        cctp2: '0x0000000000000000000000000000000000000000',
        domain: 0,
        status: 1,
      },
    ];
  }
}
