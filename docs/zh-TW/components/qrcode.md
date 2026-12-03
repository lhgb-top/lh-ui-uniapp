# Qrcode 二維碼

二維碼元件：canvas 2d 形態繪製（share core 自研純 JS 編碼器 `encodeQrcode` + canvas 收口 `drawQrcodeToCanvas`，web 與小程式同構），無第三方依賴。服務網址跳轉、憑證展示、資產標籤等場景。

> **平台差異（登記）**：本端為 **canvas 2d 形態**——小程式模板不支援 SVG（share qrcode styles 的 SVG 形態面向 web 端），本端用 `<canvas type="2d">` 消費同一份 share core 編碼與繪製純函數；編碼（UTF-8 位元組模式、Reed-Solomon 糾錯、遮罩擇優、版本 1-40 全支援）全部復用 share core，端內只做 canvas 取上下文與重繪排程。空 `value` 或超容量文本降級空態（清空畫布 + 控制台警告，視圖層不拋錯）。元件無事件、無插槽、純受控。

## 基礎用法

```vue
<template>
  <lh-qrcode value="https://www.lhgb.top" />
</template>
```

## 尺寸與糾錯級別

`size` 為 canvas 畫布邊長（px，預設 120）；`level` 為糾錯級別，級別越高可容納糾錯容量越大、受損可恢復率越高：

```vue
<lh-qrcode value="lh-ui" :size="80" />
<lh-qrcode value="lh-ui" :size="160" level="H" />
```

## 指定版本與靜默區

`version` 為 1-40（0 = 自動選最小可容納版本）；`margin` 為靜默區模組數（預設 4，spec 最小值）：

```vue
<lh-qrcode value="lh-ui" :version="5" />
<lh-qrcode value="lh-ui" :margin="1" />
<lh-qrcode value="lh-ui" :version="2" :margin="0" />
```

## 自訂顏色

`color` 為模組前景色，`bgColor` 為背景色（未傳取令牌兜底色，canvas 不能消費 `var(--lh-*)` 字串）：

```vue
<lh-qrcode value="https://www.lhgb.top" color="#B87800" bg-color="#F5F3EE" />
<lh-qrcode value="https://www.lhgb.top" color="#FFFFFF" bg-color="#2B4C7C" />
```

## 中文與長文本

編碼採用 UTF-8 位元組模式，支援中文；超容量（v40-H 上限 1273 位元組）時元件 try/catch 守衛降級空態：

```vue
<lh-qrcode value=" lh-ui · 琉璃瓦组件库 " />
```

## Props

| 屬性 | 說明 | 類型 | 預設值 |
| --- | --- | --- | --- |
| value | 編碼文本（UTF-8，支援中文；空字串為空態） | `string` | `''` |
| level | 糾錯級別 | `'L' \| 'M' \| 'Q' \| 'H'` | `'M'` |
| version | 版本 1-40（0 = 自動選最小可容納版本） | `number` | `0` |
| margin | 靜默區模組數（spec 最小值 4） | `number` | `4` |
| color | 前景色（模組色） | `string` | 正文色兜底 |
| bgColor | 背景色 | `string` | 背景色兜底 |
| size | 尺寸 px（canvas 畫布寬高） | `number` | `120` |
| customClass | 自訂類名（透傳到根節點） | `string` | — |
| sx | sx 快速佈局屬性 | `LhSxProps` | — |

## 無障礙

根節點攜帶 `role="img"` 語意，`aria-label` 預設取編碼文本（空值時回退通用名稱「二維碼」），讀屏軟體可直接播報內容。
