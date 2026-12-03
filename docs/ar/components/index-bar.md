# IndexBar

شريط فهرس بأسلوب جهات الاتصال: فهرس أبجدي جانبي + مجموعات مثبتة. يتم استهلاك تنشيط scroll-spy (resolveActiveIndex) واكتشاف اللمس (hitIndexBar) كدوال نقية من @lh-ui/share/core/index-bar. حامل التمرير هو scroll-view ذاتي التصيير (تحديد المواقع scroll-into-view + scroll-spy بحدث scroll).

> **فروقات المنصة (مسجلة)**: قياس المثبتات يستخدم DOM متزامن على H5 و createSelectorQuery على MP (عبر getLhRect adapter)؛ تحديد المواقع موحد عبر scroll-into-view. منصات web الثلاث تستخدم DOM scrollTo؛ لـ wxapp/alipay توثيق خاص بها.

## الاستخدام الأساسي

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

## رأس لاصق وتمييز مخصص

يسجل sticky نية تثبيت رأس المجموعة (لا يملك scroll-view المحلي دلالة sticky ويُعرض عبر CSS sticky)؛ ويريح sticky-offset-top مساحة لشريط التنقل، ويتجاوز highlightColor اللون النشط:

```vue
<lh-index-bar :index-list="['甲', '乙', '丙']" highlight-color="#c0392b">
  <lh-index-bar-group index="甲"><lh-index-bar-item>甲一</lh-index-bar-item></lh-index-bar-group>
  <lh-index-bar-group index="乙"><lh-index-bar-item>乙一</lh-index-bar-item></lh-index-bar-group>
  <lh-index-bar-group index="丙"><lh-index-bar-item>丙一</lh-index-bar-item></lh-index-bar-group>
</lh-index-bar>
```

## الخاصية

| الخاصية | الوصف | النوع | الافتراضي |
| --- | --- | --- | --- |
| indexList | مصفوفة العناصر (A-Z افتراضيًا؛ المصفوفة الفارغة تخفي الشريط الجانبي) | `string[]` | A-Z |
| sticky | تثبيت رؤوس المجموعات (مسجل: يتدهور إلى CSS sticky) | `boolean` | `true` |
| stickyOffsetTop | إزاحة التثبيت px (حجز شريط التنقل) | `number` | `0` |
| highlightColor | اللون النشط (افتراضيًا رمز indexBar.highlightColor) | `string` | — |
| customClass | فئة مخصصة (تمرر إلى العقدة الجذرية) | `string` | — |
| sx | LhSxProps | `LhSxProps` | — |

## الحدث

| الحدث | الوصف |
| --- | --- |
| select | نقر / لمس عنصر الشريط الجانبي `index: string` |

## الفتحة

| الفتحة | الوصف |
| --- | --- |
| default | محتوى المجموعة (lh-index-bar-group / lh-index-bar-item) |
| item | تصيير مخصص للعنصر `{ index }` |

## LhIndexBarGroup الخاصية

| الخاصية | الوصف | النوع | الافتراضي |
| --- | --- | --- | --- |
| index | مفتاح المجموعة (مطلوب، مطابق لـ indexList) | `string` | — |
| customClass | فئة مخصصة (تمرر إلى العقدة الجذرية) | `string` | — |
| sx | LhSxProps | `LhSxProps` | — |

## LhIndexBarItem الخاصية

| الخاصية | الوصف | النوع | الافتراضي |
| --- | --- | --- | --- |
| disabled | معطّل (تباين مخفّض) | `boolean` | `false` |
| customClass | فئة مخصصة (تمرر إلى العقدة الجذرية) | `string` | — |
| sx | LhSxProps | `LhSxProps` | — |

## إمكانية الوصول

- العنصر الجذري يحمل role="navigation" + aria-label="شريط الفهرس".
