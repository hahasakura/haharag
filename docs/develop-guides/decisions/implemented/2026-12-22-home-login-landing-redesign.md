# 首页与登录页黑白入口重构

状态：implemented
类型：feature
Owner：frontend/src/pages/HomeView.vue

关于全站配色、首页插画和推荐图标的决定由[网站黑白灰主题、插画与图标](2026-12-23-vector-illustrations-and-icons.md)更新。

## 问题

首页的知识流线 Canvas 背景与彩色首屏元素让入口承担了过多展示职责；登录页使用 900×560 两栏卡片，在 769–899px 视口出现横向滚动，且默认渲染带摆动动画的内置山茶背景。产品要求以参考 Open WebUI 的中性黑白灰视觉统一首页 `/`、登录 `/login` 与首次初始化表单，同时保留可配置品牌名、Logo、标题、页脚协议链接、`login_bg`、主题三态、健康检查重试、草稿交接、UID/手机号登录、协议同意、OIDC 与首次管理员初始化等既有能力。

## 决策

### 实现方案

- **页面级设计 token**：`frontend/src/assets/css/base.css` 与 `base.dark.css` 定义浅深两套 `--landing-*` token，由首页（`HomeView.vue` 拥有）与登录/初始化页（`LoginView.vue` 拥有）根容器使用。浅色背景 `#FFFFFF`、主文字 `#171717`、输入面 `#F8F8F8`、边框 `#E4E4E4`、聚焦边框 `#A3A3A3`；深色背景 `#161616`、主文字 `#FAFAFA`、输入面 `#262626`、边框 `#333333`、聚焦边框 `#737373`；主按钮浅色黑底白字、深色白底深字，悬停和按下使用对应中性色。`--main-700`、`--main-800`、`--main-color` 等全局主色保持不变，黄色只保留在品牌 Logo。文字、边框与图标过渡 150ms，按钮 120ms，不添加位移动效。
- **首页入口**：`HomeView.vue` 保留品牌导航、配置标题（默认“让知识，成为行动。”，长标题自然换行）、居中输入框与版权页脚，顶部导航高 64px，内容宽度在 1440/1024/768/390 视口依次为 768/720/688/358px，对应左右内边距 32/24/20/16px。输入框基础高度 136px、最大内容高度 240px，圆角 26/26/24/22px，聚焦只改变边框颜色。工具栏左侧 `HomeAgentPreview.vue` 以 26px 头像和 14px 文案每 5 秒轮换七个示例智能体，180ms 淡入淡出，输入聚焦、已有输入、页面隐藏或减少动效时暂停；右侧固定显示 `DeepSeek V4.1 Flash` 与 40px 圆形上箭头发送按钮，提示“进入对话，确认后发送”。
- **推荐问题**：`.suggestions` 是 `main` 内唯一的内容区块，标题“试试这些问题”使用 13px/500，四项（会议纪要、学习计划、文案润色、数据分析）为 60px 高、12px 圆角卡片，1440/768 视口两列、390 视口单列，间距列 16px、行 8px，图标来自 `icons.js` 的 Tabler 包装（FileText、BookOpen、PencilLine、ChartColumn），悬停显示浅灰背景与 ArrowUpRight。点击卡片把对应提示词写入输入框、聚焦并置光标到末尾、淡出推荐区但保留其占位高度，同时显示“已填入草稿，可继续编辑并按 Enter 进入对话”；清空输入恢复推荐区。推荐点击只填充草稿，不自动发送或跳转。
- **首页交互与失败边界**：`Enter` 保存单次草稿交接并进入对话，空输入同样进入，`Shift+Enter` 换行，`isComposing` 或 `keyCode === 229` 的输入法确认不触发跳转。文本通过 `sessionStorage` 的 `haharag:session-entry-draft` 跨登录传递，不写入 URL、不覆盖按线程保存的 `localStorage` 草稿，也不调用智能体执行接口。健康检查失败时显示既有错误页与重试；主题按钮复用 `theme.js` 按浅色、深色、自动轮换；页脚优先使用 `infoStore.footer.copyright`，缺省为 `© {brandName} {年份}`。
- **登录与首次初始化**：`LoginView.vue` 去掉默认卡片边框、阴影、双栏与插画，顶部左侧“← 返回首页”、右侧主题按钮，中央 360px（≤560px 时 342px）单列表单。登录标题“登录 {brandName}”24/24/24/22px 600，Logo 56px，字段标签 14px/500，输入框 46px 高、12px 圆角、14px 水平内边距，字段间距 18px，提交按钮为 46px（≤560px 48px）高的胶囊按钮。密码与初始化密码字段保留显示/隐藏切换。协议行仅在用户协议与隐私协议地址同时配置时显示，默认不勾选，链接新窗口打开；未勾选提交或 OIDC 时提示“请先阅读并同意《用户协议》和《隐私协议》”。
- **登录反馈**：表单校验、错误凭据、账户锁定、OIDC 失败均通过顶部居中的全局 `message` 呈现，错误带 `.ui-message-error`，字段使用红色边框，提交后聚焦首个错误字段，输入时清除对应字段错误，卡片内不渲染错误文案。服务端健康检查失败显示进入文档流的顶部状态条“服务连接失败，请检查网络连接。”与“重试”，不遮挡返回首页和主题入口。423 锁定显示“账户已锁定，MM:SS 后重试”并每 30 秒最多重试一次；提交中按钮保持原宽高并显示“正在登录”与旋转图标。OIDC 区域包含“或”分隔线、Key 图标与配置名称的描边按钮，检查配置时显示等高骨架，禁用或首次初始化时隐藏；OIDC 跳转前保存 `oidc_redirect`。
- **首次初始化与自定义背景**：首次运行沿用登录页视觉与顶部入口，表单宽 368px，字段为 UID（3–20 位字母、数字或下划线，占位“3–20 位字母、数字或下划线”）、手机号（可选）、密码（占位“至少 8 个字符”）、确认密码、协议行与“创建管理员账户”按钮；页面允许纵向滚动，不请求或展示 OIDC。`login_bg` 仍由 `infoStore.branding` 拥有：空值时纯中性单列且无任何内置插画；配置为有效图片且视口宽度不小于 1024px 时在左侧显示 `.login-bg-panel`；窄屏隐藏；图片加载失败回退为无背景单列，不回退到任何内置图。相关配置说明更新于 [产品品牌配置](../../../advanced/branding.md)。
- **动效与可达性**：首页内容 200ms 淡入、登录表单 180ms 淡入、推荐区淡出 150ms、toast 180/150ms；无视差、开屏、持续背景动画、悬停缩放或位移。`prefers-reduced-motion: reduce` 下关闭动画与过渡，示例智能体不再轮换。
- **兼容契约**：保留既有兼容钩子和类名（`#home-title`、`#home-prompt`、`.entry-shell`、`.entry-composer`、`.entry-toolbar`、`.entry-actions`、`.entry-model`、`.primary-button`、`.header-actions`、`.header-chat`、`.header-docs`、`.brand`、`.site-footer`、`.third-party-login`、`.server-status-alert`、`.login-card`、`.form-wrapper` 等），`infoStore`、认证 API、路由守卫与重定向恢复逻辑不变。删除 `frontend/src/modules/home/ui/KnowledgeFlow.vue` 及首页对它的引用；浏览器回归更新为验证新视觉与交互。

本决定取代[登录页与首页视觉重构（归档）](../archived/2026-12-22-login-home-refactor.md)和[登录页默认背景是一张山茶折枝 SVG（归档）](../archived/2026-11-10-login-builtin-backdrop.md)，并更新[首页单屏输入入口与知识流线](2026-10-16-home-entry-screen.md)的视觉、推荐问题与知识流线部分，以及[登录卡片固定尺寸，错误用 Message 展示](2026-11-06-login-card-fixed-message.md)的卡片尺寸与单列布局部分。

## 替代方案

- 保留知识流线 Canvas 与鲜艳首屏：与参考产品的克制单屏入口冲突，且持续背景动画需要额外帧率与降级维护，删除该组件与其浏览器断言。
- 修改全局 `--main-*` 主色实现黑白主题：会改变工作区、知识库与管理页面的主色，采用页面级 `--landing-*` token 限定作用域。
- 登录页继续使用 900×560 双栏卡片或保留内置山茶背景：在中窄视口溢出且不符合参考视觉；改为居中单列，同时保留显式配置 `login_bg` 时的宽屏视觉栏与缺图回退。
- 推荐问题点击后自动发送或把正文放入 URL：前者跳过工作区确认与草稿编辑，后者泄漏正文并覆盖重定向语义；改为填充输入框、显示交接提示并通过一次性 sessionStorage 草稿跨登录交接。
- 引入 UI 组件库、动效库或字体服务：现有 Vue 组件、Tabler 包装与 scoped LESS 足以实现目标视觉，不增加依赖。

## 后果

首页只保留一个推荐区 section，不再绘制知识流线，也不再有背景 Canvas 性能开销；不修改全局主色，工作区、知识库和管理页面保持原配色。登录页任意视口不再出现横向滚动，默认无插画；显式配置的 `login_bg` 只在 1024px 及以上显示，加载失败时退化为单列。头部 OIDC 失败提示在 800×600 长文案下可能与居中 Logo 区域部分重叠，但不遮挡返回入口且表单可滚动访问。所有页面变化与交互回归由更新后的三个浏览器脚本和真实 Chrome fixture 验证覆盖；旧视觉专项记录已归档冻结。

## 验证

- 使用本机 headless Chrome、Chrome DevTools Protocol、本地 Node fixture API 与 Vite 开发服务器执行 `需求测试/home-login-redesign/` 对应验证脚本：152 项断言通过、0 失败。覆盖首页浅深色 token、排版、响应式（1440/1024/768/390）、长标题、自定义品牌、健康检查失败与重试、推荐点击精确提示词/聚焦光标/占位保持/清空恢复、Enter 与 Shift+Enter 及 IME、主题三态、草稿跨登录交接且不写入 URL 与不覆盖既有线程草稿、示例轮播 5 秒周期及聚焦/输入/减少动效暂停；登录与初始化页浅深色、无卡片布局、密码切换、协议显示条件与警告、校验 toast 顶部居中、红框、首错聚焦、输入清除错误、错误密码、服务失败状态条及重试、OIDC 关闭/开启/自定义名称/骨架/首次运行隐藏/跳转前 `oidc_redirect`、锁定倒计时、提交 loading、自定义背景宽屏显示/窄屏隐藏/缺图回退、初始化字段校验与滚动可达、800×600 短屏错误态与 390×844 移动端。
- 截图与断言结果保存于仓库 `需求测试/home-login-redesign/screenshots/` 与 `需求测试/home-login-redesign/verification-results.json`，覆盖要求的 13 张验收截图（首页浅色/深色/聚焦/推荐填充 1440×900、首页 768×768、登录浅色/深色/错误/OIDC 1440×900、初始化 1024×768、登录 768×768、800×600 短屏错误、390×844 移动端）及补充状态（服务失败、移动端登录、锁定、loading、自定义背景、800×600 初始化）。
- `node --check` 检查 `frontend/test/browser/homeEntry.js`、`loginBackdrop.js`、`enterprise-login.playwright.js` 通过；浏览器脚本已同步新 DOM 与交互断言。
- 前端质量门：`pnpm run lint:check` 通过（exit 0）；`pnpm run build`（含 `tsc` typecheck 与 Vite 构建）通过，仅保留既有大于 500kB chunk 提示。
- 文档质量门：`cd docs && pnpm run build` 通过；`python scripts/ci/verify_engineering_contracts.py` 不再报告本决定及相关归档记录，命令在本工作区因 25 个既有 `.github/workflows/*` 路径缺失（仓库快照未包含 `.github` 目录）返回失败；`python -m unittest scripts.ci.test_verify_engineering_contracts` 运行 56 项，55 项通过，1 项在 Windows `tearDown` 清理临时目录时因目录非空报 `WinError 145`（`test_personal_skill_service_is_the_only_service_with_workspace_root_access`，与本次文档变更无关）。
- `pnpm run test:unit` 通过：1172 项测试、0 失败（耗时约 650 秒）。
- 未执行：真实后端认证与初始化写库、真实 OIDC 提供方跳转、`playwright-cli` 驱动（环境未安装该工具）；浏览器结论来自 fixture API 与真实 Vite 页面。
