# Carousel

Горизонтальная карусель на нативном `swiper` (без самописных жестов), с автопрокруткой,
зацикливанием и собственным точечным индикатором (bottom в потоке / overlay).
Математика порядка страниц полностью взята из `@lh-ui/share/core/carousel`.

> **Отличие платформы (зарегистрировано):** рантайм мини-программы не может получить
> список дочерних узлов слота, поэтому содержимое страниц всегда передаётся через
> **items, управляемый данными + слот с областью видимости item** (форма web
> «слот по умолчанию с несколькими дочерними» здесь не применима); `showArrow` —
> форма desktop web и на этой платформе не рендерится.

## Базовое использование

```vue
<template>
  <lh-carousel :items="banners" :height="140">
    <template #item="{ index, item }">
      <view class="page">{{ item }} ({{ index + 1 }})</view>
    </template>
  </lh-carousel>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const banners = ['Тушь', 'Даньцин', 'Гунби']
</script>
```

## Автопрокрутка и без цикла

```vue
<template>
  <lh-carousel :items="banners" :height="140" :autoplay="3000" :loop="false">
    <template #item="{ item }">
      <view class="page">{{ item }}</view>
    </template>
  </lh-carousel>
</template>
```

## Управляемый v-model

```vue
<template>
  <lh-carousel v-model="page" :items="banners" :height="140">
    <template #item="{ item }">
      <view class="page">{{ item }}</view>
    </template>
  </lh-carousel>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const page = ref(0)
</script>
```

## Props

| Prop | Описание | Тип | По умолчанию |
| --- | --- | --- | --- |
| v-model / modelValue | Текущий индекс страницы (управляемый; без него — неуправляемый) | `number` | — |
| items | Источник данных страниц (одна страница на элемент, со слотом item) | `unknown[]` | — |
| autoplay | Интервал автопрокрутки мс (0 / не задан = выключено) | `number` | `0` |
| loop | Зацикливание (отображается на circular свайпера) | `boolean` | `true` |
| indicator | Форма индикатора | `"dots" \| "none"` | `'dots'` |
| indicatorPosition | Положение индикатора | `"bottom" \| "overlay"` | `'bottom'` |
| height | Высота px | `number` | `200` |
| showArrow | Стрелки desktop web (здесь не рендерятся, только контракт) | `boolean` | `false` |
| disabled | Отключено (затемнение и остановка автопрокрутки) | `boolean` | `false` |
| ariaLabel | Доступное имя (по умолчанию объявление страниц) | `string` | — |
| customClass | Пользовательский класс (корневой узел) | `string` | — |
| sx | Краткие свойства компоновки | — | — |

## События

| Событие | Описание | Параметры |
| --- | --- | --- |
| update:modelValue | Запись управляемой страницы | `(value: number)` |
| change | Смена страницы (autoplay / палец / программный current объединены) | `(value: number)` |

## Slots

| Имя | Описание |
| --- | --- |
| item | Слот с областью видимости для содержимого страницы `{ index, item }` |

## Методы (ref)

| Метод | Описание |
| --- | --- |
| prev() / next() | Предыдущая / следующая страница |
| goTo(index) | Перейти к странице |

## Доступность

- Корневой узел `role="region"` + `aria-roledescription="carousel"`; доступное имя
  из `ariaLabel` или объявления страниц; неактивные страницы `aria-hidden`
