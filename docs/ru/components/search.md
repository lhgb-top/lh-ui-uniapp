# Search

Строка поиска: поисковая семантическая оболочка над input (форма + клавиша
отправки + отмена). Триггер дебаунса (несколько вводов в окне сливаются в один
`update:modelValue`), имена классов и видимость кнопки очистки — вся эта чистая
логика потребляется из `@lh-ui/share/core/search`; ввод — нативный input
(`confirm-type="search"`, `@confirm` отображается на событие `search`).

> **Отличие платформы (зарегистрировано)**: клавишу отправки обрабатывает
> нативный input через `confirm-type="search"` + `@confirm` (в web — Enter);
> кнопка очистки также скрыта в состояниях «только для чтения» / «отключено»
> (выводится теми же чистыми функциями).

## Базовое использование

```vue
<template>
  <lh-search
    v-model="value"
    placeholder="Введите ключевое слово"
    aria-label="Поиск товаров"
    @search="onSearch"
    @clear="onClear"
  />
  <text>Текущее: {{ value || '(пусто)' }}｜Отправлено {{ times }} раз</text>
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

## Квадратная форма и кнопка отмены

```vue
<lh-search v-model="value" shape="square" cancel-text="Отмена" @cancel="onCancel" />
```

Кнопка отмены рендерится, только если `cancelText` — непустая строка (клик
вызывает событие `cancel`).

## Отключено и только для чтения

```vue
<lh-search model-value="фиксировано" disabled />
<lh-search model-value="только чтение" readonly />
```

## Props

| Имя | Описание | Тип | По умолчанию |
| --- | --- | --- | --- |
| modelValue | Ключевое слово поиска (контролируемое, v-model) | `string` | `''` |
| placeholder | Текст-заполнитель | `string` | `''` |
| shape | Форма | `"round" \| "square"` | `'round'` |
| clearable | Показывать кнопку очистки при наличии значения | `boolean` | `true` |
| disabled | Отключено | `boolean` | `false` |
| readonly | Только для чтения (фокусируется, но не редактируется) | `boolean` | `false` |
| maxLength | Максимальная длина ввода | `number` | — |
| cancelText | Текст кнопки отмены (не рендерится, если пусто) | `string` | — |
| ariaLabel | Доступное имя (откат к placeholder / значению) | `string` | — |
| customClass | Пользовательский класс (передаётся корневому узлу) | `string` | — |
| sx | Быстрые props раскладки | `LhSxProps` | — |

## Events

| Событие | Описание | Нагрузка |
| --- | --- | --- |
| update:modelValue | Изменение ключевого слова (дебаунс; путь записи v-model) | `value: string` |
| search | Отправка поиска (нативный input confirm-type=search) | `value: string` |
| cancel | Клик по кнопке отмены | — |
| clear | Клик по кнопке очистки (записывает пустую строку) | — |
| focus | Фокус | — |
| blur | Потеря фокуса (выталкивает отложенное значение) | — |

## Доступность

Корневой `aria-label` откатывается по `ariaLabel > placeholder > значение`; кнопка
очистки несёт собственный `aria-label="清除"`.
