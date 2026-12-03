---
'@lh-ui/uniapp': minor
---

# M5.2：飞书（MP-LARK）+ QQ（MP-QQ）实验性加列

- 平台矩阵新增**飞书小程序（MP-LARK）**与 **QQ 小程序（MP-QQ）**两列（🧪 实验性，
  同支付宝 / 抖音 / 鸿蒙口径：编译期门禁通过，真机回归待使用者）。
- 工程配置：`manifest.json` 加 `mp-lark` / `mp-qq` 两段（同 mp-weixin 模板）；
  `package.json` 加 `dev:mp-lark` / `build:mp-lark` / `dev:mp-qq` / `build:mp-qq`
  四条脚本；devDependencies 加 `@dcloudio/uni-mp-lark` / `@dcloudio/uni-mp-qq`
  （钉死 `3.0.0-alpha-5030620261106001`，全家桶同构建号），dep-check 清单
  10 → 12 包同步纳入。
- `src/adapter/platform.ts` 新增 `LH_IS_MP_LARK` / `LH_IS_MP_QQ` 编译期常量
  （IIFE 套路）；`getLhLibVersion()` 不动（两端均无 root-portal，兜底分支返回
  null）；**lh-root-portal.vue 零改动**——两端同抖音自动落页内 fixed 分支。
- **QQ 官方 wiki 文档取证**（q.qq.com，AI 代跑用户授权的「编译 + 文档取证」深度）：
  ① QSS 原文「QQ 小程序同时兼容 WXSS 样式语言……QSS 具有 CSS 大部分特性。
  与 CSS 相比扩展尺寸单位与样式导入」（另注 iOS 8 及以下 flexbox 需
  `display: -webkit-flex`）；② `SelectorQuery.in(Component component)` 原文
  「将选择器的选取范围更改为自定义组件 component 内。（初始时选择器仅选取页面
  范围的节点）」——in() 支持坐实；③ `qq.pageScrollTo` 官方参数表仅
  `scrollTop`（必填）+ `duration`（默认 300）+ 回调——**无 selector 坐实**，
  anchor 的 scroll-view 内定位走 `update:scrollIntoView` 事件契约。飞书开放
  平台文档站无法渲染，以 uni-app 官方兼容表 + Taro lark 插件（.ttml/.ttss）
  证据链为准，真机回归兜底。
- 验证（AI 代跑用户授权）：`pnpm build:mp-lark` / `pnpm build:mp-qq` 编译冒烟均
  通过（`DONE Build complete.`）；**758 单测全过**（72 文件）+ verify:wxss
  69 文件零违规 + dep-check exit=0。
- 文档：计划文档 §二矩阵加两列 23 行 + 平台范围 + M5.2 里程碑 + §二十 D-14
  决策登记（调研结论 + 取证原文 + 保守落位）；`docs/guide/platform.md` 加两行、
  两列与「飞书 / QQ 的具体限制」小节；`docs/guide/mp-regression.md` 加飞书/QQ
  回归章节；AGENTS.md 平台范围与包数同步；verify-wxss 覆盖口径「五端」→「七端」。
