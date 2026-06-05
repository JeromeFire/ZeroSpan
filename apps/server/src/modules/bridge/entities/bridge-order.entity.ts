import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('t_bridge_order')
export class BridgeOrder {
  @PrimaryGeneratedColumn({ name: 'id', type: 'bigint' })
  id: number;

  @Column({ name: 'order_no', length: 64, unique: true, comment: '订单编号' })
  orderNo: string;

  @Column({ name: 'user_address', length: 100, comment: '用户钱包地址' })
  userAddress: string;

  @Column({ name: 'recipient_address', length: 100, comment: '接收者地址' })
  recipientAddress: string;

  @Column({ name: 'from_chain_id', type: 'int', comment: '源链ID' })
  fromChainId: number;

  @Column({ name: 'from_chain_name', length: 100, comment: '源链名称' })
  fromChainName: string;

  @Column({ name: 'to_chain_id', type: 'int', comment: '目标链ID' })
  toChainId: number;

  @Column({ name: 'to_chain_name', length: 100, comment: '目标链名称' })
  toChainName: string;

  @Column({ name: 'from_token_address', length: 100, comment: '源代币地址' })
  fromTokenAddress: string;

  @Column({ name: 'to_token_address', length: 100, comment: '目标代币地址' })
  toTokenAddress: string;

  @Column({ length: 50, comment: '代币符号', default: 'USDC' })
  symbol: string;

  @Column({ type: 'decimal', precision: 36, scale: 18, comment: '跨链金额（最小单位）' })
  amount: string;

  @Column({ name: 'amount_display', type: 'decimal', precision: 20, scale: 6, comment: '人类可读金额' })
  amountDisplay: string;

  @Column({ name: 'from_tx_hash', length: 100, nullable: true, comment: '源链交易哈希' })
  fromTxHash: string;

  @Column({ name: 'to_tx_hash', length: 100, nullable: true, comment: '目标链交易哈希' })
  toTxHash: string;

  @Column({ name: 'attestation_hash', length: 500, nullable: true, comment: '证明哈希' })
  attestationHash: string;

  @Column({ name: 'from_domain', type: 'int', comment: '源链 Circle Domain ID' })
  fromDomain: number;

  @Column({ name: 'to_domain', type: 'int', comment: '目标链 Circle Domain ID' })
  toDomain: number;

  @Column({ name: 'gas_fee', length: 50, nullable: true, comment: 'Gas费用' })
  gasFee: string;

  @Column({ name: 'exchange_rate', type: 'decimal', precision: 20, scale: 10, nullable: true, comment: '汇率' })
  exchangeRate: string;

  @Column({ type: 'tinyint', default: 0, comment: '状态(0=PENDING,1=APPROVED,2=BURNING,3=BURNED,4=ATTESTING,5=MINTED,6=COMPLETED,9=FAILED)' })
  status: number;

  @Column({ name: 'error_message', type: 'text', nullable: true, comment: '错误信息' })
  errorMessage: string;

  @CreateDateColumn({ name: 'create_time', comment: '创建时间' })
  createTime: Date;

  @UpdateDateColumn({ name: 'update_time', comment: '更新时间' })
  updateTime: Date;
}
