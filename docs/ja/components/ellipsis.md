# Ellipsis

テキスト省略：複数行は CSS line-clamp 優先（行数は --lh-ellipsis-rows CSS 変数で指定）、position="middle" は JS 截断（truncateMiddle、全端共通）。展開/折りたたみ・中段省略・カスタム action に対応します。

> **プラットフォーム差異（登録）**：本端に特化なし — end は各端の CSS エンジンが対応する -webkit-line-clamp、middle は share core の truncateMiddle JS 截断；截断と状態計算はすべて share core の純関数を再利用します。

## 基本使い方

```vue
<template>
  <lh-ellipsis :content="longText" />
  <lh-ellipsis :content="longText" :rows="2" />
  <lh-ellipsis :content="longText" position="middle" />
</template>

<script setup lang="ts">
  const longText = 'lh-ui 是一个跨端组件库家族，双血脉架构，八仓齐发，文档站十站齐备'
</script>
```

## 制御された展開

expanded を渡すと制御状態に（v-model:expanded）；change は action クリックのたびに発火：

```vue
<lh-ellipsis :content="longText" :rows="2" expandable v-model:expanded="open" />
```

## Props

| プロパティ | 説明 | 型 | デフォルト |
| --- | --- | --- | --- |
| content | テキスト内容 | `string` | — |
| rows | 折りたたみ時の表示行数（>= 1；不正値は 1 に正規化） | `number` | `1` |
| expandable | 展開 / 折りたたみ action を描画 | `boolean` | `false` |
| expanded | 展開状態（制御；未指定時は内部管理） | `boolean` | — |
| actionText | action ラベル（未指定時は i18n ellipsis.expand / collapse） | `string` | — |
| position | 截断位置：end は CSS line-clamp；middle は単行 JS 截断 | `'end' \| 'middle'` | `'end'` |
| ellipsisLabel | アクセシビリティラベル（未指定時は内容先頭 40 字） | `string` | — |
| customClass | カスタムクラス（ルートに転送） | `string` | — |
| sx | sx クイックレイアウト | `LhSxProps` | — |

## Events

| イベント | 説明 | コールバック |
| --- | --- | --- |
| update:expanded | 展開状態の書き戻し（v-model:expanded） | `expanded: boolean` |
| change | 展開状態の変化 | `expanded: boolean` |
| clickAction | action クリック（change と同時に発火） | — |

## アクセシビリティ

- action は独立のフォーカス可能ノード（role="button"）、aria-expanded は展開状態に同期；ルートの aria-label は内容先頭 40 字がデフォルト。
