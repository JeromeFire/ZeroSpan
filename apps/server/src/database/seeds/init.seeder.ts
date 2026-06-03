import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import * as fs from 'fs';
import * as path from 'path';
import { User } from '../../modules/user/entities/user.entity';
import { Role } from '../../modules/role/entities/role.entity';
import { Menu } from '../../modules/menu/entities/menu.entity';
import { Token } from '../../modules/token/entities/token.entity';
import { Chain } from '../../modules/chain/entities/chain.entity';

/**
 * 确保Bridge菜单存在（用于已有数据时补充新菜单）
 */
async function ensureBridgeMenu(menuRepo: any): Promise<void> {
  const existingBridge = await menuRepo.findOne({
    where: { path: '/bridge' },
  });

  if (existingBridge) {
    console.log('Bridge菜单已存在，跳过');
    return;
  }

  console.log('添加Bridge管理菜单...');

  // Bridge管理目录
  const bridgeMenu = await menuRepo.save({
    menuName: 'Bridge管理',
    parentId: 0,
    orderNum: 3,
    path: '/bridge',
    icon: 'SwapOutlined',
    menuType: 'M',
    status: 1,
  });

  // Bridge子菜单
  const bridgeMenus = await menuRepo.save([
    {
      menuName: 'Token管理',
      parentId: bridgeMenu.menuId,
      orderNum: 1,
      path: '/bridge/token',
      component: '@/pages/bridge/token',
      menuType: 'C',
      permission: 'bridge:token:list',
      status: 1,
    },
    {
      menuName: 'Chain管理',
      parentId: bridgeMenu.menuId,
      orderNum: 2,
      path: '/bridge/chain',
      component: '@/pages/bridge/chain',
      menuType: 'C',
      permission: 'bridge:chain:list',
      status: 1,
    },
  ]);

  // Token管理按钮权限
  await menuRepo.save([
    { menuName: 'Token查询', parentId: bridgeMenus[0].menuId, orderNum: 1, menuType: 'F', permission: 'bridge:token:query', status: 1 },
    { menuName: 'Token新增', parentId: bridgeMenus[0].menuId, orderNum: 2, menuType: 'F', permission: 'bridge:token:add', status: 1 },
    { menuName: 'Token修改', parentId: bridgeMenus[0].menuId, orderNum: 3, menuType: 'F', permission: 'bridge:token:edit', status: 1 },
    { menuName: 'Token删除', parentId: bridgeMenus[0].menuId, orderNum: 4, menuType: 'F', permission: 'bridge:token:remove', status: 1 },
    { menuName: 'Token导入', parentId: bridgeMenus[0].menuId, orderNum: 5, menuType: 'F', permission: 'bridge:token:import', status: 1 },
  ]);

  // Chain管理按钮权限
  await menuRepo.save([
    { menuName: 'Chain查询', parentId: bridgeMenus[1].menuId, orderNum: 1, menuType: 'F', permission: 'bridge:chain:query', status: 1 },
    { menuName: 'Chain新增', parentId: bridgeMenus[1].menuId, orderNum: 2, menuType: 'F', permission: 'bridge:chain:add', status: 1 },
    { menuName: 'Chain修改', parentId: bridgeMenus[1].menuId, orderNum: 3, menuType: 'F', permission: 'bridge:chain:edit', status: 1 },
    { menuName: 'Chain删除', parentId: bridgeMenus[1].menuId, orderNum: 4, menuType: 'F', permission: 'bridge:chain:remove', status: 1 },
    { menuName: 'Chain导入', parentId: bridgeMenus[1].menuId, orderNum: 5, menuType: 'F', permission: 'bridge:chain:import', status: 1 },
  ]);

  // 更新admin角色，添加Bridge菜单权限
  const { Role } = require('../../modules/role/entities/role.entity');
  const roleRepo = menuRepo.manager.getRepository(Role);
  const adminRole = await roleRepo.findOne({
    where: { roleKey: 'admin' },
    relations: ['menus'],
  });

  if (adminRole) {
    const allMenus = await menuRepo.find();
    adminRole.menus = allMenus;
    await roleRepo.save(adminRole);
    console.log('已更新admin角色的Bridge菜单权限');
  }

  console.log('Bridge菜单添加完成！');
}

/**
 * 初始化种子数据
 * 创建默认管理员、角色、菜单、Token、Chain
 */
export async function seed(dataSource: DataSource): Promise<void> {
  const userRepo = dataSource.getRepository(User);
  const roleRepo = dataSource.getRepository(Role);
  const menuRepo = dataSource.getRepository(Menu);
  const tokenRepo = dataSource.getRepository(Token);
  const chainRepo = dataSource.getRepository(Chain);

  // 检查是否已有数据
  const existingAdmin = await userRepo.findOne({
    where: { username: 'admin' },
  });

  // 如果admin已存在，只检查并添加Bridge菜单
  if (existingAdmin) {
    console.log('基础种子数据已存在，检查Bridge菜单...');
    await ensureBridgeMenu(menuRepo);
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

  // 3. Bridge管理菜单
  const bridgeMenu = await menuRepo.save({
    menuName: 'Bridge管理',
    parentId: 0,
    orderNum: 3,
    path: '/bridge',
    icon: 'SwapOutlined',
    menuType: 'M',
    status: 1,
  });

  // Bridge子菜单
  const bridgeMenus = await menuRepo.save([
    {
      menuName: 'Token管理',
      parentId: bridgeMenu.menuId,
      orderNum: 1,
      path: '/bridge/token',
      component: '@/pages/bridge/token',
      menuType: 'C',
      permission: 'bridge:token:list',
      status: 1,
    },
    {
      menuName: 'Chain管理',
      parentId: bridgeMenu.menuId,
      orderNum: 2,
      path: '/bridge/chain',
      component: '@/pages/bridge/chain',
      menuType: 'C',
      permission: 'bridge:chain:list',
      status: 1,
    },
  ]);

  // Token管理按钮权限
  await menuRepo.save([
    {
      menuName: 'Token查询',
      parentId: bridgeMenus[0].menuId,
      orderNum: 1,
      menuType: 'F',
      permission: 'bridge:token:query',
      status: 1,
    },
    {
      menuName: 'Token新增',
      parentId: bridgeMenus[0].menuId,
      orderNum: 2,
      menuType: 'F',
      permission: 'bridge:token:add',
      status: 1,
    },
    {
      menuName: 'Token修改',
      parentId: bridgeMenus[0].menuId,
      orderNum: 3,
      menuType: 'F',
      permission: 'bridge:token:edit',
      status: 1,
    },
    {
      menuName: 'Token删除',
      parentId: bridgeMenus[0].menuId,
      orderNum: 4,
      menuType: 'F',
      permission: 'bridge:token:remove',
      status: 1,
    },
    {
      menuName: 'Token导入',
      parentId: bridgeMenus[0].menuId,
      orderNum: 5,
      menuType: 'F',
      permission: 'bridge:token:import',
      status: 1,
    },
  ]);

  // Chain管理按钮权限
  await menuRepo.save([
    {
      menuName: 'Chain查询',
      parentId: bridgeMenus[1].menuId,
      orderNum: 1,
      menuType: 'F',
      permission: 'bridge:chain:query',
      status: 1,
    },
    {
      menuName: 'Chain新增',
      parentId: bridgeMenus[1].menuId,
      orderNum: 2,
      menuType: 'F',
      permission: 'bridge:chain:add',
      status: 1,
    },
    {
      menuName: 'Chain修改',
      parentId: bridgeMenus[1].menuId,
      orderNum: 3,
      menuType: 'F',
      permission: 'bridge:chain:edit',
      status: 1,
    },
    {
      menuName: 'Chain删除',
      parentId: bridgeMenus[1].menuId,
      orderNum: 4,
      menuType: 'F',
      permission: 'bridge:chain:remove',
      status: 1,
    },
    {
      menuName: 'Chain导入',
      parentId: bridgeMenus[1].menuId,
      orderNum: 5,
      menuType: 'F',
      permission: 'bridge:chain:import',
      status: 1,
    },
  ]);

  // 4. 创建管理员角色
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

  // 5. 创建管理员账号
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

  // 6. 导入 Chain 数据
  const existingChains = await chainRepo.count();
  if (existingChains === 0) {
    const chainsPath = path.join(__dirname, '../../../../../plan/initData/chains.json');
    if (fs.existsSync(chainsPath)) {
      const chainsData = JSON.parse(fs.readFileSync(chainsPath, 'utf-8'));
      if (chainsData.data && Array.isArray(chainsData.data)) {
        for (const item of chainsData.data) {
          const chain = chainRepo.create({
            chainId: item.chainId,
            netCode: item.netCode,
            name: item.name,
            aliasName: item.aliasName,
            icon: item.icon,
            explorer: item.explorer,
            depositContract: item.depositContract,
            cctp1: item.cctp1,
            cctp2: item.cctp2,
            domain: item.domain,
            status: 1,
          });
          await chainRepo.save(chain);
        }
        console.log(`导入 Chain 数据: ${chainsData.data.length} 条`);
      }
    } else {
      console.log('未找到 chains.json，跳过导入');
    }
  } else {
    console.log('Chain 数据已存在，跳过导入');
  }

  // 7. 导入 Token 数据
  const existingTokens = await tokenRepo.count();
  if (existingTokens === 0) {
    const tokensPath = path.join(__dirname, '../../../../../plan/initData/tokens.json');
    if (fs.existsSync(tokensPath)) {
      const tokensData = JSON.parse(fs.readFileSync(tokensPath, 'utf-8'));
      if (tokensData.data && Array.isArray(tokensData.data)) {
        for (const item of tokensData.data) {
          const token = tokenRepo.create({
            chainId: item.chainId,
            chainName: item.chainName,
            symbol: item.symbol,
            aliasName: item.aliasName,
            address: item.address,
            decimals: item.decimal,
            icon: item.icon,
            onChainName: item.onChainName,
            currencyTags: item.currencyTags,
            status: 1,
          });
          await tokenRepo.save(token);
        }
        console.log(`导入 Token 数据: ${tokensData.data.length} 条`);
      }
    } else {
      console.log('未找到 tokens.json，跳过导入');
    }
  } else {
    console.log('Token 数据已存在，跳过导入');
  }

  console.log('种子数据初始化完成！');
  console.log('管理员账号: admin / 123456');
  console.log('普通用户: user / 123456');
}
