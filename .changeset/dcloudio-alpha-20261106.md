---
'@lh-ui/uniapp': patch
---

# @dcloudio alpha 全家桶升级 + 存量收紧（M5.0）

- 9 个 @dcloudio 运行时包（uni-app / uni-app-harmony / uni-components / uni-h5 /
  uni-mp-weixin / uni-mp-alipay / uni-mp-toutiao / uni-stat / vite-plugin-uni）
  统一从 `3.0.0-alpha-5030120260930001` 升级到 `3.0.0-alpha-5030620261106001`
  （DCloud 2026-11-06 构建，约 5 周差距；全家桶按构建号整组联动）。
- 升级后全量回归（AI 代跑用户授权）：**758 单测全过**（72 文件）+ vue-tsc typecheck
  零错误 + eslint 零告警 + build:assets 65 组件产物 + verify:wxss 69 文件零违规。
  无破坏性变更。
- devDependencies 级升级，发包产物只含 src（零运行时依赖变更），消费者无感知。
- 收紧：manifest.json 清除 uni 脚手架残留的 app-plus / quickapp 段（D-7 不做 App
  原生）、package.json 移除 dev:app 脚本、AGENTS.md share 版本 `^0.3.0` → `^0.5.0`
  同步、鸿蒙依赖与 LhImageViewer 不交付决策入计划文档（§二十 D-12）。
