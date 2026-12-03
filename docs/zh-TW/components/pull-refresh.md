# PullRefresh 下拉更新

下拉更新：手勢狀態機 pulling → loosing → loading → success，位移換算與
狀態機全部消費 `@lh-ui/share/core/pull-refresh` 純邏輯。本端滾動載體是
元件自渲染的 scroll-view（`refresher-enabled` 系列 prop，不手寫手勢）。

> **平台差異（登記）**：uniapp/wxapp 用 scroll-view refresher 事件映射；
> alipay 端無 refresher，降級為頁面級 `onPullDownRefresh`（登記頁面級用法）；
> web 三端為 touch 手勢。

## 基本用法

```vue
<template>
  <lh-pull-refresh v-model="refreshing" :head-height="50" @refresh="onRefresh">
    <view v-for="item in items" :key="item">條目 {{ item }}</view>
  </lh-pull-refresh>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const refreshing = ref(false)
const items = ref<number[]>([1, 2, 3])

function onRefresh() {
  setTimeout(() => {
    items.value = [1, 2, 3].map((i) => i + 3)
    refreshing.value = false
  }, 800)
}
</script>
```

## 自訂頭部

`head` 具名插槽替換預設文案提示（作用域參數 `{ state }`）：

```vue
<lh-pull-refresh v-model="refreshing">
  <template #head="{ state }">
    <text v-if="state === 'loading'">載入中…</text>
    <text v-else>下拉更新</text>
  </template>
  <view>內容</view>
</lh-pull-refresh>
```

## 禁用

```vue
<lh-pull-refresh :model-value="false" disabled />
```

## Props

| 屬性 | 說明 | 型別 | 預設值 |
| --- | --- | --- | --- |
| modelValue | 更新中（受控，v-model） | `boolean` | `false` |
| headHeight | 頭部高度 / 觸發閾值 px（映射 refresher-threshold） | `number` | `50` |
| pullingText | 下拉提示（未傳走語言包 pullRefresh.pulling） | `string` | — |
| loosingText | 釋放提示（未傳走語言包 pullRefresh.loosing） | `string` | — |
| loadingText | 更新中提示（未傳走語言包 pullRefresh.loading） | `string` | — |
| successText | 成功提示（未傳走語言包 pullRefresh.success） | `string` | — |
| disabled | 禁用下拉（refresher-enabled=false） | `boolean` | `false` |
| customClass | 自訂類名（透傳到根節點） | `string` | — |
| sx | sx 快速佈局屬性 | `LhSxProps` | — |

## Events

| 事件 | 說明 | 載荷 |
| --- | --- | --- |
| update:modelValue | 更新態變化（回寫，v-model 路徑） | `value: boolean` |
| refresh | 到頂觸發更新（拉完資料後置 modelValue=false） | — |

## Slots

| 名稱 | 說明 |
| --- | --- |
| default | 頁面內容 |
| head | 自訂頭部（作用域參數 `{ state }`） |

## 無障礙

根節點 `aria-busy` 反映更新中。
