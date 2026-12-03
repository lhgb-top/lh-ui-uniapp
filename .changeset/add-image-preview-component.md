---
'@lh-ui/uniapp': minor
---

新增 `LhImagePreview` 组件：图片预览，**小程序端降级为原生 API 薄壳**——三小程序端与 H5 统一走 `uni.previewImage`（缩放与滑动由原生预览页免费提供），组件本身不渲染遮罩，只渲染 default slot 作为触发器包裹；`open(index?)` 归一下标（loop 取模回绕 / 非循环钳制）后拉起原生预览，成功才回写 modelValue 并抛 change，失败裹 try/catch 兜底（warn 且不回写）；`close()` 因**无原生关闭 API**只置 modelValue = -1 并抛 close（登记差异）；空 images 时 open 静默跳过。Props 与 plus 同构（images / modelValue / loop / showIndex / swipeDuration / closeOnPressOverlay / showClose / minZoom / maxZoom / label / customClass / sx），其中 showIndex / swipeDuration / closeOnPressOverlay / showClose / minZoom / maxZoom 为 API 面占位（原生能力消费，登记不生效）。下标换算、可见判定、类名与无障碍标签消费 `@lh-ui/share/core/image-preview` 纯函数；`uni.previewImage` 经本仓 `@/adapter/preview-image` 承接（顺带把 adapter 的 current 类型加宽为链接字符串 | 下标，全端通用）。含 demo 页（pages/image-preview）+ docs 九语言页面 + 注册表守卫 + 15 例组件测试。
