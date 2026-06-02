# Ant Design Pro 后端接口对接计划

> 本文档供后端开发人员参考，详细说明前端所需的全部接口规范。
> 前端基于 [Ant Design Pro v6](https://pro.ant.design/) (Umi Max + React 19 + Ant Design 6)

---

## 一、全局约定

### 1.1 基础路径

所有接口统一前缀：`/api`

### 1.2 认证方式

采用 **JWT (JSON Web Token)** 方案：
- 登录成功后后端返回 `token`
- 前端将 `token` 存储在 `localStorage` 中
- 后续所有请求通过 HTTP Header `Authorization: Bearer <token>` 携带
- Token 过期后前端收到 401 响应，自动跳转登录页

### 1.3 统一响应格式

```json
{
  "success": true,          // 必须字段，前端据此判断请求是否成功
  "data": {},               // 业务数据
  "errorCode": "",          // 业务错误码（可选）
  "errorMessage": "",       // 错误描述（可选）
  "showType": 0,            // 错误展示方式（可选，见下方说明）
  "traceId": "",            // 链路追踪ID（可选）
  "host": ""                // 服务器标识（可选）
}
```

**showType 说明：**
| 值 | 含义 | 前端行为 |
|---|---|---|
| 0 | SILENT | 静默处理 |
| 1 | WARN_MESSAGE | 警告提示 |
| 2 | ERROR_MESSAGE | 错误提示 |
| 3 | NOTIFICATION | 通知弹窗 |
| 9 | REDIRECT | 跳转登录页 |

### 1.4 HTTP 状态码约定

| 状态码 | 含义 |
|---|---|
| 200 | 成功 |
| 401 | 未登录/Token过期（前端自动跳转登录） |
| 403 | 无权限 |
| 404 | 资源不存在 |
| 500 | 服务器内部错误 |

---

## 二、认证模块

### 2.1 账号密码登录

```
POST /api/login/account
```

**请求参数：**
```json
{
  "username": "admin",
  "password": "123456"
}
```

**成功响应：**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expireTime": 7200
  }
}
```

**失败响应：**
```json
{
  "success": false,
  "status": "error",
  "errorMessage": "用户名或密码错误"
}
```

### 2.2 手机验证码登录（可选）

```
POST /api/login/mobile
```

**请求参数：**
```json
{
  "mobile": "13800138000",
  "captcha": "1234"
}
```

**响应格式同上。**

### 2.3 发送验证码（可选）

```
GET /api/login/captcha?mobile=13800138000
```

**成功响应：**
```json
{
  "success": true,
  "data": true
}
```

### 2.4 退出登录

```
POST /api/login/outLogin
```

**成功响应：**
```json
{
  "success": true,
  "data": true
}
```

> 后端应同时使当前 token 失效。

---

## 三、用户信息模块

### 3.1 获取当前登录用户信息

```
GET /api/currentUser
```

**请求头：**
```
Authorization: Bearer <token>
```

**成功响应：**
```json
{
  "success": true,
  "data": {
    "userid": "1",
    "name": "张三",
    "avatar": "https://example.com/avatar.jpg",
    "email": "zhangsan@example.com",
    "phone": "13800138000",
    "signature": "个人签名",
    "title": "前端工程师",
    "group": "技术部",
    "tags": [
      { "key": "tag1", "label": "前端" },
      { "key": "tag2", "label": "React" }
    ],
    "notifyCount": 5,
    "unreadCount": 3,
    "access": "admin",
    "permissions": ["user:view", "user:edit", "order:view"]
  }
}
```

**关键字段说明：**

| 字段 | 类型 | 必须 | 说明 |
|---|---|---|---|
| `userid` | string | ✅ | 用户唯一标识 |
| `name` | string | ✅ | 用户名称 |
| `avatar` | string | ❌ | 头像URL |
| `access` | string | ✅ | 用户角色，决定菜单/权限，见下文「权限模型」 |
| `permissions` | string[] | ❌ | 细粒度权限码列表，见下文「权限模型」 |

**失败响应（未登录）：**
```json
{
  "success": false,
  "errorCode": "401",
  "errorMessage": "未登录"
}
```

---

## 四、权限与菜单模型

### 4.1 设计思路

前端支持两种权限控制粒度：

1. **角色级别（粗粒度）**：通过 `access` 字段控制菜单和路由的可见性
2. **权限级别（细粒度）**：通过 `permissions` 数组控制按钮级别的操作权限

### 4.2 角色与菜单的关系

后端在 `GET /api/currentUser` 返回的 `access` 字段决定用户能看到哪些菜单。

**推荐方案：后端返回动态菜单**

新增接口：

```
GET /api/user/menus
```

**请求头：**
```
Authorization: Bearer <token>
```

**成功响应：**
```json
{
  "success": true,
  "data": [
    {
      "path": "/dashboard",
      "name": "仪表盘",
      "icon": "DashboardOutlined",
      "component": "",
      "routes": [
        {
          "path": "/dashboard/analysis",
          "name": "分析页",
          "icon": "",
          "component": "@/pages/dashboard/analysis"
        },
        {
          "path": "/dashboard/monitor",
          "name": "监控页",
          "icon": "",
          "component": "@/pages/dashboard/monitor"
        }
      ]
    },
    {
      "path": "/system",
      "name": "系统管理",
      "icon": "SettingOutlined",
      "component": "",
      "routes": [
        {
          "path": "/system/user",
          "name": "用户管理",
          "icon": "",
          "component": "@/pages/system/user"
        },
        {
          "path": "/system/role",
          "name": "角色管理",
          "icon": "",
          "component": "@/pages/system/role"
        },
        {
          "path": "/system/menu",
          "name": "菜单管理",
          "icon": "",
          "component": "@/pages/system/menu"
        }
      ]
    }
  ]
}
```

**菜单字段说明：**

| 字段 | 类型 | 必须 | 说明 |
|---|---|---|---|
| `path` | string | ✅ | 路由路径 |
| `name` | string | ✅ | 菜单显示名称 |
| `icon` | string | ❌ | 图标名称（Ant Design Icons 组件名） |
| `component` | string | ❌ | 前端组件路径（叶子节点需要） |
| `routes` | array | ❌ | 子菜单 |
| `hideInMenu` | boolean | ❌ | 是否在菜单中隐藏 |
| `access` | string | ❌ | 访问权限标识 |

### 4.3 权限控制方案

**方案 A：简单角色模式（推荐先用这个）**

后端只返回 `access` 字段（如 `"admin"` / `"user"` / `"editor"`），前端根据角色硬编码菜单可见性。

优点：实现简单，前后端改动最小
缺点：新增角色需要改前端代码

**方案 B：动态菜单模式（推荐最终方案）**

后端通过 `GET /api/user/menus` 接口返回当前用户可见的完整菜单树，前端动态渲染。

优点：完全由后端控制，新增角色/菜单无需改前端
缺点：后端需要维护菜单数据

**方案 C：RBAC 权限模型（完整方案）**

后端返回 `permissions` 数组，前端通过权限码控制按钮级操作。

常用权限码示例：
```
user:view      - 查看用户
user:create    - 创建用户
user:edit      - 编辑用户
user:delete    - 删除用户
order:view     - 查看订单
order:export   - 导出订单
system:config  - 系统配置
```

---

## 五、系统管理接口（RBAC 模块）

### 5.1 用户管理

#### 获取用户列表
```
GET /api/system/users?page=1&pageSize=10&name=张三&status=1
```

**响应：**
```json
{
  "success": true,
  "data": {
    "list": [
      {
        "userid": "1",
        "name": "张三",
        "email": "zhangsan@example.com",
        "phone": "13800138000",
        "status": 1,
        "access": "admin",
        "createTime": "2024-01-01 00:00:00"
      }
    ],
    "total": 100,
    "current": 1,
    "pageSize": 10
  }
}
```

#### 创建用户
```
POST /api/system/users
```
```json
{
  "name": "李四",
  "password": "123456",
  "email": "lisi@example.com",
  "phone": "13900139000",
  "access": "user"
}
```

#### 更新用户
```
PUT /api/system/users/:userid
```

#### 删除用户
```
DELETE /api/system/users/:userid
```

#### 重置密码
```
PUT /api/system/users/:userid/password
```
```json
{
  "newPassword": "654321"
}
```

### 5.2 角色管理

#### 获取角色列表
```
GET /api/system/roles?page=1&pageSize=10
```

**响应：**
```json
{
  "success": true,
  "data": {
    "list": [
      {
        "roleId": "1",
        "roleName": "超级管理员",
        "roleKey": "admin",
        "status": 1,
        "remark": "拥有所有权限",
        "menuIds": [1, 2, 3, 4, 5],
        "createTime": "2024-01-01 00:00:00"
      }
    ],
    "total": 5
  }
}
```

#### 创建角色
```
POST /api/system/roles
```
```json
{
  "roleName": "运营人员",
  "roleKey": "operator",
  "menuIds": [1, 2, 6, 7],
  "remark": "运营相关权限"
}
```

#### 更新角色
```
PUT /api/system/roles/:roleId
```

#### 删除角色
```
DELETE /api/system/roles/:roleId
```

#### 获取角色菜单权限
```
GET /api/system/roles/:roleId/menus
```

#### 分配角色菜单权限
```
PUT /api/system/roles/:roleId/menus
```
```json
{
  "menuIds": [1, 2, 3, 6, 7]
}
```

### 5.3 菜单管理

#### 获取菜单树
```
GET /api/system/menus
```

**响应：**
```json
{
  "success": true,
  "data": [
    {
      "menuId": 1,
      "menuName": "系统管理",
      "parentId": 0,
      "orderNum": 1,
      "path": "/system",
      "icon": "SettingOutlined",
      "menuType": "M",
      "status": 1,
      "children": [
        {
          "menuId": 2,
          "menuName": "用户管理",
          "parentId": 1,
          "orderNum": 1,
          "path": "/system/user",
          "component": "@/pages/system/user",
          "menuType": "C",
          "permission": "system:user:list",
          "status": 1
        }
      ]
    }
  ]
}
```

**menuType 说明：**
| 值 | 含义 |
|---|---|
| M | 目录（有子菜单） |
| C | 菜单（叶子节点，对应页面） |
| F | 按钮（权限标识，不显示在菜单） |

#### 创建菜单
```
POST /api/system/menus
```

#### 更新菜单
```
PUT /api/system/menus/:menuId
```

#### 删除菜单
```
DELETE /api/system/menus/:menuId
```

---

## 六、前端需要改动的地方

当后端接口就绪后，前端需要进行以下改动：

### 6.1 请求层改造（`src/requestErrorConfig.ts`）

```diff
- // 删除硬编码的 token=123
- config.params = { ...config.params, token: '123' };

+ // 从 localStorage 读取 token
+ const token = localStorage.getItem('token');
+ if (token) {
+   config.headers['Authorization'] = `Bearer ${token}`;
+ }
```

### 6.2 登录逻辑改造（`src/services/ant-design-pro/api.ts`）

```diff
  export async function login(body: API.LoginParams) {
-   return request('/api/login/account', { method: 'POST', data: body });
+   const res = await request('/api/login/account', { method: 'POST', data: body });
+   if (res.success && res.data?.token) {
+     localStorage.setItem('token', res.data.token);
+   }
+   return res;
  }
```

### 6.3 用户信息改造（`src/app.tsx`）

`getInitialState` 中的 `fetchUserInfo` 需要适配后端返回的用户数据结构。

### 6.4 菜单动态化（如采用方案 B）

修改 `src/app.tsx` 中的 `layout` 配置，将 `menuDataRender` 改为从接口获取菜单数据。

### 6.5 权限定义改造（`src/access.ts`）

```diff
  export default function access(initialState) {
    const { currentUser } = initialState ?? {};
    return {
-     canAdmin: currentUser?.access === 'admin',
+     canAdmin: currentUser?.access === 'admin',
+     canEdit: currentUser?.permissions?.includes('user:edit'),
+     canDelete: currentUser?.permissions?.includes('user:delete'),
+     // ... 根据业务扩展
    };
  }
```

---

## 七、数据库表设计建议

### 7.1 用户表 (sys_user)

| 字段 | 类型 | 说明 |
|---|---|---|
| user_id | bigint | 主键 |
| username | varchar(50) | 登录账号 |
| password | varchar(200) | 密码（BCrypt加密） |
| nickname | varchar(50) | 昵称 |
| email | varchar(100) | 邮箱 |
| phone | varchar(20) | 手机号 |
| avatar | varchar(500) | 头像URL |
| status | tinyint | 状态(0停用 1正常) |
| login_ip | varchar(50) | 最后登录IP |
| login_time | datetime | 最后登录时间 |
| create_time | datetime | 创建时间 |
| update_time | datetime | 更新时间 |
| remark | varchar(500) | 备注 |

### 7.2 角色表 (sys_role)

| 字段 | 类型 | 说明 |
|---|---|---|
| role_id | bigint | 主键 |
| role_name | varchar(50) | 角色名称 |
| role_key | varchar(50) | 角色标识 |
| status | tinyint | 状态 |
| remark | varchar(500) | 备注 |
| create_time | datetime | 创建时间 |

### 7.3 菜单表 (sys_menu)

| 字段 | 类型 | 说明 |
|---|---|---|
| menu_id | bigint | 主键 |
| menu_name | varchar(50) | 菜单名称 |
| parent_id | bigint | 父菜单ID |
| order_num | int | 排序 |
| path | varchar(200) | 路由路径 |
| component | varchar(200) | 前端组件路径 |
| icon | varchar(100) | 图标 |
| menu_type | char(1) | M目录 C菜单 F按钮 |
| permission | varchar(100) | 权限标识 |
| status | tinyint | 状态 |
| create_time | datetime | 创建时间 |

### 7.4 用户角色关联表 (sys_user_role)

| 字段 | 类型 | 说明 |
|---|---|---|
| user_id | bigint | 用户ID |
| role_id | bigint | 角色ID |

### 7.5 角色菜单关联表 (sys_role_menu)

| 字段 | 类型 | 说明 |
|---|---|---|
| role_id | bigint | 角色ID |
| menu_id | bigint | 菜单ID |

---

## 八、接口清单汇总

| 序号 | 接口 | 方法 | 优先级 | 说明 |
|---|---|---|---|---|
| 1 | `/api/login/account` | POST | P0 | 账号密码登录 |
| 2 | `/api/currentUser` | GET | P0 | 获取当前用户信息 |
| 3 | `/api/login/outLogin` | POST | P0 | 退出登录 |
| 4 | `/api/user/menus` | GET | P0 | 获取当前用户菜单（动态菜单方案） |
| 5 | `/api/system/users` | GET | P1 | 用户列表 |
| 6 | `/api/system/users` | POST | P1 | 创建用户 |
| 7 | `/api/system/users/:id` | PUT | P1 | 更新用户 |
| 8 | `/api/system/users/:id` | DELETE | P1 | 删除用户 |
| 9 | `/api/system/roles` | GET | P1 | 角色列表 |
| 10 | `/api/system/roles` | POST | P1 | 创建角色 |
| 11 | `/api/system/roles/:id` | PUT | P1 | 更新角色 |
| 12 | `/api/system/roles/:id` | DELETE | P1 | 删除角色 |
| 13 | `/api/system/menus` | GET | P1 | 菜单树 |
| 14 | `/api/system/menus` | POST | P1 | 创建菜单 |
| 15 | `/api/system/menus/:id` | PUT | P1 | 更新菜单 |
| 16 | `/api/system/menus/:id` | DELETE | P1 | 删除菜单 |
| 17 | `/api/login/captcha` | GET | P2 | 发送验证码 |
| 18 | `/api/login/mobile` | POST | P2 | 手机验证码登录 |

> **P0** = 必须，登录流程核心链路
> **P1** = 重要，系统管理功能
> **P2** = 可选，增强功能

---

## 九、开发建议

1. **先实现 P0 接口**：登录 + 用户信息 + 菜单，前端即可跑通完整流程
2. **统一响应格式**：所有接口都遵循 `success / data / errorMessage` 格式，前端无需特殊处理
3. **Token 刷新机制**：建议 token 有效期设为 2 小时，支持无感刷新（前端在 token 过期前自动续期）
4. **跨域配置**：开发环境前端端口为 8000，后端需配置 CORS 允许该源
5. **接口文档**：建议使用 Swagger/OpenAPI 3.0，前端可通过 `npm run openapi` 自动生成 Service 层代码
