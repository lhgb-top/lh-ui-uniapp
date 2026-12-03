# PullRefresh

Потяните для обновления: конечный автомат жеста pulling → loosing → loading →
success. Расчёт расстояния и конечный автомат полностью потребляются из
`@lh-ui/share/core/pull-refresh`. Носителем прокрутки выступает собственный
scroll-view компонента (`refresher-enabled` и связанные свойства; ручные жесты
на этой платформе не используются).

> **Отличия платформы (зарегистрировано)**: uniapp/wxapp отображают события
> refresher элемента scroll-view; у alipay нет refresher, и он деградирует до
> `onPullDownRefresh` на уровне страницы (зарегистрировано как использование на
> уровне страницы); web использует сенсорные жесты.

## Базовое использование

```vue
<template>
  <lh-pull-refresh v-model="refreshing" :head-height="50" @refresh="onRefresh">
    <view v-for="item in items" :key="item">Элемент {{ item }}</view>
  </lh-pull-refresh>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const refreshing = ref(false)
const items = ref<number[]>([1, 2, 3])

function onRefresh() {
  setTimeout(() => {
    items.value = [1, 2, 3].map((i) => i + 3)
    refreshing.value = false
  }, 800)
}
</script>
```

## Пользовательский заголовок

Именованный слот `head` заменяет текстовую подсказку по умолчанию (параметр области `{ state }`):

```vue
<lh-pull-refresh v-model="refreshing">
  <template #head="{ state }">
    <text v-if="state === 'loading'">Загрузка…</text>
    <text v-else>Потяните для обновления</text>
  </template>
  <view>Контент</view>
</lh-pull-refresh>
```

## Отключено

```vue
<lh-pull-refresh :model-value="false" disabled />
```

## Props

| Имя | Описание | Тип | По умолчанию |
| --- | --- | --- | --- |
| modelValue | Обновляется (контролируемое, v-model) | `boolean` | `false` |
| headHeight | Высота шапки / порог срабатывания px (отображается на refresher-threshold) | `number` | `50` |
| pullingText | Подсказка при pull (по умолчанию locale pullRefresh.pulling) | `string` | — |
| loosingText | Подсказка отпуска (по умолчанию locale pullRefresh.loosing) | `string` | — |
| loadingText | Подсказка загрузки (по умолчанию locale pullRefresh.loading) | `string` | — |
| successText | Подсказка успеха (по умолчанию locale pullRefresh.success) | `string` | — |
| disabled | Отключить (refresher-enabled=false) | `boolean` | `false` |
| customClass | Пользовательский класс (передаётся корневому узлу) | `string` | — |
| sx | Быстрые props раскладки | `LhSxProps` | — |

## Events

| Событие | Описание | Нагрузка |
| --- | --- | --- |
| update:modelValue | Изменение состояния обновления (запись, путь v-model) | `value: boolean` |
| refresh | Срабатывает наверху: после запроса установите modelValue=false | — |

## Slots

| Имя | Описание |
| --- | --- |
| default | Содержимое страницы |
| head | Пользовательский заголовок (параметр области `{ state }`) |

## Доступность

Корневой узел отражает загрузку через `aria-busy`.
