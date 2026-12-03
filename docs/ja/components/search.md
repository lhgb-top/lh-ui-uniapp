# Search 検索ボックス

検索ボックス：input の検索セマティクスシェル（形状 + 送信キー + キャンセル）。
デバウンストリガ（ウィンドウ内の複数入力を1回の `update:modelValue` に統合）、
クラス名とクリアボタンの表示はすべて `@lh-ui/share/core/search` の純粋ロジックを
消費します；入力はネイティブ input（`confirm-type="search"`、`@confirm` を
search イベントにマッピング）。

> **プラットフォーム差異（登録）**：送信キーはネイティブ input の
> `confirm-type="search"` + `@confirm` が対応（web 三端は Enter キー）；
> 読み取り専用 / 無効状態ではクリアボタンも非表示（純粋関数の派生で一致）。

## 基本的な使い方

```vue
<template>
  <lh-search
    v-model="value"
    placeholder="キーワードを入力"
    aria-label="商品を検索"
    @search="onSearch"
    @clear="onClear"
  />
  <text>現在値：{{ value || '（空）' }}｜送信 {{ times }} 回</text>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const value = ref('')
const times = ref(0)

function onSearch(v: string) {
  times.value += 1
}
function onClear() {
  value.value = ''
}
</script>
```

## 角丸とキャンセルボタン

```vue
<lh-search v-model="value" shape="square" cancel-text="キャンセル" @cancel="onCancel" />
```

`cancelText` に空でない文字列を渡した場合のみキャンセルボタンを描画します
（クリックで `cancel` イベントを発火）。

## 無効と読み取り専用

```vue
<lh-search model-value="固定" disabled />
<lh-search model-value="読み取り専用" readonly />
```

## Props

| 名前 | 説明 | 型 | デフォルト |
| --- | --- | --- | --- |
| modelValue | 検索キーワード（制御、v-model） | `string` | `''` |
| placeholder | プレースホルダーテキスト | `string` | `''` |
| shape | 形状 | `"round" \| "square"` | `'round'` |
| clearable | 値があるときクリアボタンを表示 | `boolean` | `true` |
| disabled | 無効 | `boolean` | `false` |
| readonly | 読み取り専用（フォーカス可能だが編集不可） | `boolean` | `false` |
| maxLength | 最大入力長 | `number` | — |
| cancelText | キャンセルボタンのテキスト（空なら非表示） | `string` | — |
| ariaLabel | アクセシブル名（placeholder / 値にフォールバック） | `string` | — |
| customClass | カスタムクラス（ルートノードに転送） | `string` | — |
| sx | クイックレイアウト props | `LhSxProps` | — |

## Events

| イベント | 説明 | 荷物 |
| --- | --- | --- |
| update:modelValue | キーワード変化（デバウンス；v-model 書き戻しパス） | `value: string` |
| search | 検索送信（ネイティブ input confirm-type=search） | `value: string` |
| cancel | キャンセルボタンクリック | — |
| clear | クリアボタンクリック（空文字を書き戻す） | — |
| focus | フォーカス | — |
| blur | ブラー（保留中のデバウンス値をフラッシュ） | — |

## アクセシビリティ

ルートの `aria-label` は `ariaLabel > placeholder > 値` の順でフォールバック；
クリアボタンは専用の `aria-label="清除"` を持ちます。
