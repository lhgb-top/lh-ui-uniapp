# Ellipsis

Усечение текста: многострочный CSS line-clamp в первую очередь (число строк задаётся CSS-переменной --lh-ellipsis-rows); position="middle" использует JS-усечение (truncateMiddle, едино на всех портах). Подходит для раскрытия/сворачивания, усечения посередине и пользовательских действий.

> **Платформенные различия (зарегистрированы)**: без специализации на этом порту — end использует -webkit-line-clamp (поддерживается каждым CSS-движком), middle использует JS-усечение truncateMiddle из share core; вся логика переиспользует чистые функции share core.

## Базовое использование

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

## Управляемое раскрытие

Передача expanded делает состояние управляемым (v-model:expanded); change срабатывает на каждом клике действия:

```vue
<lh-ellipsis :content="longText" :rows="2" expandable v-model:expanded="open" />
```

## Props

| Свойство | Описание | Тип | По умолчанию |
| --- | --- | --- | --- |
| content | Содержимое текста | `string` | — |
| rows | Видимых строк в свёрнутом виде (>= 1; некорректные значения сбрасываются до 1) | `number` | `1` |
| expandable | Показывать действие раскрыть / свернуть | `boolean` | `false` |
| expanded | Состояние раскрытия (управляемое; иначе внутреннее) | `boolean` | — |
| actionText | Подпись действия (по умолчанию i18n ellipsis.expand / collapse) | `string` | — |
| position | Позиция усечения: end — CSS line-clamp; middle — JS-усечение в одну строку | `'end' \| 'middle'` | `'end'` |
| ellipsisLabel | Метка доступности (по умолчанию первые 40 символов содержимого) | `string` | — |
| customClass | Пользовательский класс (передаётся в корень) | `string` | — |
| sx | быстрые props layout sx | `LhSxProps` | — |

## Events

| Событие | Описание | Callback |
| --- | --- | --- |
| update:expanded | Обратная запись состояния раскрытия (v-model:expanded) | `expanded: boolean` |
| change | Изменение состояния раскрытия | `expanded: boolean` |
| clickAction | Клик по действию (срабатывает вместе с change) | — |

## Доступность

- Действие — независимый фокусируемый узел (role="button"); aria-expanded синхронизирован с состоянием раскрытия; aria-label корня по умолчанию — первые 40 символов содержимого.
