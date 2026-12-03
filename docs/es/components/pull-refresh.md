# PullRefresh

Desliza para actualizar: máquina de estados del gesto pulling → loosing →
loading → success. El cálculo de distancia y la máquina de estados se consumen
íntegramente de `@lh-ui/share/core/pull-refresh`. El portador de desplazamiento
es un scroll-view auto-renderizado (`refresher-enabled` y propiedades afines;
sin gestos manuales en esta plataforma).

> **Diferencias de plataforma (registradas)**: uniapp/wxapp mapean los eventos
> refresher del scroll-view; alipay no tiene refresher y degrada a
> `onPullDownRefresh` a nivel de página (registrado como uso a nivel de página);
> web usa gestos táctiles.

## Uso básico

```vue
<template>
  <lh-pull-refresh v-model="refreshing" :head-height="50" @refresh="onRefresh">
    <view v-for="item in items" :key="item">Elemento {{ item }}</view>
  </lh-pull-refresh>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const refreshing = ref(false)
const items = ref<number[]>([1, 2, 3])

function onRefresh() {
  setTimeout(() => {
    items.value = [1, 2, 3].map((i) => i + 3)
    refreshing.value = false
  }, 800)
}
</script>
```

## Cabecera personalizada

El slot con nombre `head` sustituye la pista de texto por defecto (parámetro de ámbito `{ state }`):

```vue
<lh-pull-refresh v-model="refreshing">
  <template #head="{ state }">
    <text v-if="state === 'loading'">Cargando…</text>
    <text v-else>Desliza para actualizar</text>
  </template>
  <view>Contenido</view>
</lh-pull-refresh>
```

## Deshabilitado

```vue
<lh-pull-refresh :model-value="false" disabled />
```

## Props

| Nombre | Descripción | Tipo | Por defecto |
| --- | --- | --- | --- |
| modelValue | Actualizando (controlado, v-model) | `boolean` | `false` |
| headHeight | Altura de cabecera / umbral de disparo px (mapea refresher-threshold) | `number` | `50` |
| pullingText | Pista de deslizamiento (por defecto locale pullRefresh.pulling) | `string` | — |
| loosingText | Pista de liberación (por defecto locale pullRefresh.loosing) | `string` | — |
| loadingText | Pista de carga (por defecto locale pullRefresh.loading) | `string` | — |
| successText | Pista de éxito (por defecto locale pullRefresh.success) | `string` | — |
| disabled | Deshabilitar (refresher-enabled=false) | `boolean` | `false` |
| customClass | Clase personalizada (reenviada al nodo raíz) | `string` | — |
| sx | Props de diseño rápido | `LhSxProps` | — |

## Events

| Evento | Descripción | Carga |
| --- | --- | --- |
| update:modelValue | Cambio de estado de actualización (escritura, ruta v-model) | `value: boolean` |
| refresh | Disparado en la parte superior: establece modelValue=false tras solicitar | — |

## Slots

| Nombre | Descripción |
| --- | --- |
| default | Contenido de la página |
| head | Cabecera personalizada (parámetro de ámbito `{ state }`) |

## Accesibilidad

El nodo raíz refleja la carga mediante `aria-busy`.
