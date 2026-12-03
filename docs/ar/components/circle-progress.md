# CircleProgress

مكوّن تقدّم دائري: يُرسم دائرة المسار وقوس التقدّم عبر واجهة canvas 2d (drawCircleTrack / drawCircleArc، موحّدة في share core ومتطابقة على الويب والبرامج المصغّرة)، بينما يكون النص view ذا تموضع مطلق فوق اللوحة. يخدم تقدّم المهام ونسب التحميل ونسب النتائج وسيناريوهات مشابهة.

> **فروقات المنصة (مُسجّلة)**: يستخدم هذا المنفذ **شكل canvas 2d** — قوالب البرامج المصغّرة لا تدعم SVG (أنماط SVG في share circle-progress مخصّصة لمنفذ الويب)، لذا يستهلك هذا المنفذ نفس دوال الرسم النقية في share core عبر `<canvas type="2d">`؛ الهندسة (نصف القطر / زاوية المسح / التحويل عكس عقارب الساعة) وتطبيع الألوان وتنسيق النص تعيد استخدام share Core بالكامل؛ ولا يقوم المنفذ إلا بجلب سياق اللوحة وجدولة إعادة الرسم. المكوّن بلا أحداث وخاضع للتحكم بالكامل.

## الاستخدام الأساسي

```vue
<template>
  <lh-circle-progress :model-value="40" />
  <lh-circle-progress :model-value="70" :size="140" :stroke-width="12" />
</template>
```

## ألوان مخصّصة وتدرّجات

يقبل `color` سلسلة لون واحد أو مصفوفة ألوان؛ المصفوفة المكوّنة من **عنصرين أو أكثر** تُصبح تدرّجاً خطياً تكون نقطتاه الطرفيتان على ترتيب المصفوفة. عند حذف `trackColor` يُستخدم لون الاحتياط الخاص برمز المسار:

```vue
<lh-circle-progress :model-value="70" color="#B87800" track-color="#F0EBE2" />
<lh-circle-progress :model-value="80" :color="['#2B4C7C', '#C4A35A']" />
<lh-circle-progress :model-value="80" :color="['#5B8C5A', '#C4A35A', '#B23A3A']" />
```

## عكس عقارب الساعة وزاوية البداية

`clockwise` افتراضياً `true` (مع عقارب الساعة)؛ ويُحتسب `startAngle` من وضع الساعة 12 كصفر درجة، وإيجابياً مع عقارب الساعة:

```vue
<lh-circle-progress :model-value="55" :clockwise="false" />
<lh-circle-progress :model-value="55" :start-angle="90" />
<lh-circle-progress :model-value="55" :start-angle="135" :clockwise="false" />
```

## نص مخصّص

النص الافتراضي هو النسبة المئوية المقرّبة؛ يُتجاوز `format` التنسيق، ويستبدل slot الافتراضي النص بالكامل، بينما يُخفي `showText=false` النص (يُضاف إلى الجذر مُعدِّل `lh-circle-progress--no-text`):

```vue
<lh-circle-progress :model-value="42" :format="(v: number) => `${v} نقطة`" />
<lh-circle-progress :model-value="100">اكتمل</lh-circle-progress>
<lh-circle-progress :model-value="30" :show-text="false" />
```

## Props

| Prop | الوصف | النوع | الافتراضي |
| --- | --- | --- | --- |
| modelValue | نسبة التقدّم 0-100 (مُتحكَّم بها، تُقصر تلقائياً عند تجاوز النطاق) | `number` | `0` |
| size | حجم الحلقة بالبكسل (القطر، عرض اللوحة وارتفاعها) | `number` | `120` |
| strokeWidth | عرض الخط بالبكسل | `number` | `6` |
| color | لون التقدّم: لون واحد أو مصفوفة تدرّج (>= عنصرين تشكّل طرفي التدرّج الخطي) | `string | string[]` | لون السمة الاحتياطي |
| trackColor | لون المسار (يُلجأ إلى لون الاحتياط الخاص بالرمز) | `string` | لون التعطيل الاحتياطي |
| clockwise | مع عقارب الساعة (false يرسم عكسها) | `boolean` | `true` |
| startAngle | زاوية البداية بالدرجات (0 = الساعة 12، وإيجابياً مع عقارب الساعة) | `number` | `0` |
| showText | إظهار نص النسبة الافتراضي | `boolean` | `true` |
| format | مُنسِّق النص (افتراضياً نسبة مقرّبة) | `(v: number) => string` | — |
| linecap | شكل طرفي الخط | `'butt' | 'round' | 'square'` | `'round'` |
| label | وسم الوصول | `string` | — |
| customClass | صنف مخصص (يُمرَّر إلى الجذر) | `string` | — |
| sx | خصائص التخطيط السريع sx | `LhSxProps` | — |

## الوصول

يحمل الجذر `role="progressbar"` مع دلالات النطاق `aria-valuemin/max/now`؛ يوفّر `label` الاسم القابل للوصول (مثل «تقدّم الرفع»)، ويُقصر `modelValue` إلى 0-100 قبل الإعلان عنه.
