# Ellipsis

Truncación de texto: line-clamp CSS multilínea primero (filas definidas por la variable CSS --lh-ellipsis-rows); position="middle" usa truncado JS (truncateMiddle, uniforme entre puertos). Sirve para expandir/contraer, truncado medio y acciones personalizadas.

> **Diferencias de plataforma (registradas)**: sin especialización en este puerto — end usa -webkit-line-clamp (soportado por cada motor CSS), middle usa el truncado JS truncateMiddle del share core; toda la lógica reutiliza funciones puras del share core.

## Uso básico

```vue
<template>
  <lh-ellipsis :content="longText" />
  <lh-ellipsis :content="longText" :rows="2" />
  <lh-ellipsis :content="longText" position="middle" />
</template>

<script setup lang="ts">
  const longText = 'lh-ui 是一个跨端组件库家族，双血脉架构，八仓齐发，文档站十站齐备'
</script>
```

## Expansión controlada

Pasas expanded para controlar el estado (v-model:expanded); change se dispara en cada clic de acción:

```vue
<lh-ellipsis :content="longText" :rows="2" expandable v-model:expanded="open" />
```

## Props

| Propiedad | Descripción | Tipo | Por defecto |
| --- | --- | --- | --- |
| content | Contenido de texto | `string` | — |
| rows | Filas visibles al contraer (>= 1; valores inválidos caen a 1) | `number` | `1` |
| expandable | Renderiza la acción de expandir / contraer | `boolean` | `false` |
| expanded | Estado de expansión (controlado; interno si se omite) | `boolean` | — |
| actionText | Etiqueta de la acción (por defecto i18n ellipsis.expand / collapse) | `string` | — |
| position | Posición de truncado: end usa CSS line-clamp; middle usa truncado JS de una línea | `'end' \| 'middle'` | `'end'` |
| ellipsisLabel | Etiqueta de accesibilidad (por defecto resumen de 40 caracteres) | `string` | — |
| customClass | Clase personalizada (reenviada a la raíz) | `string` | — |
| sx | props de layout rápido sx | `LhSxProps` | — |

## Events

| Evento | Descripción | Callback |
| --- | --- | --- |
| update:expanded | Escritura del estado de expansión (v-model:expanded) | `expanded: boolean` |
| change | Cambio del estado de expansión | `expanded: boolean` |
| clickAction | Clic en la acción (se dispara junto con change) | — |

## Accesibilidad

- La acción es un nodo enfocable independiente (role="button"); aria-expanded se sincroniza con el estado de expansión; aria-label de la raíz por defecto es un resumen de 40 caracteres del contenido.
