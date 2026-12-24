# 网站黑白灰主题、插画与图标

状态：implemented
类型：feature
Owner：frontend/src/assets/css/base.css

## 问题

像素网格在不同尺寸下有明显锯齿。文档站、产品入口和工作区各自强调不同的颜色。去掉色相后仍须让用户区分文件类型、辨认主要操作和判断交互状态。

## 决策

### 实现方案

产品和文档站共用[基础色板](https://github.com/hahasakura/haharag/blob/main/frontend/src/assets/css/base.css)与[暗色覆盖](https://github.com/hahasakura/haharag/blob/main/frontend/src/assets/css/base.dark.css)。[共享按钮](https://github.com/hahasakura/haharag/blob/main/frontend/src/shared/ui/button/index.ts)将操作层级映射到填充和描边。悬停、按下和禁用使用明度变化，键盘聚焦使用独立轮廓。成功、警告与错误提示保留语义色。统计图表、用户文件和自定义图片独立于站点配色。

默认站标和首页插画中的折纸飞鸟采用杏橙色，深浅主题保持同色，主按钮使用炭黑与暖白，纸白背景与暖灰侧栏分层。导航选中标记和键盘焦点呼应品牌色，浅色背景采用深陶橙，避免亮橙用于小字时对比不足。推荐图标保留少量杏橙，取消整图反色以免深色模式偏蓝。产品首页按[产品品牌配置](../../../advanced/branding.md)展示插画，推荐任务使用本地小图。文档站首页使用静态 SVG 替代像素画布与角色图，保留产品截图与文档入口。文件、文件夹和设备沿用原有文件名与解析路径，灰阶折面配合类型符号区分用途。操作图标仍通过 Tabler 入口传递尺寸和线宽。

[头像组件](https://github.com/hahasakura/haharag/blob/main/frontend/src/shared/ui/FallbackAvatar.vue)优先展示自定义图片，缺省时按稳定身份在本地生成几何图形、人物或透明会话头像。显式风格、图片加载失败后的可访问图标和网络恢复行为保留。默认风格与配色见[设计规范](../../design.md)。

本决定更新[像素农场图标与头像](2026-12-22-pixel-farm-icons-and-avatars.md)的默认图形、[图标库入口](2026-12-22-frontend-tabler-icon-layer.md)的默认线宽及[首页和登录页](2026-12-22-home-login-landing-redesign.md)的主题与插画部分。

设置、调试和文件预览弹窗沿用 [DialogContent](https://github.com/hahasakura/haharag/blob/main/frontend/src/shared/ui/dialog/DialogContent.vue) 的视口居中定位。调用方只约束尺寸和内部滚动。额外的 `top` 偏移会叠加半高位移，导致上半部分出屏。设置导航与正文分开滚动，关闭入口固定在滚动区外。

## 替代方案

整体灰度滤镜会改变上传图片、图表和状态反馈。逐页重设颜色容易让弹窗、悬浮菜单和深色主题出现不同的按钮对比度。

## 后果

生成头像的外形随默认风格变化，实体身份和自定义图片保持不变。按钮的动作文字和图标需要明确表达后果。产品与文档站独立发布，更新标志时需同步核对两份 SVG 和文档站 ICO。

## 验证

前端单测核对灰阶、显式图标笔画、设备映射与头像生成。Chromium 使用固定接口数据检查首页与登录的自定义品牌、输入交接、失败恢复及浅深主题，分别核对按钮的按下、悬停、键盘焦点、加载与禁用状态。文件与文件夹按 15、16、20 和 64px 解码检查，文档站检查两种主题的首屏与四个入口。

弹窗通过 DOM 边界、滚动距离与关闭操作验证。给设置弹窗恢复 `top: 5vh` 会让顶部越界，移除偏移后在 1620×846 视口上下各留约 67px。1024×490 视口中，滚动设置导航和正文时关闭按钮保持可见。
