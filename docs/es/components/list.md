# List

Lista de desplazamiento infinito: la máquina de estados (idle → loading →
finished / error, error se muestra primero) y las clases / aria provienen
íntegramente de `@lh-ui/share/core/list`; la detección de fondo la lleva un
`scroll-view` autorrenderizado (scroll-y + lower-threshold) y el spinner se
reutiliza para la carga.

> **Diferencia de plataforma (registrada):** el contenedor de scroll de este
> extremo es un scroll-view autorrenderizado (los extremos web observan el
> ancestro desplazable más cercano); la prop `height` define la altura del
> contenedor. Para desplazamiento a nivel de página, controla el estado con el
> `onReachBottom` de la página (el componente funciona controlado). El conteo
> de contenido no está disponible (el runtime MP no puede enumerar los hijos
> del slot por defecto), por lo que el estado vacío `emptyText` no se renderiza
> automáticamente aquí (usa finished + tu propio lh-empty si lo necesitas).

## Uso básico

```vue
<template>
  <lh-list
    :loading="loading"
    :finished="finished"
    :error="error"
    :height="260"
    empty-text="Sin pedidos"
    @load="onLoad"
    @update:error="error = $event"
  >
    <view v-for="item in items" :key="item" class="item">Pedido {{ item }}</view>
  </lh-list>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const items = ref<number[]>([])
const loading = ref(false)
const finished = ref(false)
const error = ref(false)

function onLoad() {
  loading.value = true
  setTimeout(() => {
    for (let i = 0; i < 8; i += 1) items.value.push(items.value.length + 1)
    loading.value = false
    if (items.value.length >= 20) finished.value = true
  }, 600)
}
</script>
```

## Props

| Prop | Descripción | Tipo | Por defecto |
| --- | --- | --- | --- |
| loading | Cargando (true antes de obtener datos, false después) | `boolean` | `false` |
| finished | No hay más (el pie renderiza el texto del paquete de idioma o el slot finished) | `boolean` | `false` |
| error | Error al cargar (el pie renderiza la entrada de reintento) | `boolean` | `false` |
| offset | Umbral de fondo px (lower-threshold del scroll-view) | `number` | `100` |
| immediateCheck | Al montar, comprueba si el contenido llena la pantalla (dispara load si no) | `boolean` | `true` |
| height | Altura del contenedor de scroll (limitada por el contenedor padre si se omite) | `number \| string` | — |
| emptyText | Texto vacío (no se auto-renderiza aquí, ver diferencia de plataforma) | `string` | — |
| ariaLabel | Nombre accesible | `string` | — |
| customClass | Clase personalizada (nodo raíz) | `string` | — |
| sx | Propiedades de diseño abreviadas | — | — |

## Eventos

| Evento | Descripción | Parámetros |
| --- | --- | --- |
| load | Fondo alcanzado (ajusta loading / finished tras obtener datos) | — |
| update:error | Escritura del clic de reintento (limpia el error controlado) | `(value: boolean)` |

## Slots

| Nombre | Descripción |
| --- | --- |
| default | Contenido de la lista |
| loading | Indicador de carga (spinner por defecto) |
| finished | Texto «No hay más elementos» (clave de idioma `list.finished` por defecto) |
| error | Zona de error (entrada «Error al cargar, toca para reintentar») |
| empty | Estado vacío (renderiza emptyText por defecto) |

## Accesibilidad

- Nodo raíz con `aria-busy` reflejando la carga; nombre accesible desde `ariaLabel`
