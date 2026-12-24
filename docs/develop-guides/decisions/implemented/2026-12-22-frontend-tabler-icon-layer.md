# 前端图标统一迁移到 Tabler Icons

状态：implemented
类型：simplification
Owner：frontend/src/shared/lib/icons.js

关于默认笔画与本地图标的决定由[网站黑白灰主题、插画与图标](2026-12-23-vector-illustrations-and-icons.md)更新。

## 问题

前端组件图标分散从 `@lucide/vue` 直接导入。系统文件、文件夹、设备图标与 favicon 需要统一为星露谷像素农场风格，若业务模板同时维护两套图标库和两套导入路径，迁移范围与样式回归面会扩大。图标默认尺寸、禁止 flex 收缩和历史按钮类名也需要有单一归属。

## 决策

### 实现方案

业务组件统一从 [共享图标入口](../../../../frontend/src/shared/lib/icons.js) 导入图标。该模块从 `@tabler/icons-vue@3.61.0`（MIT）按路径导入所需图标，通过本地包装组件保留原业务导出名，共导出 208 个图标名称；包装层为未指定 `size` 的图标提供 `1em` 默认值，并透传 Tabler 的 `size`、`stroke`、`strokeWidth`、`color`、`title`、`class`、`style` 等属性。Tabler 组件自带 `tabler-icon` 与 `tabler-icon-{name}` 类名，[全局样式](../../../../frontend/src/assets/css/main.css) 为 `.tabler-icon` 禁用 flex 收缩；历史 `lucide-icon-btn`、`lucide-menu-item` 类名继续作为业务布局与按钮间距选择器保留，减少模板与样式改动。

`frontend/package.json` 移除 `@lucide/vue`，加入 `@tabler/icons-vue`；`frontend/components.json` 的 `iconLibrary` 改为 `tabler`，前端约定与设计规范同步更新。`packages/agent-demo` 是带独立 `package-lock.json` 的公开示例包，不属于 frontend 依赖图，继续保留原有 `@lucide/vue` 依赖。应用组件图标继续使用 Tabler 线性图标，系统文件、设备与 favicon 使用[像素农场图标与头像](2026-12-22-pixel-farm-icons-and-avatars.md)中的本地 SVG 资产。

## 替代方案

- 保留 `@lucide/vue` 并逐步引入 Tabler：两套图标库和两套类名长期并存，迁移无法收敛。
- 在业务模板批量重命名图标导出：迁移面覆盖数百处调用，容易遗漏或改变图标语义。
- 自绘全部界面图标：状态与操作图标数量多，维护成本高于复用成熟图标库。

## 后果

前端组件图标线宽与部分轮廓随 Tabler 图标变化，按钮、导航、状态与空状态通过真实页面截图核对。业务导出名与 `1em` 默认尺寸契约保持稳定，旧 `@lucide/vue` 导入不再生效。历史 `lucide-icon-btn`、`lucide-menu-item` 类名继续存在于 CSS 与模板中。

本决定取代[前端图标库收敛](2026-10-02-frontend-icon-library-simplification.md)中关于保留 Lucide 的部分，并承接[默认图标尺寸](2026-10-09-lucide-default-icon-size.md)的 `1em` 契约。独立 `packages/agent-demo` 不在本次迁移范围。

## 验证

- `pnpm run lint:check`、`pnpm run test:unit`、`pnpm run build` 全部通过；`test/unit/iconDefaults.test.js` 验证未指定尺寸的图标输出 `width="1em"`/`height="1em"`，显式 `size` 与 CSS 尺寸保持优先。
- 真实页面通过 Chrome DevTools Protocol 在登录页、首页、`/agent` 与 `/agent-manage` 核对 Tabler 图标渲染、尺寸与状态，浅色与深色主题均可辨认；首页 `.entry-model`、按钮与头像备用图标使用本地 `tabler-icon` 类。
- 旧能力不存在：frontend 的 `src`、`package.json` 与锁文件不再依赖或导入 `@lucide/vue`，`frontend/components.json` 不再指向 `lucide` 图标库，`.lucide` 图标默认样式由 `.tabler-icon` 承担。
- 重新引入条件：仅在 Tabler 缺少与业务语义等价的图标，且评估包体与视觉影响后，才允许补充本地 SVG 或备用图标实现，并须同步记录。
