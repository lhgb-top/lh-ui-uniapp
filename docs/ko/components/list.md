# List 리스트

무한 스크롤 리스트: 상태 머신(idle → loading → finished / error, error 우선 표시)과
클래스 / aria 매핑은 전부 `@lh-ui/share/core/list`를 소비합니다. 바닥 감지는
컴포넌트가 자체 렌더링하는 `scroll-view`(scroll-y + lower-threshold)로 처리되며,
loading 표시는 spinner를 재사용합니다.

> **플랫폼 차이(등록)**: 이 단의 스크롤 매체는 컴포넌트 자체 렌더링 scroll-view입니다
> (web 三端은 가장 가까운 스크롤 가능 조상을 관찰). `height` prop으로 스크롤 컨테이너
> 높이를 지정합니다. 페이지 단위 스크롤에서는 페이지의 `onReachBottom`으로 상태를
> 직접 구동하세요(컴포넌트는 제어 모드로 동작). 콘텐츠 수를 얻을 수 없어(MP 런타임은
> 기본 슬롯 자식 노드를 열거할 수 없음) `emptyText` 빈 상태는 이 단에서 자동 렌더링되지
> 않습니다(필요 시 finished + 자체 렌더링 lh-empty 사용).

## 기본 사용법

```vue
<template>
  <lh-list
    :loading="loading"
    :finished="finished"
    :error="error"
    :height="260"
    empty-text="주문이 없습니다"
    @load="onLoad"
    @update:error="error = $event"
  >
    <view v-for="item in items" :key="item" class="item">주문 {{ item }}</view>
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

| 속성 | 설명 | 타입 | 기본값 |
| --- | --- | --- | --- |
| loading | 로딩 중(데이터 가져오기 전 true, 후 false) | `boolean` | `false` |
| finished | 더 이상 없음(바닥에 언어팩 문구 또는 finished 슬롯) | `boolean` | `false` |
| error | 로드 실패(바닥에 재시도 진입점) | `boolean` | `false` |
| offset | 바닥 감지 임계값 px(scroll-view의 lower-threshold) | `number` | `100` |
| immediateCheck | 마운트 후 콘텐츠가 한 화면 미만인지 검사(미만이면 load 발화) | `boolean` | `true` |
| height | 스크롤 컨테이너 높이(미지정 시 부모 컨테이너 제약) | `number \| string` | — |
| emptyText | 빈 상태 문구(이 단에서 자동 렌더링 안 함, 플랫폼 차이 참조) | `string` | — |
| ariaLabel | 접근성 이름 | `string` | — |
| customClass | 사용자 정의 클래스(루트 노드) | `string` | — |
| sx | sx 간편 레이아웃 속성 | — | — |

## Events

| 이벤트 | 설명 | 콜백 인자 |
| --- | --- | --- |
| load | 바닥 도달(데이터 후 loading / finished 변경) | — |
| update:error | 재시도 클릭 쓰기 되돌림(error 제어 클리어) | `(value: boolean)` |

## Slots

| 이름 | 설명 |
| --- | --- |
| default | 리스트 콘텐츠 |
| loading | 로딩 표시(기본 spinner) |
| finished | "더 이상 항목이 없습니다" 문구(기본 언어팩 `list.finished`) |
| error | 오류 영역(기본 "로드 실패, 탭하여 재시도") |
| empty | 빈 상태(기본 emptyText 렌더링) |

## 접근성

- 루트 노드 `aria-busy`가 로딩 중을 반영. 접근성 이름은 `ariaLabel`
