import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User } from '../../modules/user/entities/user.entity';
import { Role } from '../../modules/role/entities/role.entity';
import { Menu } from '../../modules/menu/entities/menu.entity';

/**
 * 初始化种子数据
 * 创建默认管理员、角色、菜单
 */
export async function seed(dataSource: DataSource): Promise<void> {
  const userRepo = dataSource.getRepository(User);
  const roleRepo = dataSource.getRepository(Role);
  const menuRepo = dataSource.getRepository(Menu);

  // 检查是否已有数据
  const existingAdmin = await userRepo.findOne({
    where: { username: 'admin' },
  });
  if (existingAdmin) {
    console.log('种子数据已存在，跳过初始化');
    return;
  }

  console.log('开始初始化种子数据...');

  // 1. 创建菜单
  const menus = await menuRepo.save([
    // 仪表盘
    {
      menuName: '仪表盘',
      parentId: 0,
      orderNum: 1,
      path: '/dashboard',
      icon: 'DashboardOutlined',
      menuType: 'M',
      status: 1,
    },
    // 系统管理
    {
      menuName: '系统管理',
      parentId: 0,
      orderNum: 2,
      path: '/system',
      icon: 'SettingOutlined',
      menuType: 'M',
      status: 1,
    },
  ]);

  // 仪表盘子菜单
  await menuRepo.save([
    {
      menuName: '分析页',
      parentId: menus[0].menuId,
      orderNum: 1,
      path: '/dashboard/analysis',
      component: '@/pages/dashboard/analysis',
      menuType: 'C',
      status: 1,
    },
    {
      menuName: '监控页',
      parentId: menus[0].menuId,
      orderNum: 2,
      path: '/dashboard/monitor',
      component: '@/pages/dashboard/monitor',
      menuType: 'C',
      status: 1,
    },
  ]);

  // 系统管理子菜单
  const systemMenus = await menuRepo.save([
    {
      menuName: '用户管理',
      parentId: menus[1].menuId,
      orderNum: 1,
      path: '/system/user',
      component: '@/pages/system/user',
      menuType: 'C',
      permission: 'system:user:list',
      status: 1,
    },
    {
      menuName: '角色管理',
      parentId: menus[1].menuId,
      orderNum: 2,
      path: '/system/role',
      component: '@/pages/system/role',
      menuType: 'C',
      permission: 'system:role:list',
      status: 1,
    },
    {
      menuName: '菜单管理',
      parentId: menus[1].menuId,
      orderNum: 3,
      path: '/system/menu',
      component: '@/pages/system/menu',
      menuType: 'C',
      permission: 'system:menu:list',
      status: 1,
    },
  ]);

  // 用户管理按钮权限
  await menuRepo.save([
    {
      menuName: '用户查询',
      parentId: systemMenus[0].menuId,
      orderNum: 1,
      menuType: 'F',
      permission: 'system:user:query',
      status: 1,
    },
    {
      menuName: '用户新增',
      parentId: systemMenus[0].menuId,
      orderNum: 2,
      menuType: 'F',
      permission: 'system:user:add',
      status: 1,
    },
    {
      menuName: '用户修改',
      parentId: systemMenus[0].menuId,
      orderNum: 3,
      menuType: 'F',
      permission: 'system:user:edit',
      status: 1,
    },
    {
      menuName: '用户删除',
      parentId: systemMenus[0].menuId,
      orderNum: 4,
      menuType: 'F',
      permission: 'system:user:remove',
      status: 1,
    },
  ]);

  // 2. 创建管理员角色
  const allMenus = await menuRepo.find();
  const adminRole = roleRepo.create({
    roleName: '超级管理员',
    roleKey: 'admin',
    status: 1,
    remark: '拥有所有权限',
    menus: allMenus,
  });
  await roleRepo.save(adminRole);

  // 普通用户角色（只有仪表盘权限）
  const dashboardMenus = allMenus.filter(
    (m) => m.path?.startsWith('/dashboard') || m.parentId === menus[0].menuId,
  );
  const userRole = roleRepo.create({
    roleName: '普通用户',
    roleKey: 'user',
    status: 1,
    remark: '基础权限',
    menus: dashboardMenus,
  });
  await roleRepo.save(userRole);

  // 3. 创建管理员账号
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash('123456', salt);

  const admin = userRepo.create({
    username: 'admin',
    password: hashedPassword,
    nickname: '管理员',
    email: 'admin@zerospan.com',
    phone: '13800138000',
    status: 1,
    remark: '系统管理员',
    roles: [adminRole],
  });
  await userRepo.save(admin);

  // 创建普通测试用户
  const testUser = userRepo.create({
    username: 'user',
    password: hashedPassword,
    nickname: '普通用户',
    email: 'user@zerospan.com',
    phone: '13900139000',
    status: 1,
    remark: '测试用户',
    roles: [userRole],
  });
  await userRepo.save(testUser);

  console.log('种子数据初始化完成！');
  console.log('管理员账号: admin / 123456');
  console.log('普通用户: user / 123456');
}
