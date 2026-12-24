# 像素农场图标、favicon 与头像

状态：implemented
类型：feature
Owner：frontend/src/shared/lib/avatar/generator.js

关于图标、站标与默认头像的决定由[网站黑白灰主题、插画与图标](2026-12-23-vector-illustrations-and-icons.md)更新。

## 问题

系统文件类型、文件夹、设备平台与站点 favicon 原先使用通用线性图标，头像默认使用 Lorelei、Gaze 与 Notionists 等不同插画风格，整体视觉语言不一致。需要在保持本地生成、自定义图片优先、既有文件图标路径名与头像调用契约的前提下，统一为星露谷像素农场风格，并明确第三方美术许可。

## 决策

### 实现方案

统一样式由本地像素 SVG 资产与本地 DiceBear 生成器承担，不引入远程图片或外部头像 API。图标路径名、`<img>` 引用方式和头像显式风格参数保持兼容；默认头像与像素角色色卡切换到像素农场主题，许可声明随发布资源更新。

#### 像素图标与 favicon

[文件与文件夹图标](https://github.com/hahasakura/haharag/tree/main/frontend/src/assets/icons/files) 使用 16×16 像素网格，[设备图标](https://github.com/hahasakura/haharag/tree/main/frontend/src/assets/icons/devices) 使用 24×24 像素网格；描边统一为 `#3a2a1e`，采用暖金与农场自然色板，SVG 根节点声明 `viewBox="0 0 N N"`、`shape-rendering="crispEdges"`。原有 23 个文件图标路径文件名保持不变；web 徽记、文件夹表情与 Chrome 外描边按像素网格重绘，Chrome 外圈先收集边界像素再写入，避免逐格扩散。文件通过 `<img>` 或 CSS 引用，不依赖 `currentColor` 继承。图标由本地字符网格离线生成并直接入库，不增加运行时依赖。

[frontend favicon](../../../../frontend/public/favicon.svg) 为 32×32 像素太阳镜农场头像加绿叶；[docs favicon](../../../../docs/public/favicon.svg) 为 18×18 micro 版本并带 `role="img"`、`aria-labelledby`、`title` 与 `desc`；[favicon.ico](https://github.com/hahasakura/haharag/blob/main/docs/public/favicon.ico) 封装 16、32、48 三帧。

#### 像素农场头像

[头像生成器](../../../../frontend/src/shared/lib/avatar/generator.js) 的默认风格映射为 `user: pixel-art`、`agent: pixel-art`、`session: pixel-art-plain`。[共享色卡](../../../../frontend/src/shared/lib/avatar/presets.js) 为每套 preset 的 `light.pixel` 配置 `clothing`、`hair`、`hat`、`skin`、`eyes`、`mouth`、`glasses`、`accessories` 通道，`pixel-art` 使用预设浅色底纸并保持深浅主题人物色一致，`pixel-art-plain` 复用同一像素定义并去掉背景色块以保持透明。显式 `lorelei`、`notionists`、`gaze`、`glyphs`、`clay`、`shape-grid` 风格继续可用；`pixel-art-neutral` 与 `pixelbot` 未注册到前端生成器。

头像备用图标改为 Tabler `IconRobot`、`IconUser`、`IconSchema`，浅色背景 token 在深浅主题下保持不变。`avatar-licenses.txt` 补充 Pixel Art（DiceBear，CC0 1.0，来源 `https://www.figma.com/community/file/1198754108850888330`）声明，保留 Glyphs 的 Matt Houser CC BY 4.0 署名与其他 CC0 风格声明。[浏览器头像探针](../../../../frontend/test/browser/avatarSystem.js)、[色卡探针](../../../../frontend/test/browser/avatarThemeColors.js) 与[实体入口探针](../../../../frontend/test/browser/avatarEntityStyles.js) 已同步覆盖 pixel-art、pixel-art-plain 与默认智能体目录、用户背景、会话透明和 18px 入口断言。

## 替代方案

- 继续使用旧插画头像并在外层加像素边框：人物几何仍非像素风格，无法形成统一农场视觉。
- 新增在线像素头像 API：默认头像依赖网络，且与本地生成、离线可用和稳定许可的既有约定冲突。
- 删除旧六种风格：会破坏显式选择旧风格的调用方与原生输出比较测试。

## 后果

头像视觉切换为像素农场人物，文件与设备图标视觉统一，旧 SVG 路径名和 `<img>` 引用方式保持兼容。DiceBear 依赖版本未增加，`@dicebear/styles` 已包含 Pixel Art 定义；新增第三方许可文本随 `frontend/public/avatar-licenses.txt` 发布。默认风格替换与旧风格的相对明暗行为由本记录更新，按实体区分头像和自定义图片恢复流程保持。

本决定取代[按智能体、会话与用户区分头像](2026-10-31-avatar-entity-styles.md)中的默认风格映射，并更新[自动主题与头像色卡一致性](2026-10-11-theme-auto-avatar-colors.md)中的像素色卡映射。

## 验证

- `node --test test/unit/avatar.test.js test/unit/extensionIconColor.test.js`：7 passed、0 failed；覆盖 pixel-art 与 pixel-art-plain 的原生几何、四套预设、主体色通道、`pixel-art-plain` 透明、许可元数据、旧六种风格兼容与默认映射。
- 像素 SVG 通过离线生成后核对 16px 与 24px 预览，检查描边、透明背景、favicon 32/18 与 ico 帧；docs favicon 含可访问名称与描述。
- 真实页面的头像默认渲染与浏览器头像探针在可用 Chromium 环境中由 Chrome DevTools Protocol 补充核对；当前环境缺少 `playwright-cli` 与 Playwright 包，三个浏览器探针文件未直接执行，作为未验证范围记录。
- 文档同步更新 `design.md` 的头像与图标章节；`pnpm run test:unit`（1172 项基线及本次改动后复跑）与 `pnpm run build` 通过。
