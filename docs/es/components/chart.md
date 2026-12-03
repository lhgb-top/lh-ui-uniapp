# Chart Gráficos

Cinco tipos de gráfico (bar barras / line líneas / area áreas / pie circular / donut anillo).
La geometría, las escalas, la detección de impactos y el formato consumen
`@lh-ui/share/core/chart`; el lienzo usa `<canvas type="2d">` (las cadenas path de la
geometría se consumen vía Path2D, la misma fuente que el SVG web), y los colores del
tema se resuelven desde los tokens `--lh-chart-*` mediante una vista sonda oculta
(siguiendo automáticamente los temas claro / oscuro).

## Uso básico

```vue
<template>
  <lh-chart :data="data" type="line" />
</template>

<script setup lang="ts">
import { ref } from 'vue'

const data = ref({
  labels: ['Ene', 'Feb', 'Mar', 'Abr'],
  series: [{ name: 'Pincel húmedo', data: [12, 28, 22, 40] }],
})
</script>
```

## Circular / anillo

Para pie, la leyenda y el impacto son **porciones** (labels); bar/line/area usan series.

```vue
<template>
  <lh-chart :data="data" type="pie" />
  <lh-chart :data="data" type="donut" />
</template>

<script setup lang="ts">
import { ref } from 'vue'

const data = ref({
  labels: ['Pincel húmedo', 'Danqing', 'Gongbi', 'Xieyi'],
  series: [{ name: 'Proporción', data: [45, 25, 18, 12] }],
})
</script>
```

## Barras (valores negativos y apilamiento)

```vue
<template>
  <lh-chart :data="data" type="bar" />
  <lh-chart :data="data" type="bar" stack />
</template>
```

## Conmutación de leyenda y tooltip táctil

Pulse un elemento de leyenda para ocultar una serie / porción; toque el lienzo para
ver el tooltip, y al soltar se dispara el evento `select` (detail: `label` /
`seriesName` / `value` / `x` / `y`).

```vue
<template>
  <lh-chart :data="data" type="line" @select="onSelect" />
</template>
```

## Props

| Propiedad | Descripción | Tipo | Predeterminado |
| --- | --- | --- | --- |
| type | Tipo de gráfico | `'bar' \| 'line' \| 'area' \| 'pie' \| 'donut'` | `'line'` |
| data | Datos (labels + series) | `LhChartData` | `{ series: [] }` |
| height | Altura del lienzo px (ancho 100% del contenedor) | `number` | `320` |
| animated | Animación de entrada | `boolean` | `true` |
| showLegend | Mostrar leyenda (conmutable) | `boolean` | `true` |
| showTooltip | Tooltip táctil | `boolean` | `true` |
| smooth | Línea suavizada (line / area) | `boolean` | `false` |
| stack | Forma apilada (bar / area) | `boolean` | `false` |
| innerRadius | Radio interior de pie (donut por defecto 0.6) | `number` | `0` |
| emptyText | Texto de estado vacío | `string` | paquete de idioma `chart.empty` |
| customClass | Clase personalizada (nodo raíz) | `string` | — |
| sx | Propiedades de diseño rápido | — | — |

## Events

| Evento | Descripción | Payload |
| --- | --- | --- |
| select | Impacto táctil en un punto de datos (se dispara al soltar) | `(detail: { label, seriesName, value, x, y })` |

## Accesibilidad

- Elemento raíz `aria-role="img"` + nombre accesible (paquete de idioma `chart.ariaLabel`)
- El texto de estado vacío es accesible; la leyenda son vistas clicables con clases
  modificadoras de estado oculto

## Degradaciones locales

- El token de esquinas redondeadas de barras `--lh-chart-bar-radius` no se dibuja en v1
  (soporte roundRect sin verificar); las barras se representan con esquinas rectas
- Si la sonda de tema falla, se usa la paleta integrada (`LH_CHART_FALLBACK_COLORS`)
  derivada de los mismos tokens
