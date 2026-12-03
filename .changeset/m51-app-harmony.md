---
'@lh-ui/uniapp': minor
---

# M5.1：鸿蒙端（APP-HARMONY）实验性加列

- 平台矩阵新增**鸿蒙端**列：uni-app 编译到 HarmonyOS NEXT 的 app 通道（非小程序），
  渲染层为 **ArkWeb（WebView）**——CSS 兼容在所有端里最宽松（`page` / fixed / 完整
  web CSS 可用），`root-portal` 概念不适用。交付深度 🧪 实验性（同支付宝 / 抖音口径）：
  编译期门禁通过，真机回归待使用者（DevEco Studio 5.x + 鸿蒙 API 12+）。
- 工程配置：`manifest.json` 加 `app-harmony` 段（`bundleName: top.lhgb.ui.uniapp`，
  家族反域名规范；签名留空，hap 打包交使用者）；`package.json` 加
  `dev:app-harmony` / `build:app-harmony` 脚本。
- `src/adapter/platform.ts` 新增 `LH_IS_APP_HARMONY` 编译期常量（IIFE 套路）；
  `getLhLibVersion()` 不动（鸿蒙无 root-portal 版本门槛，兜底分支自动返回 null）。
- `lh-root-portal.vue` **零改动**：鸿蒙自动落页内 fixed 分支（ArkWeb 下 fixed 完整
  可用）；后续真机回归通过后可评估并入 H5 的 teleport 分支（计划文档 §二十
  D-13 后续评估项）。
- devDependencies 补 `@dcloudio/uni-app-plus`（同 `alpha-5030620261106001`）：
  `uni-cli-shared` 在 app 系编译时引用其运行时模块，与是否做 app-plus 产物无关；
  dep-check 全家桶清单 9 → 10 包同步纳入。
- 验证（AI 代跑用户授权）：`pnpm build:app-harmony` 编译冒烟通过（`DONE Build
  complete.`）；`pnpm test` 回归（vitest 是 H5 语义，鸿蒙差异测不出）。
- 文档：计划文档 §二矩阵加鸿蒙列 23 行 + 平台范围表述 + §十四 M5.1 里程碑 +
  §二十 D-13 决策登记（调研结论 / 保守落位理由 / 工具链门槛）；`docs/guide/platform.md`
  加鸿蒙行与「鸿蒙端的具体限制」小节；`docs/guide/mp-regression.md` 加鸿蒙回归
  章节（DevEco 打开方式 + 差异走查重点）；AGENTS.md 平台范围同步；
  verify-wxss 头注释覆盖口径「四端」→「五端」。
