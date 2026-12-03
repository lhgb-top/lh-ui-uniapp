# Watermark

Marca de agua: una capa en mosaico sobre el contenido protegido (pointer-events: none, no seleccionable). Modos de texto e imagen.

> **Diferencias de plataforma (registradas)**: este puerto usa un mosaico en cuadrícula CSS uniforme (sin canvas tile ni en H5 ni en mini-program); el diseño de celdas procede de la función pura layoutWatermarkCells de share core.

## Uso básico

```vue
<template>
  <lh-watermark content="lh-ui 家族" :font-size="16" :gap-x="120">
    <view class="content">
      <text>受保护的内容</text>
    </view>
  </lh-watermark>
</template>
```

## Marca de agua de imagen y pantalla completa

image tiene prioridad sobre content; fullscreen cubre el viewport (fixed):

```vue
<lh-watermark image="/logo.png" :opacity="0.2" fullscreen />
```

## Propiedad

| Propiedad | Descripción | Tipo | Por defecto |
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

## Slot

| Slot |
| --- |
| default |
