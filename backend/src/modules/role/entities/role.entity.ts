import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToMany,
  JoinTable,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';
import { Menu } from '../../menu/entities/menu.entity';

@Entity('sys_role')
export class Role {
  @PrimaryGeneratedColumn({ name: 'role_id', type: 'bigint' })
  roleId: number;

  @Column({ name: 'role_name', length: 50, comment: '角色名称' })
  roleName: string;

  @Column({
    name: 'role_key',
    length: 50,
    unique: true,
    comment: '角色标识',
  })
  roleKey: string;

  @Column({ type: 'tinyint', default: 1, comment: '状态(0停用 1正常)' })
  status: number;

  @Column({ length: 500, nullable: true, comment: '备注' })
  remark: string;

  @CreateDateColumn({ name: 'create_time', comment: '创建时间' })
  createTime: Date;

  // 关联：多对多 -> 用户
  @ManyToMany(() => User, (user) => user.roles)
  users: User[];

  // 关联：多对多 -> 菜单
  @ManyToMany(() => Menu, (menu) => menu.roles)
  @JoinTable({
    name: 'sys_role_menu',
    joinColumn: { name: 'role_id' },
    inverseJoinColumn: { name: 'menu_id' },
  })
  menus: Menu[];
}
