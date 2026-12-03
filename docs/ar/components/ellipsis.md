# Ellipsis

اقتطاع النص: line-clamp CSS متعدد الأسطر أولاً (يحدد عدد الأسطر متغير CSS --lh-ellipsis-rows)؛ position="middle" يستخدم اقتطاع JS (truncateMiddle، موحد عبر المنافذ). يخدم سيناريوهات التوسيع/الطي والاقتطاع الأوسط والإجراءات المخصصة.

> **فروقات المنصة (مسجلة)**: لا تخصص في هذا المنفذ — end يستخدم -webkit-line-clamp (مدعوم من كل محرك CSS)، middle يستخدم اقتطاع JS truncateMiddle من share core؛ تُعاد استخدام كل المنطق من دوال share core النقية.

## الاستخدام الأساسي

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

## التوسيع المتحكم به

تمرير expanded يجعل الحالة متحكم بها (v-model:expanded)؛ change يُطلق عند كل نقرة إجراء:

```vue
<lh-ellipsis :content="longText" :rows="2" expandable v-model:expanded="open" />
```

## Props

| الخاصية | الوصف | النوع | الافتراضي |
| --- | --- | --- | --- |
| content | محتوى النص | `string` | — |
| rows | الصفوف المرئية عند الطي (>= 1؛ القيم غير الصالحة تُرجَّع إلى 1) | `number` | `1` |
| expandable | عرض إجراء التوسيع / الطي | `boolean` | `false` |
| expanded | حالة التوسيع (متحكم بها؛ داخلية إذا لم تُمرَّر) | `boolean` | — |
| actionText | وسم الإجراء (افتراضياً i18n ellipsis.expand / collapse) | `string` | — |
| position | موضع الاقتطاع: end يستخدم line-clamp CSS؛ middle يستخدم اقتطاع JS بسطر واحد | `'end' \| 'middle'` | `'end'` |
| ellipsisLabel | وسم إمكانية الوصول (افتراضياً أول 40 حرفًا من المحتوى) | `string` | — |
| customClass | فئة مخصصة (تُمرَّر إلى الجذر) | `string` | — |
| sx | خصائص التخطيط السريع sx | `LhSxProps` | — |

## Events

| الحدث | الوصف | Callback |
| --- | --- | --- |
| update:expanded | كتابة حالة التوسيع (v-model:expanded) | `expanded: boolean` |
| change | تغيُّر حالة التوسيع | `expanded: boolean` |
| clickAction | النقر على الإجراء (يُطلق مع change) | — |

## إمكانية الوصول

- الإجراء عقدة مستقلة قابلة للتركيز (role="button")؛ aria-expanded يتزامن مع حالة التوسيع؛ aria-label للجذر افتراضياً أول 40 حرفًا من المحتوى.
