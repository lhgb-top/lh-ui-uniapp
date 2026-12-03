import { computed, onMounted, ref, watch } from 'vue'
import {
  getImagePreviewAria,
  getImagePreviewClassNames,
  getImagePreviewIndexText,
  isPreviewOpen,
  resolveImagePreviewIndex,
  resolveImagePreviewProps,
  LH_IMAGE_PREVIEW_CLOSED,
} from '@lh-ui/share/core/image-preview'
import { sxToStyle } from '@lh-ui/share/core/shared'
import { previewLhImages } from '@/adapter/preview-image'
import type { LhEmitFn } from '@/types/emit'
import type { LhImagePreviewResolvedProps } from './types'

/**
 * ImagePreview 图片预览胶水层：share/core/image-preview 纯函数组合
 *
 * 对应 plus 的 packages/components/image-preview/src/index.vue。
 * 【uni-app 差异（登记）】本端为 **原生 API 薄壳**：
 *   - 三小程序端（微信 / 支付宝 / 抖音 …）与 H5 统一走 `uni.previewImage`
 *     （经 src/adapter/preview-image 适配层，红线 4）：原生预览页自带
 *     双指缩放与左右滑动切换，本端零手势实现；
 *   - 组件本身**不渲染遮罩 / 弹层**，只渲染 default slot 作为触发器包裹；
 *   - `open(index)` 归一下标后拉起原生预览，成功（不抛错）才回写
 *     modelValue 并抛 change；`close()` 无原生关闭 API 可靠调用
 *     （wx 端无 uni.closePreviewImage 等价物、H5 有但各端不一致且与原生
 *     预览页生命周期错位），统一只置 modelValue = -1 并抛 close，
 *     差异在文档登记；
 *   - `showIndex` / `swipeDuration` / `closeOnPressOverlay` / `showClose` /
 *     `minZoom` / `maxZoom` 为 API 面占位，本端不消费。
 *
 * 受控模型与 plus 同构：modelValue（-1/不传 = 关闭）→ current 单一来源；
 * 外部把 modelValue 写成有效下标会被视为「打开」（watcher 拉起原生预览），
 * 写成 -1 视为「关闭」；open / close 抛出的 update:modelValue 回写进来时
 * 与 current 相同，watcher 直接短路，不二次拉起原生预览。
 */
export { LH_IMAGE_PREVIEW_DEFAULTS } from '@lh-ui/share/core/image-preview'

export function useLhImagePreview(
  props: LhImagePreviewResolvedProps,
  emit: LhEmitFn<'update:modelValue' | 'change' | 'close'>,
) {
  /** 契约归一（图片过滤 + 默认值）在 core 纯逻辑中完成 */
  const resolved = computed(() => resolveImagePreviewProps(props))
  const images = computed(() => resolved.value.images)

  /**
   * 受控下标：v-model 优先同步；未绑定时（纯方法调用形态）由 open / close
   * 维护内部态，visible / 文案 / 无障碍全单一来源（与 plus 同口径）。
   */
  const current = ref(props.modelValue ?? LH_IMAGE_PREVIEW_CLOSED)
  const visible = computed(() => isPreviewOpen(current.value, images.value.length))

  // 图片列表收缩时止损：越界下标回退到末位，空列表自动回到关闭态（静默，不发射事件）
  watch(
    () => images.value.length,
    (total) => {
      if (total <= 0) {
        current.value = LH_IMAGE_PREVIEW_CLOSED
        return
      }
      if (current.value >= total) current.value = total - 1
    },
  )

  /**
   * 拉起原生预览（uni.previewImage 经适配层）。
   *
   * uni.previewImage 同步签名自身不抛错（失败由运行时内部兜底），仍按薄壳
   * 红线裹 try/catch：极端环境（H5 未注入 uni 对象等）下抛错时记 warn 并
   * 视作失败——不回写 modelValue、不抛 change。
   */
  function nativePreview(index: number): boolean {
    const urls = images.value
    if (urls.length === 0) return false
    try {
      previewLhImages({ urls, current: urls[index] })
      return true
    } catch (error) {
      console.warn('[lh-ui/uniapp] lh-image-preview 拉起原生预览失败', error)
      return false
    }
  }

  /** 打开预览（默认第 0 张；下标经 resolveImagePreviewIndex 归一） */
  function open(index = 0): void {
    const total = images.value.length
    if (total <= 0) return
    const next = resolveImagePreviewIndex(index, total, resolved.value.loop)
    if (!nativePreview(next)) return
    if (next === current.value) return
    current.value = next
    emit('update:modelValue', next)
    emit('change', next)
  }

  /**
   * 关闭预览：**无原生关闭 API**（wx 端无 uni.closePreviewImage 等价物，
   * 原生预览页由用户手势返回统一收口），只置 modelValue = -1 并抛 close。
   * 原生预览页的关闭动作（点击空白 / 返回键）平台不回调，属于登记的端
   * 差异：受控态需由使用方在合适时机主动 close() 或置 -1。
   */
  function close(): void {
    if (current.value === LH_IMAGE_PREVIEW_CLOSED) return
    current.value = LH_IMAGE_PREVIEW_CLOSED
    emit('update:modelValue', LH_IMAGE_PREVIEW_CLOSED)
    emit('close')
  }

  /**
   * 外部 modelValue 写入视为受控开关：有效下标 → 拉起原生预览并抛 change；
   * -1 → 走 close()。open / close 自身抛出的 update:modelValue 回写进来时
   * current 已是同值，watcher 短路，不会二次拉起原生预览。
   */
  watch(
    () => props.modelValue,
    (value) => {
      const next = value ?? LH_IMAGE_PREVIEW_CLOSED
      if (next === current.value) return
      if (next >= 0) {
        open(next)
      } else {
        close()
      }
    },
  )

  /**
   * 挂载即开启：与 plus 同口径（初始 modelValue 有效时弹层可见），
   * 薄壳端表现为拉起原生预览（只拉起、不补抛事件，modelValue 已是同值）。
   */
  onMounted(() => {
    if (current.value >= 0) nativePreview(current.value)
  })

  /** 根类名：lh-image-preview + 可见态修饰（薄壳不渲染遮罩，类名仅作状态标记） */
  const rootClasses = computed(() => getImagePreviewClassNames({ visible: visible.value }))
  /** sx 快速布局 */
  const sxStyle = computed(() => sxToStyle(props.sx ?? {}))
  /** 下标文案（如「1 / 5」；薄壳不渲染指示器，供作用域插槽消费） */
  const indexText = computed(() => getImagePreviewIndexText(current.value, images.value.length))
  /** 无障碍标签兜底：自定义优先，否则「图片预览 第 i / N 张」 */
  const ariaLabel = computed(() =>
    getImagePreviewAria(props.label, current.value, images.value.length),
  )

  return {
    current,
    images,
    visible,
    rootClasses,
    sxStyle,
    indexText,
    ariaLabel,
    open,
    close,
  }
}
