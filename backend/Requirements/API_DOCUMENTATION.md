# ZeroSpan 后端 API 接口文档

> 基于 NestJS + TypeORM + JWT + RBAC 的后端接口完整文档
>
> Swagger 在线文档：启动服务后访问 `http://localhost:3000/api/docs`

---

## 全局约定

### 基础路径

所有接口统一前缀：`/api`

### 认证方式

采用 JWT (JSON Web Token) 方案：

- 登录成功后后端返回 `token`
- 前端将 `token` 存储在 `localStorage` 中
- 后续所有请求通过 HTTP Header `Authorization: Bearer <token>` 携带
- Token 过期后前端收到 401 响应，自动跳转登录页

### 统一响应格式

所有接口返回统一的 `ApiResponse<T>` 结构：

```json
{
  "success": true,
  "data": {},
  "errorCode": "",
  "errorMessage": "",
  "showType": 0,
  "traceId": "",
  "host": ""
}
```

| 字段 | 类型 | 说明 |
|---|---|---|
| `success` | boolean | 必须字段，前端据此判断请求是否成功 |
| `data` | any | 业务数据 |
| `errorCode` | string | 业务错误码（可选） |
| `errorMessage` | string | 错误描述（可选） |
| `showType` | number | 错误展示方式（可选） |
| `traceId` | string | 链路追踪ID（可选） |
| `host` | string | 服务器标识（可选） |

**showType 说明：**

| 值 | 含义 | 前端行为 |
|---|---|---|
| 0 | SILENT | 静默处理 |
| 1 | WARN_MESSAGE | 警告提示 |
| 2 | ERROR_MESSAGE | 错误提示 |
| 3 | NOTIFICATION | 通知弹窗 |
| 9 | REDIRECT | 跳转登录页 |

### 分页响应结构

分页接口的 `data` 字段统一使用以下结构：

```json
{
  "list": [],
  "total": 100,
  "current": 1,
  "pageSize": 10
}
```

### HTTP 状态码约定

| 状态码 | 含义 |
|---|---|
| 200 | 成功 |
| 401 | 未登录/Token过期（前端自动跳转登录） |
| 403 | 无权限 |
| 404 | 资源不存在 |
| 500 | 服务器内部错误 |

---

## 接口清单总览

| 序号 | 方法 | 路径 | 认证 | 权限 | 说明 |
|---|---|---|---|---|---|
| 1 | POST | `/api/login/account` | 公开 | — | 账号密码登录 |
| 2 | POST | `/api/login/outLogin` | JWT | — | 退出登录 |
| 3 | GET | `/api/currentUser` | JWT | — | 获取当前用户信息 |
| 4 | GET | `/api/user/menus` | JWT | — | 获取当前用户动态菜单 |
| 5 | GET | `/api/system/users` | JWT | admin | 获取用户列表 |
| 6 | POST | `/api/system/users` | JWT | admin | 创建用户 |
| 7 | PUT | `/api/system/users/:userid` | JWT | admin | 更新用户 |
| 8 | DELETE | `/api/system/users/:userid` | JWT | admin | 删除用户 |
| 9 | PUT | `/api/system/users/:userid/password` | JWT | admin | 重置密码 |
| 10 | GET | `/api/system/roles` | JWT | admin | 获取角色列表 |
| 11 | POST | `/api/system/roles` | JWT | admin | 创建角色 |
| 12 | PUT | `/api/system/roles/:roleId` | JWT | admin | 更新角色 |
| 13 | DELETE | `/api/system/roles/:roleId` | JWT | admin | 删除角色 |
| 14 | GET | `/api/system/roles/:roleId/menus` | JWT | admin | 获取角色菜单权限 |
| 15 | PUT | `/api/system/roles/:roleId/menus` | JWT | admin | 分配角色菜单权限 |
| 16 | GET | `/api/system/menus` | JWT | admin | 获取菜单树 |
| 17 | POST | `/api/system/menus` | JWT | admin | 创建菜单 |
| 18 | PUT | `/api/system/menus/:menuId` | JWT | admin | 更新菜单 |
| 19 | DELETE | `/api/system/menus/:menuId` | JWT | admin | 删除菜单 |

> **认证说明**：JWT = 需要 `Authorization: Bearer <token>` 请求头；admin = 需要管理员角色

---

## 一、认证模块

### 1.1 账号密码登录

```
POST /api/login/account
```

**认证**：无需认证（公开接口）

**请求参数：**

```json
{
  "username": "admin",
  "password": "123456"
}
```

| 字段 | 类型 | 必须 | 校验规则 | 说明 |
|---|---|---|---|---|
| `username` | string | ✅ | `@IsString`, `@IsNotEmpty` | 登录用户名 |
| `password` | string | ✅ | `@IsString`, `@IsNotEmpty`, `@MinLength(6)` | 登录密码 |

**成功响应：**

```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expireTime": 7200
  },
  "traceId": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
}
```

**失败响应：**

```json
{
  "success": false,
  "errorCode": "401",
  "errorMessage": "用户名或密码错误",
  "showType": 9
}
```

---

### 1.2 退出登录

```
POST /api/login/outLogin
```

**认证**：需要 JWT Bearer Token

**请求参数**：无

**请求头：**

```
Authorization: Bearer <token>
```

**成功响应：**

```json
{
  "success": true,
  "data": true,
  "traceId": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
}
```

> JWT 是无状态的，客户端删除本地 token 即可。如需服务端失效，可引入 Redis 黑名单机制。

---

## 二、用户信息模块

### 2.1 获取当前登录用户信息

```
GET /api/currentUser
```

**认证**：需要 JWT Bearer Token（任何已登录用户）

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
    "name": "管理员",
    "avatar": "https://example.com/avatar.jpg",
    "email": "admin@zerospan.com",
    "phone": "13800138000",
    "signature": "",
    "title": "",
    "group": "",
    "tags": [],
    "notifyCount": 0,
    "unreadCount": 0,
    "access": "admin",
    "permissions": ["system:user:list", "system:user:query", "system:user:add", "system:user:edit", "system:user:remove"]
  },
  "traceId": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
}
```

**响应字段说明：**

| 字段 | 类型 | 说明 |
|---|---|---|
| `userid` | string | 用户唯一标识（字符串化的用户ID） |
| `name` | string | 用户名称（优先返回 nickname，其次 username） |
| `avatar` | string | 头像URL |
| `email` | string | 邮箱 |
| `phone` | string | 手机号 |
| `signature` | string | 个人签名 |
| `title` | string | 职位头衔 |
| `group` | string | 所属组 |
| `tags` | array | 标签列表 |
| `notifyCount` | number | 通知数量 |
| `unreadCount` | number | 未读消息数量 |
| `access` | string | 用户角色标识（取第一个角色的 roleKey，无角色则为 "guest"） |
| `permissions` | string[] | 细粒度权限码列表（从所有角色的按钮类型菜单中提取，去重） |

---

### 2.2 获取当前用户动态菜单

```
GET /api/user/menus
```

**认证**：需要 JWT Bearer Token（任何已登录用户）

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
      "hideInMenu": false,
      "routes": [
        {
          "path": "/dashboard/analysis",
          "name": "分析页",
          "icon": "",
          "component": "@/pages/dashboard/analysis",
          "hideInMenu": false
        },
        {
          "path": "/dashboard/monitor",
          "name": "监控页",
          "icon": "",
          "component": "@/pages/dashboard/monitor",
          "hideInMenu": false
        }
      ]
    },
    {
      "path": "/system",
      "name": "系统管理",
      "icon": "SettingOutlined",
      "component": "",
      "hideInMenu": false,
      "routes": [
        {
          "path": "/system/user",
          "name": "用户管理",
          "icon": "",
          "component": "@/pages/system/user",
          "hideInMenu": false
        }
      ]
    }
  ],
  "traceId": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
}
```

**菜单字段说明：**

| 字段 | 类型 | 说明 |
|---|---|---|
| `path` | string | 路由路径 |
| `name` | string | 菜单显示名称 |
| `icon` | string | 图标名称（Ant Design Icons 组件名） |
| `component` | string | 前端组件路径（叶子节点需要） |
| `hideInMenu` | boolean | 是否在菜单中隐藏（status=0 时为 true） |
| `routes` | array | 子菜单列表 |

---

## 三、系统管理 — 用户管理

### 3.1 获取用户列表

```
GET /api/system/users?page=1&pageSize=10&name=张三&status=1
```

**认证**：需要 JWT Bearer Token + admin 角色

**Query 参数：**

| 参数 | 类型 | 必须 | 说明 |
|---|---|---|---|
| `page` | number | ❌ | 页码，默认 1 |
| `pageSize` | number | ❌ | 每页条数，默认 10 |
| `name` | string | ❌ | 按用户名或昵称模糊搜索 |
| `status` | number | ❌ | 按状态筛选（0停用 1正常） |

**成功响应：**

```json
{
  "success": true,
  "data": {
    "list": [
      {
        "userId": 1,
        "username": "admin",
        "nickname": "管理员",
        "email": "admin@zerospan.com",
        "phone": "13800138000",
        "avatar": null,
        "status": 1,
        "loginIp": "127.0.0.1",
        "loginTime": "2024-01-01T00:00:00.000Z",
        "createTime": "2024-01-01T00:00:00.000Z",
        "updateTime": "2024-01-01T00:00:00.000Z",
        "remark": "系统管理员",
        "roles": [
          {
            "roleId": 1,
            "roleName": "超级管理员",
            "roleKey": "admin",
            "status": 1
          }
        ]
      }
    ],
    "total": 100,
    "current": 1,
    "pageSize": 10
  },
  "traceId": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
}
```

---

### 3.2 创建用户

```
POST /api/system/users
```

**认证**：需要 JWT Bearer Token + admin 角色

**请求参数：**

```json
{
  "username": "zhangsan",
  "password": "123456",
  "nickname": "张三",
  "email": "zhangsan@example.com",
  "phone": "13800138000",
  "avatar": "https://example.com/avatar.jpg",
  "status": 1,
  "remark": "备注信息"
}
```

| 字段 | 类型 | 必须 | 校验规则 | 说明 |
|---|---|---|---|---|
| `username` | string | ✅ | `@IsString`, `@IsNotEmpty` | 登录用户名（唯一） |
| `password` | string | ✅ | `@IsString`, `@IsNotEmpty`, `@MinLength(6)` | 登录密码 |
| `nickname` | string | ❌ | `@IsOptional`, `@IsString` | 昵称 |
| `email` | string | ❌ | `@IsOptional`, `@IsEmail` | 邮箱 |
| `phone` | string | ❌ | `@IsOptional`, `@IsString` | 手机号 |
| `avatar` | string | ❌ | `@IsOptional`, `@IsString` | 头像URL |
| `status` | number | ❌ | `@IsOptional`, `@IsInt`, `@IsIn([0,1])` | 状态（0停用 1正常，默认1） |
| `remark` | string | ❌ | `@IsOptional`, `@IsString` | 备注 |

**成功响应：**

```json
{
  "success": true,
  "data": {
    "userId": 3,
    "username": "zhangsan",
    "nickname": "张三",
    "email": "zhangsan@example.com",
    "phone": "13800138000",
    "status": 1,
    "createTime": "2024-01-01T00:00:00.000Z"
  }
}
```

**失败响应（用户名已存在）：**

```json
{
  "success": false,
  "errorCode": "409",
  "errorMessage": "用户名已存在",
  "showType": 2
}
```

---

### 3.3 更新用户

```
PUT /api/system/users/:userid
```

**认证**：需要 JWT Bearer Token + admin 角色

**路径参数：**

| 参数 | 类型 | 说明 |
|---|---|---|
| `userid` | number | 用户ID |

**请求参数**（所有字段可选，只传需要修改的字段）：

```json
{
  "nickname": "张三（已修改）",
  "email": "zhangsan_new@example.com",
  "status": 0
}
```

字段同创建用户，所有字段均为可选（`PartialType`）。

**成功响应**：返回更新后的用户对象。

---

### 3.4 删除用户

```
DELETE /api/system/users/:userid
```

**认证**：需要 JWT Bearer Token + admin 角色

**路径参数：**

| 参数 | 类型 | 说明 |
|---|---|---|
| `userid` | number | 用户ID |

**成功响应：**

```json
{
  "success": true,
  "data": true
}
```

**失败响应（用户不存在）：**

```json
{
  "success": false,
  "errorCode": "404",
  "errorMessage": "用户不存在",
  "showType": 2
}
```

---

### 3.5 重置密码

```
PUT /api/system/users/:userid/password
```

**认证**：需要 JWT Bearer Token + admin 角色

**路径参数：**

| 参数 | 类型 | 说明 |
|---|---|---|
| `userid` | number | 用户ID |

**请求参数：**

```json
{
  "newPassword": "654321"
}
```

| 字段 | 类型 | 必须 | 说明 |
|---|---|---|---|
| `newPassword` | string | ✅ | 新密码 |

**成功响应：**

```json
{
  "success": true,
  "data": true
}
```

---

## 四、系统管理 — 角色管理

### 4.1 获取角色列表

```
GET /api/system/roles?page=1&pageSize=10
```

**认证**：需要 JWT Bearer Token + admin 角色

**Query 参数：**

| 参数 | 类型 | 必须 | 说明 |
|---|---|---|---|
| `page` | number | ❌ | 页码，默认 1 |
| `pageSize` | number | ❌ | 每页条数，默认 10 |

**成功响应：**

```json
{
  "success": true,
  "data": {
    "list": [
      {
        "roleId": 1,
        "roleName": "超级管理员",
        "roleKey": "admin",
        "status": 1,
        "remark": "拥有所有权限",
        "menuIds": [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
        "createTime": "2024-01-01T00:00:00.000Z"
      },
      {
        "roleId": 2,
        "roleName": "普通用户",
        "roleKey": "user",
        "status": 1,
        "remark": "基础权限",
        "menuIds": [1, 2, 3],
        "createTime": "2024-01-01T00:00:00.000Z"
      }
    ],
    "total": 2
  }
}
```

---

### 4.2 创建角色

```
POST /api/system/roles
```

**认证**：需要 JWT Bearer Token + admin 角色

**请求参数：**

```json
{
  "roleName": "运营人员",
  "roleKey": "operator",
  "menuIds": [1, 2, 6, 7],
  "remark": "运营相关权限"
}
```

| 字段 | 类型 | 必须 | 校验规则 | 说明 |
|---|---|---|---|---|
| `roleName` | string | ✅ | `@IsString`, `@IsNotEmpty` | 角色名称 |
| `roleKey` | string | ✅ | `@IsString`, `@IsNotEmpty` | 角色标识（唯一） |
| `menuIds` | number[] | ❌ | `@IsOptional`, `@IsArray`, `@IsInt({each:true})` | 菜单权限ID列表 |
| `remark` | string | ❌ | `@IsOptional`, `@IsString` | 备注 |

**成功响应**：返回创建的角色对象。

**失败响应（角色标识已存在）：**

```json
{
  "success": false,
  "errorCode": "409",
  "errorMessage": "角色标识已存在",
  "showType": 2
}
```

---

### 4.3 更新角色

```
PUT /api/system/roles/:roleId
```

**认证**：需要 JWT Bearer Token + admin 角色

**路径参数：**

| 参数 | 类型 | 说明 |
|---|---|---|
| `roleId` | number | 角色ID |

**请求参数**（所有字段可选）：

```json
{
  "roleName": "运营人员（已修改）",
  "menuIds": [1, 2, 3, 6, 7, 8]
}
```

---

### 4.4 删除角色

```
DELETE /api/system/roles/:roleId
```

**认证**：需要 JWT Bearer Token + admin 角色

**路径参数：**

| 参数 | 类型 | 说明 |
|---|---|---|
| `roleId` | number | 角色ID |

**成功响应：**

```json
{
  "success": true,
  "data": true
}
```

---

### 4.5 获取角色菜单权限

```
GET /api/system/roles/:roleId/menus
```

**认证**：需要 JWT Bearer Token + admin 角色

**路径参数：**

| 参数 | 类型 | 说明 |
|---|---|---|
| `roleId` | number | 角色ID |

**成功响应**：返回该角色关联的菜单对象列表。

---

### 4.6 分配角色菜单权限

```
PUT /api/system/roles/:roleId/menus
```

**认证**：需要 JWT Bearer Token + admin 角色

**路径参数：**

| 参数 | 类型 | 说明 |
|---|---|---|
| `roleId` | number | 角色ID |

**请求参数：**

```json
{
  "menuIds": [1, 2, 3, 6, 7]
}
```

| 字段 | 类型 | 必须 | 说明 |
|---|---|---|---|
| `menuIds` | number[] | ✅ | 菜单ID数组（全量替换） |

**成功响应：**

```json
{
  "success": true,
  "data": true
}
```

---

## 五、系统管理 — 菜单管理

### 5.1 获取菜单树

```
GET /api/system/menus
```

**认证**：需要 JWT Bearer Token + admin 角色

**成功响应：**

```json
{
  "success": true,
  "data": [
    {
      "menuId": 1,
      "menuName": "仪表盘",
      "parentId": 0,
      "orderNum": 1,
      "path": "/dashboard",
      "component": null,
      "icon": "DashboardOutlined",
      "menuType": "M",
      "permission": null,
      "status": 1,
      "remark": null,
      "createTime": "2024-01-01T00:00:00.000Z",
      "children": [
        {
          "menuId": 2,
          "menuName": "分析页",
          "parentId": 1,
          "orderNum": 1,
          "path": "/dashboard/analysis",
          "component": "@/pages/dashboard/analysis",
          "icon": null,
          "menuType": "C",
          "permission": null,
          "status": 1,
          "remark": null,
          "createTime": "2024-01-01T00:00:00.000Z",
          "children": []
        }
      ]
    }
  ]
}
```

**menuType 说明：**

| 值 | 含义 | 说明 |
|---|---|---|
| M | 目录 | 有子菜单的父级节点 |
| C | 菜单 | 叶子节点，对应前端页面 |
| F | 按钮 | 权限标识，不显示在菜单中 |

---

### 5.2 创建菜单

```
POST /api/system/menus
```

**认证**：需要 JWT Bearer Token + admin 角色

**请求参数：**

```json
{
  "menuName": "用户管理",
  "parentId": 1,
  "orderNum": 1,
  "path": "/system/user",
  "component": "@/pages/system/user",
  "icon": "UserOutlined",
  "menuType": "C",
  "permission": "system:user:list",
  "status": 1,
  "remark": "用户管理页面"
}
```

| 字段 | 类型 | 必须 | 校验规则 | 说明 |
|---|---|---|---|---|
| `menuName` | string | ✅ | `@IsString`, `@IsNotEmpty` | 菜单名称 |
| `parentId` | number | ❌ | `@IsOptional`, `@IsInt` | 父菜单ID（默认0为顶级） |
| `orderNum` | number | ❌ | `@IsOptional`, `@IsInt` | 排序号 |
| `path` | string | ❌ | `@IsOptional`, `@IsString` | 路由路径 |
| `component` | string | ❌ | `@IsOptional`, `@IsString` | 前端组件路径 |
| `icon` | string | ❌ | `@IsOptional`, `@IsString` | 图标名称 |
| `menuType` | string | ❌ | `@IsOptional`, `@IsIn(['M','C','F'])` | 菜单类型 |
| `permission` | string | ❌ | `@IsOptional`, `@IsString` | 权限标识 |
| `status` | number | ❌ | `@IsOptional`, `@IsInt`, `@IsIn([0,1])` | 状态 |
| `remark` | string | ❌ | `@IsOptional`, `@IsString` | 备注 |

**成功响应**：返回创建的菜单对象。

---

### 5.3 更新菜单

```
PUT /api/system/menus/:menuId
```

**认证**：需要 JWT Bearer Token + admin 角色

**路径参数：**

| 参数 | 类型 | 说明 |
|---|---|---|
| `menuId` | number | 菜单ID |

**请求参数**（所有字段可选）：同创建菜单。

**成功响应**：返回更新后的菜单对象。

---

### 5.4 删除菜单

```
DELETE /api/system/menus/:menuId
```

**认证**：需要 JWT Bearer Token + admin 角色

**路径参数：**

| 参数 | 类型 | 说明 |
|---|---|---|
| `menuId` | number | 菜单ID |

**成功响应：**

```json
{
  "success": true,
  "data": true
}
```

**失败响应（存在子菜单）：**

```json
{
  "success": false,
  "errorCode": "404",
  "errorMessage": "请先删除子菜单",
  "showType": 2
}
```

---

## 六、权限与菜单模型

### 6.1 设计思路

前端支持两种权限控制粒度：

1. **角色级别（粗粒度）**：通过 `access` 字段控制菜单和路由的可见性
2. **权限级别（细粒度）**：通过 `permissions` 数组控制按钮级别的操作权限

### 6.2 权限控制方案

**方案 A：简单角色模式**

后端只返回 `access` 字段（如 `"admin"` / `"user"` / `"editor"`），前端根据角色硬编码菜单可见性。

**方案 B：动态菜单模式（当前实现）**

后端通过 `GET /api/user/menus` 接口返回当前用户可见的完整菜单树，前端动态渲染。

**方案 C：RBAC 权限模型（当前实现）**

后端返回 `permissions` 数组，前端通过权限码控制按钮级操作。

常用权限码示例：

```
system:user:query   - 查询用户
system:user:add     - 创建用户
system:user:edit    - 编辑用户
system:user:remove  - 删除用户
system:role:list    - 查看角色
system:menu:list    - 查看菜单
```

---

## 七、数据库表结构

### 7.1 用户表 (sys_user)

| 字段 | 类型 | 说明 |
|---|---|---|
| user_id | bigint | 主键，自增 |
| username | varchar(50) | 登录账号（唯一） |
| password | varchar(200) | 密码（BCrypt加密，查询时默认不返回） |
| nickname | varchar(50) | 昵称 |
| email | varchar(100) | 邮箱 |
| phone | varchar(20) | 手机号 |
| avatar | varchar(500) | 头像URL |
| status | tinyint | 状态（0停用 1正常） |
| login_ip | varchar(50) | 最后登录IP |
| login_time | datetime | 最后登录时间 |
| create_time | datetime | 创建时间 |
| update_time | datetime | 更新时间 |
| remark | varchar(500) | 备注 |

### 7.2 角色表 (sys_role)

| 字段 | 类型 | 说明 |
|---|---|---|
| role_id | bigint | 主键，自增 |
| role_name | varchar(50) | 角色名称 |
| role_key | varchar(50) | 角色标识（唯一） |
| status | tinyint | 状态（0停用 1正常） |
| remark | varchar(500) | 备注 |
| create_time | datetime | 创建时间 |

### 7.3 菜单表 (sys_menu)

| 字段 | 类型 | 说明 |
|---|---|---|
| menu_id | bigint | 主键，自增 |
| menu_name | varchar(50) | 菜单名称 |
| parent_id | bigint | 父菜单ID（0为顶级） |
| order_num | int | 排序号 |
| path | varchar(200) | 路由路径 |
| component | varchar(200) | 前端组件路径 |
| icon | varchar(100) | 图标名称 |
| menu_type | char(1) | M目录 C菜单 F按钮 |
| permission | varchar(100) | 权限标识 |
| status | tinyint | 状态（0停用 1正常） |
| remark | varchar(500) | 备注 |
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

## 八、种子数据

应用首次启动时自动初始化以下数据：

### 管理员账号

| 用户名 | 密码 | 角色 | 说明 |
|---|---|---|---|
| admin | 123456 | 超级管理员（admin） | 拥有所有权限 |
| user | 123456 | 普通用户（user） | 仅有仪表盘权限 |

### 默认角色

| 角色标识 | 角色名称 | 权限范围 |
|---|---|---|
| admin | 超级管理员 | 所有菜单和按钮权限 |
| user | 普通用户 | 仅仪表盘相关菜单 |

### 默认菜单结构

```
├── 仪表盘 (M)
│   ├── 分析页 (C)  → /dashboard/analysis
│   └── 监控页 (C)  → /dashboard/monitor
└── 系统管理 (M)
    ├── 用户管理 (C)  → /system/user
    │   ├── 用户查询 (F)  → system:user:query
    │   ├── 用户新增 (F)  → system:user:add
    │   ├── 用户修改 (F)  → system:user:edit
    │   └── 用户删除 (F)  → system:user:remove
    ├── 角色管理 (C)  → /system/role
    └── 菜单管理 (C)  → /system/menu
```

---

## 九、开发调试

### 启动服务

```bash
# 安装依赖
npm install

# 开发模式（热重载）
npm run start:dev

# 生产构建
npm run build
npm run start:prod
```

### 访问地址

| 服务 | 地址 |
|---|---|
| API 服务 | http://localhost:3000 |
| Swagger 文档 | http://localhost:3000/api/docs |

### 快速测试

```bash
# 1. 登录获取 token
curl -X POST http://localhost:3000/api/login/account \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"123456"}'

# 2. 使用 token 获取用户信息
curl http://localhost:3000/api/currentUser \
  -H "Authorization: Bearer <token>"

# 3. 获取动态菜单
curl http://localhost:3000/api/user/menus \
  -H "Authorization: Bearer <token>"

# 4. 获取用户列表
curl http://localhost:3000/api/system/users \
  -H "Authorization: Bearer <token>"
```
