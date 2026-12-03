# Chart Диаграммы

Пять типов диаграмм (bar столбцы / line линии / area области / pie круговая / donut кольцо).
Геометрия, шкалы, определение попаданий и форматирование потребляют
`@lh-ui/share/core/chart`; полотно использует `<canvas type="2d">` (строки path
геометрии потребляются через Path2D, тот же источник, что и SVG в вебе), а цвета темы
разрешаются из токенов `--lh-chart-*` через скрытое зондовое представление
(автоматически следуя светлой / тёмной теме).

## Базовое использование

```vue
<template>
  <lh-chart :data="data" type="line" />
</template>

<script setup lang="ts">
import { ref } from 'vue'

const data = ref({
  labels: ['Янв', 'Фев', 'Мар', 'Апр'],
  series: [{ name: 'Оттиск туши', data: [12, 28, 22, 40] }],
})
</script>
```

## Круговая / кольцевая

Для pie легенда и попадания — это **секторы** (labels); bar/line/area — серии.

```vue
<template>
  <lh-chart :data="data" type="pie" />
  <lh-chart :data="data" type="donut" />
</template>

<script setup lang="ts">
import { ref } from 'vue'

const data = ref({
  labels: ['Оттиск туши', 'Даньцин', 'Гунби', 'Сеи'],
  series: [{ name: 'Доля', data: [45, 25, 18, 12] }],
})
</script>
```

## Столбцы (отрицательные значения и стек)

```vue
<template>
  <lh-chart :data="data" type="bar" />
  <lh-chart :data="data" type="bar" stack />
</template>
```

## Переключение легенды и тач-подсказка

Клик по элементу легенды скрывает серию / сектор; касание полотна показывает
подсказку, а отпускание вызывает событие `select` (detail: `label` / `seriesName` /
`value` / `x` / `y`).

```vue
<template>
  <lh-chart :data="data" type="line" @select="onSelect" />
</template>
```

## Props

| Свойство | Описание | Тип | По умолчанию |
| --- | --- | --- | --- |
| type | Тип диаграммы | `'bar' \| 'line' \| 'area' \| 'pie' \| 'donut'` | `'line'` |
| data | Данные (labels + series) | `LhChartData` | `{ series: [] }` |
| height | Высота полотна px (ширина 100 % контейнера) | `number` | `320` |
| animated | Анимация появления | `boolean` | `true` |
| showLegend | Показывать легенду (переключается кликом) | `boolean` | `true` |
| showTooltip | Тач-подсказка | `boolean` | `true` |
| smooth | Сглаживание линий (line / area) | `boolean` | `false` |
| stack | Стек (bar / area) | `boolean` | `false` |
| innerRadius | Отношение внутреннего радиуса pie (donut — 0.6 по умолчанию) | `number` | `0` |
| emptyText | Текст пустого состояния | `string` | языковой пакет `chart.empty` |
| customClass | Пользовательский класс (корневой узел) | `string` | — |
| sx | Быстрые свойства компоновки | — | — |

## Events

| Событие | Описание | Payload |
| --- | --- | --- |
| select | Попадание касанием в точку данных (при отпускании) | `(detail: { label, seriesName, value, x, y })` |

## Доступность

- Корневой элемент `aria-role="img"` + доступное имя (языковой пакет `chart.ariaLabel`)
- Текст пустого состояния доступен; легенда — кликабельные представления с
  модификаторами скрытого состояния

## Локальные деградации

- Токен скругления столбцов `--lh-chart-bar-radius` в v1 не рисуется (поддержка
  roundRect не проверена); столбцы рисуются прямыми углами
- При сбое зонда темы используется встроенная палитра (`LH_CHART_FALLBACK_COLORS`),
  производная от тех же токенов
