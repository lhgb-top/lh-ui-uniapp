# Countdown العد التنازلي

عد تنازلي في الوقت الفعلي: مدفوع بفروق الساعة الحائطية (لا ينحرف عند التبديل إلى الخلفية)،
مع وضعي عرض مباشر مُتحكَّم به وتشغيل ذاتي غير مُتحكَّم، ورموز تنسيق
`DD / HH / mm / ss / S`.

## الاستخدام الأساسي

```vue
<template>
  <lh-countdown :time="2 * 3600 * 1000" />
</template>
```

## العرض المباشر المُتحكَّم

عند ربط `v-model` يتوقف المكوّن عن التقدم الذاتي، ويتولى الخارج مسؤولية التقدُّم.

```vue
<template>
  <lh-countdown v-model="controlled" @finish="onFinish" />
</template>

<script setup lang="ts">
import { ref } from 'vue'

const controlled = ref(65_000)
function onFinish() {
  // وصل إلى الصفر
}
</script>
```

## Props

| الخاصية | الوصف | النوع | الافتراضي |
| --- | --- | --- | --- |
| v-model / modelValue | المللي ثانية المتبقية (عرض مباشر مُتحكَّم) | `number` | — |
| time | المدة الإجمالية غير المُتحكَّمة ms | `number` | — |
| format | سلسلة التنسيق (الرموز `DD/HH/mm/ss/S`؛ بدون DD يحمل HH الساعات الإجمالية) | `string` | `'HH:mm:ss'` |
| autoStart | البدء تلقائيًا عند التحميل في الوضع غير المُتحكَّم | `boolean` | `true` |
| millisecond | تحديث لكل إطار (يُوصى به عند عرض المللي ثانية) | `boolean` | `false` |
| disabled | معطل (تعتيم وإيقاف العد مؤقتًا) | `boolean` | `false` |
| ariaLabel | اسم قابل للوصول (يستخدم النص المنسق عند الإغفال) | `string` | — |
| customClass | فئة مخصصة (الجذر) | `string` | — |
| sx | خصائص تخطيط سريعة | — | — |

## Events

| الحدث | الوصف | الحمولة |
| --- | --- | --- |
| update:modelValue | ربط ثنائي الاتجاه مُتحكَّم | `(value: number)` |
| change | تغيّر المللي ثانية المتبقية | `(value: number)` |
| finish | وصل العد إلى الصفر | — |

## إمكانية الوصول

- العنصر الجذر `role="timer"`، والاسم القابل للوصول من `ariaLabel` أو النص المنسق
