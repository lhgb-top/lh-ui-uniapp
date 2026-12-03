---
'@lh-ui/uniapp': minor
---

新增 `LhIndexBar` 索引栏组件（新组件族批次 1 收尾件，三件套）：

- **组件**：`lh-index-bar`（侧栏 + 自渲染 scroll-view）+ `lh-index-bar-group`
  （锚点分组，prop `index`）+ `lh-index-bar-item`（普通条目，`disabled`）
- **能力**：点击 / 触摸侧栏定位分组（`scroll-into-view` 锚点定位）、
  scroll 事件驱动 scroll-spy 激活联动、激活索引高亮
  （`highlight-color` 经 provide/inject 注入子件）、`item` 插槽、触摸提示气泡
- scroll-spy 换算（`resolveActiveIndex`）与触摸换算（`hitIndexBar`）消费
  `@lh-ui/share/core/index-bar` 纯逻辑；锚点度量 H5 走同步 DOM、MP 走
  createSelectorQuery（经 getLhRect adapter，平台差异已登记）
- demo 页（pages.json 登记）、docs 页（九语言）同步；单测 10 例
  （CustomEvent 携带 scroll detail + jsdom 桩 getBoundingClientRect）
- 顺带补登侧边栏数据源漏掉的 search / pull-refresh 两项
