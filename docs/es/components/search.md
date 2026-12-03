# Search

Caja de búsqueda: una capa semántica de búsqueda sobre input (forma + tecla de
envío + cancelar). El disparador antirrebote (múltiples entradas dentro de la
ventana se fusionan en un único `update:modelValue`), los nombres de clase y la
visibilidad del botón de borrado son toda lógica pura consumida de
`@lh-ui/share/core/search`; la entrada es un input nativo
(`confirm-type="search"`, `@confirm` mapeado al evento `search`).

> **Diferencia de plataforma (registrada)**: la tecla de envío la maneja el
> input nativo mediante `confirm-type="search"` + `@confirm` (web usa Enter);
> el botón de borrado también se oculta en los estados de solo lectura /
> deshabilitado (derivado por las mismas funciones puras).

## Uso básico

```vue
<template>
  <lh-search
    v-model="value"
    placeholder="Introduce una palabra clave"
    aria-label="Buscar productos"
    @search="onSearch"
    @clear="onClear"
  />
  <text>Actual: {{ value || '(vacío)' }}｜Enviado {{ times }} veces</text>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const value = ref('')
const times = ref(0)

function onSearch(v: string) {
  times.value += 1
}
function onClear() {
  value.value = ''
}
</script>
```

## Forma cuadrada y botón cancelar

```vue
<lh-search v-model="value" shape="square" cancel-text="Cancelar" @cancel="onCancel" />
```

El botón cancelar solo se renderiza cuando `cancelText` es una cadena no vacía
(al hacer clic emite el evento `cancel`).

## Deshabilitado y solo lectura

```vue
<lh-search model-value="fijo" disabled />
<lh-search model-value="solo lectura" readonly />
```

## Props

| Nombre | Descripción | Tipo | Por defecto |
| --- | --- | --- | --- |
| modelValue | Palabra de búsqueda (controlada, v-model) | `string` | `''` |
| placeholder | Texto del marcador de posición | `string` | `''` |
| shape | Forma | `"round" \| "square"` | `'round'` |
| clearable | Mostrar el botón de borrado cuando hay valor | `boolean` | `true` |
| disabled | Deshabilitado | `boolean` | `false` |
| readonly | Solo lectura (enfocable pero no editable) | `boolean` | `false` |
| maxLength | Longitud máxima de entrada | `number` | — |
| cancelText | Texto del botón cancelar (no se renderiza si está vacío) | `string` | — |
| ariaLabel | Nombre accesible (retrocede a placeholder / valor) | `string` | — |
| customClass | Clase personalizada (reenviada al nodo raíz) | `string` | — |
| sx | Props de diseño rápido | `LhSxProps` | — |

## Events

| Evento | Descripción | Carga |
| --- | --- | --- |
| update:modelValue | Cambio de palabra (antirrebote; ruta de escritura de v-model) | `value: string` |
| search | Enviar búsqueda (input nativo confirm-type=search) | `value: string` |
| cancel | Clic en el botón cancelar | — |
| clear | Clic en el botón de borrado (escribe cadena vacía) | — |
| focus | Foco | — |
| blur | Desenfoque (expulsa el valor antirrebote pendiente) | — |

## Accesibilidad

El `aria-label` de la raíz retrocede por `ariaLabel > placeholder > valor`; el
botón de borrado lleva su propio `aria-label="清除"`.
