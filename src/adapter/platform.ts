/**
 * 平台适配 —— 编译期条件编译（组件层只调本模块，不直接调 uni API）
 *
 * uni 的条件编译在构建期做代码裁剪：H5 段只在 H5 产物里保留，
 * 微信小程序段只在微信小程序产物里保留。用编译期常量而非运行时判断，
 * 是因为小程序包体积敏感，且部分 API 只在对应端存在（运行时判断会引入死代码 + 类型缺失）。
 *
 * 注意：本文件里的条件编译指令必须独占一行；注释正文中不要出现指令字面量，
 * 否则 uni 预处理器会把它当成指令，报「缺少配对的 endif」。
 *
 * 各端的 `isXxx` 都是编译期常量，可直接用于组件层的守卫（如 Dialog 的焦点圈只在 H5 启用） */

// 各端值由条件编译裁剪决定；包成 IIFE 是为了让 vue-tsc（不认条件编译注释）看到的是
// 单一声明，否则 if/else 两个分支的 const 会报「重复声明」
export const LH_IS_H5: boolean = (() => {
  // #ifdef H5
  return true
  // #endif
  // #ifndef H5
  return false
  // #endif
})()

export const LH_IS_MP_WEIXIN: boolean = (() => {
  // #ifdef MP-WEIXIN
  return true
  // #endif
  // #ifndef MP-WEIXIN
  return false
  // #endif
})()

export const LH_IS_MP_ALIPAY: boolean = (() => {
  // #ifdef MP-ALIPAY
  return true
  // #endif
  // #ifndef MP-ALIPAY
  return false
  // #endif
})()

export const LH_IS_MP_TOUTIAO: boolean = (() => {
  // #ifdef MP-TOUTIAO
  return true
  // #endif
  // #ifndef MP-TOUTIAO
  return false
  // #endif
})()

/**
 * 鸿蒙端（APP-HARMONY，M5.1 实验性加列）：编译到 HarmonyOS NEXT 的 app 通道。
 * 渲染层是 ArkWeb（WebView）而非 ArkTS 原生——CSS 兼容在所有端里最宽松。
 * root-portal 概念不适用（lh-root-portal 的条件编译自动落页内 fixed 分支），
 * 版本判断也不需要（getLhLibVersion 的兜底分支返回 null）。
 */
export const LH_IS_APP_HARMONY: boolean = (() => {
  // #ifdef APP-HARMONY
  return true
  // #endif
  // #ifndef APP-HARMONY
  return false
  // #endif
})()

/**
 * 飞书小程序（MP-LARK，M5.2 实验性加列）：TTSS / .ttml 体系与抖音同族，
 * 无 root-portal（lh-root-portal 自动落页内 fixed 分支，同抖音口径）。
 */
export const LH_IS_MP_LARK: boolean = (() => {
  // #ifdef MP-LARK
  return true
  // #endif
  // #ifndef MP-LARK
  return false
  // #endif
})()

/**
 * QQ 小程序（MP-QQ，M5.2 实验性加列）：QSS 官方称「兼容 WXSS」，
 * selectorQuery.in() 官方确认支持；无 root-portal（页内 fixed 分支）。
 */
export const LH_IS_MP_QQ: boolean = (() => {
  // #ifdef MP-QQ
  return true
  // #endif
  // #ifndef MP-QQ
  return false
  // #endif
})()

/**
 * 百度小程序（MP-BAIDU，M5.3 实验性加列）：swan / bcss 体系，
 * 无 root-portal（lh-root-portal 自动落页内 fixed 分支，同抖音口径）。
 */
export const LH_IS_MP_BAIDU: boolean = (() => {
  // #ifdef MP-BAIDU
  return true
  // #endif
  // #ifndef MP-BAIDU
  return false
  // #endif
})()

/**
 * 京东小程序（MP-JD，M5.3 实验性加列）：官方文档可达性差，
 * 一律按 WXSS 最严口径保守覆盖；无 root-portal（页内 fixed 分支）。
 */
export const LH_IS_MP_JD: boolean = (() => {
  // #ifdef MP-JD
  return true
  // #endif
  // #ifndef MP-JD
  return false
  // #endif
})()

/**
 * 快手小程序（MP-KUAISHOU，M5.3 实验性加列）：与抖音同属字节系小程序，
 * 无 root-portal（页内 fixed 分支，同抖音口径）。
 */
export const LH_IS_MP_KUAISHOU: boolean = (() => {
  // #ifdef MP-KUAISHOU
  return true
  // #endif
  // #ifndef MP-KUAISHOU
  return false
  // #endif
})()

/**
 * 小红书小程序（MP-XHS，M-w14 实验性加列）：文档可达性一般，按 WXSS 最严口径
 * 保守覆盖；root-portal 支持度未取证 → 不进白名单（弹层走页内 fixed 分支）。
 */
export const LH_IS_MP_XHS: boolean = (() => {
  // #ifdef MP-XHS
  return true
  // #endif
  // #ifndef MP-XHS
  return false
  // #endif
})()

/** 视口信息（与 LhDOMRectLike 的 viewport 入参同构，喂 computePosition 用） */
export interface LhViewport {
  top: number
  left: number
  width: number
  height: number
  right: number
  bottom: number
}

/**
 * 取视口尺寸，避开 uni.getSystemInfoSync 弃用链。
 * H5 直接读 window；小程序用 getWindowInfo（返回的 windowWidth/Height 单位是 px）。
 */
export function getLhWindowInfo(): LhViewport {
  // #ifdef H5
  {
    const width = window.innerWidth
    const height = window.innerHeight
    return { top: 0, left: 0, width, height, right: width, bottom: height }
  }
  // #endif

  // #ifndef H5
  {
    const info = uni.getWindowInfo()
    const width = info.windowWidth
    const height = info.windowHeight
    return { top: 0, left: 0, width, height, right: width, bottom: height }
  }
  // #endif
}

/**
 * 基础库版本号（root-portal 降级判断用）。
 * 微信 root-portal 需基础库 >= 2.25.2，支付宝 root-portal 同样有客户端版本门槛，
 * 低版本一律降级为页内 fixed。抖音不支持 root-portal，直接返回 null
 * （lh-root-portal 的条件编译分支本来就不为抖音渲染 root-portal 节点）。
 * 鸿蒙 root-portal 概念不适用（ArkWeb 渲染，页内 fixed 天然完整可用）；H5 走
 * teleport，均无版本判断需求。
 */
export function getLhLibVersion(): string | null {
  // #ifdef MP-WEIXIN
  return uni.getAppBaseInfo().SDKVersion ?? null
  // #endif

  // 支付宝的 getAppBaseInfo 不保证带 SDKVersion，兜底取系统信息
  // #ifdef MP-ALIPAY
  {
    const info = uni.getAppBaseInfo?.() as { SDKVersion?: string } | undefined
    return info?.SDKVersion ?? uni.getSystemInfoSync().SDKVersion ?? null
  }
  // #endif

  // 其他端（抖音无 root-portal / H5 走 teleport）无需版本判断
  // #ifndef MP-WEIXIN || MP-ALIPAY
  return null
  // #endif
}

/** 版本号比较（语义化数字段），供 getLhLibVersion 判断阈值 */
export function compareLhVersion(a: string, b: string): number {
  const pa = a.split('.').map((n) => Number.parseInt(n, 10) || 0)
  const pb = b.split('.').map((n) => Number.parseInt(n, 10) || 0)
  const len = Math.max(pa.length, pb.length)
  for (let i = 0; i < len; i += 1) {
    const va = pa[i] ?? 0
    const vb = pb[i] ?? 0
    if (va > vb) return 1
    if (va < vb) return -1
  }
  return 0
}

/** 微信 root-portal 最低基础库版本 */
export const LH_ROOT_PORTAL_MIN_VERSION = '2.25.2'

/** 当前端是否支持 root-portal（微信基础库达标时才支持） */
export function supportsLhRootPortal(): boolean {
  const version = getLhLibVersion()
  if (!version) return false
  return compareLhVersion(version, LH_ROOT_PORTAL_MIN_VERSION) >= 0
}
