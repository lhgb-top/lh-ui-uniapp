# Watermark

Водяной знак: мозаичный слой поверх защищаемого содержимого (pointer-events: none, нельзя выделить). Режимы текста и изображения.

> **Платформенные различия (зарегистрированы)**: этот порт использует единое CSS-сетчатое размножение (без canvas tile и на H5, и в мини-программе); раскладка ячеек считается чистой функцией share core layoutWatermarkCells.

## Базовое использование

```vue
<template>
  <lh-watermark content="lh-ui 家族" :font-size="16" :gap-x="120">
    <view class="content">
      <text>受保护的内容</text>
    </view>
  </lh-watermark>
</template>
```

## Изображение и полноэкранный режим

image приоритетнее content; fullscreen покрывает viewport (fixed):

```vue
<lh-watermark image="/logo.png" :opacity="0.2" fullscreen />
```

## Свойство

| Свойство | Описание | Тип | По умолчанию |
| --- | --- | --- | --- |
| content | string | `string` | — |
| image | string | `string` | — |
| opacity | number | `number` | `0.15` |
| rotate | number | `number` | `-22` |
| gapX | number | `number` | `100` |
| gapY | number | `number` | — |
| fontSize | number | `number` | `14` |
| fontColor | string | `string` | — |
| zIndex | number | `number` | `100` |
| fullscreen | boolean | `boolean` | `false` |
| disabled | boolean | `boolean` | `false` |
| customClass | string | `string` | — |
| sx | LhSxProps | `LhSxProps` | — |

## Слот

| Слот |
| --- |
| default |
