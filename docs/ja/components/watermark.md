# Watermark

ウォーターマーク：保護内容の上に重なるタイル敷き層（pointer-events:none + 選択防止）。テキストと画像の 2 モード。

> **プラットフォーム差異（登録）**：本端は CSS グリッド平敷きに統一（H5 / 小程序とも canvas tile 不使用）、セル配置は share core の layoutWatermarkCells 純関数で換算。

## 基本使い方

```vue
<template>
  <lh-watermark content="lh-ui 家族" :font-size="16" :gap-x="120">
    <view class="content">
      <text>受保护的内容</text>
    </view>
  </lh-watermark>
</template>
```

## 画像ウォーターマークと全画面

image は content より優先；fullscreen はビューポートを fixed で覆います：

```vue
<lh-watermark image="/logo.png" :opacity="0.2" fullscreen />
```

## プロパティ

| プロパティ | 説明 | 型 | デフォルト |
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

## スロット

| スロット |
| --- |
| default |
