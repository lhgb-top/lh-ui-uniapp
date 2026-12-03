# Highlight

키워드 하이라이트: 키워드에 따라 콘텐츠를 일반 텍스트와 일치 세그먼트로 분할하고(splitByKeywords: 대소문자 정규화, 최장 일치, 비중복 스캔), 일치 세그먼트는 lh-highlight__mark로 렌더링됩니다. 검색 결과 요약, 로그 키워드 표시 등의 시나리오에 활용합니다.

> **플랫폼 차이(등록)**: 이 포트에는 특화가 없습니다 — 분할, 일치 계산, 접근성 라벨은 모두 share core 순수 함수를 재사용하고, 뷰는 Segment[]을 text 루프(uni-app의 inline 텍스트 노드)로 렌더링하며, mark의 시각은 share 스타일 소스가 통일합니다.

## 기본 사용법

```vue
<template>
  <lh-highlight content="lh-ui 是一个跨端组件库家族" keywords="跨端" />
  <lh-highlight content="LH-UI 跨端组件库，lh-ui 家族" keywords="lh-ui" />
</template>

```

## 여러 키워드와 대소문자 구분

`keywords`는 문자열 배열을 받습니다. 같은 위치에서 여러 키워드가 일치하면 가장 긴 것이 우선합니다. `caseSensitive`는 기본값 `false`(대소문자를 정규화하여 일치, 일치 텍스트는 그대로 출력):

```vue
<lh-highlight
  content="lh-ui 跨端组件库家族，双血脉架构，八仓齐发"
  :keywords="['lh-ui', '跨端组件库', '组件库']"
/>
<lh-highlight content="LH-UI 跨端组件库，lh-ui 家族" keywords="lh-ui" case-sensitive />

```

## 콘텐츠 자르기와 하이라이트 스타일 사용자 정의

`maxLength > 0`이면 콘텐츠를 자르고 `…`를 덧붙인 뒤 분할합니다(말줄임표 위치 안정). `highlightClass` / `highlightStyle`는 일치 세그먼트의 mark로 전달됩니다:

```vue
<lh-highlight
  content="lh-ui 是一个跨端组件库家族，双血脉架构，八仓齐发"
  keywords="双血脉"
  :max-length="20"
/>
<lh-highlight
  content="自定义类名与内联样式"
  keywords="自定义"
  highlight-class="my-highlight"
  highlight-style="color: #B87800; text-decoration: underline;"
/>

```

## Props

| Prop | 설명 | 타입 | 기본값 |
| --- | --- | --- | --- |
| content | 텍스트 콘텐츠(필수) | `string` | — |
| keywords | 키워드(문자열 또는 배열. 빈 문자열은 무시) | `string \| string[]` | — |
| caseSensitive | 대소문자 구분(false는 정규화하여 일치) | `boolean` | `false` |
| highlightClass | 일치 mark에 추가할 클래스 | `string` | — |
| highlightStyle | 일치 mark의 inline 스타일 문자열 | `string` | — |
| maxLength | 최대 길이(>0이면 자르고 `…`를 덧붙인 뒤 분할) | `number` | — |
| highlightLabel | 접근성 라벨(기본값: 콘텐츠 처음 40자) | `string` | — |
| customClass | 커스텀 클래스(루트 노드로 전달) | `string` | — |
| sx | sx 레이아웃 props | `LhSxProps` | — |

## 접근성

루트의 aria-label은 기본적으로 콘텐츠의 처음 40자 요약이며 highlightLabel로 사용자 정의할 수 있습니다. 일치가 없으면 루트에 lh-highlight--plain 수식어 클래스가 붙어 «일치 없음» 상태를 구분할 수 있습니다.
