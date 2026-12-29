# Bilibili Blocker Server

Bilibili Blocker 的服务端项目，提供账户认证 API、按 UID 查询账号的 API 和 React 页面。当前实现包括注册、登录、访问令牌认证、用户角色和管理员中间件；MariaDB 负责保存用户、访问令牌、屏蔽规则、账号及其关联数据。

## 功能

- 无需登录即可按 UID 查询账号与屏蔽规则；登录、注册入口位于页面顶栏
- 账号页面支持 `username` 和 `level`（0-6）查询参数，访问时自动更新账号用户名和等级；账号详情页和列表使用 `/img/level/{level}.svg` 图标展示等级
- 登录用户可对账号的任意已定义 flag 进行 up/down vote，详情页按 flag 分组展示并支持搜索、展示票数及关联状态；管理员可在后台管理 flag 分组并为 flag 设置所属分组；普通用户每票 1 分，管理员每票 3 分；总积分达到 3 分及以上时认可，达到 -3 分及以下时否定
- 登录用户可为账号打 0-100 分，账号评分取所有评分的四舍五入平均值，并以 0-5 星（支持半星）展示
- 提供 Chrome、Firefox 和 Edge 浏览器插件商店下载链接
- JSON API：注册、登录、获取当前用户、退出登录、列出可用 flag 和按 UID 查询账号
- `user` / `admin` 角色及可用于路由授权的管理员中间件
- `user:role` 命令，用邮箱查找用户并修改角色
- `vote:backfill-approved` 命令，为历史上已认可但没有有效投票的账号标记补充管理员投票
- 从浏览器扩展规则清单导入规则、UID 账号和多对多关联
- 每小时导出已审核通过的规则到 public Drive，可从 `/uploads/rules/{规则 code}.txt` 下载
- 每 15 分钟批量查找 `follower` 为空的账号，以每秒最多 1 次的频率调用 uapis.cn 的 Bilibili 用户信息接口补全用户名、等级和粉丝数
- 用户提交 up vote 或管理员批量导入 UID 后，会通过页面消息通知浏览器扩展，直接更新扩展本地规则缓存并立即生效
- 社交分享预览图由线上 flag 数据生成并作为静态 PNG 提供
- 仅在 development 环境运行的演示投票和账号评分 seeder
- Podman Compose 管理本地 MariaDB 开发容器
- 仅在 development/test 环境运行的演示用户 seeder

## 技术栈

- Node.js、TypeScript、AdonisJS
- Lucid ORM、MariaDB
- React、Vite、Mantine UI、Phosphor 图标
- pnpm

## 本地开发

### 环境要求

- Node.js 和 pnpm
- Podman，以及支持 `podman compose` 的 Compose provider

### 安装和配置

在项目根目录运行：

```sh
pnpm install
cp .env.example .env
node ace generate:key
```

为避免开发项目间的端口冲突，编辑 `.env`，将 `DB_PORT` 设为可用的非默认端口，例如 `3307`。该端口同时供应用连接 MariaDB，并由 Compose 映射到容器的 `3306` 端口。

### 启动数据库和应用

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

### PM2 部署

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

### API

API 前缀为 `/api`。除健康检查和注销外，接口响应数据包装在 `data` 字段中。

| 方法     | 路径                                   | 认证 | 说明                                                                                                                                                                           |
| -------- | -------------------------------------- | ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `GET`    | `/api/`                                | 否   | API 健康检查                                                                                                                                                                   |
| `GET`    | `/api/flags`                           | 否   | 列出所有可用 flag，包含 `code`、`name`、`description` 和 `group`（含 `id`、`code`、`name`、`order`）                                                                           |
| `GET`    | `/api/accounts/:uid`                   | 否   | 查询 UID 的公开等级、粉丝数、评分及已关联 flag 的状态和投票数；未记录的 UID 也可查看；传入 `username` 或 `level`（0-6）时同步更新账号信息                                      |
| `GET`    | `/api/accounts/:uid/votes`             | 否   | 分页查询账号收到的投票历史（不含已撤销投票），使用 `page` 指定页码                                                                                                             |
| `GET`    | `/api/accounts/:uid/ratings`           | 否   | 分页查询账号收到的评分历史，使用 `page` 指定页码                                                                                                                               |
| `GET`    | `/api/accounts/:uid/flags/:code/votes` | 是   | 获取当前用户对账号/flag 的投票；没有记录时返回 `null`                                                                                                                          |
| `POST`   | `/api/accounts/:uid/flags/:code/votes` | 是   | 提交 `{"direction":"up"}` 或 `{"direction":"down"}`；每位用户对每个账号/flag 只有一票，普通用户每票 1 分，管理员每票 3 分；总积分达到 3 分及以上时认可，达到 -3 分及以下时否定 |
| `GET`    | `/api/accounts/:uid/rating`            | 是   | 获取当前用户对账号的评分；尚未评分时返回 `null`                                                                                                                                |
| `POST`   | `/api/accounts/:uid/rating`            | 是   | 提交 `{"rating":80}`（0-100 的整数）；每位用户对每个账号只能评一次分，重复提交会覆盖自己的评分                                                                                 |
| `DELETE` | `/api/accounts/:uid/rating`            | 是   | 清除当前用户对该账号的评分                                                                                                                                                     |
| `POST`   | `/api/auth/register`                   | 否   | 注册账户，提交 `name`、`email`、`password`、`passwordConfirmation`                                                                                                             |
| `POST`   | `/api/auth/login`                      | 否   | 登录并获取 Bearer token                                                                                                                                                        |
| `GET`    | `/api/auth/user`                       | 是   | 获取当前用户                                                                                                                                                                   |
| `POST`   | `/api/auth/logout`                     | 是   | 注销当前 token                                                                                                                                                                 |

认证接口需要在请求头中发送 `Authorization: Bearer <token>`。管理员路由可组合使用 `auth` 和 `admin` 中间件；修改用户角色的命令示例：

```sh
node ace user:role user@example.com admin
```

### 常用检查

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
