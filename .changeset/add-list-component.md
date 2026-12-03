---
'@lh-ui/uniapp': minor
---

新增 List 滚动列表组件（新组件族批次 1 第二件）：状态机（idle → loading →
finished / error，error 优先展示）与类名 / aria 全部消费 `@lh-ui/share/core/list`；
触底由组件自渲染的 scroll-view（scroll-y + lower-threshold=offset +
@scrolltolower）承接，状态门防重入；immediateCheck 挂载后量内容高度
（adapter getLhRect，度量失败保守跳过）；loading 指示复用 spinner；
finished 文案走语言包 `list.finished`（share 十语言同步新增）。平台差异登记：
滚动载体为自渲染 scroll-view（height prop 指定高度），页面级滚动用页面
onReachBottom 自行驱动；emptyText 空态因内容计数不可得在本端不自动渲染。
附演示页（pages/list）、docs 页 + 八语言镜像 + 侧边栏九语言条目、组件 spec。
