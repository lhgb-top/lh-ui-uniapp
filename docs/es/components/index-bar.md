# IndexBar

Barra de índice estilo contactos: índice alfabético lateral + grupos ancla. La activación scroll-spy (resolveActiveIndex) y la detección táctil (hitIndexBar) son funciones puras consumidas de @lh-ui/share/core/index-bar. El soporte de desplazamiento es un scroll-view auto-renderizado (scroll-into-view + scroll-spy por evento scroll).

> **Diferencias de plataforma (registradas)**: la medida de anclas usa DOM síncrono en H5 y createSelectorQuery en MP (vía el adapter getLhRect); el posicionamiento es siempre scroll-into-view. Los tres ports web usan DOM scrollTo; wxapp/alipay tienen su propia documentación.

## Uso básico

```vue
<template>
  <lh-index-bar :index-list="['A', 'B', 'C']" @select="onSelect">
    <lh-index-bar-group v-for="key in ['A', 'B', 'C']" :key="key" :index="key">
      <lh-index-bar-item v-for="name in groups[key]" :key="name">
        {{ name }}
      </lh-index-bar-item>
    </lh-index-bar-group>
  </lh-index-bar>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const current = ref('')
const groups: Record<string, string[]> = {
  A: ['阿白', '阿黄'],
  B: ['柏舟', '薄荷'],
  C: ['春日', '椿'],
}

function onSelect(index: string) {
  current.value = index
}
</script>
```

## Encabezado fijo y resaltado

sticky registra la intención de fijar el encabezado de grupo (el scroll-view local no tiene semántica sticky, se renderiza con CSS sticky); sticky-offsetTop reserva espacio para la barra de navegación y highlight-color anula el color activo:

```vue
<lh-index-bar :index-list="['甲', '乙', '丙']" highlight-color="#c0392b">
  <lh-index-bar-group index="甲"><lh-index-bar-item>甲一</lh-index-bar-item></lh-index-bar-group>
  <lh-index-bar-group index="乙"><lh-index-bar-item>乙一</lh-index-bar-item></lh-index-bar-group>
  <lh-index-bar-group index="丙"><lh-index-bar-item>丙一</lh-index-bar-item></lh-index-bar-group>
</lh-index-bar>
```

## Propiedad

| Propiedad | Descripción | Tipo | Por defecto |
| --- | --- | --- | --- |
| indexList | Array de entradas (A-Z por defecto; array vacío oculta la barra lateral) | `string[]` | A-Z |
| sticky | Fijar encabezados de grupo (registrado: degrada a CSS sticky) | `boolean` | `true` |
| stickyOffsetTop | Desplazamiento fijo px (reserva de barra de navegación) | `number` | `0` |
| highlightColor | Color activo (por defecto usa el token indexBar.highlightColor) | `string` | — |
| customClass | Clase personalizada (reenvía al nodo raíz) | `string` | — |
| sx | LhSxProps | `LhSxProps` | — |

## Evento

| Evento | Descripción |
| --- | --- |
| select | Clic / toque en una entrada lateral `index: string` |

## Slot

| Slot | Descripción |
| --- | --- |
| default | Contenido de grupo (lh-index-bar-group / lh-index-bar-item) |
| item | Renderizado personalizado de la entrada `{ index }` |

## LhIndexBarGroup Propiedad

| Propiedad | Descripción | Tipo | Por defecto |
| --- | --- | --- | --- |
| index | Clave de grupo (obligatoria, alineada con indexList) | `string` | — |
| customClass | Clase personalizada (reenvía al nodo raíz) | `string` | — |
| sx | LhSxProps | `LhSxProps` | — |

## LhIndexBarItem Propiedad

| Propiedad | Descripción | Tipo | Por defecto |
| --- | --- | --- | --- |
| disabled | Desactivado (contraste reducido) | `boolean` | `false` |
| customClass | Clase personalizada (reenvía al nodo raíz) | `string` | — |
| sx | LhSxProps | `LhSxProps` | — |

## Accesibilidad

- El nodo raíz lleva role="navigation" + aria-label="Barra de índice".
