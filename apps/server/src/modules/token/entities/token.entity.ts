import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('t_token')
export class Token {
  @PrimaryGeneratedColumn({ name: 'id', type: 'bigint' })
  id: number;

  @Column({ name: 'chain_id', type: 'int', comment: '链ID' })
  chainId: number;

  @Column({ name: 'chain_name', length: 100, comment: '链名称' })
  chainName: string;

  @Column({ length: 50, comment: '代币符号' })
  symbol: string;

  @Column({ name: 'alias_name', length: 50, comment: '别名' })
  aliasName: string;

  @Column({ length: 100, comment: '合约地址' })
  address: string;

  @Column({ type: 'int', comment: '精度' })
  decimals: number;

  @Column({ length: 500, nullable: true, comment: '图标URL' })
  icon: string;

  @Column({ name: 'on_chain_name', length: 100, nullable: true, comment: '链上名称' })
  onChainName: string;

  @Column({
    name: 'currency_tags',
    type: 'json',
    nullable: true,
    comment: '标签数组 [{"tagName":"Gas","tagLogo":"..."}]',
  })
  currencyTags: Array<{ tagName: string; tagLogo: string }>;

  @Column({ type: 'tinyint', default: 1, comment: '状态(0停用 1正常)' })
  status: number;

  @CreateDateColumn({ name: 'create_time', comment: '创建时间' })
  createTime: Date;

  @UpdateDateColumn({ name: 'update_time', comment: '更新时间' })
  updateTime: Date;
}
