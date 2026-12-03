# Highlight

Resaltado de palabras clave: el contenido se divide en texto plano y segmentos coincidentes mediante palabras clave (splitByKeywords: normalización de mayúsculas, coincidencia más larga, recorrido sin solapamientos); los segmentos coincidentes se renderizan como lh-highlight__mark. Útil para resúmenes de resultados de búsqueda, anotación de palabras clave en registros y similares.

> **Diferencias de plataforma (registradas)**: sin especialización en este puerto — la división, el cálculo de coincidencias y la etiqueta de accesibilidad reutilizan funciones puras del share core; la vista renderiza Segment[] como un bucle de text (nodos de texto inline de uni-app) y el estilo del mark proviene de la fuente de estilos share.

## Uso básico

```vue
<template>
  <lh-highlight content="lh-ui 是一个跨端组件库家族" keywords="跨端" />
  <lh-highlight content="LH-UI 跨端组件库，lh-ui 家族" keywords="lh-ui" />
</template>

```

## Varias palabras clave y sensibilidad a mayúsculas

`keywords` acepta un arreglo de cadenas; cuando varias palabras clave coinciden en la misma posición gana la más larga. `caseSensitive` por defecto es `false` (coincidencia normalizada, el texto coincidente se emite tal cual):

```vue
<lh-highlight
  content="lh-ui 跨端组件库家族，双血脉架构，八仓齐发"
  :keywords="['lh-ui', '跨端组件库', '组件库']"
/>
<lh-highlight content="LH-UI 跨端组件库，lh-ui 家族" keywords="lh-ui" case-sensitive />

```

## Truncamiento de contenido y estilos de resaltado personalizados

Cuando `maxLength > 0` el contenido se trunca y se le añade `…` antes de la división (posición de elipsis estable); `highlightClass` / `highlightStyle` se reenvían al mark coincidente:

```vue
<lh-highlight
  content="lh-ui 是一个跨端组件库家族，双血脉架构，八仓齐发"
  keywords="双血脉"
  :max-length="20"
/>
<lh-highlight
  content="自定义类名与内联样式"
  keywords="自定义"
  highlight-class="my-highlight"
  highlight-style="color: #B87800; text-decoration: underline;"
/>

```

## Props

| Prop | Descripción | Tipo | Predeterminado |
| --- | --- | --- | --- |
| content | Contenido de texto (obligatorio) | `string` | — |
| keywords | Palabras clave (cadena o arreglo; las cadenas vacías se ignoran) | `string \| string[]` | — |
| caseSensitive | Sensible a mayúsculas (false normaliza la coincidencia) | `boolean` | `false` |
| highlightClass | Clase adicional para el mark coincidente | `string` | — |
| highlightStyle | Cadena de estilo inline para el mark coincidente | `string` | — |
| maxLength | Longitud máxima (>0 trunca y añade `…` antes de dividir) | `number` | — |
| highlightLabel | Etiqueta de accesibilidad (resumen de 40 caracteres por defecto) | `string` | — |
| customClass | Clase personalizada (se reenvía a la raíz) | `string` | — |
| sx | Props rápidas de diseño sx | `LhSxProps` | — |

## Accesibilidad

El aria-label raíz por defecto es un resumen de 40 caracteres del contenido y se puede personalizar con highlightLabel; cuando no hay ninguna coincidencia, la raíz recibe el modificador lh-highlight--plain para distinguir el estado "sin coincidencias".
