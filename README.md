# 2026年度十佳国产动画 — 匿名投票
前端：https://he199809.github.io/animation-vote-2026/
备用：https://animation-vote-2026.heli457715046.workers.dev/
78 部候选；每公网 IP 一份选票，新选票须含 2–6 个不同编号。旧 ballots 与 ballots_v2 表保留，新增 ballots_v3 自动初始化。三表按 IP 去重计票，旧 IP 不可重投。私有 HMAC 密钥不轮换；不保存明文 IP。共享网络共用资格，换 IP 可能绕过。
投票后生成 1080×1440 PNG 分享图，支持 2–6 部作品、居中金边卡片和投票二维码；不显示开播时间或 IP 限制。
## 部署
GitHub Pages main 根目录，Cloudflare Worker 由 GitHub 自动部署，D1 绑定 DB。/api/health 应返回 ready:true、version:web-v11-six-votes。测试仅用隔离库，避免影响正式计票。

## QQ 图片保存优化
新版投票成功时返回独立的图片上传凭证。QQ/微信内置浏览器自动上传本地 1080×1440 PNG 至原 D1 数据库的 vote_posters 表（单图上限 1 MB），生成 24 小时内可访问的不可猜测 HTTPS 原图链接，供原生长按保存。持链接者可查看图片；不含明文 IP，过期图片会在后续上传时清理。旧选票没有新版凭证，可继续使用本地预览。普通浏览器保留直接下载；无需修改任何绑定或配置。新版 health 版本 web-v12-qq-save。

## 提交可靠性更新
新选票写入 ballots_v4，旧三表保持不变并统一去重统计。客户端持久化随机请求凭证，网络中断后重试同一选票不会重复计票。支持简单 text/plain JSON 请求以减少跨域预检；保留旧 application/json 客户端支持。热实例缓存稳定 HMAC 密钥与已初始化表状态，QQ 图片上传与投票分离。健康检查版本 web-v13-reliable-vote。

## 新一轮投票（round2）
移除苍兰诀2（ID 45），其余 ID 不变，共77部；2–6票，每 IP 一次。新榜单仅统计新表 ballots_round2，旧表原样归档，不再限制新一轮投票。旧页面请求必须刷新到新轮次，客户端使用新的回执及暂存键，避免旧选票误提交。分享图和复制链接使用 Cloudflare 入口。健康检查 web-v14-round2。不要删除或重建 ballots_round2 或更换密钥。

## GitHub 主入口与 QQ 性能优化
主入口及新生成二维码切回 https://he199809.github.io/animation-vote-2026/ 。Worker 仍为原 API，round2、77 部候选及计票表均不变。减少选中时 DOM 重建、延迟搜索、兼容旧 dialog、同凭证自动重试、快速数据库初始化；图片预览不等待远程图加载。health 版本 web-v15-github-qq。

## v16 提交兼容性
普通 fetch 失败时改用 XHR 重试；QQ 确认框提供原生 POST 表单备用路径（同一轮次、同一请求凭证、同一计票表），成功后 303 回 GitHub 并恢复回执。请求凭证同时保存在 localStorage/sessionStorage（可用时）。去掉跨请求共享未完成的 D1 Promise，重试查询走主库会话。保留现有数据与 IP 去重，不将失败误报为成功。health 版本 web-v16-submit-fallback。

## v17 跨应用网络去重
QQ、微信、普通浏览器和两种入口共用 round2 表。服务端归一化 IPv4/IPv6、IPv4-mapped IPv6，Cloudflare pseudo IPv4 时使用其真实 IPv6 头；新 IPv6 选票按 /64 网段去重，兼容原有完整 IP 哈希。用同一条条件 INSERT 原子检查哈希别名及主键。打开页面非阻塞查询网络资格，不影响提交失败重试。旧选票保留；此前只存完整 IP 哈希，无法逆推旧 IPv6 网段，不同出口也无法匿名识别同一设备。共用网段可能限制不同用户，严格一人一票需身份验证。health: web-v17-network-dedup。

## v18 QQ 直接回执
兼容 POST 表单提交成功后直接返回 Worker 内嵌成功页，不再跳回 GitHub；失败时同一页面恢复原请求凭证，避免重新选票。数据库初始化也纳入兼容错误处理。保留原有计票表与所有去重规则，正常投票仍从 GitHub 主入口开始。health: web-v18-qq-direct-receipt。

## v21 QQ 轻量模式
GitHub lite.html 和 Worker /lite 使用原生 HTML 表单，老内核或禁用脚本也可阅读和投票；脚本可用时辅助计数、暂存请求凭证。与完整版共用 round2 表及网络去重。轻量回执在 Worker 直接生成 HTML，分享图入口返回完整版；原始主入口及二维码不变。网络无法访问两主机时本方案不能解决。health web-v21-qq-lite。

## v23 长期原图链接
本节取代此前24小时有效期说明。原图 GET/HEAD 和上传复用均不检查有效期，不再自动删除旧图。保留原 vote_posters 表、图片 ID、路径及 expires 兼容列；新图片 API 返回 expires:null。已在旧版本清理掉的图不能自动恢复，可使用原投票回执重新生成。链接持有者可长期查看，存储仍受 D1 容量和托管服务持续运行约束。投票数据及规则不变。health: web-v23-permanent-posters。

## v24 榜单分享图
实时榜单成功读取后可生成本地高清 PNG，按当前同票并列规则保留所有排名不超过10的作品，带统计时刻（北京时间）、有效选票数、累计票数及固定投票二维码；无须先投票，不新增公开图片上传接口。手机长按保存，系统浏览器下载或支持时调用原生分享。个人分享图原有长期链接不变。health web-v24-rank-share。

## v26 高清图片保存
QQ 内点击个人/榜单高清保存时直接准备 HTTPS PNG 并打开，保留本地下载、复制链接及长按选项。新轻量上传使用 text/plain 封装，减少跨域预检；个人原图继续使用原表和永久路径。榜单原图使用独立表、签名短期上传凭证、每网络每10分钟最多一张不同图（内容相同可复用）、全局200张容量保护（单图1.5MB）；已保存原图不设有效期，超限回退本地保存。凭证时效不等于原图时效。榜单图片为客户端生成快照，不改变计票。health web-v26-image-save。

## v27 相册保存
手机端个人和榜单图片保存按钮优先在点击事件中直接调用 Web Share API 分享已生成的 PNG 文件；用户在系统面板选择存储图像或相册目标。支持性由 canShare 检测，取消不强制打开其他页面，不宣称已写入相册。若接口受限，保留 HTTPS 原图长按保存、本地下载和复制链接。普通网页没有直接写入相册权限；实际功能取决于 QQ 内核、操作系统与用户授权。health web-v27-album-save。
