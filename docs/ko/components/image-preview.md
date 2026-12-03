# ImagePreview 이미지 미리보기

이미지 미리보기 컴포넌트: **네이티브 API 얇은 셸**——세 미니프로그램 단말과
H5가 모두 `uni.previewImage`로 통일 (핀치 줌과 스와이프는 네이티브 미리보기
페이지가 무료로 제공). 컴포넌트 자체는 오버레이를 렌더링하지 않고, default
slot을 트리거 래퍼로만 렌더링합니다. `open(index)` / `close()`가 명령형
스위치이며, API 면은 plus 자체 그리기 형태와 동형을 유지합니다. 상품 상세
확대 이미지, 앨범 탐색 등의 시나리오에 활용합니다.

> **플랫폼 차이 (등록)**: 이 포트는 **uni.previewImage 얇은 셸**입니다.
> plus의 미리보기는 자체 그리기 Viewer 오버레이(body로 텔레포트 + 제스처 줌 /
> 스와이프 페이징 / 휠 줌)이지만, 미니프로그램에는 document와 텔레포트의
> 등가물이 없어 이 저장소는 오버레이를 자체 그리기하지 않고
> `uni.previewImage`를 호출합니다——H5는 uni 런타임 구현 레이어, 위챗은
> 네이티브 미리보기 페이지를 사용합니다. 컴포넌트는 트리거 래퍼만 렌더링하며,
> 인덱스 계산(loop 정규화 / 클램프), 스위치 의미, 접근성 라벨은 모두 share
> core 순수 함수를 재사용합니다. **네이티브 종료 API는 없습니다**:
> `close()`는 `modelValue = -1`로 설정하고 `close`를 발생시킬 뿐,
> 네이티브 미리보기 페이지의 종료 동작은 콜백되지 않으므로 제어 상태는
> 사용자가 적절한 시점에 직접 정리해야 합니다.

## 기본 사용법

컴포넌트가 트리거 콘텐츠(default slot)를 감싸고, `ref`로 `open()`을 호출해
네이티브 미리보기를 엽니다:

```vue
<template>
  <lh-image-preview
    ref="previewRef"
    :images="images"
    v-model="current"
  >
    <button @click="previewRef?.open()">미리보기</button>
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

`open(index)`는 기본적으로 0번째 이미지를 엽니다. 인덱스는 먼저
`resolveImagePreviewIndex`로 정규화되고(loop는 모듈로 되감기 / 비 loop는
경계로 클램프), 성공적으로 열렸을 때만 `modelValue`를 되돌려 쓰고
`change`를 발생시킵니다.

## 시작 인덱스와 제어형 스위치

`v-model`이 현재 인덱스(-1 = 종료)를 바인딩합니다. 외부에서 `modelValue`에
유효한 인덱스를 쓰면 "열기"(네이티브 미리보기 실행)로, -1을 쓰면 "종료"로
간주합니다:

```vue
<lh-image-preview
  ref="previewRef"
  :images="images"
  v-model="current"
/>
```

```ts
// 3번째 이미지(인덱스 2) 열기
previewRef.value?.open(2)
// 동등한 제어형 쓰기
current.value = 2
// 종료: -1로 설정하고 close 발생 (네이티브 종료 API 없음, 등록된 차이)
previewRef.value?.close()
```

## 목록 시나리오

썸네일 목록에서 해당 이미지를 탭해 미리보는 것은 상품 상세 / 앨범의 전형적인
사용법입니다:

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

| 속성 | 설명 | 타입 | 기본값 |
| --- | --- | --- | --- |
| images | 이미지 URL 목록 (빈 값 자동 필터링) | `string[]` | — |
| modelValue | 현재 인덱스 (제어; -1 또는 미설정 = 종료) | `number` | `-1` |
| loop | 루프 페이징 (false일 때 양 끝 클램프) | `boolean` | `true` |
| showIndex | 인덱스 표시 (네이티브 미리보기가 담당, 등록: 미적용) | `boolean` | `true` |
| swipeDuration | 스와이프 애니메이션 시간 ms (등록: 미적용) | `number` | `300` |
| closeOnPressOverlay | 오버레이 탭 시 종료 (등록: 미적용) | `boolean` | `true` |
| showClose | 데스크톱 종료 버튼 표시 (등록: 미적용) | `boolean` | `true` |
| minZoom | 핀치 줌 하한 (네이티브 미리보기가 소비, 등록: 미적용) | `number` | `1` |
| maxZoom | 핀치 줌 상한 (네이티브 미리보기가 소비, 등록: 미적용) | `number` | `3` |
| label | 접근성 이름 (기본 "이미지 미리보기 i / N 장") | `string` | — |
| customClass | 커스텀 클래스 (루트 노드로 전달) | `string` | — |
| sx | sx 빠른 레이아웃 속성 | `LhSxProps` | — |

## 메서드 (defineExpose)

| 메서드 | 설명 | 인수 |
| --- | --- | --- |
| open | 미리보기 열기: 인덱스를 `resolveImagePreviewIndex`로 정규화한 뒤 `uni.previewImage`를 호출하고, 성공 시 modelValue를 되돌려 쓰고 change 발생 | `index?: number` (기본 0) |
| close | 미리보기 종료: 네이티브 종료 API 없이 modelValue = -1로 설정하고 close 발생 | — |

## 이벤트

| 이벤트명 | 설명 | 콜백 인수 |
| --- | --- | --- |
| update:modelValue | 인덱스 되돌려 쓰기 (v-model) | `value: number` |
| change | 인덱스 변화 (open / 제어형 전환 시 발생) | `index: number` |
| close | 종료 (close 또는 외부 -1 쓰기 시 발생) | — |

## 스코프드 슬롯

default slot이 트리거 래퍼가 되며 스코프 매개변수를 제공합니다:

| 매개변수 | 설명 | 타입 |
| --- | --- | --- |
| index | 현재 인덱스 (-1 = 종료) | `number` |
| total | 이미지 총 개수 | `number` |
| indexText | 인덱스 텍스트 (예: `1 / 5`, 빈 목록은 빈 문자열) | `string` |
| open | 열기 메서드 (전달되어 트리거가 직접 호출 가능) | `(index?: number) => void` |
| close | 종료 메서드 | `() => void` |

## 접근성

루트 노드는 `role="dialog"` + `aria-modal="true"`를 지니며, `aria-label`은
기본적으로 share core의 "이미지 미리보기 i / N 장"을 사용하고 `label`로
커스터마이즈할 수 있습니다.

## 플랫폼 차이

- **`uni.previewImage` 네이티브 얇은 셸으로 다운그레이드** (모든 단말 사용
  가능): 줌과 스와이프는 네이티브 미리보기 페이지가 제공하므로 이 포트는
  제스처를 구현하지 않습니다. **오버레이 투명도 / 종료 버튼 / 페이징 버튼 /
  인덱스 표시 / 스와이프 시간의 커스터마이징 능력은 없으며**, 대응 prop은
  API 면 placeholder입니다 (등록: 미적용).
- **네이티브 종료 API 없음**: `close()`는 `modelValue = -1`로 설정하고
  `close`를 발생시킬 뿐입니다. 네이티브 미리보기 페이지의 종료(빈 영역 탭 /
  뒤로 가기)는 콜백되지 않고, 제어 상태는 사용자가 직접 정리합니다.
- **실행 실패 폴백**: `open()`은 try/catch로 감싸며, 극단적 환경(예: H5에
  uni 객체 미주입)에서 오류 시 warn을 기록하고 건너뜁니다——`modelValue`를
  되돌려 쓰지 않고 `change`도 발생시키지 않습니다.
- **빈 목록 가드**: `images`가 비어 있(거나 모두 빈 값)을 때 `open()`은
  조용히 건너뛰고 네이티브 API를 호출하지 않으며 이벤트도 발생시키지 않습니다.
- **스타일 산물**: share 스타일 소스의 `lh-image-preview` 규칙은 web 자체
  그리기 형태(오버레이 / 페이징 버튼 등)를 대상으로 하고, 얇은 셸에는
  대응 노드가 없어 이 컴포넌트는 style.css 산물을 소비하지 않습니다.

::: tip Vue3 버전과의 차이
- 논리口径(인덱스 정규화, 가시 판정, 접근성 라벨)은 plus와 완전히 동일합니다 (동일 share core).
- 뷰를 자체 그리기 Viewer 오버레이에서 `uni.previewImage` 네이티브 API로 변경했습니다 ("플랫폼 차이" 참고).
- 제스처(핀치 줌 / 스와이프 페이징 / 휠 줌)는 모두 네이티브 능력이 담당하며 이 포트는 구현하지 않습니다.
- `customClass` prop을 추가했습니다: uni-app에서 커스텀 클래스명이 styleIsolation을 관통할 수 없어 prop 전달로 통일합니다.
:::
