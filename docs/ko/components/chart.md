# Chart 차트

5가지 차트 유형(bar 막대 / line 선 / area 영역 / pie 원형 / donut 도넛). 기하·눈금·
히트 판정·포맷은 `@lh-ui/share/core/chart`를 소비하며, 캔버스는 `<canvas type="2d">`를
사용합니다(기하 path 문자열을 Path2D로 직접 소비, 웹 SVG와 동일 소스). 테마 색상은
숨겨진 프로브 뷰로 `--lh-chart-*` 토큰을 해석합니다(라이트 / 다크 테마 자동 추종).

## 기본 사용법

```vue
<template>
  <lh-chart :data="data" type="line" />
</template>

<script setup lang="ts">
import { ref } from 'vue'

const data = ref({
  labels: ['1월', '2월', '3월', '4월'],
  series: [{ name: '수묵', data: [12, 28, 22, 40] }],
})
</script>
```

## 원형 / 도넛

pie의 범례와 히트 의미는 **조각**(labels)이며, bar/line/area는 시리즈입니다.

```vue
<template>
  <lh-chart :data="data" type="pie" />
  <lh-chart :data="data" type="donut" />
</template>

<script setup lang="ts">
import { ref } from 'vue'

const data = ref({
  labels: ['수묵', '단청', '공필', '사의'],
  series: [{ name: '비율', data: [45, 25, 18, 12] }],
})
</script>
```

## 막대 차트(음수 값과 누적)

```vue
<template>
  <lh-chart :data="data" type="bar" />
  <lh-chart :data="data" type="bar" stack />
</template>
```

## 범례 표시 전환과 터치 툴팁

범례를 클릭하면 시리즈 / 조각이 숨겨집니다; 캔버스를 터치하면 tooltip이 표시되고,
손을 떼면 `select` 이벤트가 발생합니다(detail: `label` / `seriesName` / `value` /
`x` / `y`).

```vue
<template>
  <lh-chart :data="data" type="line" @select="onSelect" />
</template>
```

## Props

| 속성 | 설명 | 타입 | 기본값 |
| --- | --- | --- | --- |
| type | 차트 유형 | `'bar' \| 'line' \| 'area' \| 'pie' \| 'donut'` | `'line'` |
| data | 데이터(labels + series) | `LhChartData` | `{ series: [] }` |
| height | 캔버스 높이 px(너비는 컨테이너 100%) | `number` | `320` |
| animated | 진입 애니메이션 | `boolean` | `true` |
| showLegend | 범례 표시(클릭 전환 가능) | `boolean` | `true` |
| showTooltip | 터치 tooltip | `boolean` | `true` |
| smooth | 선 다듬기(line / area) | `boolean` | `false` |
| stack | 누적 형태(bar / area) | `boolean` | `false` |
| innerRadius | pie 내부 반지름 비율(donut 기본 0.6) | `number` | `0` |
| emptyText | 빈 데이터 문구 | `string` | 언어 팩 `chart.empty` |
| customClass | 사용자 지정 클래스(루트에 전달) | `string` | — |
| sx | 간편 레이아웃 속성 | — | — |

## Events

| 이벤트 | 설명 | 페이로드 |
| --- | --- | --- |
| select | 데이터 포인트 터치 적중(손을 뗄 때 발생) | `(detail: { label, seriesName, value, x, y })` |

## 접근성

- 루트 요소 `aria-role="img"` + 도달 가능한 이름(언어 팩 `chart.ariaLabel`)
- 빈 데이터 문구는 도달 가능; 범례는 클릭 가능한 뷰이며 표시 상태는 수정 클래스로 표현

## 단말 폴백

- 막대 모서리 둥글림 토큰 `--lh-chart-bar-radius`는 v1에서 캔버스에 그리지 않습니다
  (roundRect 기반 라이브러리 지원 미검증), 막대는 직각으로 렌더링됩니다
- 테마 프로브 해석 실패 시 토큰과 동일 출처의 내장 팔레트(`LH_CHART_FALLBACK_COLORS`)로
  폴백합니다
