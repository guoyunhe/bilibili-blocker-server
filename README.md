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

## 文档

- [API 文档](./docs/api.md)
- [贡献指南](./CONTRIBUTING.md)
