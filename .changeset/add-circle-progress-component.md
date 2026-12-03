---
'@lh-ui/uniapp': minor
---

新增 `LhCircleProgress` 组件：环形进度，canvas 2d 形态（H5/小程序双端一致）——`<canvas type="2d">` 画布宽高 = size，挂载后取 canvas 2d 上下文并调 share core 的 `drawCircleTrack`（轨道圆）+ `drawCircleArc`（进度弧），文字用绝对定位 view 覆盖在画布上（`lh-circle-progress__text`）。支持 modelValue（0-100 受控钳制）、size、strokeWidth、color（单色或 ≥2 项渐变色组）、trackColor、clockwise、startAngle（0 = 12 点钟，顺时针为正）、showText、format、linecap、label 无障碍标签、customClass/sx；默认文案 `formatCircleText`，default slot 覆盖；无事件、纯受控。几何与颜色归一消费 `@lh-ui/share/core/circle-progress` 纯函数，canvas 取上下文复用本仓 `@/adapter/canvas`（与 lh-chart 同一模式）。含 demo 页（pages/circle-progress）+ docs 九语言页面 + 注册表守卫 + 13 例组件测试。
