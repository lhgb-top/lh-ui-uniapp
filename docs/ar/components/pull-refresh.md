# PullRefresh

اسحب للتحديث: آلة حالة الإيماءة pulling → loosing → loading → success.
يُستهلك حساب المسافة وآلة الحالة بالكامل من `@lh-ui/share/core/pull-refresh`.
حامل التمرير هو scroll-view يقدمه المكوّن ذاتيًا (`refresher-enabled` والخصائص
المرتبطة؛ بدون إيماءات يدوية على هذه المنصة).

> **فروق المنصة (مُسجَّلة)**: يعيّن uniapp/wxapp أحداث refresher الخاصة بـ
> scroll-view؛ ولا يمتلك alipay مُحدِّثًا ويتدهور إلى `onPullDownRefresh` على
> مستوى الصفحة (مُسجَّل كاستخدام على مستوى الصفحة)؛ أما web فيستخدم إيماءات اللمس.

## الاستخدام الأساسي

```vue
<template>
  <lh-pull-refresh v-model="refreshing" :head-height="50" @refresh="onRefresh">
    <view v-for="item in items" :key="item">عنصر {{ item }}</view>
  </lh-pull-refresh>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const refreshing = ref(false)
const items = ref<number[]>([1, 2, 3])

function onRefresh() {
  setTimeout(() => {
    items.value = [1, 2, 3].map((i) => i + 3)
    refreshing.value = false
  }, 800)
}
</script>
```

## رأس مخصص

يستبدل slot المسمى `head` مؤشر النص الافتراضي (معامل النطاق `{ state }`):

```vue
<lh-pull-refresh v-model="refreshing">
  <template #head="{ state }">
    <text v-if="state === 'loading'">جارٍ التحميل…</text>
    <text v-else>اسحب للتحديث</text>
  </template>
  <view>المحتوى</view>
</lh-pull-refresh>
```

## التعطيل

```vue
<lh-pull-refresh :model-value="false" disabled />
```

## Props

| الاسم | الوصف | النوع | الافتراضي |
| --- | --- | --- | --- |
| modelValue | قيد التحديث (متحكم به، v-model) | `boolean` | `false` |
| headHeight | ارتفاع الرأس / عتبة الإطلاق px (يعيّن refresher-threshold) | `number` | `50` |
| pullingText | مؤشر السحب (افتراضي locale pullRefresh.pulling) | `string` | — |
| loosingText | مؤشر الترك (افتراضي locale pullRefresh.loosing) | `string` | — |
| loadingText | مؤشر التحميل (افتراضي locale pullRefresh.loading) | `string` | — |
| successText | مؤشر النجاح (افتراضي locale pullRefresh.success) | `string` | — |
| disabled | تعطيل (refresher-enabled=false) | `boolean` | `false` |
| customClass | صنف مخصص (يُمرر إلى العقدة الجذرية) | `string` | — |
| sx | props تخطيط سريعة | `LhSxProps` | — |

## Events

| الحدث | الوصف | الحمولة |
| --- | --- | --- |
| update:modelValue | تغيير حالة التحديث (كتابة، مسار v-model) | `value: boolean` |
| refresh | يُطلق في الأعلى: اضبط modelValue=false بعد الطلب | — |

## Slots

| الاسم | الوصف |
| --- | --- |
| default | محتوى الصفحة |
| head | رأس مخصص (معامل النطاق `{ state }`) |

## إمكانية الوصول

يعكس العنصر الجذري التحميل عبر `aria-busy`.
