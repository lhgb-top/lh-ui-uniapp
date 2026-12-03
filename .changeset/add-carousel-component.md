---
'@lh-ui/uniapp': minor
---

新增 Carousel 轮播组件（新组件族批次 1 收尾）：原生 `swiper` 封装（不手写手势），
autoplay / interval / circular 映射 + @change 回写统一收口，自绘 dots（bottom /
overlay 两位置）；页序数学消费 `@lh-ui/share/core/carousel`。平台差异登记：
页内容一律 items 数据驱动 + item 作用域插槽（MP 运行时拿不到插槽子节点清单），
showArrow 为 web 桌面端形态本端不渲染；share 的 carousel 样式补 `__swiper`
载体块与 overlay 指示器的 left/right 回退（WXSS 无 inset-inline）。
附演示页（pages/carousel）、docs 页 + 八语言镜像 + 侧边栏九语言条目、组件 spec。
