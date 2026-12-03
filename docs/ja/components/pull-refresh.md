# PullRefresh

pull-to-refresh：ジェスチャー状態機械 pulling → loosing → loading → success。
変位計算と状態機械はすべて `@lh-ui/share/core/pull-refresh` の純粋ロジックを
消費します。本端のスクロール载体はコンポーネント自前の scroll-view
（`refresher-enabled` 系列プロパティ、手書きジェスチャーなし）です。

> **プラットフォーム差異（登録）**：uniapp/wxapp は scroll-view refresher
> イベントをマッピング；alipay には refresher がなくページレベル
> `onPullDownRefresh` に降格（ページレベル用法として登録）；web は touch ジェスチャー。

## 基本的な使い方

```vue
<template>
  <lh-pull-refresh v-model="refreshing" :head-height="50" @refresh="onRefresh">
    <view v-for="item in items" :key="item">項目 {{ item }}</view>
  </lh-pull-refresh>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const refreshing = ref(false)
const items = ref<number[]>([1, 2, 3])

function onRefresh() {
  setTimeout(() => {
    items.value = [1, 2, 3].map((i) => i + 3)
    refreshing.value = false
  }, 800)
}
</script>
```

## カスタムヘッダー

`head` 名前付きスロットがデフォルトのテキストヒントを置き換えます（スコープパラメータ `{ state }`）：

```vue
<lh-pull-refresh v-model="refreshing">
  <template #head="{ state }">
    <text v-if="state === 'loading'">読み込み中…</text>
    <text v-else>下に引いて更新</text>
  </template>
  <view>コンテンツ</view>
</lh-pull-refresh>
```

## 無効化

```vue
<lh-pull-refresh :model-value="false" disabled />
```

## Props

| 名前 | 説明 | 型 | デフォルト |
| --- | --- | --- | --- |
| modelValue | 更新中（制御、v-model） | `boolean` | `false` |
| headHeight | ヘッダー高さ / 発火閾値 px（refresher-threshold にマッピング） | `number` | `50` |
| pullingText | 引き中ヒント（未指定時は言語包 pullRefresh.pulling） | `string` | — |
| loosingText | 離すヒント（未指定時は言語包 pullRefresh.loosing） | `string` | — |
| loadingText | 更新中ヒント（未指定時は言語包 pullRefresh.loading） | `string` | — |
| successText | 成功ヒント（未指定時は言語包 pullRefresh.success） | `string` | — |
| disabled | 無効化（refresher-enabled=false） | `boolean` | `false` |
| customClass | カスタムクラス（ルートノードに転送） | `string` | — |
| sx | クイックレイアウト props | `LhSxProps` | — |

## Events

| イベント | 説明 | 荷物 |
| --- | --- | --- |
| update:modelValue | 更新状態変化（書き戻し、v-model パス） | `value: boolean` |
| refresh | 先頭で送信：データ取得後に modelValue=false を設定 | — |

## Slots

| 名前 | 説明 |
| --- | --- |
| default | ページコンテンツ |
| head | カスタムヘッダー（スコープパラメータ `{ state }`） |

## アクセシビリティ

ルートノードの `aria-busy` が更新中を反映します。
