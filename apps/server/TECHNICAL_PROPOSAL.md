# ZeroSpan 后端技术方案

> 基于 NestJS 框架的 RBAC 权限管理系统后端技术方案

---

## 一、技术栈选型

| 层级 | 技术 | 版本 | 说明 |
|---|---|---|---|
| 运行时 | Node.js | 20 LTS | 长期支持版本 |
| 框架 | NestJS | 10.x | 企业级 Node.js 框架，天然支持 TS、模块化、依赖注入 |
| 语言 | TypeScript | 5.x | 类型安全，提升代码质量 |
| ORM | TypeORM | 0.3.x | 成熟的 TS ORM，支持装饰器定义实体，与 NestJS 集成良好 |
| 数据库 | MySQL | 8.0+ | 关系型数据库，适合 RBAC 场景 |
| 认证 | @nestjs/jwt + @nestjs/passport | - | NestJS 官方认证方案 |
| 密码加密 | bcrypt | - | BCrypt 哈希，安全性高 |
| 接口文档 | @nestjs/swagger | 7.x | 自动生成 OpenAPI 3.0 文档 |
| 配置管理 | @nestjs/config | - | 基于 dotenv 的环境变量管理 |
| 校验 | class-validator + class-transformer | - | DTO 校验，自动转换请求数据 |
| 日志 | @nestjs/common Logger + winston | - | 结构化日志 |
| 跨域 | @nestjs/platform-express 内置 | - | 开发环境 CORS 配置 |

### 选型理由

1. **NestJS vs Express/Koa**：NestJS 提供开箱即用的模块化架构、依赖注入、装饰器驱动的路由，天然适合中后台系统的分层设计
2. **TypeORM vs Prisma**：TypeORM 的装饰器语法与 NestJS 风格一致，实体定义更直观；Prisma 的 schema-first 方式在 NestJS 中需要额外适配
3. **MySQL vs PostgreSQL**：RBAC 场景两者均可，MySQL 生态更成熟，运维成本更低

---

## 二、项目结构

```
backend/
├── src/
│   ├── app.module.ts                 # 根模块
│   ├── main.ts                       # 入口文件
│   │
│   ├── common/                       # 公共模块
│   │   ├── decorators/               # 自定义装饰器
│   │   │   ├── current-user.decorator.ts    # @CurrentUser() 参数装饰器
│   │   │   └── roles.decorator.ts           # @Roles() 角色守卫装饰器
│   │   ├── guards/                   # 守卫
│   │   │   ├── jwt-auth.guard.ts            # JWT 认证守卫
│   │   │   └── roles.guard.ts               # 角色权限守卫
│   │   ├── interceptors/             # 拦截器
│   │   │   └── transform.interceptor.ts     # 统一响应格式转换
│   │   ├── filters/                  # 过滤器
│   │   │   └── http-exception.filter.ts     # 全局异常过滤器
│   │   ├── interfaces/               # 公共接口定义
│   │   │   └── response.interface.ts        # 统一响应结构
│   │   └── pipes/                    # 管道
│   │       └── validation.pipe.ts           # 全局 DTO 校验管道
│   │
│   ├── config/                       # 配置
│   │   ├── database.config.ts        # 数据库配置
│   │   └── jwt.config.ts             # JWT 配置
│   │
│   ├── modules/                      # 业务模块
│   │   ├── auth/                     # 认证模块
│   │   │   ├── auth.module.ts
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── strategies/
│   │   │   │   └── jwt.strategy.ts          # JWT 策略
│   │   │   └── dto/
│   │   │       ├── login.dto.ts
│   │   │       └── login-mobile.dto.ts
│   │   │
│   │   ├── user/                     # 用户模块
│   │   │   ├── user.module.ts
│   │   │   ├── user.controller.ts
│   │   │   ├── user.service.ts
│   │   │   ├── entities/
│   │   │   │   └── user.entity.ts
│   │   │   └── dto/
│   │   │       ├── create-user.dto.ts
│   │   │       └── update-user.dto.ts
│   │   │
│   │   ├── role/                     # 角色模块
│   │   │   ├── role.module.ts
│   │   │   ├── role.controller.ts
│   │   │   ├── role.service.ts
│   │   │   ├── entities/
│   │   │   │   └── role.entity.ts
│   │   │   └── dto/
│   │   │       ├── create-role.dto.ts
│   │   │       └── update-role.dto.ts
│   │   │
│   │   ├── menu/                     # 菜单模块
│   │   │   ├── menu.module.ts
│   │   │   ├── menu.controller.ts
│   │   │   ├── menu.service.ts
│   │   │   ├── entities/
│   │   │   │   └── menu.entity.ts
│   │   │   └── dto/
│   │   │       ├── create-menu.dto.ts
│   │   │       └── update-menu.dto.ts
│   │   │
│   │   └── system/                   # 系统管理聚合模块（可选）
│   │       └── system.module.ts       # 聚合 user/role/menu 模块
│   │
│   └── database/                     # 数据库
│       ├── seeds/                    # 初始数据
│       │   └── init.seeder.ts        # 管理员 + 默认角色 + 默认菜单
│       └── migrations/               # 数据库迁移
│
├── .env                              # 环境变量（开发）
├── .env.example                      # 环境变量示例
├── .eslintrc.js                      # ESLint 配置
├── .prettierrc                       # Prettier 配置
├── nest-cli.json                     # NestJS CLI 配置
├── package.json
├── tsconfig.json
└── tsconfig.build.json
```

---

## 三、核心模块设计

### 3.1 模块依赖关系

```
AppModule
├── ConfigModule (全局)
├── TypeOrmModule (全局)
├── AuthModule
│   ├── JwtModule
│   ├── PassportModule
│   └── UserModule (依赖)
├── UserModule
│   └── TypeOrmModule.forFeature([User, UserRole])
├── RoleModule
│   └── TypeOrmModule.forFeature([Role, RoleMenu])
├── MenuModule
│   └── TypeOrmModule.forFeature([Menu])
└── SystemModule (聚合模块，可选)
    ├── UserModule
    ├── RoleModule
    └── MenuModule
```

### 3.2 认证模块 (AuthModule)

**职责**：登录、登出、JWT 签发与验证

**核心流程**：

```
客户端                        服务端
  │                             │
  │  POST /api/login/account    │
  │  { username, password }     │
  │ ──────────────────────────> │
  │                             │  1. 校验用户名密码（BCrypt 比对）
  │                             │  2. 查询用户角色 & 权限
  │                             │  3. 签发 JWT（payload: userId, roles）
  │  { token, expireTime }      │
  │ <────────────────────────── │
  │                             │
  │  GET /api/currentUser        │
  │  Authorization: Bearer xxx   │
  │ ──────────────────────────> │
  │                             │  4. JwtStrategy 验证 token
  │                             │  5. 注入 currentUser 到 request
  │  { success, data: {...} }   │
  │ <────────────────────────── │
```

**JWT Payload 设计**：

```typescript
interface JwtPayload {
  sub: number;       // userId
  username: string;  // 登录账号
  roles: string[];   // 角色标识列表，如 ['admin']
}
```

**Token 有效期**：2 小时（7200 秒），通过环境变量 `JWT_EXPIRES_IN` 可配置。

### 3.3 统一响应格式

通过 `TransformInterceptor` 全局拦截器实现，所有成功响应自动包装：

```typescript
// common/interceptors/transform.interceptor.ts
@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, Response<T>> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<Response<T>> {
    const traceId = uuid();
    return next.handle().pipe(
      map(data => ({
        success: true,
        data,
        traceId,
      })),
    );
  }
}
```

异常响应通过 `HttpExceptionFilter` 全局过滤器处理：

```typescript
// common/filters/http-exception.filter.ts
@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const status = exception.getStatus();
    const response = exception.getResponse();
    // 返回统一格式：
    // { success: false, errorCode: status, errorMessage: '...', showType: 2 }
  }
}
```

### 3.4 权限守卫

**双层守卫**：

1. **JwtAuthGuard**：验证 JWT token，注入 `currentUser` 到 request
2. **RolesGuard**：基于角色的粗粒度权限控制

```typescript
// 使用示例
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
@Get('/system/users')
async getUsers() { ... }
```

---

## 四、数据库实体设计

### 4.1 实体关系图

```
┌──────────┐       ┌──────────────┐       ┌──────────┐
│ sys_user │──────<│ sys_user_role│>──────│ sys_role │
│          │       └──────────────┘       │          │
│ user_id  │                              │ role_id  │
│ username │                              │ role_name│
│ password │                              │ role_key │
│ nickname │                              │ status   │
│ email    │                              └────┬─────┘
│ phone    │                                   │
│ avatar   │       ┌──────────────┐            │
│ status   │       │ sys_role_menu│>───────────┘
└──────────┘       └──────┬───────┘
                          │
                     ┌────┴─────┐
                     │ sys_menu │
                     │          │
                     │ menu_id  │
                     │ menu_name│
                     │ parent_id│
                     │ path     │
                     │ component│
                     │ menu_type│
                     │permission│
                     └──────────┘
```

### 4.2 TypeORM 实体定义

**User 实体**：

```typescript
@Entity('sys_user')
export class User {
  @PrimaryGeneratedColumn({ name: 'user_id' })
  userId: number;

  @Column({ length: 50, unique: true })
  username: string;

  @Column({ length: 200, select: false })
  password: string;

  @Column({ length: 50, nullable: true })
  nickname: string;

  @Column({ length: 100, nullable: true })
  email: string;

  @Column({ length: 20, nullable: true })
  phone: string;

  @Column({ length: 500, nullable: true })
  avatar: string;

  @Column({ type: 'tinyint', default: 1 })
  status: number;

  @Column({ name: 'login_ip', length: 50, nullable: true })
  loginIp: string;

  @Column({ name: 'login_time', type: 'datetime', nullable: true })
  loginTime: Date;

  @CreateDateColumn({ name: 'create_time' })
  createTime: Date;

  @UpdateDateColumn({ name: 'update_time' })
  updateTime: Date;

  @Column({ length: 500, nullable: true })
  remark: string;

  // 关联：多对多 -> 角色
  @ManyToMany(() => Role)
  @JoinTable({
    name: 'sys_user_role',
    joinColumn: { name: 'user_id' },
    inverseJoinColumn: { name: 'role_id' },
  })
  roles: Role[];
}
```

**Role 实体**：

```typescript
@Entity('sys_role')
export class Role {
  @PrimaryGeneratedColumn({ name: 'role_id' })
  roleId: number;

  @Column({ name: 'role_name', length: 50 })
  roleName: string;

  @Column({ name: 'role_key', length: 50, unique: true })
  roleKey: string;

  @Column({ type: 'tinyint', default: 1 })
  status: number;

  @Column({ length: 500, nullable: true })
  remark: string;

  @CreateDateColumn({ name: 'create_time' })
  createTime: Date;

  // 关联：多对多 -> 菜单
  @ManyToMany(() => Menu)
  @JoinTable({
    name: 'sys_role_menu',
    joinColumn: { name: 'role_id' },
    inverseJoinColumn: { name: 'menu_id' },
  })
  menus: Menu[];
}
```

**Menu 实体**：

```typescript
@Entity('sys_menu')
export class Menu {
  @PrimaryGeneratedColumn({ name: 'menu_id' })
  menuId: number;

  @Column({ name: 'menu_name', length: 50 })
  menuName: string;

  @Column({ name: 'parent_id', type: 'bigint', default: 0 })
  parentId: number;

  @Column({ name: 'order_num', type: 'int', default: 0 })
  orderNum: number;

  @Column({ length: 200, nullable: true })
  path: string;

  @Column({ length: 200, nullable: true })
  component: string;

  @Column({ length: 100, nullable: true })
  icon: string;

  @Column({ name: 'menu_type', type: 'char', length: 1, default: 'M' })
  menuType: string; // M=目录, C=菜单, F=按钮

  @Column({ length: 100, nullable: true })
  permission: string;

  @Column({ type: 'tinyint', default: 1 })
  status: number;

  @CreateDateColumn({ name: 'create_time' })
  createTime: Date;

  // 树形结构：子菜单（非数据库列）
  children?: Menu[];
}
```

---

## 五、接口实现对照表

| 接口 | 方法 | Controller | Service 方法 | Guard |
|---|---|---|---|---|
| `/api/login/account` | POST | AuthController.login() | AuthService.validateUser() | 无（公开） |
| `/api/login/outLogin` | POST | AuthController.logout() | AuthService.invalidateToken() | JwtAuthGuard |
| `/api/currentUser` | GET | UserController.getCurrentUser() | UserService.findByIdWithRoles() | JwtAuthGuard |
| `/api/user/menus` | GET | MenuController.getUserMenus() | MenuService.getMenusByUserId() | JwtAuthGuard |
| `/api/system/users` | GET | UserController.getUsers() | UserService.findPaginated() | JwtAuthGuard, RolesGuard |
| `/api/system/users` | POST | UserController.createUser() | UserService.create() | JwtAuthGuard, RolesGuard |
| `/api/system/users/:id` | PUT | UserController.updateUser() | UserService.update() | JwtAuthGuard, RolesGuard |
| `/api/system/users/:id` | DELETE | UserController.deleteUser() | UserService.delete() | JwtAuthGuard, RolesGuard |
| `/api/system/roles` | GET | RoleController.getRoles() | RoleService.findPaginated() | JwtAuthGuard, RolesGuard |
| `/api/system/roles` | POST | RoleController.createRole() | RoleService.create() | JwtAuthGuard, RolesGuard |
| `/api/system/roles/:id` | PUT | RoleController.updateRole() | RoleService.update() | JwtAuthGuard, RolesGuard |
| `/api/system/roles/:id` | DELETE | RoleController.deleteRole() | RoleService.delete() | JwtAuthGuard, RolesGuard |
| `/api/system/menus` | GET | MenuController.getMenus() | MenuService.getMenuTree() | JwtAuthGuard, RolesGuard |
| `/api/system/menus` | POST | MenuController.createMenu() | MenuService.create() | JwtAuthGuard, RolesGuard |
| `/api/system/menus/:id` | PUT | MenuController.updateMenu() | MenuService.update() | JwtAuthGuard, RolesGuard |
| `/api/system/menus/:id` | DELETE | MenuController.deleteMenu() | MenuService.delete() | JwtAuthGuard, RolesGuard |

---

## 六、环境变量配置

```env
# .env.example

# 应用
APP_PORT=3000
APP_PREFIX=api

# 数据库
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=your_password
DB_DATABASE=zerospan

# JWT
JWT_SECRET=your-jwt-secret-key-change-in-production
JWT_EXPIRES_IN=7200

# CORS（开发环境前端地址）
CORS_ORIGIN=http://localhost:8000
```

---

## 七、开发分阶段计划

### Phase 1：项目骨架（P0 基础）

**目标**：搭建可运行的 NestJS 项目，跑通基础架构

- [ ] 初始化 NestJS 项目（`nest new backend`）
- [ ] 安装核心依赖（typeorm, mysql2, jwt, passport, swagger, class-validator 等）
- [ ] 配置 TypeORM + MySQL 连接
- [ ] 实现统一响应格式（TransformInterceptor + HttpExceptionFilter）
- [ ] 配置全局 DTO 校验管道
- [ ] 配置 CORS
- [ ] 配置 Swagger 文档（访问 `/api/docs`）
- [ ] 编写 `.env.example`

### Phase 2：认证模块（P0 核心链路）

**目标**：跑通登录 → 获取用户信息 → 退出登录的完整流程

- [ ] 创建 User 实体 + 数据库迁移
- [ ] 实现 AuthModule（登录、JWT 签发）
- [ ] 实现 JwtStrategy + JwtAuthGuard
- [ ] 实现 `POST /api/login/account`
- [ ] 实现 `GET /api/currentUser`（返回用户信息 + 角色 + 权限）
- [ ] 实现 `POST /api/login/outLogin`
- [ ] 编写初始数据 seeder（管理员账号、默认角色）

### Phase 3：RBAC 权限模块（P0 + P1）

**目标**：完成角色、菜单、权限的完整 RBAC 模型

- [ ] 创建 Role、Menu 实体 + 关联表
- [ ] 实现 MenuModule（菜单 CRUD、菜单树构建）
- [ ] 实现 RoleModule（角色 CRUD、角色菜单分配）
- [ ] 实现 `GET /api/user/menus`（根据用户角色返回动态菜单）
- [ ] 实现 RolesGuard（角色级别权限控制）
- [ ] 实现系统管理接口（用户/角色/菜单的 CRUD）

### Phase 4：完善与优化（P1 + P2）

**目标**：生产可用的完善度

- [ ] Token 无感刷新机制
- [ ] 操作日志记录
- [ ] 接口限流（throttle）
- [ ] 手机验证码登录（P2）
- [ ] 单元测试 & 集成测试
- [ ] Docker 部署配置

---

## 八、核心依赖清单

```json
{
  "dependencies": {
    "@nestjs/common": "^10.0.0",
    "@nestjs/core": "^10.0.0",
    "@nestjs/platform-express": "^10.0.0",
    "@nestjs/typeorm": "^10.0.0",
    "@nestjs/jwt": "^10.0.0",
    "@nestjs/passport": "^10.0.0",
    "@nestjs/config": "^3.0.0",
    "@nestjs/swagger": "^7.0.0",
    "typeorm": "^0.3.0",
    "mysql2": "^3.0.0",
    "passport": "^0.7.0",
    "passport-jwt": "^4.0.0",
    "bcrypt": "^5.0.0",
    "class-validator": "^0.14.0",
    "class-transformer": "^0.5.0",
    "rxjs": "^7.0.0"
  },
  "devDependencies": {
    "@nestjs/cli": "^10.0.0",
    "@nestjs/schematics": "^10.0.0",
    "@nestjs/testing": "^10.0.0",
    "@types/express": "^4.0.0",
    "@types/passport-jwt": "^4.0.0",
    "@types/bcrypt": "^5.0.0",
    "typescript": "^5.0.0",
    "eslint": "^8.0.0",
    "prettier": "^3.0.0",
    "jest": "^29.0.0",
    "ts-jest": "^29.0.0"
  }
}
```

---

## 九、注意事项

1. **密码安全**：用户密码必须使用 BCrypt 加密存储，`password` 字段查询时默认 `select: false`
2. **SQL 注入防护**：TypeORM 参数化查询天然防护，但需注意原生 SQL 的使用场景
3. **CORS 配置**：开发环境允许 `http://localhost:8000`，生产环境需严格限制
4. **Swagger 文档**：通过 `@nestjs/swagger` 装饰器自动生成，访问路径 `/api/docs`
5. **数据库编码**：使用 `utf8mb4` 字符集，支持 emoji 等特殊字符
6. **软删除**：建议关键表（用户、角色）使用软删除（`deleted_at` 字段），避免误删
