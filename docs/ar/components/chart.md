# Chart الرسوم البيانية

خمسة أنواع من الرسوم (bar أعمدة / line خطوط / area مساحات / pie دائري / donut حلقي).
الهندسة والتدريجات وكشف الإصابات والتنسيق تستهلك `@lh-ui/share/core/chart`؛ واللوحة
تستخدم `<canvas type="2d">` (سلاسل path الهندسية تُستهلك عبر Path2D، المصدر نفسه لـ SVG
الويب)، وتُحل ألوان السمة من رموز `--lh-chart-*` عبر عرض مسبار مخفي (يتبع السمة الفاتحة /
الداكنة تلقائيًا).

## الاستخدام الأساسي

```vue
<template>
  <lh-chart :data="data" type="line" />
</template>

<script setup lang="ts">
import { ref } from 'vue'

const data = ref({
  labels: ['يناير', 'فبراير', 'مارس', 'أبريل'],
  series: [{ name: 'حبر ماء', data: [12, 28, 22, 40] }],
})
</script>
```

## دائري / حلقي

بالنسبة إلى pie، دلالات المفتاح والإصابة هي **القطاعات** (labels)؛ أما bar/line/area
فتستخدم السلاسل.

```vue
<template>
  <lh-chart :data="data" type="pie" />
  <lh-chart :data="data" type="donut" />
</template>

<script setup lang="ts">
import { ref } from 'vue'

const data = ref({
  labels: ['حبر ماء', 'دانتسينغ', 'كونغ بي', 'شيه يي'],
  series: [{ name: 'النسبة', data: [45, 25, 18, 12] }],
})
</script>
```

## الأعمدة (قيم سالبة والتكديس)

```vue
<template>
  <lh-chart :data="data" type="bar" />
  <lh-chart :data="data" type="bar" stack />
</template>
```

## تبديل المفتاح وتلميح اللمس

انقر عنصر مفتاح لإخفاء سلسلة / قطاع؛ المس اللوحة لعرض تلميح، وعند رفع الإصبع يُطلق
حدث `select` (detail: `label` / `seriesName` / `value` / `x` / `y`).

```vue
<template>
  <lh-chart :data="data" type="line" @select="onSelect" />
</template>
```

## Props

| الخاصية | الوصف | النوع | الافتراضي |
| --- | --- | --- | --- |
| type | نوع الرسم | `'bar' \| 'line' \| 'area' \| 'pie' \| 'donut'` | `'line'` |
| data | البيانات (labels + series) | `LhChartData` | `{ series: [] }` |
| height | ارتفاع اللوحة px (العرض 100% من الحاوية) | `number` | `320` |
| animated | حركة الدخول | `boolean` | `true` |
| showLegend | عرض المفتاح (قابل للتبديل) | `boolean` | `true` |
| showTooltip | تلميح اللمس | `boolean` | `true` |
| smooth | تنعيم الخطوط (line / area) | `boolean` | `false` |
| stack | شكل مكدس (bar / area) | `boolean` | `false` |
| innerRadius | نسبة نصف القطر الداخلي لـ pie (donut الافتراضي 0.6) | `number` | `0` |
| emptyText | نص الحالة الفارغة | `string` | حزمة اللغة `chart.empty` |
| customClass | فئة مخصصة (الجذر) | `string` | — |
| sx | خصائص تخطيط سريعة | — | — |

## Events

| الحدث | الوصف | الحمولة |
| --- | --- | --- |
| select | إصابة لمسية لنقطة بيانات (تُطلق عند الرفع) | `(detail: { label, seriesName, value, x, y })` |

## إمكانية الوصول

- العنصر الجذر `aria-role="img"` + اسم قابل للوصول (حزمة اللغة `chart.ariaLabel`)
- نص الحالة الفارغة قابل للوصول؛ المفتاح عروض قابلة للنقر وفئاتها المعدِّلة تعبر عن
  حالة الإخفاء

## التخفيضات المحلية

- رمز تدوير أركان الأعمدة `--lh-chart-bar-radius` لا يُرسم في v1 (دعم roundRect غير
  مُتحقق)؛ الأعمدة تُرسم بزوايا قائمة
- عند فشل مسبار السمة تُستخدم اللوحة المدمجة (`LH_CHART_FALLBACK_COLORS`) المشتقة من
  الرموز نفسها
