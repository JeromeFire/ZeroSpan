# CLAUDE.md

本文件为 Claude Code (claude.ai/code) 在本仓库中工作时提供指引。

## 项目概述

ZeroSpan 是一个跨链桥平台的 pnpm monorepo（Web3/加密货币领域）。三个应用共享同一个 NestJS 后端：

- **apps/server** — NestJS 11 API，MySQL 8+（TypeORM），JWT 认证 + RBAC 权限控制。Swagger 文档地址：`/api/docs`。
- **apps/web** — 管理后台前端，Ant Design Pro v6 / Umi Max v4，React 19，antd v6。拥有独立的 `CLAUDE.md`。
- **apps/client-web** — 用户端前端，Next.js 16 + RainbowKit/wagmi/viem 实现钱包连接。拥有独立的 `AGENTS.md`（Next.js 版本相关规则）。

`packages/` 目录预留给共享代码，当前为空。

## 常用命令

### 根目录（在仓库根目录执行）

| 命令 | 说明 |
|------|------|
| `pnpm dev` | 同时启动 web (8000) + server (3000) |
| `pnpm dev:all` | 同时启动 web + client-web (8080) + server |
| `pnpm dev:server` | 仅启动后端（`nest start --watch`） |
| `pnpm dev:web` | 仅启动管理后台 |
| `pnpm dev:client` | 仅启动客户端 |
| `pnpm build` | 构建全部三个应用 |
| `pnpm lint` | 对所有应用执行 lint 检查 |
| `pnpm test` | 对所有应用执行测试 |

### 后端 (apps/server)

`npm run start:dev`（watch 模式）· `npm run build` · `npm run test`（jest）· `npm run test:e2e` · `npm run lint`（ESLint --fix）

### 管理后台 (apps/web)

`npm start`（dev+mock）· `npm run dev`（不含 mock）· `npm run build` · `npm run lint`（Biome+tsc）· `npm run test`（vitest）· `npm run biome`（自动修复）

### 客户端 (apps/client-web)

`npm run dev`（端口 8080）· `npm run build` · `npm run lint`（eslint）

## 架构

```
  apps/web (管理后台, :8000)        apps/client-web (:8080)
       |  JWT 认证                       |  /api/* 代理
       v                                 v
              apps/server (:3000)
              NestJS 11, /api 前缀
                     |
                     v
              MySQL (zerospan 数据库)
```

- **Server 模块**（位于 `src/modules/`）：`auth`、`user`、`role`、`menu`、`token`、`chain`、`public`（免认证的客户端接口，路径 `/api/client/*`）。
- **全局认证**：`JwtAuthGuard` 全局生效；使用 `@Public()` 装饰器跳过认证。
- **公共层**（`src/common/`）：装饰器（`@CurrentUser`、`@Roles`）、守卫（`RolesGuard`）、拦截器（`TransformInterceptor` 统一响应格式）、过滤器（`HttpExceptionFilter`）。
- **初始数据**：`src/database/seeds/init.seeder.ts` 在启动时创建管理员账号、角色、菜单，并从 `plan/initData/` 导入链/代币数据（开发环境自动同步）。
- **Client-web** 通过 `next.config.ts` 的 rewrite 规则将 `/api/*` 代理到 `localhost:3000`，调用免认证的公开接口获取链/代币数据。

## 数据库表

`sys_user`、`sys_role`、`sys_menu`、`sys_user_role`（关联表）、`sys_role_menu`（关联表）、`t_token`、`t_chain`

## 关键约定

- **apps/web 使用 Biome**（无 ESLint/Prettier）。`npm run lint` 和 `npx antd lint ./src` 均需通过。
- **apps/web**：禁止编辑 `src/services/ant-design-pro/` — 该目录由 `npm run openapi` 自动生成。
- **apps/web**：`.umi/` 为自动生成目录 — 如开发服务器异常，删除 `src/.umi` 后重启即可。
- **apps/client-web**：编写 Next.js 代码前请先阅读 `node_modules/next/dist/docs/`（存在与训练数据不一致的 breaking changes）。
- **Server**：需要 `.env` 文件 — 从 `.env.example` 复制。关键变量：`DB_HOST`、`DB_PORT`、`DB_USERNAME`、`DB_PASSWORD`、`DB_DATABASE`、`JWT_SECRET`、`JWT_EXPIRES_IN`、`CORS_ORIGINS`、`APP_PORT`。
- **Monorepo**：使用 `pnpm --filter <应用名>` 在指定工作空间成员中执行命令。


### 回复约定
在每次对话结尾加一个喵！