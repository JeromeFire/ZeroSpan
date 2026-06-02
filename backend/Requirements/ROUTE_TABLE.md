# ZeroSpan 后端路由表

> 全局前缀：`/api`
>
> 全局守卫：`JwtAuthGuard`（所有接口默认需要 JWT 认证，`@Public()` 标记的接口跳过）

---

## 路由总览

```
/api
├── /login
│   ├── POST  /account              → 登录（公开）
│   └── POST  /outLogin             → 退出登录
│
├── /currentUser
│   └── GET   /                     → 获取当前用户信息
│
├── /user
│   └── /menus
│       └── GET   /                 → 获取当前用户动态菜单
│
├── /system
│   ├── /users
│   │   ├── GET   /                 → 用户列表（分页）
│   │   ├── POST  /                 → 创建用户
│   │   └── /:userid
│   │       ├── PUT    /            → 更新用户
│   │       ├── DELETE /            → 删除用户
│   │       └── /password
│   │           └── PUT  /          → 重置密码
│   │
│   ├── /roles
│   │   ├── GET   /                 → 角色列表（分页）
│   │   ├── POST  /                 → 创建角色
│   │   └── /:roleId
│   │       ├── PUT    /            → 更新角色
│   │       ├── DELETE /            → 删除角色
│   │       └── /menus
│   │           ├── GET  /          → 获取角色菜单权限
│   │           └── PUT  /          → 分配角色菜单权限
│   │
│   └── /menus
│       ├── GET   /                 → 菜单树
│       ├── POST  /                 → 创建菜单
│       └── /:menuId
│           ├── PUT    /            → 更新菜单
│           └── DELETE /            → 删除菜单
│
└── /docs                           → Swagger 文档（自动生成）
```

---

## 路由详情表

| # | 方法 | 完整路径 | Controller | 方法名 | 认证 | 角色 | 模块前缀 |
|---|---|---|---|---|---|---|---|
| 1 | POST | `/api/login/account` | AuthController | login | @Public | — | 无 |
| 2 | POST | `/api/login/outLogin` | AuthController | logout | JWT | — | 无 |
| 3 | GET | `/api/currentUser` | UserController | getCurrentUser | JWT | — | 无 |
| 4 | GET | `/api/system/users` | UserController | getUsers | JWT | admin | 无 |
| 5 | POST | `/api/system/users` | UserController | createUser | JWT | admin | 无 |
| 6 | PUT | `/api/system/users/:userid` | UserController | updateUser | JWT | admin | 无 |
| 7 | DELETE | `/api/system/users/:userid` | UserController | deleteUser | JWT | admin | 无 |
| 8 | PUT | `/api/system/users/:userid/password` | UserController | resetPassword | JWT | admin | 无 |
| 9 | GET | `/api/system/roles` | RoleController | getRoles | JWT | admin | system/roles |
| 10 | POST | `/api/system/roles` | RoleController | createRole | JWT | admin | system/roles |
| 11 | PUT | `/api/system/roles/:roleId` | RoleController | updateRole | JWT | admin | system/roles |
| 12 | DELETE | `/api/system/roles/:roleId` | RoleController | deleteRole | JWT | admin | system/roles |
| 13 | GET | `/api/system/roles/:roleId/menus` | RoleController | getRoleMenus | JWT | admin | system/roles |
| 14 | PUT | `/api/system/roles/:roleId/menus` | RoleController | assignMenus | JWT | admin | system/roles |
| 15 | GET | `/api/user/menus` | MenuController | getUserMenus | JWT | — | 无 |
| 16 | GET | `/api/system/menus` | MenuController | getMenus | JWT | admin | 无 |
| 17 | POST | `/api/system/menus` | MenuController | createMenu | JWT | admin | 无 |
| 18 | PUT | `/api/system/menus/:menuId` | MenuController | updateMenu | JWT | admin | 无 |
| 19 | DELETE | `/api/system/menus/:menuId` | MenuController | deleteMenu | JWT | admin | 无 |

---

## 权限分层

```
┌─────────────────────────────────────────────────────┐
│                    公开接口（无需 Token）              │
│                                                     │
│  POST /api/login/account                            │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│              登录用户接口（需要 Token，不限角色）       │
│                                                     │
│  POST /api/login/outLogin                           │
│  GET  /api/currentUser                              │
│  GET  /api/user/menus                               │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│           管理员接口（需要 Token + admin 角色）        │
│                                                     │
│  /api/system/users        → CRUD + 重置密码          │
│  /api/system/roles        → CRUD + 菜单分配          │
│  /api/system/menus        → CRUD                    │
└─────────────────────────────────────────────────────┘
```

---

## Controller 与模块映射

| Controller | 所属模块 | 装饰器前缀 | 类级别守卫 |
|---|---|---|---|
| AuthController | auth | 无 | 无（方法级别控制） |
| UserController | user | 无 | 无（方法级别控制） |
| RoleController | role | `system/roles` | JwtAuthGuard + RolesGuard(admin) |
| MenuController | menu | 无 | JwtAuthGuard（方法级别加 RolesGuard） |

---

## 路径参数说明

| 参数 | 类型 | 所在路由 | 说明 |
|---|---|---|---|
| `:userid` | number (ParseIntPipe) | `/api/system/users/:userid/*` | 用户ID |
| `:roleId` | number (ParseIntPipe) | `/api/system/roles/:roleId/*` | 角色ID |
| `:menuId` | number (ParseIntPipe) | `/api/system/menus/:menuId` | 菜单ID |

---

## Query 参数说明

### GET /api/system/users

| 参数 | 类型 | 必须 | 默认值 | 说明 |
|---|---|---|---|---|
| page | number | 否 | 1 | 页码 |
| pageSize | number | 否 | 10 | 每页条数 |
| name | string | 否 | — | 按用户名/昵称模糊搜索 |
| status | number | 否 | — | 按状态筛选（0/1） |

### GET /api/system/roles

| 参数 | 类型 | 必须 | 默认值 | 说明 |
|---|---|---|---|---|
| page | number | 否 | 1 | 页码 |
| pageSize | number | 否 | 10 | 每页条数 |
