---
'@lh-ui/uniapp': minor
---

新增 Signature 签名组件（新组件族批次 3）：canvas 2d 形态的手写笔迹采集
（H5 / 微信小程序双端一致）。笔迹平滑（二次贝塞尔增量绘制）、撤销快照、
空态判定与重绘调度全部消费 `@lh-ui/share/core/signature` 纯函数，端内只做
canvas 取上下文（复用 `@/adapter/canvas`，与 lh-qrcode / lh-chart 同一消费
模式）与触控归一（H5 与 MP 均为 touch 事件，`touches[0]` 取坐标，
`toSignaturePoint` 按画布位置换算）。支持 penColor / lineWidth /
backgroundColor / disabled / guideline / height / eraser + customClass / sx；
事件 start / signing(point) / end；defineExpose 暴露 toDataURL / clear /
undo / isEmpty；无笔迹时渲染 `__placeholder` 空态提示，橡皮擦走
destination-out 合成并按笔记录擦除标记（重绘第二轮擦除）。
附演示页（pages/signature）、docs 页 + 八语言镜像 + 侧边栏九语言条目、
注册表守卫、12 例组件测试。
