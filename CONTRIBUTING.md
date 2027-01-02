# 贡献指南

参与开发前请先完成以下环境准备。接口说明见 [API 文档](./docs/api.md)，项目概况见 [README](./README.md)。

## 环境要求

- Node.js 和 pnpm
- Podman，以及支持 `podman compose` 的 Compose provider

## 安装和配置

在项目根目录运行：

```sh
pnpm install
cp .env.example .env
node ace generate:key
```

为避免开发项目间的端口冲突，编辑 `.env`，将 `DB_PORT` 设为可用的非默认端口，例如 `3307`。该端口同时供应用连接 MariaDB，并由 Compose 映射到容器的 `3306` 端口。

## 启动数据库和应用

```sh
podman compose up -d mariadb
node ace migration:run
node ace db:seed
pnpm dev
```

浏览器打开 <http://localhost:3520>。登录和注册页面分别位于 `/login` 和 `/register`。
计划任务使用数据库队列：首次部署需执行 `node ace migration:run`，并保持 `pnpm worker` 进程运行。规则文件写入项目 `storage/rules` 目录，下载地址为 `/uploads/rules/{规则 code}.txt`。
需要立即重新生成规则文件时，可运行 `node ace rules:export`。
对于历史上状态为认可但没有有效投票的账号标记，可运行 `node ace vote:backfill-approved` 为其补充一条管理员赞成票（计 3 分）。

账号 flag 的 `up_score`、`down_score`、`score` 和 `status` 缓存在 `accounts_flags` 表中，投票变更、删除用户、修改用户角色以及 backfill/seed 写入投票时会自动重算。

社交分享预览图存放于 `public/og-image.png`，请求时以静态文件提供。规则标签更新后，可运行 `pnpm generate:og-image` 从线上 flags API 重新生成；提交更新后的图片以发布变更。

## PM2 部署

准备好生产 `.env` 并安装 PM2 后，在项目根目录运行：

```sh
pnpm install --frozen-lockfile
pnpm build
node ace migration:run
pm2 start ecosystem.config.cjs --env production
pm2 save
```

`ecosystem.config.cjs` 会以 cluster 模式启动 Web 服务，并以单实例启动队列 worker。发布新版本后重新构建并运行 `pm2 reload ecosystem.config.cjs --env production`。

Seeder 只会在 development/test 环境创建以下演示账户，不要在真实部署中使用这些凭据：

| 角色     | 邮箱                | 密码        |
| -------- | ------------------- | ----------- |
| 管理员   | `admin@example.com` | `Admin123!` |
| 普通用户 | `user@example.com`  | `User123!`  |

`node ace db:seed` 还会运行规则数据 seeder，从线上 flags API（`https://bilibili-blocker.guoyunhe.me/api/flags`）初始化 `flag_groups` 和 `flags`，再从线上规则文件接口下载规则文件，将去重后的 UID 写入 `accounts`，并同步 `accounts_flags` 关联。执行该 seeder 需要网络连接；规则定义和 UID 列表均不会随项目仓库分发。

投票和账号评分 seeder 使用演示用户和已导入的账号、flag 创建可重复运行的示例投票与评分，仅在 development 环境执行。

## 常用检查

```sh
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

## 数据库注意事项

用户表由 `database/migrations` 中的初始 migration 创建，包含 `name` 和默认值为 `user` 的 `role` 字段。若本地数据库已执行过旧版用户表 migration，`node ace migration:run` 不会重新执行已记录的 migration。需要重建本地开发数据库时可运行：

```sh
node ace migration:fresh
```

**该命令会删除数据库中的所有表和数据；运行前确认数据库中没有需要保留的数据。**
