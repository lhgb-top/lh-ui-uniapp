# Signature 署名

署名コンポーネント：canvas 2d 形態の手書き筆跡キャプチャ（H5 とミニプログラムで同構）。筆跡の滑らかな描画（二次ベジェ補間）、取り消しスナップショット、消しゴム、dataURL エクスポートはすべて `@lh-ui/share/core/signature` の純関数を再利用し、端内では canvas コンテキストの取得とタッチ入力の正規化のみ行います。フォーム署名、手書き確認、落書き注釈などの用途に役立ちます。

> **プラットフォーム差異（登録）**：本端は **canvas 2d 形態**です——タッチイベントは touch に統一され（H5・MP ともに touchstart/touchmove/touchend、座標は `touches[0]` から取得）、`toSignaturePoint` でキャンバス位置に対して正規化した上で share core の `drawSmoothSegment` に渡して滑らかに増分描画します。取り消しは `pushStroke` / `undoStroke` スナップショット + `redrawSnapshot` の全体再描画で行います。canvas コンテキストの取得は `@/adapter/canvas` を再利用し（lh-qrcode / lh-chart と同じ模式）、dpr 拡大は適合層が処理します。

## 基本的な使い方

```vue
<template>
  <lh-signature :height="200" />
</template>
```

## ペン色と線幅

`penColor` がペン色、`lineWidth` が線幅（既定 3）です。`penColor` 省略時はトークンリテラルのフォールバック色を使います（canvas は `var(--lh-*)` 文字列を消費できません）：

```vue
<lh-signature pen-color="#B87800" :line-width="5" />
```

## 背景色とガイドライン

`backgroundColor` はキャンバスの背景色（省略時は透明）、`guideline` は基準点線を有効にします（キャンバスの下から 2/3 の位置、落筆の基準域を示します）：

```vue
<lh-signature background-color="#F5F3EE" guideline />
```

## 消しゴム

`eraser` は消しゴムモードを有効にします：筆跡は `destination-out` 合成で既存のパスを消去し、取り消しスタックには筆ごとに消去フラグを記録し、再描画時に二巡目の消去を適用します：

```vue
<lh-signature eraser />
```

## 命令型メソッド（ref 呼び出し）

```vue
<template>
  <lh-signature ref="sigRef" />
  <button @click="sigRef?.clear()">クリア</button>
  <button @click="sigRef?.undo()">取り消し</button>
  <button @click="onExport">エクスポート</button>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import type { LhSignatureExposed } from '@lh-ui/uniapp'

const sigRef = ref<LhSignatureExposed | null>(null)

function onExport() {
  const dataUrl = sigRef.value?.toDataURL('image/png') ?? ''
  // dataUrl をアップロード / プレビュー
}
</script>
```

## イベント

| イベント | 説明 | コールバック引数 |
| --- | --- | --- |
| start | 落筆 | `(point: LhSignaturePoint)` |
| signing | 筆の移動（各タッチポイント） | `(point: LhSignaturePoint)` |
| end | 筆を離す（一筆完了） | — |

`LhSignaturePoint` は `{ x: number, y: number, t?: number }` で、座標は
キャンバスの左上を原点とします（CSS 論理ピクセル）。

## Props

| Prop | 説明 | 型 | 既定値 |
| --- | --- | --- | --- |
| penColor | ペン色 | `string` | 本文色フォールバック |
| lineWidth | 線幅 | `number` | `3` |
| backgroundColor | キャンバス背景色 | `string` | —（透明） |
| disabled | 描画を無効化 | `boolean` | `false` |
| guideline | ガイドライン（基準点線） | `boolean` | `false` |
| height | キャンバスの高さ px | `number` | `200` |
| eraser | 消しゴムモード | `boolean` | `false` |
| customClass | カスタムクラス（ルートノードに転送） | `string` | — |
| sx | sx クイックレイアウト prop | `LhSxProps` | — |

## メソッド（defineExpose）

| メソッド | 説明 | 引数 |
| --- | --- | --- |
| toDataURL | キャンバスを dataURL としてエクスポート | `(type?: string, quality?: number)` |
| clear | キャンバスをクリア | — |
| undo | 直前の一筆を取り消し | — |
| isEmpty | キャンバスが空かどうか | — → `boolean` |

## アクセシビリティ

ルートノードは `role="region"` セマンティクスと `aria-label` を持ちます（既定「署名キャンバス」、無効時は「署名キャンバス（無効）」）、さらに `aria-disabled` を設定します。
