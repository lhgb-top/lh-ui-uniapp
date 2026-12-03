---
'@lh-ui/uniapp': minor
---

新增 FloatingPanel 悬浮面板组件（新组件族批次 3）：fixed 底部面板，头部拖拽
跟手、松手吸附最近锚点。锚点几何（normalizeAnchors 百分比换算 /
resolveSnapIndex 吸附 / computeDragHeight 跟手钳制 / anchorHeightAt 档位高度）
与无障碍标签（getFloatingPanelAria）全部消费 `@lh-ui/share/core/floating-panel`
纯函数；视口高度经 `@/adapter/platform` 的 getLhWindowInfo 取（H5 innerHeight /
MP windowHeight），组件层零 uni API。支持 anchors（默认 [60, '40%']）、
modelValue 受控档位、contentDraggable（默认 true）、safeAreaInsetBottom（默认
true）、disabled + customClass / sx；事件 update:modelValue / change(index) /
heightChange(height)；header 插槽（默认 `__handle` 把手）+ 默认插槽；
拖拽中叠加 `--dragging` 修饰关闭 CSS 过渡实现跟手。
附演示页（pages/floating-panel）、docs 页 + 八语言镜像 + 侧边栏九语言条目、
注册表守卫、11 例组件测试。
