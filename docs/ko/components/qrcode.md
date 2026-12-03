# Qrcode QR 코드

QR 코드 컴포넌트: canvas 2d 형태로 렌더링（share core 자체 순수 JS 인코더 `encodeQrcode` + canvas 수납 `drawQrcodeToCanvas`, web과 미니프로그램 동일 구조), 타사 의존성 없음. URL 공유, 증명서 표시, 자산 태그 등의 시나리오에 활용합니다.

> **플랫폼 차이（등록）**: 이 포트는 **canvas 2d 형태**입니다——미니프로그램 템플릿은 SVG를 지원하지 않아（share qrcode의 SVG 형태는 web 포트 대상）, 이 포트는 `<canvas type="2d">`로 동일한 share core 인코딩·렌더링 순수 함수를 소비합니다. 인코딩（UTF-8 바이트 모드, Reed-Solomon 오류 정정, 마스크 선택, 버전 1-40 전체 지원）은 모두 share core를 재사용하고, 포트 내부는 canvas 컨텍스트 획득과 재렌더링 스케줄링만 담당합니다. 빈 `value`나 용량 초과 텍스트는 빈 상태로 축소됩니다（캔버스 클리어 + 콘솔 경고, 뷰 계층은 예외를 던지지 않음）. 컴포넌트는 이벤트·슬롯 없이 완전 제어형입니다.

## 기본 사용법

```vue
<template>
  <lh-qrcode value="https://www.lhgb.top" />
</template>
```

## 크기와 오류 정정 레벨

`size`는 canvas 캔버스 변 길이（px, 기본 120）；`level`은 오류 정정 레벨입니다. 레벨이 높을수록 정정 용량이 크고 손상 복구율이 높아집니다:

```vue
<lh-qrcode value="lh-ui" :size="80" />
<lh-qrcode value="lh-ui" :size="160" level="H" />
```

## 버전과 콰이어트 존

`version`은 1-40（0 = 수용 가능한 최소 버전 자동 선택）；`margin`은 콰이어트 존 모듈 수（기본 4, spec 최솟값）:

```vue
<lh-qrcode value="lh-ui" :version="5" />
<lh-qrcode value="lh-ui" :margin="1" />
<lh-qrcode value="lh-ui" :version="2" :margin="0" />
```

## 사용자 정의 색상

`color`는 모듈 전경색, `bgColor`는 배경색입니다（생략 시 토큰 폴백색 사용, canvas는 `var(--lh-*)` 문자열을 소비할 수 없음）:

```vue
<lh-qrcode value="https://www.lhgb.top" color="#B87800" bg-color="#F5F3EE" />
<lh-qrcode value="https://www.lhgb.top" color="#FFFFFF" bg-color="#2B4C7C" />
```

## 중국어와 긴 텍스트

인코딩은 UTF-8 바이트 모드를 사용해 중국어를 지원합니다. 용량 초과（v40-H 기준 상한 1273바이트）시 컴포넌트는 try/catch로 보호하여 빈 상태로 축소합니다:

```vue
<lh-qrcode value=" lh-ui · 琉璃瓦组件库 " />
```

## Props

| Prop | 설명 | 타입 | 기본값 |
| --- | --- | --- | --- |
| value | 인코딩 텍스트（UTF-8, 중국어 지원；빈 문자열은 빈 상태） | `string` | `''` |
| level | 오류 정정 레벨 | `'L' \| 'M' \| 'Q' \| 'H'` | `'M'` |
| version | 버전 1-40（0 = 수용 가능한 최소 버전 자동 선택） | `number` | `0` |
| margin | 콰이어트 존 모듈 수（spec 최솟값 4） | `number` | `4` |
| color | 전경색（모듈색） | `string` | 본문색 폴백 |
| bgColor | 배경색 | `string` | 배경색 폴백 |
| size | 크기 px（캔버스 너비와 높이） | `number` | `120` |
| customClass | 사용자 정의 클래스（루트 노드로 전달） | `string` | — |
| sx | sx 빠른 레이아웃 속성 | `LhSxProps` | — |

## 접근성

루트 노드는 `role="img"` 의미를 가지며, `aria-label`은 기본적으로 인코딩된 텍스트（빈 값일 경우 범용 이름）를 사용해 스크린 리더가 내용을 직접 읽을 수 있습니다.
