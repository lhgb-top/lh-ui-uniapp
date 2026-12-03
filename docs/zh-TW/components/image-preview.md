# ImagePreview 圖片預覽

圖片預覽元件：**原生 API 薄殼**——三小程式端與 H5 統一走 `uni.previewImage`
（縮放與滑動由原生預覽頁免費提供），元件本身不渲染遮罩，只渲染 default slot
作為觸發器包裹；`open(index)` / `close()` 為命令式開關，API 面與 plus 自繪
形態保持同構。服務商品詳情看大圖、相簿瀏覽等場景。

> **平台差異（登記）**：本端為 **uni.previewImage 薄殼**——plus 的預覽是自繪
> Viewer 彈層（teleport 到 body + 手勢縮放 / 滑動翻頁 / 滾輪縮放），小程式沒有
> document 與 teleport 的等價物，本倉不再自繪彈層，改調 `uni.previewImage`：
> H5 由 uni 執行時實現浮層、微信端走原生預覽頁面。元件只渲染觸發器包裹，
> 下標換算（loop 歸一 / 鉗制）、開關語義與無障礙標籤全部複用 share core 純函式。
> **無原生關閉 API**：`close()` 只置 `modelValue = -1` 並拋 `close`，原生預覽頁
> 的關閉動作平台不回呼，受控態需使用方在合適時機主動收口。

## 基礎用法

元件包裹觸發器內容（default slot），`ref` 調 `open()` 拉起原生預覽：

```vue
<template>
  <lh-image-preview
    ref="previewRef"
    :images="images"
    v-model="current"
  >
    <button @click="previewRef?.open()">預覽</button>
  </lh-image-preview>
</template>

<script lang="ts" setup>
import { ref } from 'vue'

const previewRef = ref<{ open: (index?: number) => void; close: () => void } | null>(null)
const current = ref(-1)
const images = [
  'https://example.com/1.png',
  'https://example.com/2.png',
  'https://example.com/3.png',
]
</script>
```

`open(index)` 預設打開第 0 張；下標先經 `resolveImagePreviewIndex` 歸一（loop
取模回繞 / 非循環鉗制到邊界），拉起成功才回寫 `modelValue` 並拋 `change`。

## 指定起始下標與受控開關

`v-model` 綁定當前下標（-1 = 關閉）；外部把 `modelValue` 寫成有效下標會被
視為「打開」（拉起原生預覽），寫成 -1 視為「關閉」：

```vue
<lh-image-preview
  ref="previewRef"
  :images="images"
  v-model="current"
/>
```

```ts
// 打開第 3 張（下標 2）
previewRef.value?.open(2)
// 等價的受控寫法
current.value = 2
// 關閉：置 -1 並拋 close（無原生關閉 API，登記差異）
previewRef.value?.close()
```

## 列表場景

縮圖列表點擊預覽對應圖，是商品詳情 / 相簿的典型用法：

```vue
<view
  v-for="(src, i) in images"
  :key="i"
  @click="previewRef?.open(i)"
>
  <image :src="src" mode="aspectFill" />
</view>
```

## Props

| 屬性 | 說明 | 型別 | 預設值 |
| --- | --- | --- | --- |
| images | 圖片地址列表（空值自動過濾） | `string[]` | — |
| modelValue | 當前后標（受控；-1 或不傳 = 關閉） | `number` | `-1` |
| loop | 循環翻頁（false 時首尾鉗制） | `boolean` | `true` |
| showIndex | 展示下標指示（原生預覽承載，登記不生效） | `boolean` | `true` |
| swipeDuration | 滑動動畫時長 ms（登記不生效） | `number` | `300` |
| closeOnPressOverlay | 點擊遮罩關閉（登記不生效） | `boolean` | `true` |
| showClose | 桌面端展示關閉按鈕（登記不生效） | `boolean` | `true` |
| minZoom | 雙指縮放下限（原生預覽消費，登記不生效） | `number` | `1` |
| maxZoom | 雙指縮放上限（原生預覽消費，登記不生效） | `number` | `3` |
| label | 無障礙可達名稱（預設「圖片預覽 第 i / N 張」） | `string` | — |
| customClass | 自訂類名（透傳到根節點） | `string` | — |
| sx | sx 快速佈局屬性 | `LhSxProps` | — |

## 方法（defineExpose）

| 方法名 | 說明 | 參數 |
| --- | --- | --- |
| open | 打開預覽：下標經 `resolveImagePreviewIndex` 歸一後調 `uni.previewImage`，成功回寫 modelValue 並拋 change | `index?: number`（預設 0） |
| close | 關閉預覽：無原生關閉 API，置 modelValue = -1 並拋 close | — |

## 事件

| 事件名 | 說明 | 回呼參數 |
| --- | --- | --- |
| update:modelValue | 下標回寫（v-model） | `value: number` |
| change | 下標變化（open / 受控切換時觸發） | `index: number` |
| close | 關閉（close 或外部置 -1 時觸發） | — |

## 作用域插槽

default slot 作為觸發器包裹，作用域參數：

| 參數 | 說明 | 型別 |
| --- | --- | --- |
| index | 當前后標（-1 = 關閉） | `number` |
| total | 圖片總數 | `number` |
| indexText | 下標文案（如 `1 / 5`，空列表為空字串） | `string` |
| open | 打開方法（透傳，供觸發器直接呼叫） | `(index?: number) => void` |
| close | 關閉方法 | `() => void` |

## 無障礙

根節點攜帶 `role="dialog"` + `aria-modal="true"`，`aria-label` 預設取
share core 的「圖片預覽 第 i / N 張」，可用 `label` 自訂。

## 平台差異

- **降級為 `uni.previewImage` 原生薄殼**（全端可用）：縮放與滑動由原生預覽頁
  提供，本端零手勢實現；**沒有遮罩透明度 / 關閉按鈕 / 翻頁按鈕 / 下標指示 /
  滑動時長的自訂能力**，對應 prop 為 API 面佔位（登記不生效）。
- **無原生關閉 API**：`close()` 只置 `modelValue = -1` 並拋 `close`；原生預覽頁
  的關閉（點擊空白 / 返回鍵）平台不回呼，受控態由使用方主動收口。
- **拉起失敗兜底**：`open()` 裹 try/catch，極端環境（如 H5 未注入 uni 物件）
  拋錯時記 warn 並跳過——不回寫 `modelValue`、不拋 `change`。
- **空列表守衛**：`images` 為空（或全部為空值）時 `open()` 靜默跳過，
  不調原生 API、不拋事件。
- **樣式產物**：share 樣式源的 `lh-image-preview` 規則面向 web 自繪形態
  （遮罩 / 翻頁按鈕等），薄殼端無對應節點，本元件不消費 style.css 產物。

::: tip 與 Vue3 版的差異
- 邏輯口徑（下標歸一、可見判定、無障礙標籤）與 plus 完全一致（同一 share core）。
- 視圖由自繪 Viewer 彈層改為 `uni.previewImage` 原生 API（見「平台差異」）。
- 手勢（雙指縮放 / 滑動翻頁 / 滾輪縮放）全部由原生能力承接，本端不實作。
- 增加了 `customClass` prop：uni-app 端自訂類名無法穿透 styleIsolation，統一走 prop 透傳。
:::
