# 2026年度十佳国产动画 — 匿名投票
前端：https://he199809.github.io/animation-vote-2026/
备用：https://animation-vote-2026.heli457715046.workers.dev/
78 部候选；每公网 IP 一份选票，新选票须含 2–6 个不同编号。旧 ballots 与 ballots_v2 表保留，新增 ballots_v3 自动初始化。三表按 IP 去重计票，旧 IP 不可重投。私有 HMAC 密钥不轮换；不保存明文 IP。共享网络共用资格，换 IP 可能绕过。
投票后生成 1080×1440 PNG 分享图，支持 2–6 部作品、居中金边卡片和投票二维码；不显示开播时间或 IP 限制。
## 部署
GitHub Pages main 根目录，Cloudflare Worker 由 GitHub 自动部署，D1 绑定 DB。/api/health 应返回 ready:true、version:web-v11-six-votes。测试仅用隔离库，避免影响正式计票。
