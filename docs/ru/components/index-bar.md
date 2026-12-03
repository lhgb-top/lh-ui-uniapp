# IndexBar

Панель индексов в стиле контактов: алфавитный сайдбар + группы-якоря. Активация scroll-spy (resolveActiveIndex) и определение касания (hitIndexBar) — чистые функции из @lh-ui/share/core/index-bar. Носителем прокрутки служит собственный scroll-view (якорная навигация scroll-into-view + scroll-spy по событию scroll).

> **Платформенные различия (зарегистрированы)**: измерение якорей на H5 — синхронный DOM, на MP — createSelectorQuery (через adapter getLhRect); позиционирование едино — scroll-into-view. Три web-порта используют DOM scrollTo; у wxapp/alipay своя документация.

## Базовое использование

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

## Закреплённый заголовок и подсветка

sticky регистрирует намерение закреплять заголовок группы (у местного scroll-view нет sticky-семантики, рендер через CSS sticky); sticky-offset-top — отступ под навбар, highlightColor переопределяет активный цвет:

```vue
<lh-index-bar :index-list="['甲', '乙', '丙']" highlight-color="#c0392b">
  <lh-index-bar-group index="甲"><lh-index-bar-item>甲一</lh-index-bar-item></lh-index-bar-group>
  <lh-index-bar-group index="乙"><lh-index-bar-item>乙一</lh-index-bar-item></lh-index-bar-group>
  <lh-index-bar-group index="丙"><lh-index-bar-item>丙一</lh-index-bar-item></lh-index-bar-group>
</lh-index-bar>
```

## Свойство

| Свойство | Описание | Тип | По умолчанию |
| --- | --- | --- | --- |
| indexList | Массив элементов (A-Z по умолчанию; пустой массив скрывает сайдбар) | `string[]` | A-Z |
| sticky | Закреплять заголовки групп (зарегистрировано: деградирует до CSS sticky) | `boolean` | `true` |
| stickyOffsetTop | Отступ закрепления px (под навбар) | `number` | `0` |
| highlightColor | Активный цвет (по умолчанию токен indexBar.highlightColor) | `string` | — |
| customClass | Пользовательский класс (пробрасывается в корневой узел) | `string` | — |
| sx | LhSxProps | `LhSxProps` | — |

## Событие

| Событие | Описание |
| --- | --- |
| select | Клик / касание элемента сайдбара `index: string` |

## Слот

| Слот | Описание |
| --- | --- |
| default | Содержимое групп (lh-index-bar-group / lh-index-bar-item) |
| item | Кастомный рендер элемента `{ index }` |

## LhIndexBarGroup Свойство

| Свойство | Описание | Тип | По умолчанию |
| --- | --- | --- | --- |
| index | Ключ группы (обязателен, соответствует indexList) | `string` | — |
| customClass | Пользовательский класс (пробрасывается в корневой узел) | `string` | — |
| sx | LhSxProps | `LhSxProps` | — |

## LhIndexBarItem Свойство

| Свойство | Описание | Тип | По умолчанию |
| --- | --- | --- | --- |
| disabled | Отключено (пониженный контраст) | `boolean` | `false` |
| customClass | Пользовательский класс (пробрасывается в корневой узел) | `string` | — |
| sx | LhSxProps | `LhSxProps` | — |

## Доступность

- Корневой узел несёт role="navigation" + aria-label="Панель индексов".
