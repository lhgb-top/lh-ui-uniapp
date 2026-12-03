---
'@lh-ui/uniapp': minor
---

新增 `LhQrcode` 组件：二维码，canvas 2d 形态（H5/小程序双端一致）——`<canvas type="2d">` 画布宽高 = size，挂载后取 canvas 2d 上下文（复用 `@/adapter/canvas`，与 lh-chart / lh-circle-progress 同一模式），编码走 share core 自研纯 JS 编码器 `encodeQrcode`（UTF-8 字节模式 + Reed-Solomon 纠错 + 掩码择优 + 版本 1-40 全支持），绘制走 `drawQrcodeToCanvas`（含静默区背景填充），cell = 画布逻辑尺寸 / (modules + 2*margin)。支持 value（空字符串为空态，清空画布）、level（L/M/Q/H，默认 M）、version（0=自动选最小可容纳版本）、margin（默认 4）、color / bgColor（未传取令牌字面量兜底色，canvas 不能消费 `var(--lh-*)`）、size（默认 120）、customClass / sx；超容量文本 try/catch 守卫降级空态（清空画布 + 告警，视图层不抛错）；无事件、无插槽、纯受控。无障碍：根节点 role="img" + aria-label（默认取编码文本，空值回退通用名称）。含 demo 页（pages/qrcode）+ docs 九语言页面 + 注册表守卫 + 10 例组件测试。
