import {
  Entity,
  PrimaryColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('t_chain')
export class Chain {
  @PrimaryColumn({ name: 'chain_id', type: 'int', comment: '链ID' })
  chainId: number;

  @Column({ name: 'net_code', type: 'int', comment: '网络编码' })
  netCode: number;

  @Column({ length: 100, comment: '链全名' })
  name: string;

  @Column({ name: 'alias_name', length: 50, comment: '别名' })
  aliasName: string;

  @Column({ length: 500, nullable: true, comment: '图标URL' })
  icon: string;

  @Column({ length: 200, nullable: true, comment: '区块浏览器' })
  explorer: string;

  @Column({ name: 'deposit_contract', length: 100, nullable: true, comment: '存款合约' })
  depositContract: string;

  @Column({ length: 100, nullable: true, comment: 'CCTP1地址' })
  cctp1: string;

  @Column({ length: 100, nullable: true, comment: 'CCTP2地址' })
  cctp2: string;

  @Column({ type: 'int', nullable: true, comment: '域' })
  domain: number;

  @Column({ type: 'tinyint', default: 1, comment: '状态(0停用 1正常)' })
  status: number;

  @CreateDateColumn({ name: 'create_time', comment: '创建时间' })
  createTime: Date;

  @UpdateDateColumn({ name: 'update_time', comment: '更新时间' })
  updateTime: Date;
}
