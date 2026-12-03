# Chart 統計圖

五型統計圖（bar 柱狀 / line 折線 / area 面積 / pie 餅圖 / donut 環形）。幾何、刻度、
命中檢測與格式化消費 `@lh-ui/share/core/chart`；畫布走 `<canvas type="2d">`（幾何
path 字串經 Path2D 直接消費，與 web 端 SVG 同源），主題色經隱藏探針視圖解析
`--lh-chart-*` 令牌（明暗主題自動跟隨）。

## 基礎用法

```vue
<template>
  <lh-chart :data="data" type="line" />
</template>

<script setup lang="ts">
import { ref } from 'vue'

const data = ref({
  labels: ['一月', '二月', '三月', '四月'],
  series: [{ name: '水墨', data: [12, 28, 22, 40] }],
})
</script>
```

## 餅圖 / 環形圖

pie 的圖例與命中語義為**扇區**（labels），bar/line/area 為系列。

```vue
<template>
  <lh-chart :data="data" type="pie" />
  <lh-chart :data="data" type="donut" />
</template>

<script setup lang="ts">
import { ref } from 'vue'

const data = ref({
  labels: ['水墨', '丹青', '工筆', '寫意'],
  series: [{ name: '佔比', data: [45, 25, 18, 12] }],
})
</script>
```

## 柱狀圖（正負值與堆疊）

```vue
<template>
  <lh-chart :data="data" type="bar" />
  <lh-chart :data="data" type="bar" stack />
</template>
```

## 圖例顯隱與觸摸提示

圖例點擊隱藏系列 / 扇區；觸摸畫布顯示 tooltip，抬手觸發 `select` 事件
（detail：`label` / `seriesName` / `value` / `x` / `y`）。

```vue
<template>
  <lh-chart :data="data" type="line" @select="onSelect" />
</template>
```

## Props

| 屬性 | 說明 | 類型 | 預設值 |
| --- | --- | --- | --- |
| type | 圖表類型 | `'bar' \| 'line' \| 'area' \| 'pie' \| 'donut'` | `'line'` |
| data | 資料（labels 類目 + series 序列） | `LhChartData` | `{ series: [] }` |
| height | 畫布高度 px（寬度隨容器 100%） | `number` | `320` |
| animated | 入場動畫 | `boolean` | `true` |
| showLegend | 顯示圖例（可點擊顯隱） | `boolean` | `true` |
| showTooltip | 觸摸 tooltip | `boolean` | `true` |
| smooth | 折線平滑（line / area） | `boolean` | `false` |
| stack | 堆疊形態（bar / area） | `boolean` | `false` |
| innerRadius | pie 內半徑比例（donut 預設 0.6） | `number` | `0` |
| emptyText | 空資料態文案 | `string` | 語言包 `chart.empty` |
| customClass | 自訂類別名稱（透傳根節點） | `string` | — |
| sx | sx 快速版面屬性 | — | — |

## Events

| 事件 | 說明 | 回調參數 |
| --- | --- | --- |
| select | 觸摸命中資料點（抬手提交） | `(detail: { label, seriesName, value, x, y })` |

## 無障礙

- 根元素 `aria-role="img"` + 可達名稱（語言包 `chart.ariaLabel`）
- 空資料態文案可達；圖例為可點擊視圖，顯隱狀態由修飾類別呈現

## 端內降級

- 柱體圓角令牌 `--lh-chart-bar-radius` v1 不參與 canvas 繪製（roundRect 基礎庫
  支援度未實測），柱體直角渲染
- 主題探針解析失敗時回退與令牌同源的內建色板（`LH_CHART_FALLBACK_COLORS`）
