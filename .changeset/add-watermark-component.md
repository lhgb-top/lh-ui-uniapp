---
'@lh-ui/uniapp': minor
---

新增 `lh-watermark` 水印组件（新组件族批次 2 首件）：

- **能力**：文字水印（多行 `\n` 分隔）/ 图片水印（image 优先于 content）、
  `gapX/gapY` 平铺换算（gapY 未传取 gapX）、`rotate` 旋转、`opacity`
  不透明度、`zIndex` 层级、`fullscreen` 全屏覆盖、`disabled` 关闭
- **平台差异（登记）**：本端统一 **CSS 网格平铺** 形态（H5 与各小程序端
  均不依赖 canvas tile），平铺位置换算走 share core 新增纯函数
  `layoutWatermarkCells`；容器尺寸经 H5 同步 DOM / MP selectorQuery 度量
  （mounted 与 props 变化时重算，上限 60 单元防极端尺寸性能问题）
- demo 页（pages.json 登记）、docs 页（九语言）同步；单测 10 例
