# List リスト

無限スクロールリスト：状態機械（idle → loading → finished / error、error を優先表示）
とクラス / aria はすべて `@lh-ui/share/core/list` を消費。スクロール底判定は
コンポーネントが自前描画する `scroll-view`（scroll-y + lower-threshold）で処理し、
loading 表示は spinner を再利用します。

> **プラットフォーム差異（登録済み）**：この端のスクロール担体はコンポーネント
> 自前の scroll-view です（web 三端は直近のスクロール可能祖先を監視）。
> `height` prop でスクロールコンテナの高さを指定します。ページ単位のスクロール
> ではページの `onReachBottom` で状態を駆動してください（コンポーネントは制御
> モードで動作）。コンテンツ数は取得できないため（MP ランタイムはデフォルト
> スロットの子ノードを列挙できない）、`emptyText` 空状態はこの端では自動描画
> しません（必要なら finished + 自前の lh-empty を使用）。

## 基本的な使い方

```vue
<template>
  <lh-list
    :loading="loading"
    :finished="finished"
    :error="error"
    :height="260"
    empty-text="注文はありません"
    @load="onLoad"
    @update:error="error = $event"
  >
    <view v-for="item in items" :key="item" class="item">注文 {{ item }}</view>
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

| プロパティ | 説明 | 型 | デフォルト |
| --- | --- | --- | --- |
| loading | 読み込み中（取得前に true、後に false） | `boolean` | `false` |
| finished | もうありません（フッターに言語パックの文言または finished スロット） | `boolean` | `false` |
| error | 読み込み失敗（フッターに再試行入口） | `boolean` | `false` |
| offset | 底判定の閾値 px（scroll-view の lower-threshold） | `number` | `100` |
| immediateCheck | マウント後に内容が一画面未満かチェック（未満なら load 発火） | `boolean` | `true` |
| height | スクロールコンテナの高さ（未指定は親コンテナに従う） | `number \| string` | — |
| emptyText | 空状態文言（この端では自動描画しない、プラットフォーム差異参照） | `string` | — |
| ariaLabel | アクセシブル名称 | `string` | — |
| customClass | カスタムクラス（ルートノード） | `string` | — |
| sx | sx 簡易レイアウト属性 | — | — |

## Events

| イベント | 説明 | コールバック引数 |
| --- | --- | --- |
| load | 底到達（取得後に loading / finished を変更） | — |
| update:error | 再試行クリックの書き戻し（error を制御クリア） | `(value: boolean)` |

## Slots

| 名前 | 説明 |
| --- | --- |
| default | リスト内容 |
| loading | 読み込み中表示（デフォルト spinner） |
| finished | 「これ以上ありません」文言（デフォルトで言語パック `list.finished`） |
| error | エラー領域（デフォルト「読み込み失敗、タップして再試行」） |
| empty | 空状態（デフォルトで emptyText を描画） |

## アクセシビリティ

- ルートノードの `aria-busy` が読み込み中を反映。アクセシブル名称は `ariaLabel`
