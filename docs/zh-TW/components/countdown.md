# Countdown 倒數計時

即時倒數：牆鐘差值驅動（切換後台不漂移），支援受控直顯與非受控自走兩種模式，
格式化令牌 `DD / HH / mm / ss / S`。

## 基礎用法

```vue
<template>
  <lh-countdown :time="2 * 3600 * 1000" />
</template>
```

## 受控直顯

傳入 `v-model` 後組件不自驅動，由外部負責推進。

```vue
<template>
  <lh-countdown v-model="controlled" @finish="onFinish" />
</template>

<script setup lang="ts">
import { ref } from 'vue'

const controlled = ref(65_000)
function onFinish() {
  // 歸零回呼
}
</script>
```

## Props

| 屬性 | 說明 | 類型 | 預設值 |
| --- | --- | --- | --- |
| v-model / modelValue | 剩餘毫秒（受控直顯） | `number` | — |
| time | 非受控總時長 ms | `number` | — |
| format | 格式化串（令牌 `DD/HH/mm/ss/S`；無 DD 時 HH 承載總小時數） | `string` | `'HH:mm:ss'` |
| autoStart | 非受控模式掛載後自動開始 | `boolean` | `true` |
| millisecond | 逐幀刷新（毫秒位顯示時建議開啟） | `boolean` | `false` |
| disabled | 停用（灰化並暫停計時） | `boolean` | `false` |
| ariaLabel | 無障礙名稱（未傳取格式化文案） | `string` | — |
| customClass | 自訂類別名稱（透傳根節點） | `string` | — |
| sx | sx 快速版面屬性 | — | — |

## Events

| 事件 | 說明 | 回調參數 |
| --- | --- | --- |
| update:modelValue | 受控直顯雙綁 | `(value: number)` |
| change | 剩餘毫秒變化 | `(value: number)` |
| finish | 倒數歸零 | — |

## 無障礙

- 根元素 `role="timer"`，可達名稱取 `ariaLabel` 或格式化文案
