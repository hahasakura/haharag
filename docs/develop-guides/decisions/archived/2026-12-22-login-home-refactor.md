# 登录页与首页视觉重构

状态：archived
类型：feature
Owner：frontend/src/pages/LoginView.vue

该记录由[首页与登录页黑白入口重构](../implemented/2026-12-22-home-login-landing-redesign.md)取代，保留历史取舍。

## 问题

登录卡片固定为 900px 宽，在项目最低支持宽度 768px 下卡片越出视口并出现整页横向滚动（[前端 UI/UX 审计](../../audits/frontend-ui-ux-audit-2026-11-17.md) #4）。登录副标题、第三方登录分隔文案、页脚链接与版权信息的对比度不足，浅色下低于 4.5:1（同一审计 #5）。登录页与首页的品牌字体、按钮状态、主题色与响应式细节由两个页面各自维护，视觉语言不一致。

## 决策

登录页与首页沿用现有 DOM 契约、交互状态与主题 token，仅重构样式结构与少量模板语义。

- **登录页响应式**：桌面视口保留 `.login-card` 900×560 与左右两栏。`@media (max-width: 768px)` 下卡片切换为单列：`width: 100%; max-width: 420px; height: auto; border-radius: 16px`，隐藏 `.card-side.is-image`，`.card-side.is-form` 内边距收敛为 32px 24px，`.form-wrapper` 最大宽度 360px；`@media (max-width: 420px)` 进一步收敛页面与表单留白（`.login-main` 顶部 80px、左右 12px，表单内边距 28px 18px，欢迎标题 20px）。`.login-main` 使用 `padding: 88px 20px 16px`，`.page-footer` 使用 `padding: 16px 24px 20px`。
- **登录页语义与对比度**：品牌区域 `brand-container` 作为返回首页链接（`<a>` 配合 `goHome`），页脚分隔线加 `aria-hidden="true"`。`.welcome-subtitle`、`.third-party-login .divider span`、`.footer-links a` 与 `.copyright` 统一使用 `--gray-600`，浅色与深色下计算对比度均达到 4.5:1 以上；`.footer-links .divider` 保持 `--gray-400` 装饰分隔。移除了卡片外的 `.top-logo` 与 `.back-home-btn` 样式。
- **登录错误呈现**：登录错误继续通过全局 `message` 弹出，`FeedbackHost` 为错误 toast 增加 `ui-message-error` 类以保持浏览器回归选择器；登录卡片内不渲染 `.error-message`，`.ui-form-item-explain` 继续隐藏。800×600 下 OIDC 错误态与初始化校验态保持 900×560 卡片且表单不被裁切。
- **首页样式**：保持模板结构与行为，仅调整样式。`.brand` 为 20px、字重 600、行高 1、颜色 `--gray-700`；`.brand-main` 与登录页 `.brand-main` 使用相同字体、字号、字重、行高与主题颜色。`.entry-composer` 占位符使用 `--gray-600`，1440 宽浅深主题对比度不低于 4.5:1；标题使用 `--gray-600`、`.title-accent` 使用 `--gray-1000` 与 `--gray-400` 下划线；`.primary-button` 与 `.header-chat` 保持浅色黑底白字、深色白底深字的常态/悬停/按下/键盘焦点状态。保留 `max-height: 760px` 压缩规则与 `prefers-reduced-motion` 规则。
- **响应式与长内容**：首页在 768×768、1024×768、1280×720、1440×900、1920×1080 下无横纵溢出，标题不超过三行，输入区水平居中，页脚与主要控件可见；长品牌名不使右上操作区越界，长标题在 main 内自然滚动且页面高度可超过视口。

### 界面取舍

768px 及以下修复了横向溢出。受既有浏览器回归 `enterprise-login.playwright.js` 约束，800×600 下 OIDC 错误态与初始化校验态必须保持 900×560 卡片且表单不裁切，因此 769–899px 范围继续使用居中的 900px 卡片，页面可能出现横向滚动。后续若放宽 800×600 固定尺寸断言，可在该区间采用与 768px 相同的单列收缩规则。

## 替代方案

- 全局压缩登录卡片宽度以适应所有视口：会破坏 800×600 下 900×560 的既有验收契约与左图比例。
- 为窄屏单独隐藏表单或改用弹窗：会丢失登录入口与错误反馈，不采用。
- 只修改文字颜色 token 而不检查深色模式：无法同时满足浅色与深色对比度要求。

## 后果

登录页在 768px 及以下无横向滚动、左图隐藏、登录按钮可见；1024px 及以上保持 900×560 桌面卡片；800×600 保持固定尺寸与表单可见。辅助文案在浅色与深色主题均达到可读对比度。首页视觉层级、按钮状态与品牌字体和登录页对齐，既有输入、主题、预览轮播、草稿交接与知识流线行为不变。

本决定更新[登录卡片固定尺寸，错误用 Message 展示](../implemented/2026-11-06-login-card-fixed-message.md)的窄屏行为与错误 toast 类名，补充[首页单屏输入入口与知识流线](../implemented/2026-10-16-home-entry-screen.md)的样式与响应式细节，并保持[登录页默认背景是一张山茶折枝 SVG](2026-11-10-login-builtin-backdrop.md)的背景选择与回退规则。

## 验证

- `pnpm run lint:check`、`pnpm run test:unit`、`pnpm run build` 通过。
- Chrome DevTools Protocol 首页探针 67 项通过：加载/错误重试、空输入发送与登录跳转、草稿交接只追加一次、主题三态、按钮四态、品牌字体、占位符与辅助文案对比度、知识流线聚焦收淡与恢复、减少动效、示例轮播与定时器清理、五档视口布局、长品牌名与长标题。
- Chrome DevTools Protocol 登录探针 100 项通过：1440/1024/800/768/375 的卡片尺寸、滚动宽度、表单位置、左图隐藏与按钮可见，浅深主题辅助文案对比度，内置背景与自定义 `/login-bg.jpg` 成功及 404 回退，OIDC 开启/关闭、800×600 错误与初始化校验态卡片 900×560 且 `.ui-message-error` 可见，`.brand-main` 与首页品牌字体一致。
- 错误态补充探针 10 项通过：1440×900 与 768×800 下 `.server-status-alert` 进入文档流、`.login-navbar` 位于提示条下方且品牌链接可点击；768 无横向溢出；关闭失败开关点击重试后提示条消失、顶栏回到顶部。`enterprise-login.playwright.js` 增加同一状态断言。
- 截图覆盖首页与登录页浅色/深色 1440/768、375、loading、服务失败与 800×600 错误/初始化状态，并人工目视核对。
- 未执行：真实后端认证、真实 OIDC 提供方与 `playwright-cli` 驱动；受环境缺少 Playwright 包限制，改用本机 Chrome 与 fixture mock API 复核 DOM 与计算样式。