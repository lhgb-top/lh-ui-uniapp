# Signature Подпись

Компонент подписи: ввод рукописного текста в форме canvas 2d (одинаково в вебе и мини-программах). Сглаживание штриха (квадратичная интерполяция Безье), снимки для отмены, ластик и экспорт в dataURL полностью переиспользуют чистые функции из `@lh-ui/share/core/signature`; порт лишь получает контекст canvas и нормализует сенсорный ввод. Подходит для подписей в формах, рукописных подтверждений и рукописных заметок.

> **Платформенные различия (зарегистрированы)**: порт использует **форму canvas 2d** — сенсорные события унифицированы как touch (touchstart/touchmove/touchmove и в H5, и в мини-программах, координаты берутся из `touches[0]`), нормализуются через `toSignaturePoint` относительно позиции canvas и передаются в `drawSmoothSegment` из share core для плавной инкрементальной отрисовки; отмена идёт через снимки `pushStroke` / `undoStroke` плюс полную перерисовку `redrawSnapshot`. Контекст canvas получается через `@/adapter/canvas` (тот же паттерн, что у lh-qrcode / lh-chart); масштабирование dpr берёт на себя слой-адаптер.

## Базовое использование

```vue
<template>
  <lh-signature :height="200" />
</template>
```

## Цвет и толщина пера

`penColor` задаёт цвет пера, `lineWidth` — толщину (по умолчанию 3). Если `penColor` не передан, используется буквенный запасной цвет токена (canvas не может потреблять строки `var(--lh-*)`):

```vue
<lh-signature pen-color="#B87800" :line-width="5" />
```

## Цвет фона и направляющая

`backgroundColor` задаёт цвет фона холста (прозрачный, если не передан); `guideline` включает пунктирную базовую линию (примерно на двух третях высоты холста, обозначая опорную зону):

```vue
<lh-signature background-color="#F5F3EE" guideline />
```

## Ластик

`eraser` включает режим ластика: штрихи стирают существующие путь через композицию `destination-out`, а метки стирания записываются по штрихам в стек отмены и применяются вторым проходом при перерисовке:

```vue
<lh-signature eraser />
```

## Императивные методы (через ref)

```vue
<template>
  <lh-signature ref="sigRef" />
  <button @click="sigRef?.clear()">Очистить</button>
  <button @click="sigRef?.undo()">Отменить</button>
  <button @click="onExport">Экспорт</button>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import type { LhSignatureExposed } from '@lh-ui/uniapp'

const sigRef = ref<LhSignatureExposed | null>(null)

function onExport() {
  const dataUrl = sigRef.value?.toDataURL('image/png') ?? ''
  // загрузить / previews dataUrl
}
</script>
```

## События

| Событие | Описание | Аргументы |
| --- | --- | --- |
| start | Начало штриха | `(point: LhSignaturePoint)` |
| signing | Движение пера (каждая точка касания) | `(point: LhSignaturePoint)` |
| end | Завершение штриха | — |

`LhSignaturePoint` — это `{ x: number, y: number, t?: number }`; координаты отсчитываются
от левого верхнего угла холста (логические пиксели CSS).

## Props

| Свойство | Описание | Тип | По умолчанию |
| --- | --- | --- | --- |
| penColor | Цвет пера | `string` | запасной цвет текста |
| lineWidth | Толщина линии | `number` | `3` |
| backgroundColor | Цвет фона холста | `string` | — (прозрачный) |
| disabled | Отключить рисование | `boolean` | `false` |
| guideline | Направляющая (пунктирная базовая линия) | `boolean` | `false` |
| height | Высота холста в px | `number` | `200` |
| eraser | Режим ластика | `boolean` | `false` |
| customClass | Пользовательский класс (передаётся корневому узлу) | `string` | — |
| sx | Быстрые props раскладки sx | `LhSxProps` | — |

## Методы (defineExpose)

| Метод | Описание | Аргументы |
| --- | --- | --- |
| toDataURL | Экспорт холста как dataURL | `(type?: string, quality?: number)` |
| clear | Очистить холст | — |
| undo | Отменить последний штрих | — |
| isEmpty | Пуст ли холст | — → `boolean` |

## Доступность

Корневой узел несёт семантику `role="region"` и `aria-label` (по умолчанию «Холст подписи», при отключении «Холст подписи (отключён)»), а также `aria-disabled`.
