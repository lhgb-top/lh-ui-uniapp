# Signature Firma

Componente de firma: captura de escritura a mano en forma canvas 2d (idéntica en web y mini-programas). El suavizado de trazo (interpolación Bézier cuadrática), las instantáneas para deshacer, el borrador y la exportación a dataURL reutilizan las funciones puras de `@lh-ui/share/core/signature`; el puerto solo obtiene el contexto del canvas y normaliza la entrada táctil. Sirve para firmas de formularios, confirmaciones manuscritas y anotaciones dibujadas.

> **Diferencias de plataforma (registradas)**: este puerto usa la **forma canvas 2d** — los eventos táctiles se unifican como touch (touchstart/touchmove/touchend tanto en H5 como en mini-programas, coordenadas tomadas de `touches[0]`), se normalizan con `toSignaturePoint` respecto a la posición del canvas y se pasan a `drawSmoothSegment` de share core para el dibujo suave incremental; deshacer funciona con las instantáneas `pushStroke` / `undoStroke` más un repintado completo mediante `redrawSnapshot`. El contexto del canvas se obtiene vía `@/adapter/canvas` (el mismo patrón que lh-qrcode / lh-chart); el escalado dpr lo gestiona la capa adaptadora.

## Uso básico

```vue
<template>
  <lh-signature :height="200" />
</template>
```

## Color y grosor del trazo

`penColor` define el color del trazo y `lineWidth` su grosor (3 por defecto). Si se omite `penColor`, se usa el color literal de respaldo del token (canvas no puede consumir cadenas `var(--lh-*)`):

```vue
<lh-signature pen-color="#B87800" :line-width="5" />
```

## Color de fondo y línea guía

`backgroundColor` define el fondo del canvas (transparente si se omite); `guideline` activa la línea de base discontinua (a unos dos tercios del canvas, insinúa la zona de referencia):

```vue
<lh-signature background-color="#F5F3EE" guideline />
```

## Borrador

`eraser` activa el modo borrador: los trazos borran las rutas existentes con la composición `destination-out`, y las marcas de borrado se registran por trazo en la pila de deshacer para aplicar una segunda pasada al repintar:

```vue
<lh-signature eraser />
```

## Métodos imperativos (vía ref)

```vue
<template>
  <lh-signature ref="sigRef" />
  <button @click="sigRef?.clear()">Limpiar</button>
  <button @click="sigRef?.undo()">Deshacer</button>
  <button @click="onExport">Exportar</button>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import type { LhSignatureExposed } from '@lh-ui/uniapp'

const sigRef = ref<LhSignatureExposed | null>(null)

function onExport() {
  const dataUrl = sigRef.value?.toDataURL('image/png') ?? ''
  // subir / previsualizar dataUrl
}
</script>
```

## Eventos

| Evento | Descripción | Argumentos |
| --- | --- | --- |
| start | Pluma hacia abajo | `(point: LhSignaturePoint)` |
| signing | Movimiento de pluma (cada punto táctil) | `(point: LhSignaturePoint)` |
| end | Pluma hacia arriba (trazo terminado) | — |

`LhSignaturePoint` es `{ x: number, y: number, t?: number }`; las coordenadas son relativas a la esquina superior izquierda del canvas (píxeles lógicos CSS).

## Props

| Prop | Descripción | Tipo | Por defecto |
| --- | --- | --- | --- |
| penColor | Color del trazo | `string` | respaldo del color de texto |
| lineWidth | Grosor del trazo | `number` | `3` |
| backgroundColor | Color de fondo del canvas | `string` | — (transparente) |
| disabled | Desactivar el dibujo | `boolean` | `false` |
| guideline | Línea guía (línea de base discontinua) | `boolean` | `false` |
| height | Altura del canvas en px | `number` | `200` |
| eraser | Modo borrador | `boolean` | `false` |
| customClass | Clase personalizada (reenviada al nodo raíz) | `string` | — |
| sx | props de layout rápido sx | `LhSxProps` | — |

## Métodos (defineExpose)

| Método | Descripción | Argumentos |
| --- | --- | --- |
| toDataURL | Exportar el canvas como dataURL | `(type?: string, quality?: number)` |
| clear | Limpiar el canvas | — |
| undo | Deshacer el último trazo | — |
| isEmpty | Si el canvas está en blanco | — → `boolean` |

## Accesibilidad

El nodo raíz lleva la semántica `role="region"` y un `aria-label` ("Lienzo de firma" por defecto, "Lienzo de firma (desactivado)" cuando está desactivado), además de `aria-disabled`.
