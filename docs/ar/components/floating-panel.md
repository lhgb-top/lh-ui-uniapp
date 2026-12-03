# FloatingPanel لوحة عائمة

مكوّن اللوحة العائمة: لوحة سفلية ثابتة تُسحب من رأسها وتلتصق بأقرب نقطة إرساء عند الإفلات. تعتمد كل هندسة نقاط الإرساء (تحويل النسب المئوية / أقرب نقطة إرساء / قرار الالتصاق / تقييد السحب) على الدوال النقية من `@lh-ui/share/core/floating-panel`؛ ويُجلب ارتفاع إطار العرض عبر `@/adapter/platform` (innerHeight في H5، وwindowHeight في التطبيقات المصغّرة)، دون أي استدعاء مباشر لواجهات uni في طبقة المكوّن. يخدم حالات التصفية، واستضافة التفاصيل، والإجراءات السفلية.

> **فروقات المنصة (مسجّلة)**: يُقرأ ارتفاع إطار العرض عبر محوّل المنصة (`getLhWindowInfo`: `window.innerHeight` في H5، و`uni.getWindowInfo().windowHeight` في التطبيقات المصغّرة)؛ يُوحَّد السحب كأحداث لمس (متماثل في H5 وMP، الإحداثيات من `touches[0].clientY`)؛ ويقع التموضع الثابت على العقدة الجذرية (مخرجات التنقية من share styles/floating-panel)، ويحمل النمط المضمَّن الارتفاع، ويُلغي مُعدِّل `--dragging` الانتقال أثناء السحب لمتابعة الإصبع.

## الاستخدام الأساسي

نقاط الإرساء الافتراضية هي `[60, '40%']` (60px و40% من ارتفاع إطار العرض):

```vue
<template>
  <lh-floating-panel>
    <view>محتوى اللوحة</view>
  </lh-floating-panel>
</template>
```

## نقاط إرساء مخصّصة

`anchors` مصفوفة ارتفاعات: الرقم يعني px، والسلسلة مثل `'40%'` تعني نسبة مئوية من ارتفاع إطار العرض؛ وعند الإفلات تلتصق اللوحة بأقرب نقطة إرساء:

```vue
<lh-floating-panel :anchors="[120, 320, 560]" @change="onChange" />
```

## وضع مُتحكَّم به (v-model)

يصبح تمرير `modelValue` اللوحة مُتحكَّماً بها: دفع الدرجة من الخارج يُزامن ارتفاع اللوحة، وإفلات السحب يُطلِق `update:modelValue` / `change`:

```vue
<lh-floating-panel v-model="index" :anchors="[80, 400]" />
```

## السحب من الرأس فقط

عندما يكون `contentDraggable` (true افتراضيًا) false، يستجيب لمنطقة السحب فقط مقبض الرأس، ولا تتولّى منطقة المحتوى (مثل قائمة قابلة للتمرير) الإيماءة بعد ذلك:

```vue
<lh-floating-panel :content-draggable="false" :anchors="[100, 300]">
  <scroll-view scroll-y>محتوى طويل قابل للتمرير</scroll-view>
</lh-floating-panel>
```

## التعطيل والمنطقة الآمنة

```vue
<lh-floating-panel disabled :anchors="[100, 300]" />
<lh-floating-panel :safe-area-inset-bottom="false" :anchors="[100, 300]" />
```

## رأس مخصّص

يستبدل slot الخاص بـ `header` المقبض الافتراضي (يبقى محتوى ال slot منطقة سحب):

```vue
<lh-floating-panel :anchors="[100, 300]">
  <template #header>
    <view>رأس مخصّص</view>
  </template>
</lh-floating-panel>
```

## Props

| الخاصية | الوصف | النوع | الافتراضي |
| --- | --- | --- | --- |
| anchors | مصفوفة ارتفاعات الإرساء (أرقام px أو سلاسل 'نسبة مئوية') | `(number | string)[]` | `[60, '40%']` |
| modelValue | فهرس درجة الإرساء الحالية (مُتحكَّم بها) | `number` | — |
| contentDraggable | إتاحة السحب في منطقة المحتوى | `boolean` | `true` |
| safeAreaInsetBottom | هامش المنطقة الآمنة السفلية | `boolean` | `true` |
| disabled | تعطيل السحب | `boolean` | `false` |
| customClass | فئة مخصّصة (تُمرَّر إلى العقدة الجذرية) | `string` | — |
| sx | خصائص التخطيط السريع sx | `LhSxProps` | — |

## الأحداث

| الحدث | الوصف | معامِلات الاستدعاء |
| --- | --- | --- |
| update:modelValue | تغيّر الدرجة (مزامنة مُتحكَّم بها) | `(index: number)` |
| change | تغيّر الدرجة بعد الالتصاق عند الإفلات | `(index: number)` |
| heightChange | تغيّر ارتفاع اللوحة (تتبُّع السحب + الالتصاق) | `(height: number)` |

## Slots

| ال slot | الوصف |
| --- | --- |
| header | منطقة سحب الرأس (يُعرض `__handle` افتراضيًا) |
| default | محتوى اللوحة |

## إمكانية الوصول

تحمل العقدة الجذرية دلالة `role="region"`؛ ويُنتِج `aria-label` الدالة `getFloatingPanelAria` من share core («لوحة عائمة الدرجة i / N» افتراضيًا)، ويُضبَط `aria-disabled` عند التعطيل.
