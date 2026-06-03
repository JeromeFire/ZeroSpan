import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Role } from './entities/role.entity';
import { Menu } from '../menu/entities/menu.entity';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';

@Injectable()
export class RoleService {
  constructor(
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
    @InjectRepository(Menu)
    private menuRepository: Repository<Menu>,
  ) {}

  /**
   * 分页查询角色列表
   */
  async findPaginated(query: { page?: number; pageSize?: number }) {
    const { page = 1, pageSize = 10 } = query;

    const [list, total] = await this.roleRepository.findAndCount({
      relations: ['menus'],
      order: { createTime: 'DESC' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });

    return {
      list: list.map((role) => ({
        roleId: role.roleId,
        roleName: role.roleName,
        roleKey: role.roleKey,
        status: role.status,
        remark: role.remark,
        menuIds: role.menus?.map((m) => m.menuId) || [],
        createTime: role.createTime,
      })),
      total,
    };
  }

  /**
   * 创建角色
   */
  async create(createRoleDto: CreateRoleDto): Promise<Role> {
    // 检查角色标识是否已存在
    const existing = await this.roleRepository.findOne({
      where: { roleKey: createRoleDto.roleKey },
    });
    if (existing) {
      throw new ConflictException('角色标识已存在');
    }

    const role = this.roleRepository.create({
      roleName: createRoleDto.roleName,
      roleKey: createRoleDto.roleKey,
      remark: createRoleDto.remark,
    });

    // 如果有菜单ID，关联菜单
    if (createRoleDto.menuIds?.length) {
      role.menus = await this.menuRepository.findBy({
        menuId: In(createRoleDto.menuIds),
      });
    }

    return this.roleRepository.save(role);
  }

  /**
   * 更新角色
   */
  async update(roleId: number, updateRoleDto: UpdateRoleDto): Promise<Role> {
    const role = await this.roleRepository.findOne({
      where: { roleId },
      relations: ['menus'],
    });
    if (!role) {
      throw new NotFoundException('角色不存在');
    }

    if (updateRoleDto.roleName) role.roleName = updateRoleDto.roleName;
    if (updateRoleDto.roleKey) role.roleKey = updateRoleDto.roleKey;
    if (updateRoleDto.remark !== undefined) role.remark = updateRoleDto.remark;

    if (updateRoleDto.menuIds) {
      role.menus = await this.menuRepository.findBy({
        menuId: In(updateRoleDto.menuIds),
      });
    }

    return this.roleRepository.save(role);
  }

  /**
   * 删除角色
   */
  async delete(roleId: number): Promise<void> {
    const role = await this.roleRepository.findOne({ where: { roleId } });
    if (!role) {
      throw new NotFoundException('角色不存在');
    }
    await this.roleRepository.remove(role);
  }

  /**
   * 获取角色的菜单权限
   */
  async getRoleMenus(roleId: number): Promise<Menu[]> {
    const role = await this.roleRepository.findOne({
      where: { roleId },
      relations: ['menus'],
    });
    if (!role) {
      throw new NotFoundException('角色不存在');
    }
    return role.menus || [];
  }

  /**
   * 分配角色菜单权限
   */
  async assignMenus(roleId: number, menuIds: number[]): Promise<void> {
    const role = await this.roleRepository.findOne({
      where: { roleId },
      relations: ['menus'],
    });
    if (!role) {
      throw new NotFoundException('角色不存在');
    }

    role.menus = await this.menuRepository.findBy({
      menuId: In(menuIds),
    });
    await this.roleRepository.save(role);
  }
}
