# ImagePreview vista previa de imágenes

Componente de vista previa de imágenes: **capa fina sobre API nativa** — los tres
ports de mini-programas y H5 pasan todos por `uni.previewImage` (el zoom con
pellizco y el deslizamiento los aporta gratis la página nativa de vista previa).
El componente en sí no renderiza ninguna capa superpuesta; solo renderiza el
default slot como envoltorio del disparador, mientras que `open(index)` /
`close()` son los interruptores imperativos. La superficie de API se mantiene
isomorfa con la forma auto-dibujada de plus. Sirve para imágenes ampliadas de
detalle de producto, álbumes y similares.

> **Diferencias de plataforma (registradas)**: este port es una **capa fina de
> uni.previewImage**. En plus, la vista previa es una capa Viewer auto-dibujada
> (teleportada al body con zoom por gestos / paginación por deslizamiento / zoom
> con rueda); los mini-programas no tienen document ni equivalente de teleport,
> por lo que este repositorio no auto-dibuja la capa y llama a `uni.previewImage`
> — H5 obtiene una capa implementada por el runtime de uni, WeChat usa la página
> nativa de vista previa. El componente solo renderiza el envoltorio del
> disparador; el cálculo de índices (normalización del bucle / sujeción), la
> semántica de apertura/cierre y la etiqueta de accesibilidad reutilizan todas
> las funciones puras de share core. **No hay API nativa de cierre**:
> `close()` solo pone `modelValue = -1` y emite `close`; el propio cierre de la
> página nativa de vista previa no ofrece callback, por lo que el estado
> controlado debe ser cerrado por quien lo consume en el momento oportuno.

## Uso básico

El componente envuelve el contenido del disparador (default slot); se llama a
`open()` mediante `ref` para abrir la vista previa nativa:

```vue
<template>
  <lh-image-preview
    ref="previewRef"
    :images="images"
    v-model="current"
  >
    <button @click="previewRef?.open()">Vista previa</button>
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

`open(index)` abre la imagen 0 por defecto; el índice se normaliza primero con
`resolveImagePreviewIndex` (el bucle envuelve con módulo / sin bucle se sujeta a
los extremos) y solo si se logra abrir se escribe `modelValue` y se emite
`change`.

## Índice inicial y apertura controlada

`v-model` vincula el índice actual (-1 = cerrado); escribir un índice válido en
`modelValue` desde fuera se interpreta como "abrir" (abre la vista previa
nativa), mientras que -1 se interpreta como "cerrar":

```vue
<lh-image-preview
  ref="previewRef"
  :images="images"
  v-model="current"
/>
```

```ts
// Abrir la 3.ª imagen (índice 2)
previewRef.value?.open(2)
// Escritura controlada equivalente
current.value = 2
// Cerrar: pone -1 y emite close (sin API nativa de cierre, diferencia registrada)
previewRef.value?.close()
```

## Escenario de lista

Tocar una miniatura para previsualizar su imagen es el uso típico de detalle de
producto / álbum:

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

| Prop | Descripción | Tipo | Por defecto |
| --- | --- | --- | --- |
| images | Lista de URLs de imágenes (se filtran los valores vacíos) | `string[]` | — |
| modelValue | Índice actual (controlado; -1 o sin definir = cerrado) | `number` | `-1` |
| loop | Paginación en bucle (se sujeta en ambos extremos si es false) | `boolean` | `true` |
| showIndex | Mostrar indicador de índice (lo aporta la vista previa nativa; registrado como inefectivo) | `boolean` | `true` |
| swipeDuration | Duración de la animación de deslizamiento ms (registrado como inefectivo) | `number` | `300` |
| closeOnPressOverlay | Cerrar al tocar la capa (registrado como inefectivo) | `boolean` | `true` |
| showClose | Mostrar el botón de cierre en escritorio (registrado como inefectivo) | `boolean` | `true` |
| minZoom | Límite inferior del zoom con pellizco (consumido por la vista previa nativa; registrado como inefectivo) | `number` | `1` |
| maxZoom | Límite superior del zoom con pellizco (consumido por la vista previa nativa; registrado como inefectivo) | `number` | `3` |
| label | Nombre accesible (por defecto "Vista previa de imágenes i de N") | `string` | — |
| customClass | Clase personalizada (se reenvía al nodo raíz) | `string` | — |
| sx | props rápidas de maquetación sx | `LhSxProps` | — |

## Métodos (defineExpose)

| Método | Descripción | Argumentos |
| --- | --- | --- |
| open | Abrir la vista previa: normaliza el índice con `resolveImagePreviewIndex`, llama a `uni.previewImage` y, si tiene éxito, escribe modelValue y emite change | `index?: number` (por defecto 0) |
| close | Cerrar la vista previa: sin API nativa de cierre; pone modelValue = -1 y emite close | — |

## Eventos

| Evento | Descripción | Argumentos del callback |
| --- | --- | --- |
| update:modelValue | Escritura inversa del índice (v-model) | `value: number` |
| change | Cambio de índice (se emite al abrir / cambiar controladamente) | `index: number` |
| close | Cierre (emitido por close o por una escritura externa de -1) | — |

## Slot con ámbito

El default slot actúa como envoltorio del disparador con estos parámetros de ámbito:

| Parámetro | Descripción | Tipo |
| --- | --- | --- |
| index | Índice actual (-1 = cerrado) | `number` |
| total | Número total de imágenes | `number` |
| indexText | Texto del índice (p. ej. `1 / 5`; cadena vacía para una lista vacía) | `string` |
| open | Método de apertura (reenviado para que el disparador pueda llamarlo) | `(index?: number) => void` |
| close | Método de cierre | `() => void` |

## Accesibilidad

El nodo raíz lleva `role="dialog"` + `aria-modal="true"`; `aria-label` toma por
defecto la cadena "Vista previa de imágenes i de N" de share core y puede
personalizarse con `label`.

## Diferencias de plataforma

- **Degradado a una capa fina nativa de `uni.previewImage`** (disponible en todas
  las plataformas): el zoom y el deslizamiento los aporta la página nativa de
  vista previa, por lo que este port no implementa ningún gesto; **no hay
  personalización de la opacidad de la capa, del botón de cierre, de los botones
  de paginación, del indicador de índice ni de la duración del deslizamiento**;
  las props correspondientes existen solo para igualar la superficie de API
  (registradas como inefectivas).
- **Sin API nativa de cierre**: `close()` solo pone `modelValue = -1` y emite
  `close`; el cierre de la página nativa de vista previa (tocar el área en
  blanco / tecla de retroceso) no ofrece callback, por lo que el estado
  controlado lo settle quien lo consume.
- **Retroceso ante fallo de apertura**: `open()` envuelve la llamada en
  try/catch; en entornos extremos (p. ej. H5 sin el objeto uni inyectado) el
  error se registra como warn y se omite — no se escribe `modelValue` ni se
  emite `change`.
- **Guardia de lista vacía**: cuando `images` está vacío (o todos sus valores lo
  están), `open()` omite silenciosamente la llamada a la API nativa y no emite
  eventos.
- **Producto de estilos**: las reglas `lh-image-preview` de la fuente de estilos
  de share apuntan a la forma auto-dibujada de web (capa / botones de paginación);
  la capa fina no tiene nodos correspondientes, por lo que este componente no
  consume un producto style.css.

::: tip Diferencias con la versión Vue3
- La semántica lógica (normalización del índice, visibilidad, etiqueta de accesibilidad) es idéntica a plus (mismo share core).
- La vista pasó de una capa Viewer auto-dibujada a la API nativa `uni.previewImage` (véase "Diferencias de plataforma").
- Los gestos (zoom con pellizco / paginación por deslizamiento / zoom con rueda) los asume totalmente la capacidad nativa y no se implementan aquí.
- Se añade la prop `customClass`: los nombres de clase personalizados no pueden atravesar styleIsolation en uni-app, así que se pasan por una prop.
:::
