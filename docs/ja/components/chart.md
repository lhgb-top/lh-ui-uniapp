# Chart グラフ

5 種類のグラフ（bar 縦棒 / line 折れ線 / area 面積 / pie 円 / donut ドーナツ）。幾何・
目盛り・ヒット判定・整形は `@lh-ui/share/core/chart` を消費；キャンバスは
`<canvas type="2d">` を使用（幾何 path 文字列を Path2D で直接消費し、Web の SVG と
同一ソース）、テーマカラーは隠しプローブビューで `--lh-chart-*` トークンを解決
（ライト / ダークテーマに自動追従）。

## 基本的な使い方

```vue
<template>
  <lh-chart :data="data" type="line" />
</template>

<script setup lang="ts">
import { ref } from 'vue'

const data = ref({
  labels: ['1月', '2月', '3月', '4月'],
  series: [{ name: '水墨', data: [12, 28, 22, 40] }],
})
</script>
```

## 円グラフ / ドーナツ

pie の凡例とヒットの意味は**扇区**（labels）、bar/line/area は系列です。

```vue
<template>
  <lh-chart :data="data" type="pie" />
  <lh-chart :data="data" type="donut" />
</template>

<script setup lang="ts">
import { ref } from 'vue'

const data = ref({
  labels: ['水墨', '丹青', '工筆', '写意'],
  series: [{ name: '構成比', data: [45, 25, 18, 12] }],
})
</script>
```

## 縦棒グラフ（正負値と積み上げ）

```vue
<template>
  <lh-chart :data="data" type="bar" />
  <lh-chart :data="data" type="bar" stack />
</template>
```

## 凡例の表示切替とタッチツールチップ

凡例をクリックで系列 / 扇区を非表示；キャンバスをタッチすると tooltip を表示し、
指を離すと `select` イベントを発火します（detail：`label` / `seriesName` / `value` /
`x` / `y`）。

```vue
<template>
  <lh-chart :data="data" type="line" @select="onSelect" />
</template>
```

## Props

| プロパティ | 説明 | 型 | デフォルト |
| --- | --- | --- | --- |
| type | グラフの種類 | `'bar' \| 'line' \| 'area' \| 'pie' \| 'donut'` | `'line'` |
| data | データ（labels + series） | `LhChartData` | `{ series: [] }` |
| height | キャンバス高さ px（幅はコンテナ 100%） | `number` | `320` |
| animated | 入場アニメーション | `boolean` | `true` |
| showLegend | 凡例を表示（クリックで表示切替） | `boolean` | `true` |
| showTooltip | タッチ tooltip | `boolean` | `true` |
| smooth | 折れ線の平滑化（line / area） | `boolean` | `false` |
| stack | 積み上げ（bar / area） | `boolean` | `false` |
| innerRadius | pie の内半径比（donut は既定 0.6） | `number` | `0` |
| emptyText | 空データ時の文言 | `string` | 言語パック `chart.empty` |
| customClass | カスタムクラス（ルートへ透過） | `string` | — |
| sx | 簡易レイアウトプロパティ | — | — |

## Events

| イベント | 説明 | ペイロード |
| --- | --- | --- |
| select | データポイントのタッチ命中（指を離した時に発火） | `(detail: { label, seriesName, value, x, y })` |

## アクセシビリティ

- ルート要素は `aria-role="img"` + 到達可能な名称（言語パック `chart.ariaLabel`）
- 空データ文言は到達可能；凡例はクリック可能なビューで、表示状態は修飾クラスで表現

## 端内フォールバック

- 棒の角丸トークン `--lh-chart-bar-radius` は v1 では canvas 描画に含めません
  （roundRect の基礎ライブラリ対応未検証）、棒は直角で描画されます
- テーマプローブの解決に失敗した場合、トークンと同源の内蔵パレット
  （`LH_CHART_FALLBACK_COLORS`）にフォールバックします
