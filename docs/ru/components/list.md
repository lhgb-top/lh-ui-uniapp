# List

Список с бесконечной прокруткой: машина состояний (idle → loading → finished /
error, error показывается первым) и классы / aria полностью взяты из
`@lh-ui/share/core/list`; определение нижней границы осуществляет
саморендеримый `scroll-view` (scroll-y + lower-threshold), для загрузки
переиспользуется spinner.

> **Отличие платформы (зарегистрировано):** носителем прокрутки здесь является
> саморендеримый scroll-view (web-концы наблюдают ближайший прокручиваемый
> предок); prop `height` задаёт высоту контейнера. Для прокрутки на уровне
> страницы управляйте состоянием через `onReachBottom` страницы (компонент
> работает в управляемом режиме). Подсчёт содержимого недоступен (рантайм MP
> не может перечислить дочерние узлы слота по умолчанию), поэтому пустое
> состояние `emptyText` здесь не рендерится автоматически (при необходимости
> используйте finished + собственный lh-empty).

## Базовое использование

```vue
<template>
  <lh-list
    :loading="loading"
    :finished="finished"
    :error="error"
    :height="260"
    empty-text="Заказов нет"
    @load="onLoad"
    @update:error="error = $event"
  >
    <view v-for="item in items" :key="item" class="item">Заказ {{ item }}</view>
  </lh-list>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const items = ref<number[]>([])
const loading = ref(false)
const finished = ref(false)
const error = ref(false)

function onLoad() {
  loading.value = true
  setTimeout(() => {
    for (let i = 0; i < 8; i += 1) items.value.push(items.value.length + 1)
    loading.value = false
    if (items.value.length >= 20) finished.value = true
  }, 600)
}
</script>
```

## Props

| Prop | Описание | Тип | По умолчанию |
| --- | --- | --- | --- |
| loading | Загрузка (true перед запросом, false после) | `boolean` | `false` |
| finished | Больше ничего (внизу текст из языкового пакета или слот finished) | `boolean` | `false` |
| error | Ошибка загрузки (внизу элемент повтора) | `boolean` | `false` |
| offset | Порог нижней границы px (lower-threshold scroll-view) | `number` | `100` |
| immediateCheck | При монтаже проверить, заполняет ли содержимое экран (иначе — load) | `boolean` | `true` |
| height | Высота контейнера прокрутки (ограничивается родителем, если не задана) | `number \| string` | — |
| emptyText | Текст пустого состояния (не рендерится автоматически, см. отличие платформы) | `string` | — |
| ariaLabel | Доступное имя | `string` | — |
| customClass | Пользовательский класс (корневой узел) | `string` | — |
| sx | Краткие свойства компоновки | — | — |

## События

| Событие | Описание | Параметры |
| --- | --- | --- |
| load | Достигнут низ (после загрузки измените loading / finished) | — |
| update:error | Запись клика повтора (сбрасывает управляемый error) | `(value: boolean)` |

## Slots

| Имя | Описание |
| --- | --- |
| default | Содержимое списка |
| loading | Индикатор загрузки (по умолчанию spinner) |
| finished | Текст «Больше ничего нет» (по умолчанию ключ `list.finished`) |
| error | Область ошибки (вход «Не удалось загрузить, нажмите для повтора») |
| empty | Пустое состояние (по умолчанию рендерит emptyText) |

## Доступность

- Корневой узел: `aria-busy` отражает загрузку; доступное имя из `ariaLabel`
