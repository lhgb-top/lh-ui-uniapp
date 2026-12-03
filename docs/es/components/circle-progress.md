# CircleProgress

Componente de progreso circular: el círculo de pista y el arco de progreso se dibujan con la API canvas 2d (drawCircleTrack / drawCircleArc, unificada en share core, idéntica en web y miniprogramas), mientras que el texto es una vista con posición absoluta superpuesta al lienzo. Sirve para el progreso de tareas, proporciones de carga, proporciones de puntuación y escenarios similares.

> **Diferencias de plataforma (registradas)**: este port usa la **forma canvas 2d** — las plantillas de miniprograma no soportan SVG (los estilos SVG de share circle-progress apuntan al port web), por lo que este port consume las mismas funciones puras de dibujo de share core mediante `<canvas type="2d">`; la geometría (radio / ángulo de barrido / conversión antihoraria), la normalización de colores y el formato de texto reutilizan share core; el port solo obtiene el contexto del lienzo y programa los redibujos. El componente no tiene eventos y es totalmente controlado.

## Uso básico

```vue
<template>
  <lh-circle-progress :model-value="40" />
  <lh-circle-progress :model-value="70" :size="140" :stroke-width="12" />
</template>
```

## Colores personalizados y degradados

`color` acepta una cadena de color única o un arreglo de colores; un arreglo con **2 o más** entradas se convierte en un degradado lineal cuyos extremos siguen el orden del arreglo. Si se omite `trackColor`, se usa el color de respaldo del token de pista:

```vue
<lh-circle-progress :model-value="70" color="#B87800" track-color="#F0EBE2" />
<lh-circle-progress :model-value="80" :color="['#2B4C7C', '#C4A35A']" />
<lh-circle-progress :model-value="80" :color="['#5B8C5A', '#C4A35A', '#B23A3A']" />
```

## Sentido antihorario y ángulo inicial

`clockwise` por defecto es `true` (horario); `startAngle` cuenta desde la posición de las 12 en punto como 0 grados, positivo en sentido horario:

```vue
<lh-circle-progress :model-value="55" :clockwise="false" />
<lh-circle-progress :model-value="55" :start-angle="90" />
<lh-circle-progress :model-value="55" :start-angle="135" :clockwise="false" />
```

## Texto personalizado

El texto predeterminado es el porcentaje redondeado; `format` sobrescribe el formato, el slot por defecto reemplaza todo el texto y `showText=false` oculta el texto (la raíz recibe el modificador `lh-circle-progress--no-text`):

```vue
<lh-circle-progress :model-value="42" :format="(v: number) => `${v} pts`" />
<lh-circle-progress :model-value="100">Hecho</lh-circle-progress>
<lh-circle-progress :model-value="30" :show-text="false" />
```

## Props

| Prop | Descripción | Tipo | Valor por defecto |
| --- | --- | --- | --- |
| modelValue | Porcentaje de progreso 0-100 (controlado, se ajusta si está fuera de rango) | `number` | `0` |
| size | Tamaño del anillo en px (diámetro, ancho y alto del lienzo) | `number` | `120` |
| strokeWidth | Ancho del trazo en px | `number` | `6` |
| color | Color de progreso: color único o arreglo de degradado (>=2 entradas forman los extremos del degradado lineal) | `string | string[]` | color del tema por defecto |
| trackColor | Color de la pista (recurre al color de respaldo del token) | `string` | color de deshabilitado por defecto |
| clockwise | Horario (false dibuja en sentido antihorario) | `boolean` | `true` |
| startAngle | Ángulo inicial en grados (0 = las 12 en punto, positivo horario) | `number` | `0` |
| showText | Mostrar el texto de porcentaje predeterminado | `boolean` | `true` |
| format | Formateador del texto (porcentaje redondeado por defecto) | `(v: number) => string` | — |
| linecap | Forma de los extremos del trazo | `'butt' | 'round' | 'square'` | `'round'` |
| label | Etiqueta de accesibilidad | `string` | — |
| customClass | Clase personalizada (se reenvía a la raíz) | `string` | — |
| sx | Props de layout rápido sx | `LhSxProps` | — |

## Accesibilidad

La raíz lleva `role="progressbar"` con la semántica de rango `aria-valuemin/max/now`; `label` proporciona el nombre accesible (p. ej. "Progreso de subida"), y `modelValue` se ajusta al rango 0-100 antes de anunciarse.
