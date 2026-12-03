# Carousel

عرض شرائح أفقي مبني على `swiper` الأصلي (بدون كتابة إيماءات يدوياً)، مع التشغيل
التلقائي والالتفاف الدائري ومؤشر نقاط مرسوم ذاتياً (bottom في المسار / overlay).
حساب ترتيب الصفحات مأخوذ بالكامل من `@lh-ui/share/core/carousel`.

> **فرق المنصة (مسجل):** لا يمكن لوقت تشغيل التطبيق المصغر تعداد عقد الـ slot
> الأبناء، لذا يمر محتوى الصفحات دائماً عبر **items الموجهة بالبيانات + slot
> بنطاق item** (شكل الويب «الـ slot الافتراضي متعدد الأبناء» لا ينطبق هنا)؛
> `showArrow` شكل خاص بويب سطح المكتب ولا يُعرض في هذا الطرف.

## الاستخدام الأساسي

```vue
<template>
  <lh-carousel :items="banners" :height="140">
    <template #item="{ index, item }">
      <view class="page">{{ item }}（{{ index + 1 }}）</view>
    </template>
  </lh-carousel>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const banners = ['حبر مائي', 'دانتسينغ', 'فرصة دقيقة']
</script>
```

## التشغيل التلقائي وبدون تكرار

```vue
<template>
  <lh-carousel :items="banners" :height="140" :autoplay="3000" :loop="false">
    <template #item="{ item }">
      <view class="page">{{ item }}</view>
    </template>
  </lh-carousel>
</template>
```

## v-model محكوم

```vue
<template>
  <lh-carousel v-model="page" :items="banners" :height="140">
    <template #item="{ item }">
      <view class="page">{{ item }}</view>
    </template>
  </lh-carousel>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const page = ref(0)
</script>
```

## Props

| الخاصية | الوصف | النوع | الافتراضي |
| --- | --- | --- | --- |
| v-model / modelValue | فهرس الصفحة الحالية (محكوم؛ غير محكوم عند الإغفال) | `number` | — |
| items | مصدر بيانات الصفحات (صفحة لكل عنصر، مع slot الـ item) | `unknown[]` | — |
| autoplay | فترة التشغيل التلقائي بالمللي ثانية (0 / الإغفال = معطل) | `number` | `0` |
| loop | الالتفاف الدائري (يُقابَل بـ circular في swiper) | `boolean` | `true` |
| indicator | شكل المؤشر | `"dots" \| "none"` | `'dots'` |
| indicatorPosition | موقع المؤشر | `"bottom" \| "overlay"` | `'bottom'` |
| height | الارتفاع بكسل | `number` | `200` |
| showArrow | أسهم ويب سطح المكتب (لا تُعرض هنا، موضع عقد فقط) | `boolean` | `false` |
| disabled | معطل (تغميق وإيقاف التشغيل التلقائي) | `boolean` | `false` |
| ariaLabel | اسم قابل للوصول (افتراضياً إعلان رقم الصفحة) | `string` | — |
| customClass | فئة مخصصة (العقدة الجذر) | `string` | — |
| sx | خصائص تخطيط مختصرة | — | — |

## الأحداث

| الحدث | الوصف | المعاملات |
| --- | --- | --- |
| update:modelValue | كتابة الصفحة المحكومة | `(value: number)` |
| change | تبديل الصفحة (autoplay / الإصبع / current البرمجي موحدة) | `(value: number)` |

## Slots

| الاسم | الوصف |
| --- | --- |
| item | slot بنطاق لمحتوى الصفحة `{ index, item }` |

## الدوال (ref)

| الدالة | الوصف |
| --- | --- |
| prev() / next() | الصفحة السابقة / التالية |
| goTo(index) | الانتقال إلى صفحة |

## إمكانية الوصول

- العقدة الجذر `role="region"` + `aria-roledescription="carousel"`؛ الاسم القابل
  للوصول من `ariaLabel` أو إعلان الصفحات؛ الصفحات غير الحالية `aria-hidden`
