import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToMany,
  JoinTable,
} from 'typeorm';
import { Role } from '../../role/entities/role.entity';

@Entity('sys_user')
export class User {
  @PrimaryGeneratedColumn({ name: 'user_id', type: 'bigint' })
  userId: number;

  @Column({ length: 50, unique: true, comment: '登录账号' })
  username: string;

  @Column({ length: 200, select: false, comment: '密码(BCrypt)' })
  password: string;

  @Column({ length: 50, nullable: true, comment: '昵称' })
  nickname: string;

  @Column({ length: 100, nullable: true, comment: '邮箱' })
  email: string;

  @Column({ length: 20, nullable: true, comment: '手机号' })
  phone: string;

  @Column({ length: 500, nullable: true, comment: '头像URL' })
  avatar: string;

  @Column({ type: 'tinyint', default: 1, comment: '状态(0停用 1正常)' })
  status: number;

  @Column({
    name: 'login_ip',
    length: 50,
    nullable: true,
    comment: '最后登录IP',
  })
  loginIp: string;

  @Column({
    name: 'login_time',
    type: 'datetime',
    nullable: true,
    comment: '最后登录时间',
  })
  loginTime: Date;

  @CreateDateColumn({ name: 'create_time', comment: '创建时间' })
  createTime: Date;

  @UpdateDateColumn({ name: 'update_time', comment: '更新时间' })
  updateTime: Date;

  @Column({ length: 500, nullable: true, comment: '备注' })
  remark: string;

  // 关联：多对多 -> 角色
  @ManyToMany(() => Role, (role) => role.users)
  @JoinTable({
    name: 'sys_user_role',
    joinColumn: { name: 'user_id' },
    inverseJoinColumn: { name: 'role_id' },
  })
  roles: Role[];
}
