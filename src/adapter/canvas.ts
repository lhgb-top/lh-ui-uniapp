/**
 * canvas 2d 适配（getLhCanvas2d / getLhCanvasProbeColors）
 *
 * 统计图（lh-chart）需要真实 canvas 2d 上下文：H5 端组件根内是原生
 * `<canvas>` 元素，直接 querySelector 取节点、同步 getContext；MP 端
 * canvas[type=2d] 的上下文必须走 SelectorQuery 的 node 查询异步获取。
 * 两端统一产出 LhCanvasHandle（节点 + 缩放后的 ctx + CSS 逻辑尺寸），
 * 绘制层只消费标准 Canvas 2D API，跨端零分支。
 *
 * 【生命周期红线】createSelectorQuery 必须在组件 mounted（onReady）之后调用
 * —— 与 getRect.ts 同一约束，调用方在 composable 的 onMounted 里触发。
 *
 * 【主题探针】几何体里的 `var(--lh-chart-series-N)` token 字符串 canvas 画不了，
 * 需要解析成具体颜色：H5 走 getComputedStyle，MP 走 SelectorQuery computedStyle。
 * 解析失败的回退补全由组件 logic 层的 completeProbeColors 承接。
 */
import type { ComponentPublicInstance } from 'vue'

/** 最小 canvas 上下文形态（H5 原生 ctx 与 MP canvas-node ctx 共用；绘制层只用标准 2D API） */
export type LhCanvasCtx = Record<string, any>

/** 画布句柄（初始化产物；MP 端 canvas 节点带 requestAnimationFrame / cancelAnimationFrame） */
export interface LhCanvasHandle {
  /** 画布节点（H5 为真实 canvas 元素，MP 为 canvas 2d 节点） */
  canvas: any
  /** 已按 dpr 缩放的 2d 上下文 */
  ctx: LhCanvasCtx
  /** CSS 逻辑像素尺寸（布局与 hit-test 的坐标基准） */
  cssWidth: number
  cssHeight: number
  dpr: number
}

/** 设备像素比（H5 读 devicePixelRatio；MP 走 uni.getWindowInfo） */
export function getLhDevicePixelRatio(): number {
  // 条件编译按端裁剪（vue-tsc 由 IIFE 形态规避重复声明）
  // #ifdef H5
  {
    if (typeof window !== 'undefined' && window.devicePixelRatio) {
      return window.devicePixelRatio
    }
    return 1
  }
  // #endif

  // #ifndef H5
  try {
    const info =
      typeof uni.getWindowInfo === 'function' ? uni.getWindowInfo() : uni.getSystemInfoSync()
    return info.pixelRatio || 1
  } catch {
    return 1
  }
  // #endif
}

/**
 * 初始化 canvas 2d 上下文。
 *
 * @param selector 画布选择器（如 '#lh-chart-canvas'）
 * @param scope 组件实例 proxy（MP 端 SelectorQuery 的 in() 限定组件范围；H5 端取 $el 查询）
 * @returns Promise<LhCanvasHandle | null>：节点缺失 / getContext 返回 null（jsdom 无
 *   canvas 实现）时 resolve null，调用方告警并跳过绘制，不 reject 打破渲染链
 */
export function getLhCanvas2d(
  selector: string,
  scope?: ComponentPublicInstance | null,
): Promise<LhCanvasHandle | null> {
  // #ifdef H5
  {
    const root = (scope?.$el as HTMLElement | undefined) ?? document
    let canvas = root.querySelector(selector) as HTMLCanvasElement | null
    if (!canvas) return Promise.resolve(null)
    // uniapp H5 把 <canvas id> 编译为 UNI-CANVAS 包装元素（id/类名落在外层，
    // 内层才是真实 canvas）：命中非 canvas 节点时下钻取内层真实画布
    if (canvas.tagName !== 'CANVAS') {
      const inner = canvas.querySelector('canvas') as HTMLCanvasElement | null
      if (inner) canvas = inner
    }
    const cssWidth = canvas.clientWidth || canvas.offsetWidth
    const cssHeight = canvas.clientHeight || canvas.offsetHeight
    if (!cssWidth || !cssHeight) return Promise.resolve(null)
    const dpr = getLhDevicePixelRatio()
    canvas.width = Math.round(cssWidth * dpr)
    canvas.height = Math.round(cssHeight * dpr)
    const ctx = canvas.getContext('2d')
    if (!ctx) return Promise.resolve(null)
    ctx.scale(dpr, dpr)
    return Promise.resolve({ canvas, ctx: ctx as unknown as LhCanvasCtx, cssWidth, cssHeight, dpr })
  }
  // #endif

  // #ifndef H5
  return new Promise((resolve) => {
    try {
      const query = uni.createSelectorQuery()
      if (scope) query.in(scope)
      query
        .select(selector)
        .fields({ node: true, size: true }, (res: any) => {
          const node = (Array.isArray(res) ? res[0] : res) as
            | { node?: any; width?: number; height?: number }
            | undefined
          const canvas = node?.node
          if (!canvas || typeof canvas.getContext !== 'function' || node?.width == null) {
            resolve(null)
            return
          }
          const dpr = getLhDevicePixelRatio()
          canvas.width = node.width * dpr
          canvas.height = (node.height ?? 0) * dpr
          const ctx = canvas.getContext('2d')
          if (!ctx) {
            resolve(null)
            return
          }
          ctx.scale(dpr, dpr)
          resolve({
            canvas,
            ctx: ctx as unknown as LhCanvasCtx,
            cssWidth: node.width,
            cssHeight: node.height ?? 0,
            dpr,
          })
        })
        .exec()
    } catch {
      resolve(null)
    }
  })
  // #endif
}

/**
 * 主题探针：按 DOM 顺序读取探针视图（.lh-chart__probe）的计算颜色。
 * H5 走 getComputedStyle 同步解析；MP 走 SelectorQuery computedStyle（返回顺序
 * 与选择器命中顺序一致）。调用方把结果按下标与 LH_CHART_PROBE_TOKENS 对位
 * （探针视图顺序即 token 顺序），缺项不补——回退由组件层 completeProbeColors 承接。
 */
export function getLhCanvasProbeColors(
  probeSelector: string,
  scope?: ComponentPublicInstance | null,
): Promise<string[]> {
  // #ifdef H5
  {
    const root = (scope?.$el as HTMLElement | undefined) ?? document
    const nodes = Array.from(root.querySelectorAll(probeSelector)) as HTMLElement[]
    const colors: string[] = []
    for (const node of nodes) {
      try {
        const color = getComputedStyle(node).color
        colors.push(color || '')
      } catch {
        colors.push('')
      }
    }
    return Promise.resolve(colors)
  }
  // #endif

  // #ifndef H5
  return new Promise((resolve) => {
    try {
      const query = uni.createSelectorQuery()
      if (scope) query.in(scope)
      query
        .selectAll(probeSelector)
        .fields({ computedStyle: ['color'] }, (res: any) => {
          const nodes = (Array.isArray(res) ? res : [res]) as Array<Record<string, unknown>>
          resolve(nodes.map((item) => (typeof item?.color === 'string' ? item.color : '')))
        })
        .exec()
    } catch {
      resolve([])
    }
  })
  // #endif
}
