---
'@lh-ui/uniapp': patch
---

修复 canvas 2d 适配器 H5 分支取错节点的问题：uniapp H5 端 `<canvas id="...">`
编译为 `UNI-CANVAS` 包装元素（id / 类名落在外层，内层才是真实 canvas），
`getLhCanvas2d` 的 H5 分支按 id 命中外层后 `getContext` 不存在，直接返回 null，
导致 qrcode / chart / signature / circle-progress 等画布组件在 H5 端全部空绘
（MP 端走 SelectorQuery node 查询不受影响）。H5 分支命中非 CANVAS 节点时
下钻取内层真实画布。浏览器实测：qrcode 页 4 个画布暗模块数 14968 / 5350 /
21404 / 14725，二维码真实渲染。
