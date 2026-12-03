# Search

صندوق البحث: غلاف دلالي للبحث فوق input (الشكل + مفتاح الإرسال + الإلغاء).
مُطلق الارتعاش (المدخلات المتعددة داخل النافذة تُدمج في `update:modelValue`
واحد)، وأسماء الأصناف وظهور زر المسح كلها منطق صرف يُستهلك من
`@lh-ui/share/core/search`؛ الإدخال input أصلي
(`confirm-type="search"`، ويُمان `@confirm` إلى حدث `search`).

> **فرق المنصة (مُسجَّل)**: مفتاح الإرسال يتولاه input الأصلي عبر
> `confirm-type="search"` + `@confirm` (في web يكون Enter)； في حالتي
> القراءة فقط / التعطيل يُخفى زر المسح أيضًا (اشتقاق الدوال الصفرية متطابق).

## الاستخدام الأساسي

```vue
<template>
  <lh-search
    v-model="value"
    placeholder="أدخل كلمة مفتاحية"
    aria-label="البحث عن المنتجات"
    @search="onSearch"
    @clear="onClear"
  />
  <text>الحالي: {{ value || '(فارغ)' }}｜تم الإرسال {{ times }} مرة</text>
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

## الشكل المربع وزر الإلغاء

```vue
<lh-search v-model="value" shape="square" cancel-text="إلغاء" @cancel="onCancel" />
```

لا يُعرض زر الإلغاء إلا عند تمرير سلسلة غير فارغة في `cancelText`
(النقر عليه يُطلق حدث `cancel`).

## التعطيل والقراءة فقط

```vue
<lh-search model-value="ثابت" disabled />
<lh-search model-value="للقراءة فقط" readonly />
```

## Props

| الاسم | الوصف | النوع | الافتراضي |
| --- | --- | --- | --- |
| modelValue | كلمة البحث (متحكم بها، v-model) | `string` | `''` |
| placeholder | نص القطع | `string` | `''` |
| shape | الشكل | `"round" \| "square"` | `'round'` |
| clearable | إظهار زر المسح عند وجود قيمة | `boolean` | `true` |
| disabled | معطّل | `boolean` | `false` |
| readonly | للقراءة فقط (قابل للتركيز لكن غير قابل للتعديل) | `boolean` | `false` |
| maxLength | أقصى طول للإدخال | `number` | — |
| cancelText | نص زر الإلغاء (لا يُعرض عند الفراغ) | `string` | — |
| ariaLabel | اسم يمكن الوصول إليه (تراجع إلى placeholder / القيمة) | `string` | — |
| customClass | صنف مخصص (يُمرر إلى العقدة الجذرية) | `string` | — |
| sx | props تخطيط سريعة | `LhSxProps` | — |

## Events

| الحدث | الوصف | الحمولة |
| --- | --- | --- |
| update:modelValue | تغيير الكلمة (ارتعاش مُطلق؛ مسار كتابة v-model) | `value: string` |
| search | إرسال البحث (input أصلي confirm-type=search) | `value: string` |
| cancel | نقرة زر الإلغاء | — |
| clear | نقرة زر المسح (يكتب سلسلة فارغة) | — |
| focus | التركيز | — |
| blur | فقدان التركيز (يطرد القيمة المعلقة) | — |

## إمكانية الوصول

يتراجع `aria-label` للجذر عبر `ariaLabel > placeholder > القيمة`؛ ويحمل زر
المسح `aria-label="清除"` خاصًا به.
