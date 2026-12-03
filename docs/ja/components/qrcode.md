# Qrcode 二次元コード

二次元コードコンポーネント：canvas 2d 形態で描画（share core の自作純 JS エンコーダ `encodeQrcode` + canvas 収口 `drawQrcodeToCanvas`、web とミニプログラムで同構）、サードパーティ依頼なし。URL ジャンプ、証明書表示、資産タグなどの用途に役立ちます。

> **プラットフォーム差異（登録）**：本端は **canvas 2d 形態**です——ミニプログラムのテンプレートは SVG をサポートしないため（share qrcode の SVG 形態は web 端向け）、本端は `<canvas type="2d">` で同一の share core エンコード・描画純関数を消費します。エンコード（UTF-8 バイトモード、Reed-Solomon 誤り訂正、マスク選択、バージョン 1-40 全面サポート）はすべて share core を再利用し、端内では canvas コンテキストの取得と再描画スケジューリングのみ行います。空の `value` や容量超過テキストは空状態に縮退します（キャンバスをクリア + コンソール警告、ビュー層は例外を投げません）。コンポーネントはイベント・スロットなし、完全制御型です。

## 基本的な使い方

```vue
<template>
  <lh-qrcode value="https://www.lhgb.top" />
</template>
```

## サイズと誤り訂正レベル

`size` は canvas キャンバスの辺長（px、既定 120）；`level` は誤り訂正レベルです。レベルが高いほど訂正容量が大きく、損傷への復元率が高くなります：

```vue
<lh-qrcode value="lh-ui" :size="80" />
<lh-qrcode value="lh-ui" :size="160" level="H" />
```

## バージョンとクワイエットゾーン

`version` は 1-40（0 = 収容可能な最小バージョンを自動選択）；`margin` はクワイエットゾーンのモジュール数（既定 4、spec 最小値）：

```vue
<lh-qrcode value="lh-ui" :version="5" />
<lh-qrcode value="lh-ui" :margin="1" />
<lh-qrcode value="lh-ui" :version="2" :margin="0" />
```

## カスタムカラー

`color` はモジュールの前景色、`bgColor` は背景色です（省略時はトークンのフォールバック色。canvas は `var(--lh-*)` 文字列を消費できません）：

```vue
<lh-qrcode value="https://www.lhgb.top" color="#B87800" bg-color="#F5F3EE" />
<lh-qrcode value="https://www.lhgb.top" color="#FFFFFF" bg-color="#2B4C7C" />
```

## 中国語と長いテキスト

エンコードは UTF-8 バイトモードで、中国語をサポートします。容量超過（v40-H で上限 1273 バイト）の場合、コンポーネントは try/catch で守り空状態に縮退します：

```vue
<lh-qrcode value=" lh-ui · 琉璃瓦组件库 " />
```

## Props

| Prop | 説明 | 型 | 既定値 |
| --- | --- | --- | --- |
| value | エンコードテキスト（UTF-8、中国語対応；空文字列は空状態） | `string` | `''` |
| level | 誤り訂正レベル | `'L' \| 'M' \| 'Q' \| 'H'` | `'M'` |
| version | バージョン 1-40（0 = 収容可能な最小バージョンを自動選択） | `number` | `0` |
| margin | クワイエットゾーンのモジュール数（spec 最小値 4） | `number` | `4` |
| color | 前景色（モジュール色） | `string` | 本文色フォールバック |
| bgColor | 背景色 | `string` | 背景色フォールバック |
| size | サイズ px（キャンバスの幅と高さ） | `number` | `120` |
| customClass | カスタムクラス（ルートノードに転送） | `string` | — |
| sx | sx クイックレイアウトプロパティ | `LhSxProps` | — |

## アクセシビリティ

ルートノードは `role="img"` セマンティクスを持ち、`aria-label` は既定でエンコードテキスト（空値の場合は汎用名）となり、スクリーンリーダーが内容をそのまま読み上げられます。
