# Signature 서명

서명 컴포넌트: canvas 2d 형태의 손글씨 필적 캡처(H5와 미니프로그램 동일 구조). 필적 부드러운 처리(이차 베지어 보간), 실행 취소 스냅샷, 지우개, dataURL 내보내기는 모두 `@lh-ui/share/core/signature` 순수 함수를 재사용하고, 포트 내에서는 canvas 컨텍스트 획득과 터치 입력 정규화만 담당합니다. 폼 서명, 필서 확인, 낙서 주석 등에 활용됩니다.

> **플랫폼 차이(등록)**: 이 포트는 **canvas 2d 형태**입니다 — 터치 이벤트는 touch로 통일되고(H5/MP 모두 touchstart/touchmove/touchend, 좌표는 `touches[0]`에서 취득), `toSignaturePoint`로 캔버스 위치 기준 정규화 후 share core의 `drawSmoothSegment`에 전달해 증분 부드러운 drawing을 수행합니다. 실행 취소는 `pushStroke` / `undoStroke` 스냅샷 + `redrawSnapshot` 전체 다시 그리기로 동작합니다. canvas 컨텍스트 획득은 `@/adapter/canvas`를 재사용하고(lh-qrcode / lh-chart와 동일 패턴), dpr 확대는 어댑터 계층이 처리합니다.

## 기본 사용법

```vue
<template>
  <lh-signature :height="200" />
</template>
```

## 펜 색상과 선 굵기

`penColor`는 펜 색상, `lineWidth`는 선 굵기(기본 3)입니다. `penColor`를 생략하면 토큰 리터럴 폴백 색상을 사용합니다(canvas는 `var(--lh-*)` 문자열을 소비할 수 없음):

```vue
<lh-signature pen-color="#B87800" :line-width="5" />
```

## 배경색과 가이드라인

`backgroundColor`는 캔버스 배경색(생략 시 투명), `guideline`은 기준 점선을 켭니다(캔버스 아래 2/3 지점, 낙필 기준 영역 표시):

```vue
<lh-signature background-color="#F5F3EE" guideline />
```

## 지우개

`eraser`는 지우개 모드를 켭니다: 필적은 `destination-out` 합성으로 기존 경로를 지우고, 실행 취소 스택에는 획별 지우기 플래그를 기록하여 다시 그릴 때 두 번째 지우기 패스를 적용합니다:

```vue
<lh-signature eraser />
```

## 명령형 메서드(ref 호출)

```vue
<template>
  <lh-signature ref="sigRef" />
  <button @click="sigRef?.clear()">지우기</button>
  <button @click="sigRef?.undo()">실행 취소</button>
  <button @click="onExport">내보내기</button>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import type { LhSignatureExposed } from '@lh-ui/uniapp'

const sigRef = ref<LhSignatureExposed | null>(null)

function onExport() {
  const dataUrl = sigRef.value?.toDataURL('image/png') ?? ''
  // dataUrl 업로드 / 미리보기
}
</script>
```

## 이벤트

| 이벤트 | 설명 | 콜백 인수 |
| --- | --- | --- |
| start | 낙필 | `(point: LhSignaturePoint)` |
| signing | 필적 이동(각 터치 포인트) | `(point: LhSignaturePoint)` |
| end | 붙들기를 끝냄(한 획 완료) | — |

`LhSignaturePoint`는 `{ x: number, y: number, t?: number }`이며, 좌표는
캔버스 왼쪽 위를 원점으로 합니다(CSS 논리 픽셀).

## Props

| Prop | 설명 | 타입 | 기본값 |
| --- | --- | --- | --- |
| penColor | 펜 색상 | `string` | 본문색 폴백 |
| lineWidth | 선 굵기 | `number` | `3` |
| backgroundColor | 캔버스 배경색 | `string` | —(투명) |
| disabled | 그리기 비활성화 | `boolean` | `false` |
| guideline | 가이드라인(기준 점선) | `boolean` | `false` |
| height | 캔버스 높이 px | `number` | `200` |
| eraser | 지우개 모드 | `boolean` | `false` |
| customClass | 커스텀 클래스(루트 노드로 전달) | `string` | — |
| sx | sx 빠른 레이아웃 속성 | `LhSxProps` | — |

## 메서드(defineExpose)

| 메서드 | 설명 | 인수 |
| --- | --- | --- |
| toDataURL | 캔버스를 dataURL로 내보내기 | `(type?: string, quality?: number)` |
| clear | 캔버스 지우기 | — |
| undo | 마지막 획 실행 취소 | — |
| isEmpty | 캔버스가 비어 있는지 | — → `boolean` |

## 접근성

루트 노드는 `role="region"` 의미와 `aria-label`을 가집니다(기본 「서명 캔버스」, 비활성 시 「서명 캔버스(비활성)」), 그리고 `aria-disabled`를 설정합니다.
