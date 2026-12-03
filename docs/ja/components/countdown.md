# Countdown カウントダウン

リアルタイムカウントダウン：壁時計差分で駆動（バックグラウンド切替でもズレません）。
制御直表示と非制御自動進行の 2 モード、フォーマットトークン `DD / HH / mm / ss / S`。

## 基本的な使い方

```vue
<template>
  <lh-countdown :time="2 * 3600 * 1000" />
</template>
```

## 制御直表示

`v-model` を渡すとコンポーネントは自走せず、外部が推進を担います。

```vue
<template>
  <lh-countdown v-model="controlled" @finish="onFinish" />
</template>

<script setup lang="ts">
import { ref } from 'vue'

const controlled = ref(65_000)
function onFinish() {
  // ゼロ到達
}
</script>
```

## Props

| プロパティ | 説明 | 型 | デフォルト |
| --- | --- | --- | --- |
| v-model / modelValue | 残りミリ秒（制御直表示） | `number` | — |
| time | 非制御の総時間 ms | `number` | — |
| format | フォーマット文字列（トークン `DD/HH/mm/ss/S`；DD なしでは HH が総時間を担う） | `string` | `'HH:mm:ss'` |
| autoStart | 非制御モードでマウント後に自動開始 | `boolean` | `true` |
| millisecond | 毎フレーム更新（ミリ秒表示時は推奨） | `boolean` | `false` |
| disabled | 無効（グレーアウトして計時を一時停止） | `boolean` | `false` |
| ariaLabel | アクセシビリティ名称（未指定時はフォーマット済みテキスト） | `string` | — |
| customClass | カスタムクラス（ルートへ透過） | `string` | — |
| sx | 簡易レイアウトプロパティ | — | — |

## Events

| イベント | 説明 | ペイロード |
| --- | --- | --- |
| update:modelValue | 制御直表示の双方向バインド | `(value: number)` |
| change | 残りミリ秒の変化 | `(value: number)` |
| finish | カウントダウン終了 | — |

## アクセシビリティ

- ルート要素は `role="timer"`、到達可能な名称は `ariaLabel` またはフォーマット済みテキスト
