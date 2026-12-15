# 2026年度十佳国产动画 — 匿名投票

GitHub Pages 前端：https://he199809.github.io/animation-vote-2026/
候选片单沿用原 index.html 中 78 部作品。游客无需账号。每个公网 IP 一份选票，1–4 个不重复候选编号。服务器从 Cloudflare 的 CF-Connecting-IP 读取地址并用私密 HMAC 密钥生成去重标识；数据库唯一键防并发重复投票。数据库不保存明文 IP，基础设施日志仍可能记录 IP。共享网络会共用投票资格，换 IP 可能绕过限制。

## 部署
1. 在 Cloudflare Workers 中导入本 GitHub 仓库（或使用官方 Deploy to Cloudflare）。创建/绑定 D1 数据库，绑定名 DB。配置 IP_HASH_SECRET 为至少 32 字符的随机密钥，仅作为 Worker Secret 保存，不要提交到 GitHub；投票期间不要更换。
2. 部署命令 npm run deploy（先应用 D1 migrations，再部署 Worker）。若资源没有自动配置，先创建 D1 并补充 wrangler.toml 中的 database_id，或手动执行 migrations/0001_ballots.sql 并在 Worker 中添加 DB 绑定。
3. 将部署后的 Worker HTTPS 根网址写入 api-config.js 的 VOTE_API_BASE，提交 main 分支。前端未配置时不提交选票。
4. 测试：同一个公网 IP 提交 1–4 部后再次提交应收到 409；5 部、重复作品及无效编号应返回 400；榜单应显示有效票数。不要在正式数据库中使用测试选票，可用测试库或先清空测试记录再开放。旧 GitHub Issues 选票不计入匿名版。

## 2026-12-15 更新
新选票须选择 2–5 个不同候选。Worker 自动创建 ballots_v2，保留原 ballots 表和历史票；旧 IP 仍不可再次投票，榜单合并两表。既有 IP 哈希密钥不轮换。投票成功后浏览器生成 1080×1440 PNG 选票海报，可保存或在支持的浏览器分享；选票回执保存在当前浏览器本地，不包含 IP。Cloudflare 首页直接提供网页。
