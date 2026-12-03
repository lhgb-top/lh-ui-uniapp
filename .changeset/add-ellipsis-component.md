---
'@lh-ui/uniapp': minor
---

新增 `LhEllipsis` 组件：多行 CSS line-clamp（`--lh-ellipsis-rows` 变量）+ middle 位置 JS 截断（`truncateMiddle`），支持 expandable 展开/收起（受控 `v-model:expanded` / 非受控）、自定义 actionText、aria 无障碍标签。截断与状态逻辑消费 `@lh-ui/share/core/ellipsis` 纯函数，无平台特化。含 demo 页（pages/ellipsis）+ docs 九语言页面 + 注册表守卫 + 9 例组件测试。
