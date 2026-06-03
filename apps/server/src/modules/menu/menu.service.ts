import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Menu } from './entities/menu.entity';
import { CreateMenuDto } from './dto/create-menu.dto';
import { UpdateMenuDto } from './dto/update-menu.dto';

@Injectable()
export class MenuService {
  constructor(
    @InjectRepository(Menu)
    private menuRepository: Repository<Menu>,
  ) { }

  /**
   * 获取完整菜单树（系统管理用）
   */
  async getMenuTree(): Promise<Menu[]> {
    const menus = await this.menuRepository.find({
      order: { orderNum: 'ASC', menuId: 'ASC' },
    });
    return this.buildTree(menus, 0);
  }

  /**
   * 根据用户角色获取可见菜单树（前端动态菜单用）
   */
  async getMenusByUserId(userId: number | string): Promise<any[]> {
    const uid = Number(userId);
    const menus = await this.menuRepository
      .createQueryBuilder('menu')
      .innerJoin('menu.roles', 'role')
      .innerJoin('role.users', 'user', 'user.userId = :userId', { userId: uid })
      .where('menu.status = :status', { status: 1 })
      .andWhere('menu.menuType IN (:...types)', { types: ['M', 'C'] })
      .orderBy('menu.orderNum', 'ASC')
      .addOrderBy('menu.menuId', 'ASC')
      .getMany();

    const tree = this.buildTree(menus, 0);
    return this.formatMenuForFrontend(tree);
  }

  /**
   * 创建菜单
   */
  async create(createMenuDto: CreateMenuDto): Promise<Menu> {
    const menu = this.menuRepository.create(createMenuDto);
    return this.menuRepository.save(menu);
  }

  /**
   * 更新菜单
   */
  async update(menuId: number, updateMenuDto: UpdateMenuDto): Promise<Menu> {
    const menu = await this.menuRepository.findOne({ where: { menuId } });
    if (!menu) {
      throw new NotFoundException('菜单不存在');
    }
    Object.assign(menu, updateMenuDto);
    return this.menuRepository.save(menu);
  }

  /**
   * 删除菜单
   */
  async delete(menuId: number): Promise<void> {
    const menu = await this.menuRepository.findOne({ where: { menuId } });
    if (!menu) {
      throw new NotFoundException('菜单不存在');
    }

    // 检查是否有子菜单
    const children = await this.menuRepository.find({
      where: { parentId: menuId },
    });
    if (children.length > 0) {
      throw new NotFoundException('请先删除子菜单');
    }

    await this.menuRepository.remove(menu);
  }

  /**
   * 构建树形结构
   */
  private buildTree(menus: Menu[], parentId: number): Menu[] {
    const pid = Number(parentId);
    return menus
      .filter((menu) => Number(menu.parentId) === pid)
      .map((menu) => ({
        ...menu,
        children: this.buildTree(menus, Number(menu.menuId)),
      }));
  }

  /**
   * 格式化菜单为前端所需格式
   */
  private formatMenuForFrontend(menus: Menu[]): any[] {
    return menus.map((menu) => ({
      path: menu.path,
      name: menu.menuName,
      icon: menu.icon || '',
      component: menu.component || '',
      hideInMenu: menu.status === 0,
      routes: menu.children?.length
        ? this.formatMenuForFrontend(menu.children)
        : undefined,
    }));
  }
}
