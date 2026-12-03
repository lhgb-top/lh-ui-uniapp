# Signature توقيع

مكوّن التوقيع: التقاط الخط اليدوي بصيغة canvas 2d (متطابق على الويب والتطبيقات المصغّرة). تنعيم الخطوط (استيفاء بيزير التربيعي)، ولقطات التراجع، والممحاة، والتصدير إلى dataURL تعيد جميعها استخدام الدوال النقية من `@lh-ui/share/core/signature`؛ ولا يقوم المنفذ إلا بجلب سياق canvas وتوحيد إدخال اللمس. يخدم حالات توقيع النماذج والتأكيدات المكتوبة بخط اليد والتعليقات المرسومة.

> **فروقات المنصة (مسجّلة)**: يستخدم هذا المنفذ **صيغة canvas 2d** — يتم توحيد أحداث اللمس كلمس (touchstart/touchmove/touchmove سواء في H5 أو التطبيقات المصغّرة، مع أخذ الإحداثيات من `touches[0]`)، ثم توحيدها عبر `toSignaturePoint` بالنسبة إلى موضع canvas وتمريرها إلى `drawSmoothSegment` من share core للرسم السلس التزايدي؛ ويتم التراجع عبر لقطات `pushStroke` / `undoStroke` مع إعادة رسم كاملة بـ `redrawSnapshot`. يُجلب سياق canvas عبر `@/adapter/canvas` (نفس نمط lh-qrcode / lh-chart)، ويتولّى محول الطبقة قياس dpr.

## الاستخدام الأساسي

```vue
<template>
  <lh-signature :height="200" />
</template>
```

## لون الخط وعرضه

`penColor` يحدّد لون الخط و`lineWidth` عرضه (3 افتراضيًا). عند حذف `penColor` يُستخدم لون الرمز الاحتياطي الحرفي (لا يستطيع canvas استهلاك سلاسل `var(--lh-*)`):

```vue
<lh-signature pen-color="#B87800" :line-width="5" />
```

## لون الخلفية والخط المرشد

`backgroundColor` يحدّد خلفية canvas (شفّافة عند الحذف)؛ ويُفعّل `guideline` خط الأساس المتقطع (عند ثلثي ارتفاع canvas تقريبًا، يشير إلى منطقة المرجع):

```vue
<lh-signature background-color="#F5F3EE" guideline />
```

## الممحاة

يُفعّل `eraser` وضع الممحاة: تمحو الخطوط المسارات الموجودة بتركيب `destination-out`، وتُسجَّل علامات المسح لكل خط في مكدس التراجع ليُطبَّق مسار مسح ثانٍ عند إعادة الرسم:

```vue
<lh-signature eraser />
```

## الأساليب الأمرية (عبر ref)

```vue
<template>
  <lh-signature ref="sigRef" />
  <button @click="sigRef?.clear()">مسح</button>
  <button @click="sigRef?.undo()">تراجع</button>
  <button @click="onExport">تصدير</button>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import type { LhSignatureExposed } from '@lh-ui/uniapp'

const sigRef = ref<LhSignatureExposed | null>(null)

function onExport() {
  const dataUrl = sigRef.value?.toDataURL('image/png') ?? ''
  // رفع / معاينة dataUrl
}
</script>
```

## الأحداث

| الحدث | الوصف | معامِلات الاستدعاء |
| --- | --- | --- |
| start | بداية الخط | `(point: LhSignaturePoint)` |
| signing | تحريك القلم (كل نقطة لمس) | `(point: LhSignaturePoint)` |
| end | رفع القلم (اكتمال خط) | — |

`LhSignaturePoint` هو `{ x: number, y: number, t?: number }`، والإحداثيات نسبية إلى
الزاوية العلوية اليسرى لـ canvas (بكسل CSS المنطقي).

## Props

| الخاصية | الوصف | النوع | الافتراضي |
| --- | --- | --- | --- |
| penColor | لون الخط | `string` | احتياطي لون النص |
| lineWidth | عرض الخط | `number` | `3` |
| backgroundColor | لون خلفية canvas | `string` | — (شفّاف) |
| disabled | تعطيل الرسم | `boolean` | `false` |
| guideline | خط مرشد (خط أساس متقطع) | `boolean` | `false` |
| height | ارتفاع canvas بـ px | `number` | `200` |
| eraser | وضع الممحاة | `boolean` | `false` |
| customClass | فئة مخصّصة (تُمرَّر إلى العقدة الجذرية) | `string` | — |
| sx | خصائص التخطيط السريع sx | `LhSxProps` | — |

## الأساليب (defineExpose)

| الأسلوب | الوصف | المعامِلات |
| --- | --- | --- |
| toDataURL | تصدير canvas كـ dataURL | `(type?: string, quality?: number)` |
| clear | مسح canvas | — |
| undo | التراجع عن آخر خط | — |
| isEmpty | ما إذا كان canvas فارغًا | — → `boolean` |

## إمكانية الوصول

تحمل العقدة الجذرية دلالة `role="region"` و`aria-label` (افتراضيًا "لوحة التوقيع"، وعند التعطيل "لوحة التوقيع (معطّلة)")، بالإضافة إلى `aria-disabled`.
