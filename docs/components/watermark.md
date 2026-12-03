# Watermark 水印

水印：覆盖在受保护内容之上的平铺层（`pointer-events:none` + 防选中）。
文字与图片两种模式。

> **平台差异（登记）**：本端统一 **CSS 网格平铺** 形态——H5 与各小程序端
> 均不依赖 canvas tile（uni.canvasToTempFilePath 异步链重且端差异大），
> 改由 view 网格单元 + transform rotate 平铺；平铺位置换算走 share core
> 的 `layoutWatermarkCells` 纯函数，容器尺寸经 H5 同步 DOM / MP
> selectorQuery 度量。web 三端为 canvas dataURL 背景平铺。

## 基础用法

```vue
<template>
  <lh-watermark content="lh-ui 家族" :font-size="16" :gap-x="120">
    <view class="content">
      <text>受保护的内容：水印叠加在本区域之上，不阻断交互。</text>
    </view>
  </lh-watermark>
</template>
```

## 图片水印与全屏

`image` 优先于 `content`；`fullscreen` 覆盖视口（fixed 定位）：

```vue
<lh-watermark image="/logo.png" :opacity="0.2" fullscreen />
```

## Props

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| content | 水印文字（多行以 `\n` 分隔）；image 未传时生效 | `string` | — |
| image | 水印图片地址；传入时优先于 content | `string` | — |
| opacity | 整体不透明度（0-1） | `number` | `0.15` |
| rotate | 单元 tile 旋转角度 | `number` | `-22` |
| gapX | 水平间距 px | `number` | `100` |
| gapY | 垂直间距 px（未传取 gapX） | `number` | — |
| fontSize | 文字字号 px（未传取 watermark.fontSize 令牌） | `number` | `14` |
| fontColor | 文字颜色（未传取 color.text.primary 令牌） | `string` | — |
| zIndex | 水印层层级（未传取 zIndex.normal） | `number` | `100` |
| fullscreen | true 全屏覆盖；false 绝对定位于最近定位父级 | `boolean` | `false` |
| disabled | 关闭水印（不渲染水印层） | `boolean` | `false` |
| customClass | 自定义类名（透传到根节点） | `string` | — |
| sx | sx 快速布局属性 | `LhSxProps` | — |

## Slots

| 名称 | 说明 |
| --- | --- |
| default | 受保护内容（水印叠加其上） |

## 无障碍

水印层 `aria-hidden="true"`；根节点 `aria-label="水印"`。
