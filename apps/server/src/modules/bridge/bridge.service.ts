import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { BridgeOrder } from './entities/bridge-order.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { QueryOrdersDto } from './dto/query-orders.dto';
import { QueryAdminOrdersDto } from './dto/query-admin-orders.dto';
import { ChainService } from '../chain/chain.service';

// 订单状态映射
const ORDER_STATUS = {
  PENDING: 0,
  APPROVED: 1,
  BURNING: 2,
  BURNED: 3,
  ATTESTING: 4,
  MINTED: 5,
  COMPLETED: 6,
  FAILED: 9,
} as const;

// 事件到状态的映射
const EVENT_STATUS_MAP: Record<string, number> = {
  approved: ORDER_STATUS.APPROVED,
  burn_sent: ORDER_STATUS.BURNING,
  burn_confirmed: ORDER_STATUS.BURNED,
  attestation_received: ORDER_STATUS.ATTESTING,
  mint_sent: ORDER_STATUS.MINTED,
  mint_confirmed: ORDER_STATUS.COMPLETED,
  failed: ORDER_STATUS.FAILED,
};

@Injectable()
export class BridgeService {
  constructor(
    @InjectRepository(BridgeOrder)
    private bridgeOrderRepository: Repository<BridgeOrder>,
    private chainService: ChainService,
  ) {}

  /**
   * 生成订单编号：BR-YYYYMMDD-XXXX
   */
  private async generateOrderNo(): Promise<string> {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const dateStr = `${year}${month}${day}`;
    const prefix = `BR-${dateStr}-`;

    // 查询当日最大编号
    const lastOrder = await this.bridgeOrderRepository
      .createQueryBuilder('order')
      .where('order.orderNo LIKE :prefix', { prefix: `${prefix}%` })
      .orderBy('order.orderNo', 'DESC')
      .getOne();

    let seq = 1;
    if (lastOrder) {
      const lastSeq = parseInt(lastOrder.orderNo.split('-')[2], 10);
      seq = lastSeq + 1;
    }

    return `${prefix}${String(seq).padStart(4, '0')}`;
  }

  /**
   * 创建跨链订单
   */
  async createOrder(createOrderDto: CreateOrderDto): Promise<BridgeOrder> {
    // 查询源链和目标链信息
    const fromChain = await this.chainService.findById(createOrderDto.fromChainId);
    if (!fromChain) {
      throw new BadRequestException('源链不存在');
    }

    const toChain = await this.chainService.findById(createOrderDto.toChainId);
    if (!toChain) {
      throw new BadRequestException('目标链不存在');
    }

    const orderNo = await this.generateOrderNo();

    const order = this.bridgeOrderRepository.create({
      orderNo,
      userAddress: createOrderDto.userAddress,
      recipientAddress: createOrderDto.recipientAddress,
      fromChainId: createOrderDto.fromChainId,
      fromChainName: fromChain.name,
      toChainId: createOrderDto.toChainId,
      toChainName: toChain.name,
      fromTokenAddress: createOrderDto.fromTokenAddress,
      toTokenAddress: createOrderDto.toTokenAddress,
      symbol: 'USDC',
      amount: createOrderDto.amount,
      amountDisplay: createOrderDto.amountDisplay,
      fromDomain: fromChain.domain,
      toDomain: toChain.domain,
      status: ORDER_STATUS.PENDING,
    });

    return this.bridgeOrderRepository.save(order);
  }

  /**
   * 更新订单状态
   */
  async updateOrderStatus(orderNo: string, updateDto: UpdateOrderStatusDto): Promise<BridgeOrder> {
    const order = await this.bridgeOrderRepository.findOne({ where: { orderNo } });
    if (!order) {
      throw new NotFoundException('订单不存在');
    }

    Object.assign(order, updateDto);
    return this.bridgeOrderRepository.save(order);
  }

  /**
   * 处理前端上报的事件
   */
  async handleEvent(
    orderNo: string,
    event: string,
    data: Record<string, any>,
  ): Promise<BridgeOrder> {
    const order = await this.bridgeOrderRepository.findOne({ where: { orderNo } });
    if (!order) {
      throw new NotFoundException('订单不存在');
    }

    const newStatus = EVENT_STATUS_MAP[event];
    if (newStatus === undefined) {
      throw new BadRequestException(`未知事件类型: ${event}`);
    }

    // 更新状态
    order.status = newStatus;

    // 根据事件类型更新相应字段
    if (data.fromTxHash) {
      order.fromTxHash = data.fromTxHash;
    }
    if (data.toTxHash) {
      order.toTxHash = data.toTxHash;
    }
    if (data.attestationHash) {
      order.attestationHash = data.attestationHash;
    }
    if (data.gasFee) {
      order.gasFee = data.gasFee;
    }
    if (event === 'failed' && data.errorMessage) {
      order.errorMessage = data.errorMessage;
    }

    return this.bridgeOrderRepository.save(order);
  }

  /**
   * 查询单个订单
   */
  async getOrder(orderNo: string): Promise<BridgeOrder> {
    const order = await this.bridgeOrderRepository.findOne({ where: { orderNo } });
    if (!order) {
      throw new NotFoundException('订单不存在');
    }
    return order;
  }

  /**
   * 分页查询订单列表（客户端，按 userAddress 过滤）
   */
  async getOrders(query: QueryOrdersDto) {
    const { userAddress, page = 1, pageSize = 10, status } = query;

    const qb = this.bridgeOrderRepository.createQueryBuilder('order');

    qb.where('order.userAddress = :userAddress', { userAddress });

    if (status !== undefined) {
      qb.andWhere('order.status = :status', { status });
    }

    qb.orderBy('order.createTime', 'DESC');

    const [list, total] = await qb
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();

    return { list, total, current: page, pageSize };
  }

  /**
   * 管理后台查询订单列表（不要求 userAddress）
   */
  async getAdminOrders(query: QueryAdminOrdersDto) {
    const { userAddress, page = 1, pageSize = 10, status } = query;

    const qb = this.bridgeOrderRepository.createQueryBuilder('order');

    if (userAddress) {
      qb.andWhere('order.userAddress = :userAddress', { userAddress });
    }

    if (status !== undefined) {
      qb.andWhere('order.status = :status', { status });
    }

    qb.orderBy('order.createTime', 'DESC');

    const [list, total] = await qb
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();

    return { list, total, current: page, pageSize };
  }
}
