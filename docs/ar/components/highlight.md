# Highlight

إبراز الكلمات المفتاحية: يُقسَّم المحتوى حسب الكلمات المفتاحية إلى نص عادي ومقاطع مطابقة (splitByKeywords: تطبيع حالة الأحرف، أطول تطابق، مسح بدون تداخل)، وتُعرض المقاطع المطابقة باسم lh-highlight__mark. يخدم ملخصات نتائج البحث ووسم الكلمات المفتاحية في السجلات وما شابهها.

> **اختلافات المنصة (مُسجَّلة)**: لا تخصص في هذا المنفذ — التقسيم وحساب التطابق ووسم الوصول تعيد استخدام الدوال النقية في share core؛ ويعرض العرض Segment[] كحلقة text (عقد نصية inline في uni-app)، ويأتي شكل mark من مصدر أنماط share.

## الاستخدام الأساسي

```vue
<template>
  <lh-highlight content="lh-ui 是一个跨端组件库家族" keywords="跨端" />
  <lh-highlight content="LH-UI 跨端组件库，lh-ui 家族" keywords="lh-ui" />
</template>

```

## عدة كلمات مفتاحية وحساسية الأحرف

تقبل `keywords` مصفوفة سلاسل؛ وعند تطابق عدة كلمات في الموضع نفسه يفوز الأطول. القيمة الافتراضية لـ `caseSensitive` هي `false` (تطابق مع تطبيع الأحرف، ويُصدَّر النص المطابق كما هو):

```vue
<lh-highlight
  content="lh-ui 跨端组件库家族，双血脉架构，八仓齐发"
  :keywords="['lh-ui', '跨端组件库', '组件库']"
/>
<lh-highlight content="LH-UI 跨端组件库，lh-ui 家族" keywords="lh-ui" case-sensitive />

```

## اقتطاع المحتوى وأنماط الإبراز المخصصة

عندما يكون `maxLength > 0` يُقتطع المحتوى ويُلحق بـ `…` قبل التقسيم (موضع علامة الحذف ثابت)؛ ويُمرَّر `highlightClass` / `highlightStyle` إلى mark المطابقة:

```vue
<lh-highlight
  content="lh-ui 是一个跨端组件库家族，双血脉架构，八仓齐发"
  keywords="双血脉"
  :max-length="20"
/>
<lh-highlight
  content="自定义类名与内联样式"
  keywords="自定义"
  highlight-class="my-highlight"
  highlight-style="color: #B87800; text-decoration: underline;"
/>

```

## Props

| Prop | الوصف | النوع | الافتراضي |
| --- | --- | --- | --- |
| content | المحتوى النصي (مطلوب) | `string` | — |
| keywords | الكلمات المفتاحية (سلسلة أو مصفوفة؛ السلاسل الفارغة تُتجاهل) | `string \| string[]` | — |
| caseSensitive | حساسية الأحرف (false تطابق مع تطبيع الأحرف) | `boolean` | `false` |
| highlightClass | صنف إضافي يُلحق بـ mark المطابقة | `string` | — |
| highlightStyle | سلسلة نمط inline لـ mark المطابقة | `string` | — |
| maxLength | أقصى طول للمحتوى (>0 يقتطع ويضيف `…` قبل التقسيم) | `number` | — |
| highlightLabel | وسم الوصول (افتراضياً ملخص أول 40 حرفاً) | `string` | — |
| customClass | صنف مخصص (يُمرَّر إلى الجذر) | `string` | — |
| sx | خصائص التخطيط السريع sx | `LhSxProps` | — |

## الوصول

وسم aria-label الجذري افتراضياً هو ملخص أول 40 حرفاً من المحتوى ويمكن تخصيصه عبر highlightLabel؛ وعند عدم وجود أي تطابق يحصل الجذر على مُعدِّل lh-highlight--plain لتمييز حالة «لا تطابق».
