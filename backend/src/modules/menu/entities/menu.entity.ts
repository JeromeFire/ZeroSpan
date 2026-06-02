import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToMany,
} from 'typeorm';
import { Role } from '../../role/entities/role.entity';

@Entity('sys_menu')
export class Menu {
  @PrimaryGeneratedColumn({ name: 'menu_id', type: 'bigint' })
  menuId: number;

  @Column({ name: 'menu_name', length: 50, comment: '菜单名称' })
  menuName: string;

  @Column({ name: 'parent_id', type: 'bigint', default: 0, comment: '父菜单ID' })
  parentId: number;

  @Column({ name: 'order_num', type: 'int', default: 0, comment: '排序' })
  orderNum: number;

  @Column({ length: 200, nullable: true, comment: '路由路径' })
  path: string;

  @Column({ length: 200, nullable: true, comment: '前端组件路径' })
  component: string;

  @Column({ length: 100, nullable: true, comment: '图标' })
  icon: string;

  @Column({
    name: 'menu_type',
    type: 'char',
    length: 1,
    default: 'M',
    comment: 'M目录 C菜单 F按钮',
  })
  menuType: string;

  @Column({ length: 100, nullable: true, comment: '权限标识' })
  permission: string;

  @Column({ type: 'tinyint', default: 1, comment: '状态(0停用 1正常)' })
  status: number;

  @Column({ length: 500, nullable: true, comment: '备注' })
  remark: string;

  @CreateDateColumn({ name: 'create_time', comment: '创建时间' })
  createTime: Date;

  // 关联：多对多 -> 角色
  @ManyToMany(() => Role, (role) => role.menus)
  roles: Role[];

  // 树形结构子节点（非数据库字段）
  children?: Menu[];
}
