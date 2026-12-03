---
'@lh-ui/uniapp': minor
---

新增 `lh-search` 搜索框组件（新组件族批次 1）：

- **形态**：input 的搜索语义壳（形状 + 搜索键 + 取消），防抖触发 / 类名 /
  清除显隐全部消费 `@lh-ui/share/core/search` 纯逻辑
- **事件**：update:modelValue（防抖合并回写）/ search（原生 input
  confirm-type="search" 的 @confirm 映射）/ cancel / clear / focus / blur
- **Props**：modelValue / placeholder / shape（round 默认、square）/
  clearable（默认 true）/ disabled / readonly / maxLength / cancelText /
  ariaLabel / customClass / sx
- 平台差异登记：搜索键由原生 input 的 confirm-type 承接（web 三端为 Enter）
- demo 页（pages/search）+ 九语言 docs + 单测 12 例；样式经 build-styles 净化
