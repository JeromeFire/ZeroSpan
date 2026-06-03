# 前后端联调实施计划：登录 + 动态路由 + 权限渲染

> 创建日期：2026-06-03
> 目标：打通前后端登录流程，实现动态菜单渲染和基于权限码的访问控制

---

## 一、背景与现状分析

### 1.1 后端现状（NestJS）

后端已实现完整的 RBAC 模块，包含以下核心接口：

| 接口 | 方法 | 说明 | 状态 |
|------|------|------|------|
| `/api/login/account` | POST | 用户名密码登录，返回 JWT token | ✅ 已实现（密码校验被注释） |
| `/api/currentUser` | GET | 获取当前用户信息（含 access 和 permissions） | ✅ 已实现 |
| `/api/user/menus` | GET | 获取当前用户可见菜单树 | ✅ 已实现 |
| `/api/login/outLogin` | POST | 登出（客户端清除 token） | ✅ 已实现 |

**数据库关系：**
```
sys_user →(M:N)→ sys_role →(M:N)→ sys_menu
```

**种子数据（已编写但未启用）：**
- 用户：`admin/123456`（超级管理员）、`user/123456`（普通用户）
- 角色：`admin`（所有菜单）、`user`（仅仪表盘菜单）
- 菜单：仪表盘（分析页、监控页）、系统管理（用户管理、角色管理、菜单管理）+ 按钮级权限码

**存在的问题：**
1. `auth.service.ts` 第 28-30 行 `bcrypt.compare` 被注释，任何密码都能登录
2. `app.module.ts` 中 `onModuleInit` 的 `seed()` 调用被注释，种子数据不会自动创建
3. 无权限码级别的 Guard（仅有角色级别的 `RolesGuard`）

### 1.2 前端现状（UmiJS + Ant Design Pro）

| 模块 | 文件 | 状态 |
|------|------|------|
| 登录页 | `src/pages/user/login/index.tsx` | ✅ 已实现，调用 `POST /api/login/account` |
| Token 管理 | `src/services/ant-design-pro/api.ts` | ✅ 存入 localStorage，请求拦截器自动附加 |
| 用户信息 | `src/app.tsx` getInitialState | ✅ 调用 `GET /api/currentUser` |
| 权限控制 | `src/access.ts` | ⚠️ 仅检查 `canAdmin`，未使用 permissions 数组 |
| 路由定义 | `config/routes.ts` | ⚠️ 完全静态，未从后端动态获取 |
| 侧边栏 | ProLayout（自动生成） | ⚠️ 基于静态 routes 渲染 |

**存在的问题：**
1. 路由完全静态定义，不同角色看到相同的菜单
2. `permissions` 字段在类型中定义但从未使用
3. 无动态菜单加载机制
4. 无按钮级权限控制

### 1.3 设计决策：为什么不使用 `patchRoutes`

UmiJS 的 `patchRoutes` 运行时 API 在 `umi.ts` 中执行，**早于** `getInitialState`（后者在 React 组件树内通过 `useEffect` 触发）。这意味着在 `patchRoutes` 中无法访问用户状态。

**解决方案：** 保持所有可能的路由在 `config/routes.ts` 中静态定义（确保 webpack 代码分割正常工作），在 `layout` 运行时配置中使用 `menuDataRender` 回调，它在 React 组件树内执行，可以访问 `initialState`。

---

## 二、实施步骤

### 第一步：后端修复

#### 1.1 启用密码校验

**文件：** `backend/src/modules/auth/auth.service.ts`

**当前代码（第 28-30 行，被注释）：**
```typescript
// const isPasswordValid = await bcrypt.compare(password, user.password);
// if (!isPasswordValid) {
//   throw new UnauthorizedException('用户名或密码错误');
// }
```

**修改为：**
```typescript
const isPasswordValid = await bcrypt.compare(password, user.password);
if (!isPasswordValid) {
  throw new UnauthorizedException('用户名或密码错误');
}
```

**影响：** 启用后，错误密码将返回 401 错误，前端登录页会显示错误提示。

#### 1.2 启用种子数据

**文件：** `backend/src/app.module.ts`

**当前代码（第 62-67 行，被注释）：**
```typescript
// async onModuleInit() {
//   try {
//     await seed(this.dataSource);
//   } catch (error) {
//     console.error('种子数据初始化失败:', error.message);
//   }
// }
```

**修改为：**
```typescript
async onModuleInit() {
  try {
    await seed(this.dataSource);
  } catch (error) {
    console.error('种子数据初始化失败:', error.message);
  }
}
```

**影响：** 首次启动时自动创建 admin/user 账号、角色和菜单数据。种子脚本有幂等保护（检查 admin 是否存在），不会重复创建。

#### 1.3 验证后端接口

启动后端后，用 curl 验证三个核心接口：

```bash
# 1. 登录获取 token
curl -X POST http://localhost:3000/api/login/account \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"123456"}'
# 预期返回: {"success":true,"data":{"token":"eyJ...","expireTime":7200},"traceId":"..."}

# 2. 获取当前用户信息（用上一步的 token）
curl http://localhost:3000/api/currentUser \
  -H "Authorization: Bearer <token>"
# 预期返回: {"success":true,"data":{"userid":"1","name":"管理员","access":"admin","permissions":["system:user:query","system:user:add",...],...}}

# 3. 获取用户菜单
curl http://localhost:3000/api/user/menus \
  -H "Authorization: Bearer <token>"
# 预期返回: {"success":true,"data":[{"path":"/dashboard","name":"仪表盘","icon":"DashboardOutlined","routes":[...],...},{"path":"/system","name":"系统管理",...}]}
```

---

### 第二步：前端 API 层扩展

#### 2.1 添加 MenuItem 类型定义

**文件：** `admin-frontend/src/services/ant-design-pro/typings.d.ts`

在 `API` 命名空间内添加：

```typescript
/** 后端菜单项 */
type MenuItem = {
  path?: string;
  name?: string;
  icon?: string;
  component?: string;
  hideInMenu?: boolean;
  routes?: MenuItem[];
};
```

**说明：** 该类型与后端 `MenuService.formatMenuForFrontend()` 返回的结构完全一致。

#### 2.2 添加菜单接口函数

**文件：** `admin-frontend/src/services/ant-design-pro/api.ts`

在文件末尾添加：

```typescript
/** 获取当前用户可见菜单 */
export async function fetchUserMenus(options?: { [key: string]: any }) {
  return request<{
    success: boolean;
    data: API.MenuItem[];
  }>('/api/user/menus', {
    method: 'GET',
    ...(options || {}),
  });
}
```

**说明：** `skipErrorHandler: true` 参数可在调用时传入，用于静默处理错误（如未登录时菜单获取失败不应弹出错误提示）。

---

### 第三步：前端核心改造 — app.tsx

这是最关键的改动，涉及两个运行时函数：`getInitialState` 和 `layout`。

#### 3.1 修改 getInitialState — 并行获取用户信息和菜单

**文件：** `admin-frontend/src/app.tsx`

**新增导入：**
```typescript
import { currentUser as queryCurrentUser, fetchUserMenus } from '@/services/ant-design-pro/api';
import * as AntIcons from '@ant-design/icons';
```

**修改 getInitialState 返回类型：**
```typescript
export async function getInitialState(): Promise<{
  settings?: Partial<LayoutSettings>;
  currentUser?: API.CurrentUser;
  menus?: API.MenuItem[];           // 新增：后端菜单树
  loading?: boolean;
  fetchUserInfo?: () => Promise<API.CurrentUser | undefined>;
  settingDrawerOpen?: boolean;
}> {
```

**修改初始化逻辑（并行获取用户信息和菜单）：**
```typescript
const fetchUserInfo = async () => {
  try {
    const msg = await queryCurrentUser({ skipErrorHandler: true });
    return msg.data;
  } catch (error) {
    history.push(loginPath);
  }
  return undefined;
};

// 在非登录页面时，并行获取用户信息和菜单
if (![loginPath, '/user/register', '/user/register-result'].includes(location.pathname)) {
  const [userInfo, menuRes] = await Promise.all([
    fetchUserInfo(),
    fetchUserMenus({ skipErrorHandler: true }).catch(() => ({ data: [] })),
  ]);
  return {
    fetchUserInfo,
    currentUser: userInfo,
    menus: menuRes?.data || [],
    settings: defaultSettings as Partial<LayoutSettings>,
    settingDrawerOpen: false,
  };
}
```

**关键点：**
- 使用 `Promise.all` 并行请求，减少页面加载时间
- 菜单获取失败时降级为空数组，不影响基本功能
- `skipErrorHandler: true` 防止未登录时弹出错误提示

#### 3.2 修改 layout 配置 — 使用后端菜单驱动侧边栏

**文件：** `admin-frontend/src/app.tsx`

**图标解析工具函数：**
```typescript
/** 将后端图标名称转换为 React 组件 */
const renderIcon = (iconName?: string) => {
  if (!iconName) return undefined;
  const IconComponent = (AntIcons as any)[iconName];
  if (!IconComponent) return undefined;
  return React.createElement(IconComponent);
};
```

**菜单树转换函数：**
```typescript
/** 将后端菜单树转换为 ProLayout 格式 */
const convertMenusToProLayout = (menus: API.MenuItem[]): any[] => {
  return menus
    .filter((item) => !item.hideInMenu)
    .map((item) => ({
      path: item.path,
      name: item.name,
      icon: renderIcon(item.icon),
      routes: item.routes?.length ? convertMenusToProLayout(item.routes) : undefined,
    }));
};
```

**layout 配置修改：**
```typescript
export const layout: RunTimeLayoutConfig = ({ initialState }) => {
  return {
    avatarProps: {
      src: initialState?.currentUser?.avatar,
      title: initialState?.currentUser?.name,
      render: (_: any, dom: any) => <AvatarDropdown>{dom}</AvatarDropdown>,
    },
    waterMarkProps: {
      content: initialState?.currentUser?.name,
    },
    footerRender: () => <Footer />,
    onPageChange: () => {
      const { location } = history;
      if (!initialState?.currentUser && location.pathname !== loginPath) {
        history.push(loginPath);
      }
    },
    // 核心改动：使用后端菜单数据渲染侧边栏
    menuDataRender: () => {
      if (!initialState?.menus?.length) return [];
      return convertMenusToProLayout(initialState.menus);
    },
    // ... 其他配置保持不变
    links: isDev ? [<OpenAPI key="openapi" />] : [],
    menuHeaderRender: undefined,
  };
};
```

**效果：**
- 侧边栏完全由后端菜单数据驱动
- admin 用户看到：仪表盘（分析页、监控页）+ 系统管理（用户管理、角色管理、菜单管理）
- user 用户看到：仪表盘（分析页、监控页）
- 菜单名称、图标、层级关系均由后端控制

---

### 第四步：权限系统增强

#### 4.1 重写 access.ts — 动态权限 map

**文件：** `admin-frontend/src/access.ts`

**完整替换为：**
```typescript
export default function access(initialState: { currentUser?: API.CurrentUser } | undefined) {
  const { currentUser } = initialState ?? {};
  const permissions = currentUser?.permissions || [];

  // 构建权限 map
  const accessMap: Record<string, boolean> = {
    // 保留原有的角色级权限（向后兼容）
    canAdmin: currentUser?.access === 'admin',
  };

  // 添加后端返回的所有权限码
  permissions.forEach((perm) => {
    accessMap[perm] = true;
  });

  return accessMap;
}
```

**效果：**
- `access.canAdmin` — 原有的管理员判断，保持兼容
- `access['system:user:list']` — 用户管理查看权限
- `access['system:user:add']` — 用户管理新增权限
- `access['system:user:edit']` — 用户管理编辑权限
- `access['system:user:remove']` — 用户管理删除权限
- 其他权限码同理

#### 4.2 路由级权限控制

**文件：** `admin-frontend/config/routes.ts`

**添加系统管理路由：**
```typescript
{
  path: '/system',
  name: 'system',
  icon: 'setting',
  routes: [
    {
      path: '/system',
      redirect: '/system/user',
    },
    {
      path: '/system/user',
      name: 'user',
      component: './system/user',
      access: 'system:user:list',    // 需要此权限码才能访问
    },
    {
      path: '/system/role',
      name: 'role',
      component: './system/role',
      access: 'system:role:list',
    },
    {
      path: '/system/menu',
      name: 'menu',
      component: './system/menu',
      access: 'system:menu:list',
    },
  ],
},
```

**工作机制：**
1. UmiJS 的 `plugin-access` 在路由渲染前检查 `access` 属性
2. 如果 `accessMap[route.access]` 为 `false` 或 `undefined`，标记 `route.unaccessible = true`
3. ProLayout 的 `Exception` 组件检测到 `unaccessible` 后渲染 403 页面
4. 无权限的菜单项自动从侧边栏隐藏

#### 4.3 按钮级权限控制

在页面组件中使用 `<Access>` 组件和 `useAccess` hook：

```tsx
import { Access, useAccess } from '@umijs/max';
import { Button, Space } from 'antd';

const UserManagement: React.FC = () => {
  const access = useAccess();

  return (
    <div>
      <Space>
        {/* 仅管理员可见的新增按钮 */}
        <Access accessible={access['system:user:add']} fallback={null}>
          <Button type="primary">新增用户</Button>
        </Access>

        {/* 仅管理员可见的编辑按钮 */}
        <Access accessible={access['system:user:edit']} fallback={null}>
          <Button>编辑</Button>
        </Access>

        {/* 仅管理员可见的删除按钮 */}
        <Access accessible={access['system:user:remove']} fallback={null}>
          <Button danger>删除</Button>
        </Access>
      </Space>

      {/* 用户列表表格 */}
      {/* ... */}
    </div>
  );
};

export default UserManagement;
```

---

### 第五步：系统管理占位页面

#### 5.1 创建页面文件

**用户管理页：** `admin-frontend/src/pages/system/user/index.tsx`
```tsx
import React from 'react';
import { Access, useAccess } from '@umijs/max';
import { Button, Card, Space, Typography } from 'antd';

const { Title } = Typography;

const UserManagement: React.FC = () => {
  const access = useAccess();

  return (
    <Card>
      <Title level={4}>用户管理</Title>
      <Space>
        <Access accessible={access['system:user:add']} fallback={null}>
          <Button type="primary">新增用户</Button>
        </Access>
        <Access accessible={access['system:user:edit']} fallback={null}>
          <Button>编辑</Button>
        </Access>
        <Access accessible={access['system:user:remove']} fallback={null}>
          <Button danger>删除</Button>
        </Access>
      </Space>
      <p style={{ marginTop: 16, color: '#999' }}>用户列表功能开发中...</p>
    </Card>
  );
};

export default UserManagement;
```

**角色管理页：** `admin-frontend/src/pages/system/role/index.tsx`
```tsx
import React from 'react';
import { Card, Typography } from 'antd';

const { Title } = Typography;

const RoleManagement: React.FC = () => {
  return (
    <Card>
      <Title level={4}>角色管理</Title>
      <p style={{ color: '#999' }}>角色管理功能开发中...</p>
    </Card>
  );
};

export default RoleManagement;
```

**菜单管理页：** `admin-frontend/src/pages/system/menu/index.tsx`
```tsx
import React from 'react';
import { Card, Typography } from 'antd';

const { Title } = Typography;

const MenuManagement: React.FC = () => {
  return (
    <Card>
      <Title level={4}>菜单管理</Title>
      <p style={{ color: '#999' }}>菜单管理功能开发中...</p>
    </Card>
  );
};

export default MenuManagement;
```

#### 5.2 添加路由配置

**文件：** `admin-frontend/config/routes.ts`

在现有路由数组中添加（放在 `dashboard` 路由组之后）：

```typescript
{
  path: '/system',
  name: 'system',
  icon: 'setting',
  routes: [
    {
      path: '/system',
      redirect: '/system/user',
    },
    {
      path: '/system/user',
      name: 'user',
      component: './system/user',
      access: 'system:user:list',
    },
    {
      path: '/system/role',
      name: 'role',
      component: './system/role',
      access: 'system:role:list',
    },
    {
      path: '/system/menu',
      name: 'menu',
      component: './system/menu',
      access: 'system:menu:list',
    },
  ],
},
```

---

## 三、文件变更清单

| 序号 | 文件路径 | 操作 | 说明 |
|------|----------|------|------|
| 1 | `backend/src/modules/auth/auth.service.ts` | 取消注释 | 启用 bcrypt 密码校验（第 28-30 行） |
| 2 | `backend/src/app.module.ts` | 取消注释 | 启用种子数据初始化（onModuleInit） |
| 3 | `admin-frontend/src/services/ant-design-pro/typings.d.ts` | 新增类型 | `API.MenuItem` 类型定义 |
| 4 | `admin-frontend/src/services/ant-design-pro/api.ts` | 新增函数 | `fetchUserMenus()` 菜单接口 |
| 5 | `admin-frontend/src/app.tsx` | 修改 | 并行获取菜单 + `menuDataRender` 渲染侧边栏 |
| 6 | `admin-frontend/src/access.ts` | 重写 | 动态权限 map（权限码 + canAdmin） |
| 7 | `admin-frontend/config/routes.ts` | 新增路由 | 系统管理路由组 + `access` 属性 |
| 8 | `admin-frontend/src/pages/system/user/index.tsx` | 新建 | 用户管理占位页（含按钮级权限示例） |
| 9 | `admin-frontend/src/pages/system/role/index.tsx` | 新建 | 角色管理占位页 |
| 10 | `admin-frontend/src/pages/system/menu/index.tsx` | 新建 | 菜单管理占位页 |

---

## 四、数据流图

```
┌─────────────────────────────────────────────────────────────────┐
│                        前端 (UmiJS + Ant Design Pro)            │
│                                                                 │
│  ┌──────────┐    ┌──────────────┐    ┌────────────────────┐    │
│  │ 登录页   │───>│ POST /login  │───>│ localStorage 存 token │    │
│  │ /user/login│    │ /account    │    └────────────────────┘    │
│  └──────────┘    └──────────────┘                               │
│       │                                                         │
│       v                                                         │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ getInitialState() — 并行请求                              │  │
│  │   ├─ GET /api/currentUser  → currentUser (含 access,     │  │
│  │   │                         permissions 数组)              │  │
│  │   └─ GET /api/user/menus   → menus (菜单树)              │  │
│  └──────────────────────────────────────────────────────────┘  │
│       │                                                         │
│       v                                                         │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ access.ts — 构建权限 map                                  │  │
│  │   { canAdmin: true, 'system:user:list': true, ... }      │  │
│  └──────────────────────────────────────────────────────────┘  │
│       │                                                         │
│       v                                                         │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ layout.menuDataRender() — 渲染侧边栏                     │  │
│  │   menus → ProLayout 格式 → 带图标的菜单树                 │  │
│  └──────────────────────────────────────────────────────────┘  │
│       │                                                         │
│       v                                                         │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ 路由访问控制                                              │  │
│  │   routes.ts 中的 access 属性 → plugin-access 检查         │  │
│  │   无权限 → 403 页面 / 菜单隐藏                            │  │
│  └──────────────────────────────────────────────────────────┘  │
│       │                                                         │
│       v                                                         │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ 按钮级权限控制                                            │  │
│  │   <Access accessible={access['system:user:add']}>        │  │
│  │   无权限 → 按钮不渲染（fallback={null}）                   │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                        后端 (NestJS)                            │
│                                                                 │
│  ┌──────────┐    ┌──────────────┐    ┌────────────────────┐    │
│  │ AuthModule│───>│ JWT 签发     │───>│ JwtAuthGuard 校验  │    │
│  │ 登录验证  │    │ {sub, username│    │ @Public() 跳过     │    │
│  │ bcrypt    │    │  roles[]}    │    └────────────────────┘    │
│  └──────────┘    └──────────────┘                               │
│                                                                 │
│  ┌──────────┐    ┌──────────────┐    ┌────────────────────┐    │
│  │UserModule│───>│GET /currentUser│──>│ 返回 access +      │    │
│  │          │    │              │    │ permissions 数组    │    │
│  └──────────┘    └──────────────┘    └────────────────────┘    │
│                                                                 │
│  ┌──────────┐    ┌──────────────┐    ┌────────────────────┐    │
│  │MenuModule│───>│GET /user/menus│──>│ 按角色过滤菜单树   │    │
│  │          │    │              │    │ 仅返回 M/C 类型     │    │
│  └──────────┘    └──────────────┘    └────────────────────┘    │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ RBAC 关系                                                 │  │
│  │   sys_user → sys_user_role → sys_role → sys_role_menu    │  │
│  │                                        → sys_menu         │  │
│  │   (menuType: M=目录, C=页面, F=按钮权限)                  │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 五、验证方案

### 5.1 后端验证

```bash
# 启动后端
cd backend && npm run start:dev

# 预期日志：
# [NestApplication] Nest application successfully started
# 管理员账号: admin / 123456
# 普通用户账号: user / 123456
```

### 5.2 前端验证

```bash
# 启动前端
cd admin-frontend && npm run dev

# 预期：编译成功，访问 http://localhost:8000
```

### 5.3 功能验证清单

| 序号 | 测试场景 | 操作 | 预期结果 |
|------|----------|------|----------|
| 1 | 登录成功 | 输入 admin / 123456，点击登录 | 跳转到仪表盘，header 显示管理员信息 |
| 2 | 登录失败 | 输入 admin / wrong，点击登录 | 显示"用户名或密码错误"提示 |
| 3 | admin 菜单 | 登录后查看侧边栏 | 显示：仪表盘（分析页、监控页）+ 系统管理（用户管理、角色管理、菜单管理） |
| 4 | user 菜单 | 退出后用 user / 123456 登录 | 侧边栏仅显示：仪表盘（分析页、监控页） |
| 5 | 路由权限 | user 直接访问 /system/user | 显示 403 无权限页面 |
| 6 | 按钮权限 | admin 访问 /system/user | 显示新增、编辑、删除按钮 |
| 7 | Token 过期 | 手动删除 localStorage 中的 token，刷新页面 | 跳转到登录页 |
| 8 | 登出 | 点击右上角头像 → 退出登录 | 跳转到登录页，token 被清除 |

### 5.4 API 接口验证

```bash
# 登录
TOKEN=$(curl -s -X POST http://localhost:3000/api/login/account \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"123456"}' | jq -r '.data.token')

# 获取用户信息
curl -s http://localhost:3000/api/currentUser \
  -H "Authorization: Bearer $TOKEN" | jq '.data | {access, permissions}'

# 预期输出：
# {
#   "access": "admin",
#   "permissions": ["system:user:query", "system:user:add", "system:user:edit", "system:user:remove"]
# }

# 获取菜单
curl -s http://localhost:3000/api/user/menus \
  -H "Authorization: Bearer $TOKEN" | jq '.data | length'

# 预期输出：2（仪表盘 + 系统管理两个顶级菜单）
```

---

## 六、风险与注意事项

### 6.1 图标解析
- 后端种子数据中的图标名称（如 `DashboardOutlined`）必须与 `@ant-design/icons` 包中的导出名完全一致
- 如果图标名称不匹配，`renderIcon` 函数会返回 `undefined`，菜单项将不显示图标（不会报错）

### 6.2 菜单路径匹配
- 后端菜单的 `path` 字段必须与前端 `config/routes.ts` 中的路由 `path` 完全一致
- 种子数据已预设了匹配的路径（如 `/dashboard/analysis`、`/system/user`）

### 6.3 组件路径映射
- 后端菜单的 `component` 字段（如 `@/pages/system/user`）仅用于前端参考，**不会**被动态加载
- 实际的组件加载由 `config/routes.ts` 中的 `component` 属性控制（通过 webpack 的 `import()` 实现代码分割）
- 这是设计决策：保持静态路由定义以确保构建优化，仅动态控制菜单可见性

### 6.4 种子数据幂等性
- 种子脚本检查 `admin` 用户是否存在，存在则跳过
- 如果需要重新初始化数据，需先清空数据库或删除 `sys_user` 表中的 admin 记录

### 6.5 Token 安全
- 当前 Token 存储在 localStorage，存在 XSS 风险
- 后续可考虑改用 httpOnly cookie 或增加 refresh token 机制
- 当前阶段保持 localStorage 方案以匹配 Ant Design Pro 的标准实现

---

## 七、后续迭代方向

| 优先级 | 功能 | 说明 |
|--------|------|------|
| P1 | 系统管理页面完整实现 | 用户/角色/菜单的 CRUD 表格 |
| P1 | 用户角色分配 | CreateUserDto 添加 roleIds 字段 |
| P2 | 细粒度权限 Guard | 后端实现 PermissionGuard，校验 permissions 数组 |
| P2 | Token 刷新机制 | 401 时自动刷新 token，避免频繁重新登录 |
| P3 | 操作审计日志 | 记录用户操作历史 |
| P3 | 短信验证码登录 | 实现 `/api/login/captcha` 和 `/api/login/mobile` |
