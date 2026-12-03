# FloatingPanel Panel flotante

Componente de panel flotante: un panel fijo en la parte inferior que se arrastra desde la cabecera y se ajusta al ancla más cercala al soltar. Toda la geometría de anclas (conversión de porcentajes, ancla más cercana, decisión de ajuste, limitación del arrastre) consume las funciones puras de `@lh-ui/share/core/floating-panel`; la altura del viewport se obtiene vía `@/adapter/platform` (innerHeight en H5, windowHeight en mini-programas), sin ninguna API uni en la capa del componente. Sirve para filtrados, alojamiento de detalles y acciones inferiores.

> **Diferencias de plataforma (registradas)**: la altura del viewport se lee a través del adaptador de plataforma (`getLhWindowInfo`: `window.innerHeight` en H5, `uni.getWindowInfo().windowHeight` en mini-programas); el arrastre se unifica como eventos touch (idéntico en H5 y MP, coordenadas de `touches[0].clientY`); el posicionamiento fixed vive en el nodo raíz (la salida purificada de share styles/floating-panel), la altura la transporta un estilo inline, y el modificador `--dragging` desactiva la transición durante el arrastre para seguir el dedo.

## Uso básico

Los anclas por defecto son `[60, '40%']` (60px y el 40% de la altura del viewport):

```vue
<template>
  <lh-floating-panel>
    <view>Contenido del panel</view>
  </lh-floating-panel>
</template>
```

## Anclas personalizadas

`anchors` es un array de alturas: un número son px, una cadena como `'40%'` es un porcentaje de la altura del viewport; al soltar, el panel se ajusta al ancla más cercana:

```vue
<lh-floating-panel :anchors="[120, 320, 560]" @change="onChange" />
```

## Escenario controlado (v-model)

Pasar `modelValue` hace el panel controlado: al cambiar el paso desde fuera se sincroniza la altura del panel, y soltar un arrastre emite `update:modelValue` / `change`:

```vue
<lh-floating-panel v-model="index" :anchors="[80, 400]" />
```

## Arrastre solo desde la cabecera

Cuando `contentDraggable` (true por defecto) es false, solo la zona del asa de la cabecera responde al arrastre y la zona de contenido (por ejemplo una lista desplazable) deja de tomar el gesto:

```vue
<lh-floating-panel :content-draggable="false" :anchors="[100, 300]">
  <scroll-view scroll-y>Contenido largo desplazable</scroll-view>
</lh-floating-panel>
```

## Deshabilitado y área segura

```vue
<lh-floating-panel disabled :anchors="[100, 300]" />
<lh-floating-panel :safe-area-inset-bottom="false" :anchors="[100, 300]" />
```

## Cabecera personalizada

El slot `header` sustituye el asa por defecto (el contenido del slot sigue siendo la zona de arrastre):

```vue
<lh-floating-panel :anchors="[100, 300]">
  <template #header>
    <view>Cabecera personalizada</view>
  </template>
</lh-floating-panel>
```

## Props

| Prop | Descripción | Tipo | Por defecto |
| --- | --- | --- | --- |
| anchors | Array de alturas de ajuste (números px o cadenas 'porcentaje') | `(number | string)[]` | `[60, '40%']` |
| modelValue | Índice del paso de ajuste actual (controlado) | `number` | — |
| contentDraggable | Arrastre habilitado en la zona de contenido | `boolean` | `true` |
| safeAreaInsetBottom | Margen del área segura inferior | `boolean` | `true` |
| disabled | Deshabilitar el arrastre | `boolean` | `false` |
| customClass | Clase personalizada (reenviada al nodo raíz) | `string` | — |
| sx | props de layout rápido sx | `LhSxProps` | — |

## Eventos

| Evento | Descripción | Argumentos |
| --- | --- | --- |
| update:modelValue | Cambio de paso (sincronización controlada) | `(index: number)` |
| change | Cambio de paso tras el ajuste al soltar | `(index: number)` |
| heightChange | Cambio de altura del panel (seguimiento del arrastre + ajuste) | `(height: number)` |

## Slots

| Slot | Descripción |
| --- | --- |
| header | Zona de arrastre de la cabecera (renderiza el asa `__handle` por defecto) |
| default | Contenido del panel |

## Accesibilidad

El nodo raíz lleva la semántica `role="region"`; `aria-label` lo produce `getFloatingPanelAria` de share core ("Panel flotante paso i / N" por defecto), y `aria-disabled` se establece cuando está deshabilitado.
