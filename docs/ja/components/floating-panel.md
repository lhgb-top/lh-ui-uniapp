# FloatingPanel 浮遊パネル

浮遊パネルコンポーネント：fixed 下部パネル。ヘッダーのドラッグで追従し、離すと最も近いアンカーに吸着します。アンカーの幾何学（パーセント換算 / 最短アンカー / 吸着判定 / ドラッグ钳制）はすべて `@lh-ui/share/core/floating-panel` の純関数を消費します。ビューポートの高さは `@/adapter/platform` 経由で取得し（H5 は innerHeight / ミニプログラムは windowHeight）、コンポーネント層は uni API を直接呼び出しません。フィルター、詳細ホスティング、下部アクションなどの用途に役立ちます。

> **プラットフォーム差異（登録）**：ビューポートの高さはプラットフォーム適合層から取得します（`getLhWindowInfo`：H5 は `window.innerHeight`、ミニプログラムは `uni.getWindowInfo().windowHeight`）；ドラッグは touch イベントに統一され（H5 も MP も同じ、座標は `touches[0].clientY`）；パネルの fixed 配置はルートノードに落ち（share styles/floating-panel の浄化産物）、高さはインライン style が担い、ドラッグ中は `--dragging` 修飾でトランジションを切って追従させます。

## 基本的な使い方

既定のアンカーは `[60, '40%']`（60px とビューポート高の 40% の 2 段）：

```vue
<template>
  <lh-floating-panel>
    <view>パネル内容</view>
  </lh-floating-panel>
</template>
```

## カスタムアンカー

`anchors` は高さの配列です：数値は px、`'40%'` のような文字列はビューポート高に対するパーセントです。離すと最も近いアンカーに吸着します：

```vue
<lh-floating-panel :anchors="[120, 320, 560]" @change="onChange" />
```

## 制御された段階（v-model）

`modelValue` を渡すと制御型になります：外部から段階を進めるとパネルの高さが同期し、ドラッグを離すと `update:modelValue` / `change` が発火します：

```vue
<lh-floating-panel v-model="index" :anchors="[80, 400]" />
```

## ヘッダーのみドラッグ可能

`contentDraggable`（既定 true）を false にすると、ヘッダーの把手エリアだけがドラッグに反応し、内容領域（スクロールリストなど）はドラッグを引き受けなくなります：

```vue
<lh-floating-panel :content-draggable="false" :anchors="[100, 300]">
  <scroll-view scroll-y>長いスクロール内容</scroll-view>
</lh-floating-panel>
```

## 無効化とセーフエリア

```vue
<lh-floating-panel disabled :anchors="[100, 300]" />
<lh-floating-panel :safe-area-inset-bottom="false" :anchors="[100, 300]" />
```

## カスタムヘッダー

`header` スロットは既定の把手を置き換えます（スロット内容もドラッグ領域のままです）：

```vue
<lh-floating-panel :anchors="[100, 300]">
  <template #header>
    <view>カスタムヘッダー</view>
  </template>
</lh-floating-panel>
```

## Props

| Prop | 説明 | 型 | 既定値 |
| --- | --- | --- | --- |
| anchors | 吸着高さの配列（px 数値または 'パーセント' 文字列） | `(number | string)[]` | `[60, '40%']` |
| modelValue | 現在の吸着段階のインデックス（制御型） | `number` | — |
| contentDraggable | 内容領域をドラッグ可能にする | `boolean` | `true` |
| safeAreaInsetBottom | 下部セーフエリアの余白 | `boolean` | `true` |
| disabled | ドラッグを無効化 | `boolean` | `false` |
| customClass | カスタムクラス（ルートノードに転送） | `string` | — |
| sx | sx クイックレイアウト prop | `LhSxProps` | — |

## イベント

| イベント | 説明 | コールバック引数 |
| --- | --- | --- |
| update:modelValue | 段階の変化（制御型の同期） | `(index: number)` |
| change | 離して吸着した後の段階の変化 | `(index: number)` |
| heightChange | パネル高さの変化（ドラッグ追従 + 吸着） | `(height: number)` |

## スロット

| スロット | 説明 |
| --- | --- |
| header | ヘッダーのドラッグ領域（既定で `__handle` 把手を描画） |
| default | パネル内容 |

## アクセシビリティ

ルートノードは `role="region"` セマンティクスを持ち、`aria-label` は share core の `getFloatingPanelAria` が生成します（既定「浮遊パネル 第 i / N 段」）。無効時は `aria-disabled` が設定されます。
