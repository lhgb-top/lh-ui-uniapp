# List

قائمة تمرير لا نهائية: آلة الحالات (idle → loading → finished / error، معرض
error أولاً) والفئات / aria مأخوذة بالكامل من `@lh-ui/share/core/list`؛ يقع
كشف القاع على `scroll-view` مرسوم ذاتياً (scroll-y + lower-threshold)، ويُعاد
استخدام الـ spinner لمؤشر التحميل.

> **فرق المنصة (مسجل):** حامل التمرير في هذا الطرف هو scroll-view مرسوم ذاتياً
> (أطراف الويب تراقب أقرب سلف قابل للتمرير)؛ prop الـ `height` يحدد ارتفاع
> الحاوية. للتمرير على مستوى الصفحة، قُد الحالة عبر `onReachBottom` للصفحة
> (يعمل المكون بوضع محكوم). لا يمكن عد المحتوى (وقت تشغيل MP لا يستطيع تعداد
> عقد الـ slot الافتراضي)، لذا لا تُعرض الحالة الفارغة `emptyText` تلقائياً هنا
> (استخدم finished + lh-empty ذاتي الرسم عند الحاجة).

## الاستخدام الأساسي

```vue
<template>
  <lh-list
    :loading="loading"
    :finished="finished"
    :error="error"
    :height="260"
    empty-text="لا توجد طلبات"
    @load="onLoad"
    @update:error="error = $event"
  >
    <view v-for="item in items" :key="item" class="item">طلب {{ item }}</view>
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

| الخاصية | الوصف | النوع | الافتراضي |
| --- | --- | --- | --- |
| loading | جارٍ التحميل (true قبل الجلب، false بعده) | `boolean` | `false` |
| finished | لا مزيد (يعرض التذييل نص حزمة اللغة أو slot الـ finished) | `boolean` | `false` |
| error | فشل التحميل (يعرض التذييل مدخل الإعادة) | `boolean` | `false` |
| offset | عتبة القاع بالبكسل (lower-threshold لـ scroll-view) | `number` | `100` |
| immediateCheck | عند التركيب يتحقق هل يملأ المحتوى الشاشة (يطلق load إن لم يكن) | `boolean` | `true` |
| height | ارتفاع حاوية التمرير (يقيدها الحاوية الأب عند الإغفال) | `number \| string` | — |
| emptyText | نص الحالة الفارغة (لا يُعرض تلقائياً هنا، انظر فرق المنصة) | `string` | — |
| ariaLabel | اسم قابل للوصول | `string` | — |
| customClass | فئة مخصصة (العقدة الجذر) | `string` | — |
| sx | خصائص تخطيط مختصرة | — | — |

## الأحداث

| الحدث | الوصف | المعاملات |
| --- | --- | --- |
| load | بلوغ القاع (عدّل loading / finished بعد الجلب) | — |
| update:error | كتابة نقرة الإعادة (تصفير error المحكوم) | `(value: boolean)` |

## Slots

| الاسم | الوصف |
| --- | --- |
| default | محتوى القائمة |
| loading | مؤشر التحميل (spinner افتراضياً) |
| finished | نص «لا توجد عناصر أخرى» (مفتاح `list.finished` افتراضياً) |
| error | منطقة الخطأ (مدخل «فشل التحميل، انقر لإعادة المحاولة») |
| empty | الحالة الفارغة (يعرض emptyText افتراضياً) |

## إمكانية الوصول

- العقدة الجذر: `aria-busy` يعكس التحميل؛ الاسم القابل للوصول من `ariaLabel`
