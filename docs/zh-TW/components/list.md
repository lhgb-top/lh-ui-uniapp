# List 滾動列表

滾動列表觸底載入：狀態機（idle → loading → finished / error，error 優先展示）
與類名 / aria 全部消費 `@lh-ui/share/core/list`；觸底由元件自渲染的
`scroll-view`（scroll-y + lower-threshold）承接，loading 指示復用 spinner。

> **平台差異（登記）**：本端滾動載體是元件自渲染的 scroll-view（web 三端監聽
> 最近可滾動祖先），`height` prop 指定滾動容器高度；頁面級滾動場景請用頁面
> `onReachBottom` 自行驅動狀態（元件受控工作）。內容計數不可得（MP 端拿不到
> 預設插槽子節點清單），`emptyText` 空態在本端不自動渲染（如需空態請用
> finished + 自渲染 lh-empty）。

## 基礎用法

```vue
<template>
  <lh-list
    :loading="loading"
    :finished="finished"
    :error="error"
    :height="260"
    empty-text="暫無訂單"
    @load="onLoad"
    @update:error="error = $event"
  >
    <view v-for="item in items" :key="item" class="item">訂單 {{ item }}</view>
  </lh-list>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const items = ref<number[]>([])
const loading = ref(false)
const finished = ref(false)
const error = ref(false)

function onLoad() {
  loading.value = true
  setTimeout(() => {
    for (let i = 0; i < 8; i += 1) items.value.push(items.value.length + 1)
    loading.value = false
    if (items.value.length >= 20) finished.value = true
  }, 600)
}
</script>
```

## Props

| 屬性 | 說明 | 類型 | 預設值 |
| --- | --- | --- | --- |
| loading | 載入中（拉資料前置 true，完成後置 false） | `boolean` | `false` |
| finished | 沒有更多（底部渲染語言包文案或 finished 插槽） | `boolean` | `false` |
| error | 載入失敗（底部渲染重試入口） | `boolean` | `false` |
| offset | 觸底提前量 px（scroll-view 的 lower-threshold） | `number` | `100` |
| immediateCheck | 掛載後檢查內容是否不足一屏（不足即觸發 load） | `boolean` | `true` |
| height | 滾動容器高度（不傳由使用方容器約束） | `number \| string` | — |
| emptyText | 空態文案（本端不自動渲染，見平台差異） | `string` | — |
| ariaLabel | 無障礙名稱 | `string` | — |
| customClass | 自定義類名（透傳根節點） | `string` | — |
| sx | sx 快速佈局屬性 | — | — |

## Events

| 事件 | 說明 | 回調參數 |
| --- | --- | --- |
| load | 觸底（使用方拉資料後改 loading / finished） | — |
| update:error | 重試點擊回寫（error 受控清零） | `(value: boolean)` |

## Slots

| 名稱 | 說明 |
| --- | --- |
| default | 列表內容 |
| loading | 載入中指示（預設 spinner） |
| finished | 「沒有更多了」文案（預設走語言包 `list.finished`） |
| error | 錯誤區（預設「載入失敗，點擊重試」重試入口） |
| empty | 空態（預設渲染 emptyText） |

## 無障礙

- 根節點 `aria-busy` 反映載入中；可達名稱取 `ariaLabel`
