import { computed, getCurrentInstance, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  computeWatermarkTile,
  estimateWatermarkTextSize,
  getWatermarkAria,
  getWatermarkClassNames,
  layoutWatermarkCells,
  splitWatermarkLines,
} from '@lh-ui/share/core/watermark'
import { sxToStyle } from '@lh-ui/share/core/shared'
import { getLhRect } from '@/adapter/getRect'
import { LH_IS_H5 } from '@/adapter/platform'
import type { LhWatermarkCell } from './types'
import type { LhWatermarkResolvedProps } from './types'

/** 度量根节点尺寸（H5 同步 DOM；MP 异步 selectorQuery） */
async function measureRoot(
  rootEl: HTMLElement | null,
  scope: ReturnType<typeof getCurrentInstance>,
): Promise<{ width: number; height: number }> {
  if (LH_IS_H5 && rootEl) {
    const rect = rootEl.getBoundingClientRect()
    return { width: rect.width, height: rect.height }
  }
  try {
    const rect = (await getLhRect('.lh-watermark', {
      scope: scope?.proxy ?? null,
    })) as { width: number; height: number }
    return { width: rect.width ?? 0, height: rect.height ?? 0 }
  } catch {
    return { width: 0, height: 0 }
  }
}

/**
 * Watermark 胶水层：share/core/watermark 纯函数组合
 *
 * 对应 plus 的 packages/components/watermark/src/index.vue 的 <script setup>。
 * 【uni-app 差异】统一 CSS 网格平铺：容器尺寸 + tile → layoutWatermarkCells
 * 换算单元位置；容器尺寸经 H5 DOM / MP selectorQuery 度量，mounted 与
 * props 变化时重算。
 */
export function useLhWatermark(props: LhWatermarkResolvedProps) {
  const instance = getCurrentInstance()
  const cells = ref<LhWatermarkCell[]>([])

  const renderLayer = computed(
    () => !props.disabled && (Boolean(props.image) || splitWatermarkLines(props.content).length > 0),
  )
  const rootClasses = computed(() =>
    getWatermarkClassNames({ fullscreen: props.fullscreen, disabled: props.disabled }),
  )
  const sxStyle = computed(() => sxToStyle(props.sx ?? {}))
  const ariaLabel = computed(() => getWatermarkAria())

  const gapY = computed(() => props.gapY ?? props.gapX)
  const fontSize = computed(() => props.fontSize ?? 14)

  /** 单元 tile 尺寸（content 估算尺寸 + gap） */
  const tileSize = computed(() =>
    computeWatermarkTile({
      size: estimateWatermarkTextSize(splitWatermarkLines(props.content), fontSize.value),
      gapX: props.gapX,
      gapY: gapY.value,
    }),
  )

  /** 容器样式变量（旋转 / 不透明度 / 字号 / 颜色） */
  const layerStyle = computed<Record<string, string>>(() => ({
    opacity: String(props.opacity),
    'z-index': String(props.zIndex ?? 100),
    '--lh-watermark-rotate': `${props.rotate}deg`,
    '--lh-watermark-font-size': `${fontSize.value}px`,
    ...(props.fontColor ? { '--lh-watermark-color': props.fontColor } : {}),
  }))

  const lines = computed(() => splitWatermarkLines(props.content))

  /** 度量容器 → 网格单元（上限 60 单元防极端尺寸性能问题） */
  async function refreshCells(): Promise<void> {
    if (!renderLayer.value) {
      cells.value = []
      return
    }
    const rootEl = (instance?.proxy?.$el as HTMLElement | null) ?? null
    const { width, height } = await measureRoot(rootEl, instance)
    if (width <= 0 && height <= 0) {
      cells.value = []
      return
    }
    const positions = layoutWatermarkCells({
      width,
      height,
      tileWidth: tileSize.value.width,
      tileHeight: tileSize.value.height,
    }).slice(0, 60)
    cells.value = positions.map((p, i) => ({
      key: `cell-${i}-${p.x}-${p.y}`,
      cellStyle: `left:${p.x}px;top:${p.y}px;width:${tileSize.value.width}px;height:${tileSize.value.height}px;`,
    }))
  }

  onMounted(refreshCells)

  watch(
    () => [
      props.content,
      props.image,
      props.opacity,
      props.rotate,
      props.gapX,
      props.gapY,
      props.fontSize,
      props.fullscreen,
      props.disabled,
    ],
    refreshCells,
  )

  onBeforeUnmount(() => {
    cells.value = []
  })

  return {
    cells,
    renderLayer,
    rootClasses,
    sxStyle,
    ariaLabel,
    layerStyle,
    lines,
    tileSize,
    refreshCells,
  }
}
