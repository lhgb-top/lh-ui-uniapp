# Watermark

워터마크: 보호 콘텐츠 위에 겹치는 타일 층(pointer-events:none + 선택 방지). 텍스트/이미지 두 모드.

> **플랫폼 차이 (등록)**: 이 포트는 CSS 그리드 타일링으로 통일(H5/미니프로그램 모두 canvas tile 미사용), 셀 배치는 share core의 layoutWatermarkCells 순수 함수로 산출.

## 기본 사용법

```vue
<template>
  <lh-watermark content="lh-ui 家族" :font-size="16" :gap-x="120">
    <view class="content">
      <text>受保护的内容</text>
    </view>
  </lh-watermark>
</template>
```

## 이미지 워터마크와 전체 화면

image가 content보다 우선; fullscreen은 뷰포트를 fixed로 덮습니다:

```vue
<lh-watermark image="/logo.png" :opacity="0.2" fullscreen />
```

## 속성

| 속성 | 설명 | 타입 | 기본값 |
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

## 슬롯

| 슬롯 |
| --- |
| default |
