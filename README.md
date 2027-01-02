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

API 前缀为 `/api`，线上基础地址为 `https://bilibili-blocker.guoyunhe.me/api`，本地默认地址为 `http://localhost:3520/api`。所有接口返回 JSON；除健康检查 `GET /api/` 和注销 `POST /api/auth/logout` 外，响应数据统一包装在 `data` 字段中。

需要登录的接口在请求头携带访问令牌：

```http
Authorization: Bearer <token>
```

投票写入、评分写入和删除接口还要求账号邮箱已验证。分页接口使用 `page` 查询参数指定页码（从 1 开始），响应中的 `pagination` 对象包含 `total`、`perPage`、`currentPage`、`lastPage`、`firstPage`、`firstPageUrl`、`lastPageUrl`、`nextPageUrl` 和 `previousPageUrl`。参数校验失败或未授权时返回对应的 4xx/5xx 状态码与 JSON 错误信息。浏览器端跨域调用时，需要由服务端在 `config/cors.ts` 中允许对应来源。

#### 接口总览

| 方法     | 路径                                   | 认证 | 说明                                                                            |
| -------- | -------------------------------------- | ---- | ------------------------------------------------------------------------------- |
| `GET`    | `/api/`                                | 否   | API 健康检查                                                                    |
| `GET`    | `/api/flags`                           | 否   | 列出所有可用 flag 定义                                                          |
| `GET`    | `/api/accounts/:uid`                   | 否   | 查询 UID 的公开等级、粉丝数、评分及已关联 flag 状态；可携带查询参数同步账号资料 |
| `GET`    | `/api/accounts/:uid/votes`             | 否   | 分页查询账号收到的投票历史（不含已撤销投票）                                    |
| `GET`    | `/api/accounts/:uid/ratings`           | 否   | 分页查询账号收到的评分历史                                                      |
| `GET`    | `/api/accounts/:uid/flags/:code/votes` | 是   | 获取当前用户对账号/flag 的投票                                                  |
| `POST`   | `/api/accounts/:uid/flags/:code/votes` | 是   | 提交或切换当前用户对账号/flag 的投票                                            |
| `GET`    | `/api/accounts/:uid/rating`            | 是   | 获取当前用户对账号的评分                                                        |
| `POST`   | `/api/accounts/:uid/rating`            | 是   | 提交或覆盖当前用户对账号的评分                                                  |
| `DELETE` | `/api/accounts/:uid/rating`            | 是   | 清除当前用户对账号的评分                                                        |
| `POST`   | `/api/auth/register`                   | 否   | 注册账户并返回访问令牌                                                          |
| `POST`   | `/api/auth/login`                      | 否   | 登录并返回访问令牌                                                              |
| `GET`    | `/api/auth/user`                       | 是   | 获取当前登录用户                                                                |
| `POST`   | `/api/auth/logout`                     | 是   | 注销当前访问令牌                                                                |
| `POST`   | `/api/email/verify/send`               | 是   | 发送邮箱验证邮件                                                                |
| `POST`   | `/api/email/verify`                    | 否   | 使用邮件中的 token 验证邮箱                                                     |
| `GET`    | `/api/users/:id`                       | 否   | 查询公开用户资料、投票记录和评分记录                                            |
| `GET`    | `/api/stats/extensions`                | 否   | 各浏览器插件商店用户数                                                          |
| `GET`    | `/api/stats/contributors`              | 否   | 参与过有效投票的用户数                                                          |
| `GET`    | `/api/stats/leaderboard`               | 否   | 投票数排行榜前 10 名                                                            |
| `GET`    | `/api/stats/marked-accounts`           | 否   | 至少有一个 flag 关联记录的账号数                                                |
| `GET`    | `/api/stats/votes`                     | 否   | 有效投票总数                                                                    |

管理员接口位于 `/api/admin/flags`、`/api/admin/flag-groups`、`/api/admin/users` 和 `/api/admin/votes`，需要 `admin` 角色。管理员路由可组合使用 `auth` 和 `admin` 中间件；修改用户角色的命令示例：

```sh
node ace user:role user@example.com admin
```

#### 规则与账号查询（插件主要使用）

以下公开接口是浏览器插件接入服务端时使用的主要接口。快速示例：

```sh
curl https://bilibili-blocker.guoyunhe.me/api/flags
curl https://bilibili-blocker.guoyunhe.me/api/accounts/123456
curl https://bilibili-blocker.guoyunhe.me/uploads/rules/ai.txt
```

##### `GET /api/flags`

列出全部可用 flag 定义，按 `code` 排序。插件据此生成可启用的规则列表，并从 `/uploads/rules/{code}.txt` 下载对应规则文件。

响应示例：

```json
{
  "data": [
    {
      "id": 1,
      "code": "ai",
      "name": "AI 生成内容",
      "description": "疑似由 AI 生成的内容",
      "recommended": true,
      "group": {
        "id": 1,
        "code": "content",
        "name": "内容质量",
        "order": 0
      },
      "uidCount": 1234
    }
  ]
}
```

字段说明：

- `code`：flag 的唯一标识，可用于规则文件地址和投票接口。
- `recommended`：是否为默认启用的推荐规则。
- `group`：所属分组，没有分组时为 `null`。
- `uidCount`：该 flag 关联的账号数量。

##### `GET /api/accounts/:uid`

按 Bilibili UID 查询公开账号资料、综合评分和已关联的 flag 状态。UID 必须为纯数字；账号尚未记录时也会返回空默认数据，不会返回 404。

可选查询参数用于在查询时同步账号资料（插件打开账号页面链接时也会使用这些参数）：

| 参数       | 类型   | 说明                                                    |
| ---------- | ------ | ------------------------------------------------------- |
| `username` | string | 用户名，去除首尾空白后最多保留 128 个字符               |
| `level`    | 0-6    | 账号等级；未提供或格式无效时不更新                      |
| `follower` | int    | 粉丝数，非负整数，最大值为 4294967295；格式无效时不更新 |

只有有效参数才会写入账号资料。示例：

```http
GET /api/accounts/123456?username=示例用户&level=4&follower=12345
```

响应示例：

```json
{
  "data": {
    "uid": "123456",
    "username": "示例用户",
    "level": 4,
    "follower": 12345,
    "rating": 80,
    "ratingCount": 3,
    "flags": [
      {
        "id": 10,
        "code": "ai",
        "name": "AI 生成内容",
        "description": "疑似由 AI 生成的内容",
        "recommended": true,
        "group": {
          "id": 1,
          "code": "content",
          "name": "内容质量",
          "order": 0
        },
        "status": "approved",
        "upScore": 4,
        "downScore": 1,
        "score": 3,
        "flag": {
          "id": 1,
          "code": "ai",
          "name": "AI 生成内容",
          "description": "疑似由 AI 生成的内容",
          "recommended": true,
          "group": {
            "id": 1,
            "code": "content",
            "name": "内容质量",
            "order": 0
          }
        }
      }
    ]
  }
}
```

字段说明：

- `level`：0-6 的账号等级，没有数据时为 `null`。
- `follower`：粉丝数，没有数据时为 `null`。
- `rating`：所有用户评分的平均值，四舍五入为 0-100 的整数；没有评分时为 `null`。
- `ratingCount`：评分数量。
- `flags`：已关联的 flag，按 `score` 从高到低、再按 `code` 排序。`status` 为 `approved`（总分达到 3 分及以上）、`rejected`（总分达到 -3 分及以下）或 `null`；`upScore`、`downScore`、`score` 是按用户角色加权后的赞成、反对和总积分。顶层 `code` 等字段为兼容旧客户端保留，`flag` 字段包含完整 flag 定义。

##### `GET /api/accounts/:uid/votes`

分页查询账号收到的有效投票历史，使用 `page` 指定页码，每页 25 条。`vote` 为正数表示赞成、负数表示反对，绝对值表示票数权重（普通用户 1 分，管理员 3 分）。账号不存在时返回空数组和空分页信息。

```json
{
  "data": {
    "votes": [
      {
        "id": 1,
        "userId": 2,
        "userName": "user",
        "flagCode": "ai",
        "flagName": "AI 生成内容",
        "vote": 1,
        "updatedAt": "2026-12-31T00:00:00.000+00:00"
      }
    ],
    "pagination": {
      "total": 1,
      "perPage": 25,
      "currentPage": 1,
      "lastPage": 1
    }
  }
}
```

##### `GET /api/accounts/:uid/ratings`

分页查询账号收到的评分历史，使用 `page` 指定页码，每页 25 条。`rating` 为 0-100 的整数。账号不存在时返回空数组和空分页信息。

```json
{
  "data": {
    "ratings": [
      {
        "id": 1,
        "userId": 2,
        "userName": "user",
        "rating": 80,
        "updatedAt": "2026-12-31T00:00:00.000+00:00"
      }
    ],
    "pagination": {
      "total": 1,
      "perPage": 25,
      "currentPage": 1,
      "lastPage": 1
    }
  }
}
```

##### `GET /uploads/rules/{code}.txt`

下载某个 flag 的规则文件，路径不在 `/api` 前缀下，无需认证。响应为纯文本，每行一个已认可的 Bilibili UID（`score >= 3`），无内容时返回空文件。规则文件每小时导出一次，也可以运行 `node ace rules:export` 立即重新生成。

##### 账号详情页链接

账号详情页地址为 `/accounts/{uid}`，不是 JSON API。访问时可以通过 `username`、`level`、`follower` 查询参数同步账号资料，例如：

```text
https://bilibili-blocker.guoyunhe.me/accounts/123456?username=示例用户&level=4&follower=12345
```

插件在视频卡片、视频页和用户空间页的账号链接会携带这些参数，服务端在页面访问时更新账号信息。

#### 认证接口

##### `POST /api/auth/register`

注册账户并返回访问令牌，同时异步发送邮箱验证邮件。

请求体：

```json
{
  "name": "user",
  "email": "user@example.com",
  "password": "password123",
  "passwordConfirmation": "password123"
}
```

响应示例：

```json
{
  "data": {
    "user": {
      "id": 1,
      "name": "user",
      "email": "user@example.com",
      "role": "user",
      "emailVerifiedAt": null
    },
    "token": "<access-token>"
  }
}
```

##### `POST /api/auth/login`

使用邮箱和密码登录，返回与注册接口相同结构的 `user` 和 `token`。

##### `GET /api/auth/user`

需要认证，返回当前登录用户信息。

##### `POST /api/auth/logout`

需要认证，注销当前访问令牌。响应不包装在 `data` 中：

```json
{ "message": "Logged out successfully" }
```

##### `POST /api/email/verify/send`

需要认证，发送邮箱验证邮件。邮箱已验证时返回 400，发送成功返回 202：

```json
{ "message": "验证邮件已发送" }
```

##### `POST /api/email/verify`

使用验证邮件中的 token 验证邮箱，请求体为 `{ "token": "..." }`。成功返回 `{ "message": "邮箱验证成功" }`，无效或过期时返回 400。

#### 投票与评分接口

以下接口均需要认证；写入和删除接口还要求邮箱已验证。

##### 账号 flag 投票

`GET /api/accounts/:uid/flags/:code/votes` 获取当前用户对指定账号和 flag 的投票；`POST` 提交投票。

请求体：

```json
{ "direction": "up" }
```

`direction` 只能是 `up` 或 `down`。每位用户对每个账号和 flag 组合只有一票；重复提交相同方向会撤销投票，提交相反方向会切换投票。普通用户每票 1 分，管理员每票 3 分；该 flag 对账号的总积分达到 3 分及以上时为 `approved`，达到 -3 分及以下时为 `rejected`。

以上两个接口的响应：

```json
{ "data": { "vote": "up" } }
```

没有投票时为 `{ "data": { "vote": null } }`。

##### 账号评分

- `GET /api/accounts/:uid/rating`：获取当前用户评分，未评分时返回 `{ "data": { "rating": null } }`。
- `POST /api/accounts/:uid/rating`：提交或覆盖评分，请求体为 `{ "rating": 80 }`，`rating` 必须是 0-100 的整数；响应为 `{ "data": { "rating": 80 } }`。
- `DELETE /api/accounts/:uid/rating`：清除当前用户的评分，响应为 `{ "data": { "rating": null } }`。

账号的综合 `rating` 取所有用户评分的四舍五入平均值。

#### 其他接口

##### `GET /api/users/:id`

公开用户资料及活动记录，使用 `page` 和 `ratingPage` 分别指定投票与评分记录的页码（每页 25 条）。响应 `data` 包含：

- `user`：`{ id, name, createdAt, voteCount, ratingCount }`
- `votes`：有效投票记录数组，包含账号 UID、用户名、等级、粉丝数、flag 和投票值
- `pagination`：投票记录分页信息
- `ratings`：评分记录数组，包含账号 UID、用户名、等级、粉丝数和评分
- `ratingPagination`：评分记录分页信息

##### 统计接口

- `GET /api/stats/extensions`：`{ "data": { "chrome": 1000, "firefox": 200, "edge": 300 } }`，某个商店获取失败时对应字段为 `null`。
- `GET /api/stats/contributors`：`{ "data": { "count": 10 } }`。
- `GET /api/stats/leaderboard`：`{ "data": { "users": [{ "id": 1, "name": "user", "voteCount": 20 }] } }`。
- `GET /api/stats/marked-accounts`：`{ "data": { "count": 100 } }`。
- `GET /api/stats/votes`：`{ "data": { "count": 200 } }`。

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
