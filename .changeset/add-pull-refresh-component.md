---
'@lh-ui/uniapp': minor
---

新增 `lh-pull-refresh` 下拉刷新组件（新组件族批次 1）：

- **形态**：scroll-view refresher 事件映射（`refresher-enabled` /
  `refresher-triggered` / `refresher-threshold`，不手写手势），状态机与
  文案派生全部消费 `@lh-ui/share/core/pull-refresh` 纯逻辑
- **事件**：update:modelValue（v-model 回写）+ refresh（到顶触发）；
  refresherpulling 驱动 pulling/loosing 状态与头部高度联动，abort/restore 复位
- **Slots**：default（内容）+ head（自定义头部，作用域参数 { state }）
- 平台差异登记：alipay 端无 refresher，降级页面级 onPullDownRefresh
  （见 docs）；web 三端为 touch 手势
- demo 页（pages/pull-refresh）+ 九语言 docs + 单测 10 例；样式经
  build-styles 净化；文案走语言包 pullRefresh.*（十语言包已同步）
