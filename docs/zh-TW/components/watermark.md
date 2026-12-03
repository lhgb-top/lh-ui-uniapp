# Watermark

浮水印：覆蓋在受保護內容之上的平鋪層（pointer-events:none + 防選中）。文字與圖片兩種模式。

> **平台差異（登記）**：本端統一 CSS 網格平鋪（H5 與各小程序端均不依賴 canvas tile），平鋪位置換算走 share core 的 layoutWatermarkCells 純函式。

## 基礎用法

```vue
<template>
  <lh-watermark content="lh-ui 家族" :font-size="16" :gap-x="120">
    <view class="content">
      <text>受保护的内容</text>
    </view>
  </lh-watermark>
</template>
```

## 圖片浮水印與全屏

image 優先於 content；fullscreen 覆蓋視口（fixed 定位）：

```vue
<lh-watermark image="/logo.png" :opacity="0.2" fullscreen />
```

## 屬性

| 屬性 | 說明 | 類型 | 預設值 |
| --- | --- | --- | --- |
| content | string | `string` | — |
| image | string | `string` | — |
| opacity | number | `number` | `0.15` |
| rotate | number | `number` | `-22` |
| gapX | number | `number` | `100` |
| gapY | number | `number` | — |
| fontSize | number | `number` | `14` |
| fontColor | string | `string` | — |
| zIndex | number | `number` | `100` |
| fullscreen | boolean | `boolean` | `false` |
| disabled | boolean | `boolean` | `false` |
| customClass | string | `string` | — |
| sx | LhSxProps | `LhSxProps` | — |

## 插槽

| 插槽 |
| --- |
| default |
