# Highlight

キーワードハイライト：キーワードに従って内容を通常テキストと一致セグメントに分割し（splitByKeywords：大文字小文字正規化・最長一致・非重複スキャン）、一致セグメントは lh-highlight__mark として描画されます。検索結果サマリー、ログのキーワード注釈などのユースケースに対応します。

> **プラットフォーム差異（登録）**：本端に特化処理はありません — 分割・一致計算・アクセシビリティラベルはすべて share core の純関数を再利用し、ビューは Segment[] を text のループ（uni-app の inline テキストノード）として描画、mark の視覚は share スタイルソースが統一します。

## 基本的な使い方

```vue
<template>
  <lh-highlight content="lh-ui 是一个跨端组件库家族" keywords="跨端" />
  <lh-highlight content="LH-UI 跨端组件库，lh-ui 家族" keywords="lh-ui" />
</template>

```

## 複数キーワードと大文字小文字区別

`keywords` は文字列配列を受け付けます。同一位置で複数キーワードが一致する場合は最長が優先されます。`caseSensitive` はデフォルト `false`（大文字小文字を正規化して一致、命中テキストはそのまま出力）：

```vue
<lh-highlight
  content="lh-ui 跨端组件库家族，双血脉架构，八仓齐发"
  :keywords="['lh-ui', '跨端组件库', '组件库']"
/>
<lh-highlight content="LH-UI 跨端组件库，lh-ui 家族" keywords="lh-ui" case-sensitive />

```

## 内容の切り詰めとハイライトスタイルのカスタマイズ

`maxLength > 0` の場合、内容を切り詰め `…` を付加してから分割します（省略号の位置は安定）。`highlightClass` / `highlightStyle` は一致セグメントの mark に転送されます：

```vue
<lh-highlight
  content="lh-ui 是一个跨端组件库家族，双血脉架构，八仓齐发"
  keywords="双血脉"
  :max-length="20"
/>
<lh-highlight
  content="自定义类名与内联样式"
  keywords="自定义"
  highlight-class="my-highlight"
  highlight-style="color: #B87800; text-decoration: underline;"
/>

```

## Props

| Prop | 説明 | 型 | デフォルト |
| --- | --- | --- | --- |
| content | テキスト内容（必須） | `string` | — |
| keywords | キーワード（文字列または配列。空文字列は無視） | `string \| string[]` | — |
| caseSensitive | 大文字小文字を区別（false は正規化して一致） | `boolean` | `false` |
| highlightClass | 一致 mark に追加するクラス | `string` | — |
| highlightStyle | 一致 mark の inline スタイル文字列 | `string` | — |
| maxLength | 最大長（>0 は切り詰めて `…` を付加してから分割） | `number` | — |
| highlightLabel | アクセシビリティラベル（未指定時は内容の最初の 40 文字） | `string` | — |
| customClass | カスタムクラス（ルートノードに転送） | `string` | — |
| sx | sx レイアウト用プロップス | `LhSxProps` | — |

## アクセシビリティ

ルートの aria-label はデフォルトで内容の最初の 40 文字サマリーとなり、highlightLabel でカスタマイズできます。一致が一つもない場合、ルートには lh-highlight--plain 修飾クラスが付与され、「一致なし」状態を判別できます。
