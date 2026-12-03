# Countdown 카운트다운

실시간 카운트다운: 벽시계 차이 기반(백그라운드 전환에도 어긋나지 않음), 제어 직접 표시와
비제어 자동 진행 두 가지 모드, 포맷 토큰 `DD / HH / mm / ss / S`.

## 기본 사용법

```vue
<template>
  <lh-countdown :time="2 * 3600 * 1000" />
</template>
```

## 제어 직접 표시

`v-model`을 바인딩하면 컴포넌트가 자동 진행하지 않으며, 외부가 진행을 담당합니다.

```vue
<template>
  <lh-countdown v-model="controlled" @finish="onFinish" />
</template>

<script setup lang="ts">
import { ref } from 'vue'

const controlled = ref(65_000)
function onFinish() {
  // 종료
}
</script>
```

## Props

| 속성 | 설명 | 타입 | 기본값 |
| --- | --- | --- | --- |
| v-model / modelValue | 남은 밀리초(제어 직접 표시) | `number` | — |
| time | 비제어 총 시간 ms | `number` | — |
| format | 포맷 문자열(토큰 `DD/HH/mm/ss/S`; DD 없으면 HH가 총 시간을 담당) | `string` | `'HH:mm:ss'` |
| autoStart | 비제어 모드에서 마운트 후 자동 시작 | `boolean` | `true` |
| millisecond | 프레임마다 갱신(밀리초 표시 시 권장) | `boolean` | `false` |
| disabled | 비활성(회색 처리 및 계시 일시정지) | `boolean` | `false` |
| ariaLabel | 접근성 이름(미지정 시 포맷된 텍스트) | `string` | — |
| customClass | 사용자 지정 클래스(루트에 전달) | `string` | — |
| sx | 간편 레이아웃 속성 | — | — |

## Events

| 이벤트 | 설명 | 페이로드 |
| --- | --- | --- |
| update:modelValue | 제어 직접 표시 양방향 바인딩 | `(value: number)` |
| change | 남은 밀리초 변화 | `(value: number)` |
| finish | 카운트다운 종료 | — |

## 접근성

- 루트 요소 `role="timer"`, 도달 가능한 이름은 `ariaLabel` 또는 포맷된 텍스트
