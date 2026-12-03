# Countdown Cuenta regresiva

Cuenta regresiva en tiempo real: impulsada por diferencias de reloj (sin deriva al cambiar
de pestaña), con modos de visualización directa controlada y autónoma no controlada, y
tokens de formato `DD / HH / mm / ss / S`.

## Uso básico

```vue
<template>
  <lh-countdown :time="2 * 3600 * 1000" />
</template>
```

## Visualización directa controlada

Al enlazar `v-model`, el componente deja de avanzar solo; el exterior es responsable de
progresarlo.

```vue
<template>
  <lh-countdown v-model="controlled" @finish="onFinish" />
</template>

<script setup lang="ts">
import { ref } from 'vue'

const controlled = ref(65_000)
function onFinish() {
  // llegó a cero
}
</script>
```

## Props

| Propiedad | Descripción | Tipo | Predeterminado |
| --- | --- | --- | --- |
| v-model / modelValue | Milisegundos restantes (visualización directa controlada) | `number` | — |
| time | Duración total no controlada ms | `number` | — |
| format | Cadena de formato (tokens `DD/HH/mm/ss/S`; sin DD, HH lleva las horas totales) | `string` | `'HH:mm:ss'` |
| autoStart | Autoarranque al montar en modo no controlado | `boolean` | `true` |
| millisecond | Actualización por fotograma (recomendado al mostrar milisegundos) | `boolean` | `false` |
| disabled | Deshabilitado (atenuado y pausa el conteo) | `boolean` | `false` |
| ariaLabel | Nombre accesible (usa el texto formateado si se omite) | `string` | — |
| customClass | Clase personalizada (nodo raíz) | `string` | — |
| sx | Propiedades de diseño rápido | — | — |

## Events

| Evento | Descripción | Payload |
| --- | --- | --- |
| update:modelValue | Enlace bidireccional controlado | `(value: number)` |
| change | Cambio de milisegundos restantes | `(value: number)` |
| finish | La cuenta llegó a cero | — |

## Accesibilidad

- Elemento raíz `role="timer"`, nombre accesible desde `ariaLabel` o el texto formateado
