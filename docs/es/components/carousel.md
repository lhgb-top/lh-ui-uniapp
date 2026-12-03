# Carousel

Carrusel horizontal basado en el `swiper` nativo (sin gestos escritos a mano), con
reproducción automática, bucle e indicador de puntos propio (bottom en el flujo /
overlay). La matemática de orden de páginas proviene íntegramente de
`@lh-ui/share/core/carousel`.

> **Diferencia de plataforma (registrada):** el runtime del miniprograma no puede
> enumerar los hijos del slot, así que el contenido de las páginas siempre va por
> **`items` controlado por datos + slot con alcance `item`** (la forma web de
> «slot por defecto con varios hijos» no aplica aquí); `showArrow` es una forma de
> escritorio web y no se renderiza en este extremo.

## Uso básico

```vue
<template>
  <lh-carousel :items="banners" :height="140">
    <template #item="{ index, item }">
      <view class="page">{{ item }} ({{ index + 1 }})</view>
    </template>
  </lh-carousel>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const banners = ['Aguada', 'Color', 'Pincel fino']
</script>
```

## Reproducción automática y sin bucle

```vue
<template>
  <lh-carousel :items="banners" :height="140" :autoplay="3000" :loop="false">
    <template #item="{ item }">
      <view class="page">{{ item }}</view>
    </template>
  </lh-carousel>
</template>
```

## v-model controlado

```vue
<template>
  <lh-carousel v-model="page" :items="banners" :height="140">
    <template #item="{ item }">
      <view class="page">{{ item }}</view>
    </template>
  </lh-carousel>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const page = ref(0)
</script>
```

## Props

| Prop | Descripción | Tipo | Por defecto |
| --- | --- | --- | --- |
| v-model / modelValue | Índice de página actual (controlado; no controlado si se omite) | `number` | — |
| items | Fuente de datos de páginas (una por entrada, con el slot item) | `unknown[]` | — |
| autoplay | Intervalo de reproducción automática ms (0 / omitido = apagado) | `number` | `0` |
| loop | Envoltura en bucle (mapea al circular del swiper) | `boolean` | `true` |
| indicator | Forma del indicador | `"dots" \| "none"` | `'dots'` |
| indicatorPosition | Posición del indicador | `"bottom" \| "overlay"` | `'bottom'` |
| height | Altura px | `number` | `200` |
| showArrow | Flechas de escritorio web (no se renderizan aquí, posición de contrato) | `boolean` | `false` |
| disabled | Deshabilitado (atenuado y detiene la reproducción automática) | `boolean` | `false` |
| ariaLabel | Nombre accesible (por defecto el anuncio de página) | `string` | — |
| customClass | Clase personalizada (nodo raíz) | `string` | — |
| sx | Propiedades de diseño abreviadas | — | — |

## Eventos

| Evento | Descripción | Parámetros |
| --- | --- | --- |
| update:modelValue | Escritura de página controlada | `(value: number)` |
| change | Cambio de página (autoplay / dedo / current programático unificados) | `(value: number)` |

## Slots

| Nombre | Descripción |
| --- | --- |
| item | Slot con alcance para el contenido de página `{ index, item }` |

## Métodos (ref)

| Método | Descripción |
| --- | --- |
| prev() / next() | Página anterior / siguiente |
| goTo(index) | Ir a una página |

## Accesibilidad

- Nodo raíz `role="region"` + `aria-roledescription="carousel"`; nombre accesible
  desde `ariaLabel` o el anuncio de páginas; páginas no actuales con `aria-hidden`
