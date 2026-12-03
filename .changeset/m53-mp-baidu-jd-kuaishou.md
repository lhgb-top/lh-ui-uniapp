---
'@lh-ui/uniapp': minor
---

# M5.3：百度（MP-BAIDU）+ 京东（MP-JD）+ 快手（MP-KUAISHOU）实验性加列 & 全端集成冒烟

- 平台矩阵新增**百度 / 京东 / 快手**三列（🧪 实验性，同既有五端口径：编译期
  门禁通过，真机回归待使用者）。**360 小程序因无 vue3 编译包**（npm 只停在
  `2.0.2-alpha`）排除，无法纳入全家桶同构建号口径（决策见计划 §二十 D-15）。
- 工程配置：`manifest.json` 加 `mp-baidu` / `mp-jd` / `mp-kuaishou` 三段；
  `package.json` 加 `dev / build:mp-baidu|mp-jd|mp-kuaishou` 六条脚本；
  devDependencies 加 `@dcloudio/uni-mp-baidu` / `uni-mp-jd` / `uni-mp-kuaishou`
  （钉死 `3.0.0-alpha-5030620261106001`，全家桶同构建号），dep-check 清单
  12 → 15 包同步纳入。
- `src/adapter/platform.ts` 新增 `LH_IS_MP_BAIDU` / `LH_IS_MP_JD` /
  `LH_IS_MP_KUAISHOU` 编译期常量（IIFE 套路；平台标识符经 uni-app 官方文档
  原文取证）；`getLhLibVersion()` 不动；**lh-root-portal.vue 零改动**——三端
  同抖音自动落页内 fixed 分支。
- **新增 `scripts/build-smoke.mjs`（本仓首个可复用集成测试）**：`pnpm smoke`
  顺序构建 H5 + 九端产物，逐端断言——构建退出码 0（模板编译错误如 v-bind
  对象 / aria 包未摊开会直接挂构建）、入口文件齐（MP 端 `app.json` /
  `app.js`、鸿蒙 `manifest.json`、H5 `index.html`）、`app.json` pages 非空且
  每页有产物模板文件（pages.json ↔ SFC ↔ easycom 链路）、产物模板 / 样式 /
  json 无残留条件编译指令字面量。支持 `--only` / `--json`，退出码 0/1。
  真机 / 模拟器 UI 验证不在此范围（仍需各端开发者工具，留给使用者）。
- 文档取证：百度 / 京东 / 快手官方文档站均为 JS 渲染站无法取证（同飞书），
  能力登记一律保守——弹层页内 fixed、样式按 WXSS 最严口径、锚点走
  `update:scrollIntoView` 事件契约；verify-wxss 覆盖口径「七端」→「十端」。
- 验证（AI 代跑用户授权）：**全端冒烟 10/10 通过**（9 个 MP 端 pages 数 65、
  无残留条件编译指令；H5 `index.html` 齐）；**758 单测全过**（72 文件，
  `--maxWorkers=2`：本机内存紧张，全并发会崩）+ verify:wxss 69 文件零违规 +
  typecheck 零错误。
- 文档：计划文档 §二矩阵加三列 + 平台范围 + §十一第 16 条 + M5.3 里程碑 +
  §二十 D-15；`docs/guide/platform.md` 加三行（+ 360 🚫 行）、矩阵重建为
  12 列 21 行（原表残缺，借机补齐）与「百度 / 京东 / 快手的具体限制」小节；
  `docs/guide/mp-regression.md` 加三端回归章节；AGENTS.md 平台范围与包数同步。
