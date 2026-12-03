/**
 * 依赖检查（报告型，配合 .github/workflows/dep-check.yml 每周执行）
 *
 * 【设计口径】
 * - @dcloudio 全家桶（15 个运行时包）在 package.json 里钉死同一构建号，
 *   按 npm dist-tags 的 `vue3` tag 取最新 alpha；任何一包落后即判定全家桶可升级
 *   （DCloud 全家桶必须整组同构建号升降，不能单包）。
 * - @lh-ui/share 是范围版本依赖，取 latest tag 比对主版本号。
 * - 只报告、不改任何文件；workflow 据此开 / 更新 issue。
 * - 退出码：有可升级项 = 1（供 workflow 判定是否开 issue）；无可升级 = 0；
 *   查询失败 = 2（网络 / registry 异常，不误报为有更新）。
 *
 * 用法：node scripts/dep-check.mjs [--json]
 *   --json 时输出 JSON（供机器消费），否则输出 markdown 报告到 stdout。
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

/** 随 alpha 全家桶联动的 @dcloudio 运行时包（package.json 里钉死版本） */
const DCLOUDIO_PACKAGES = [
  '@dcloudio/uni-app',
  '@dcloudio/uni-app-harmony',
  '@dcloudio/uni-app-plus',
  '@dcloudio/uni-components',
  '@dcloudio/uni-h5',
  '@dcloudio/uni-mp-weixin',
  '@dcloudio/uni-mp-alipay',
  '@dcloudio/uni-mp-toutiao',
  '@dcloudio/uni-mp-lark',
  '@dcloudio/uni-mp-qq',
  '@dcloudio/uni-mp-baidu',
  '@dcloudio/uni-mp-jd',
  '@dcloudio/uni-mp-kuaishou',
  '@dcloudio/uni-mp-xhs',
  '@dcloudio/uni-stat',
  '@dcloudio/vite-plugin-uni',
]

/** 范围版本依赖（取 latest 比对主版本） */
const RANGE_PACKAGES = ['@lh-ui/share']

const REGISTRY = 'https://registry.npmjs.org'

function readPackageJson() {
  return JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))
}

/** @param {string} pkg @returns {Promise<Record<string, string>>} */
async function fetchDistTags(pkg) {
  const res = await fetch(`${REGISTRY}/${pkg}`)
  if (!res.ok) {
    throw new Error(`registry 查询失败：${pkg}（HTTP ${res.status}）`)
  }
  const data = await res.json()
  return data['dist-tags'] ?? {}
}

async function check() {
  const pkg = readPackageJson()
  const all = { ...pkg.dependencies, ...pkg.devDependencies }
  const upgradable = []

  // @dcloudio 全家桶：任一包落后 vue3 tag 即整组可升级
  const currentSet = new Set(DCLOUDIO_PACKAGES.map((p) => all[p]).filter(Boolean))
  if (currentSet.size === 0) {
    throw new Error('package.json 未找到 @dcloudio 运行时包（脚手架迁移？）')
  }
  if (currentSet.size > 1) {
    throw new Error(
      `@dcloudio 全家桶版本不一致（整组必须同构建号）：${[...currentSet].join(', ')}`,
    )
  }
  const groupCurrent = [...currentSet][0]
  const tagsByPkg = new Map()
  const stale = []
  for (const p of DCLOUDIO_PACKAGES) {
    const tags = await fetchDistTags(p)
    tagsByPkg.set(p, tags)
    if (tags.vue3 && tags.vue3 !== groupCurrent) stale.push(p)
  }
  if (stale.length > 0) {
    const latest = stale
      .map((p) => tagsByPkg.get(p)?.vue3)
      .filter((v) => Boolean(v))[0]
    upgradable.push({ kind: 'dcloudio-group', current: groupCurrent, latest, stale })
  }

  // 范围版本：latest 主版本号与当前范围不同即落后
  for (const p of RANGE_PACKAGES) {
    const currentRange = all[p]
    if (!currentRange) continue
    const tags = await fetchDistTags(p)
    if (!tags.latest) continue
    const currentMajor = /^(\d+)/.exec(currentRange)?.[1]
    const latestMajor = /^(\d+)/.exec(tags.latest)?.[1]
    if (currentMajor && latestMajor && currentMajor !== latestMajor) {
      upgradable.push({ kind: 'range', pkg: p, currentRange, latest: tags.latest })
    }
  }

  return upgradable
}

/** @param {Array<Record<string, unknown>>} items @returns {string} */
function renderMarkdown(items) {
  if (items.length === 0) {
    return '## 依赖检查：全部最新 ✅\n\n所有 @dcloudio 全家桶包与 @lh-ui/share 均已在最新版本。'
  }
  const lines = ['## 依赖检查：可升级清单', '']
  for (const item of items) {
    if (item.kind === 'dcloudio-group') {
      lines.push(
        `### @dcloudio 全家桶（${item.stale.length}/${DCLOUDIO_PACKAGES.length} 包落后）`,
        '',
        `- 当前构建号：\`${item.current}\``,
        `- 最新构建号：\`${item.latest}\``,
        `- 落后包：${item.stale.map((p) => `\`${p}\``).join(', ')}`,
        '',
        '> ⚠️ 全家桶必须**整组同构建号**升降，不能单包升。升级步骤：',
        '> 1. 统一改 package.json 里 15 个 @dcloudio 包的版本号',
        '> 2. `pnpm install --no-frozen-lockfile`',
        '> 3. 全量回归：`pnpm lint && pnpm typecheck && pnpm test && pnpm build:assets && pnpm verify:wxss`',
        '> 4. 写 changeset（devDependencies 级，patch）',
        '',
      )
    } else {
      lines.push(
        `### ${item.pkg}（主版本落后）`,
        '',
        `- 当前范围：\`${item.currentRange}\``,
        `- latest：\`${item.latest}\``,
        '',
        '> 主版本跨越，升级需评估破坏性变更（share 的升级流程见 AGENTS.md「依赖形态」）。',
        '',
      )
    }
  }
  return lines.join('\n')
}

const asJson = process.argv.includes('--json')
try {
  const items = await check()
  if (asJson) {
    console.log(JSON.stringify({ upgradable: items, count: items.length }))
  } else {
    console.log(renderMarkdown(items))
  }
  process.exitCode = items.length > 0 ? 1 : 0
} catch (error) {
  const msg = error instanceof Error ? error.message : String(error)
  console.error(`[dep-check] ${msg}`)
  process.exitCode = 2
}
