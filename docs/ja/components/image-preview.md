# ImagePreview 画像プレビュー

画像プレレビューコンポーネント：**ネイティブ API の薄いシェル**——三つの
ミニプログラム版と H5 はすべて `uni.previewImage` に統一（ピンチズームと
スワイプはネイティブのプレビューページが無料で提供）。コンポーネント自身は
オーバーレイを描画せず、default slot をトリガー的なラッパとして描画するだけ。
`open(index)` / `close()` が命令的な開閉 API で、API 面は plus の自描画
形態と同構を保ちます。商品詳細の拡大表示やアルバム閲覧などのシーン向け。

> **プラットフォーム差異（登録）**：本端は **uni.previewImage の薄いシェル**。
> plus のプレビューは自描画の Viewer オーバーレイ（body への teleport +
> ジェスチャーズーム / スワイプページ送り / ホイールズーム）ですが、
> ミニプログラムには document や teleport の等価物がないため、本倉は自描画
> オーバーレイをやめ `uni.previewImage` を呼びます——H5 は uni ランタイム
> 実装のレイヤー、微信端はネイティブのプレビューページとなります。コンポーネント
> はトリガーラッパーのみを描画し、インデックス換算（loop 正規化 / クランプ）、
> 開閉セマンティクス、アクセシビリティラベルはすべて share core の純関数を
> 再利用します。**ネイティブの終了 API はありません**：`close()` は
> `modelValue = -1` を設定して `close` を発火するだけで、ネイティブプレビュー
> ページ側の終了动作はコールバックされないため、制御状態は利用者が適切な
> タイミングで自ら収束させる必要があります。

## 基本的な使い方

コンポーネントがトリガー内容（default slot）を包み、`ref` から `open()` を
呼んでネイティブプレビューを立ち上げます：

```vue
<template>
  <lh-image-preview
    ref="previewRef"
    :images="images"
    v-model="current"
  >
    <button @click="previewRef?.open()">プレビュー</button>
  </lh-image-preview>
</template>

<script lang="ts" setup>
import { ref } from 'vue'

const previewRef = ref<{ open: (index?: number) => void; close: () => void } | null>(null)
const current = ref(-1)
const images = [
  'https://example.com/1.png',
  'https://example.com/2.png',
  'https://example.com/3.png',
]
</script>
```

`open(index)` はデフォルトで 0 枚目を開きます。インデックスはまず
`resolveImagePreviewIndex` で正規化され（loop は modulo で折り返し /
非 loop は境界にクランプ）、立ち上げ成功時にのみ `modelValue` を書き戻し
`change` を発火します。

## 開始インデックスと制御的な開閉

`v-model` が現在のインデックス（-1 = 終了）をバインドします。外部から
`modelValue` に有効なインデックスを書き込むと「開く」（ネイティブプレビューを
立ち上げる）、-1 を書き込むと「閉じる」と見なします：

```vue
<lh-image-preview
  ref="previewRef"
  :images="images"
  v-model="current"
/>
```

```ts
// 3 枚目（インデックス 2）を開く
previewRef.value?.open(2)
// 等価な制御書き込み
current.value = 2
// 終了：-1 を設定し close を発火（ネイティブの終了 API はなし、登録差異）
previewRef.value?.close()
```

## リストシーン

サムネイルリストで対応画像をタップしてプレビューするのは、商品詳細 /
アルバムの典型的な使い方です：

```vue
<view
  v-for="(src, i) in images"
  :key="i"
  @click="previewRef?.open(i)"
>
  <image :src="src" mode="aspectFill" />
</view>
```

## Props

| 属性 | 説明 | 型 | デフォルト |
| --- | --- | --- | --- |
| images | 画像 URL リスト（空値は自動フィルタ） | `string[]` | — |
| modelValue | 現在のインデックス（制御；-1 または未設定 = 終了） | `number` | `-1` |
| loop | ループページ送り（false は両端でクランプ） | `boolean` | `true` |
| showIndex | インデックス表示（ネイティブプレビューが担う、登録：無効） | `boolean` | `true` |
| swipeDuration | スワイプアニメーション時間 ms（登録：無効） | `number` | `300` |
| closeOnPressOverlay | オーバーレイタップで終了（登録：無効） | `boolean` | `true` |
| showClose | デスクトップで終了ボタン表示（登録：無効） | `boolean` | `true` |
| minZoom | ピンチズーム下限（ネイティブプレビューが消費、登録：無効） | `number` | `1` |
| maxZoom | ピンチズーム上限（ネイティブプレビューが消費、登録：無効） | `number` | `3` |
| label | アクセシビリティ名（デフォルト「画像プレビュー 第 i / N 枚」） | `string` | — |
| customClass | カスタムクラス名（ルートノードへ透伝） | `string` | — |
| sx | sx レイアウト用プロパティ | `LhSxProps` | — |

## メソッド（defineExpose）

| メソッド | 説明 | 引数 |
| --- | --- | --- |
| open | プレビューを開く：インデックスを `resolveImagePreviewIndex` で正規化して `uni.previewImage` を呼び、成功時に modelValue を書き戻し change を発火 | `index?: number`（デフォルト 0） |
| close | プレビューを閉じる：ネイティブの終了 API はなく、modelValue = -1 を設定し close を発火 | — |

## イベント

| イベント名 | 説明 | コールバック引数 |
| --- | --- | --- |
| update:modelValue | インデックス書き戻し（v-model） | `value: number` |
| change | インデックス変化（open / 制御切り替え時に発火） | `index: number` |
| close | 終了（close または外部からの -1 書き込みで発火） | — |

## スコープ付きスロット

default slot がトリガーラッパーとなり、スコープパラメータを提供します：

| パラメータ | 説明 | 型 |
| --- | --- | --- |
| index | 現在のインデックス（-1 = 終了） | `number` |
| total | 画像総数 | `number` |
| indexText | インデックス文案（例：`1 / 5`、空リストは空文字） | `string` |
| open | 開くメソッド（透伝、トリガーから直接呼べる） | `(index?: number) => void` |
| close | 閉じるメソッド | `() => void` |

## アクセシビリティ

ルートノードは `role="dialog"` + `aria-modal="true"` を持ち、`aria-label` は
デフォルトで share core の「画像プレビュー 第 i / N 枚」を取り、`label` で
カスタマイズできます。

## プラットフォーム差異

- **`uni.previewImage` のネイティブ薄いシェルへ降格**（全端利用可能）：
  ズームとスワイプはネイティブのプレビューページが提供するため、本端は
  ジェスチャーを一切実装しません。**オーバーレイの透明度 / 終了ボタン /
  ページ送りボタン / インデックス表示 / スワイプ時間のカスタマイズ能力は
  なく**、対応する prop は API 面の placeholder です（登録：無効）。
- **ネイティブの終了 API なし**：`close()` は `modelValue = -1` を設定して
  `close` を発火するだけです。ネイティブプレビューページの終了（空白タップ /
  戻るキー）はコールバックされず、制御状態は利用者が自ら収束させます。
- **立ち上げ失敗のフォールバック**：`open()` は try/catch で包み、
  極端な環境（例：H5 に uni オブジェクトが未注入）でエラー時は warn を
  記録してスキップします——`modelValue` は書き戻さず、`change` も発火しません。
- **空リストのガード**：`images` が空（または全て空値）の場合 `open()` は
  静かにスキップし、ネイティブ API を呼ばず、イベントも発火しません。
- **スタイル産物**：share スタイルソースの `lh-image-preview` 規則は
  web 自描画形態（オーバーレイ / ページ送りボタン等）向けで、薄いシェル側に
  対応ノードがないため、本コンポーネントは style.css 産物を消費しません。

::: tip Vue3 版との差異
- ロジック口径（インデックス正規化、可視判定、アクセシビリティラベル）は plus と完全に一致（同一 share core）。
- ビューを自描画 Viewer オーバーレイから `uni.previewImage` ネイティブ API に変更（「プラットフォーム差異」を参照）。
- ジェスチャー（ピンチズーム / スワイプページ送り / ホイールズーム）はすべてネイティブ能力が担い、本端は実装しません。
- `customClass` prop を追加：uni-app ではカスタムクラス名が styleIsolation を貫通できないため、prop 透伝に統一。
:::
