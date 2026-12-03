# Signature 簽名

簽名元件：canvas 2d 形態的手寫筆跡採集（H5 與小程序同構），筆跡平滑
（二次貝塞尔插值）、撤銷快照、橡皮擦與 dataURL 匯出全部消費
`@lh-ui/share/core/signature` 純函式，端內只做 canvas 取上下文與觸控歸一。
服務表單簽名、手寫確認、塗鴉批註等場景。

> **平台差異（登記）**：本端為 **canvas 2d 形態**——觸控事件統一為
> touch（H5 與 MP 均為 touchstart/touchmove/touchend，`touches[0]` 取座標），
> 經 `toSignaturePoint` 依畫布位置歸一後餵入 share core 的 `drawSmoothSegment`
> 增量平滑繪製；撤銷走 `pushStroke` / `undoStroke` 快照 +
> `redrawSnapshot` 整體重繪。canvas 取上下文沿用本倉 `@/adapter/canvas`
> （與 lh-qrcode / lh-chart 同一模式），dpr 縮放由適配層處理。

## 基礎用法

```vue
<template>
  <lh-signature :height="200" />
</template>
```

## 自訂筆色與線寬

`penColor` 為筆色，`lineWidth` 為線寬（預設 3）。未傳 `penColor` 時取令牌
字面量兜底色（canvas 不能消費 `var(--lh-*)` 字串）：

```vue
<lh-signature pen-color="#B87800" :line-width="5" />
```

## 畫布背景色與輔助線

`backgroundColor` 為畫布背景色（未傳為透明背景）；`guideline` 開啟基準
虛線（位於畫布偏下 2/3 處，提示落筆基準區）：

```vue
<lh-signature background-color="#F5F3EE" guideline />
```

## 橡皮擦

`eraser` 開啟橡皮擦模式：筆跡以 `destination-out` 合成擦除既有路徑，
撤銷棧裡按筆記錄擦除標記，重繪時第二輪擦除：

```vue
<lh-signature eraser />
```

## 命令式方法（ref 呼叫）

```vue
<template>
  <lh-signature ref="sigRef" />
  <button @click="sigRef?.clear()">清空</button>
  <button @click="sigRef?.undo()">撤銷</button>
  <button @click="onExport">匯出</button>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import type { LhSignatureExposed } from '@lh-ui/uniapp'

const sigRef = ref<LhSignatureExposed | null>(null)

function onExport() {
  const dataUrl = sigRef.value?.toDataURL('image/png') ?? ''
  // 上傳 / 預覽 dataUrl
}
</script>
```

## 事件

| 事件 | 說明 | 回呼參數 |
| --- | --- | --- |
| start | 落筆 | `(point: LhSignaturePoint)` |
| signing | 移筆（每個觸控點） | `(point: LhSignaturePoint)` |
| end | 抬筆（完成一筆） | — |

`LhSignaturePoint` 為 `{ x: number, y: number, t?: number }`，座標相對
畫布左上角（CSS 邏輯像素）。

## Props

| 屬性 | 說明 | 類型 | 預設值 |
| --- | --- | --- | --- |
| penColor | 筆色 | `string` | 正文色兜底 |
| lineWidth | 線寬 | `number` | `3` |
| backgroundColor | 畫布背景色 | `string` | —（透明） |
| disabled | 禁用繪製 | `boolean` | `false` |
| guideline | 輔助線（基準虛線） | `boolean` | `false` |
| height | 畫布高度 px | `number` | `200` |
| eraser | 橡皮擦模式 | `boolean` | `false` |
| customClass | 自訂類名（透傳到根節點） | `string` | — |
| sx | sx 快速佈局屬性 | `LhSxProps` | — |

## 方法（defineExpose）

| 方法 | 說明 | 參數 |
| --- | --- | --- |
| toDataURL | 匯出畫布為 dataURL | `(type?: string, quality?: number)` |
| clear | 清空畫布 | — |
| undo | 撤銷上一筆 | — |
| isEmpty | 畫布是否為空 | — → `boolean` |

## 無障礙

根節點攜帶 `role="region"` 語意與 `aria-label`（預設「簽名畫布」，
禁用時為「簽名畫布（已禁用）」），並落 `aria-disabled`。
