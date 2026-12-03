/**
 * 全端编译冒烟（集成测试，无需各端开发者工具）
 *
 * 【设计口径】
 * uni-app 交叉编译是纯本机 vite 工具链：`uni build -p <端>` 不需要任何端 IDE。
 * 本脚本把组件库在全端各编一次产物，既验「编得出」，也验「编得对」：
 *
 *   1. 构建退出码为 0（模板编译错误——如 v-bind 对象、aria 包未摊开——会直接挂构建）；
 *   2. 产物结构断言：端目录存在、平台入口文件齐（MP 端 app.json/app.js，
 *      鸿蒙端 manifest.json，H5 端 index.html）；
 *   3. app.json 的 pages 数组非空，且每个页面在产物里有对应模板文件
 *      （pages.json ↔ SFC ↔ easycom 链路完整，缺页会被这条抓住）；
 *   4. 产物模板 / 样式 / json 里不得残留条件编译指令字面量
 *      （预处理器漏剃会让 MP 端带着 H5-only 代码上线）。
 *
 * 真机 / 模拟器 UI 验证不在本脚本范围（需各端开发者工具，留给使用者，
 * 见 docs/guide/mp-regression.md）。
 *
 * 用法：node scripts/build-smoke.mjs [--only=mp-baidu,mp-jd] [--json]
 *   --only   只跑指定端（逗号分隔，端 id 见 TARGETS）
 *   --json   输出 JSON（供机器消费），否则输出 markdown 报告到 stdout
 * 退出码：任一端失败 = 1；全部通过 = 0。
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawn } from 'node:child_process'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const distDir = path.resolve(root, 'dist/build')

/** 单端构建超时（毫秒），超时即判失败并杀进程 */
const BUILD_TIMEOUT_MS = 8 * 60 * 1000

/** 扫残留条件编译指令时读取的产物扩展名（模板 / 样式 / json；.js 由预处理期剃除，跳过避免误报） */
const SCAN_EXTENSIONS = new Set([
  '.wxml',
  '.wxss',
  '.axml',
  '.acss',
  '.swan',
  '.bcss',
  '.ttml',
  '.ttss',
  '.qml',
  '.qss',
  '.jxml',
  '.jxss',
  '.kxml',
  '.xhsml',
  '.xhss',
  '.kss',
  '.json',
  '.css',
])

/**
 * 全端清单（与 manifest.json / package.json 脚本保持同步）
 * @typedef {{ id: string, label: string, arg: string | null, experimental: boolean, entries: string[] }} SmokeTarget
 * @type {SmokeTarget[]}
 */
const TARGETS = [
  { id: 'h5', label: 'H5', arg: null, experimental: false, entries: ['index.html'] },
  { id: 'mp-weixin', label: '微信小程序', arg: 'mp-weixin', experimental: false, entries: ['app.json', 'app.js'] },
  { id: 'mp-alipay', label: '支付宝小程序', arg: 'mp-alipay', experimental: true, entries: ['app.json', 'app.js'] },
  { id: 'mp-baidu', label: '百度小程序', arg: 'mp-baidu', experimental: true, entries: ['app.json', 'app.js'] },
  { id: 'mp-toutiao', label: '抖音小程序', arg: 'mp-toutiao', experimental: true, entries: ['app.json', 'app.js'] },
  { id: 'mp-lark', label: '飞书小程序', arg: 'mp-lark', experimental: true, entries: ['app.json', 'app.js'] },
  { id: 'mp-qq', label: 'QQ 小程序', arg: 'mp-qq', experimental: true, entries: ['app.json', 'app.js'] },
  { id: 'mp-jd', label: '京东小程序', arg: 'mp-jd', experimental: true, entries: ['app.json', 'app.js'] },
  { id: 'mp-kuaishou', label: '快手小程序', arg: 'mp-kuaishou', experimental: true, entries: ['app.json', 'app.js'] },
  { id: 'mp-xhs', label: '小红书小程序', arg: 'mp-xhs', experimental: true, entries: ['app.json', 'app.js'] },
  { id: 'app-harmony', label: '鸿蒙端', arg: 'app-harmony', experimental: true, entries: ['manifest.json'] },
]

/** 递归收集目录下全部文件（相对路径） @param {string} dir @returns {string[]} */
function listFiles(dir) {
  const out = []
  if (!fs.existsSync(dir)) return out
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) out.push(...listFiles(full))
    else out.push(full)
  }
  return out
}

/** 页面是否在产物里有对应文件（pages/index/index → pages/index/index.* 任一） @param {string} outDir @param {string} page @returns {boolean} */
function pageHasFiles(outDir, page) {
  const pageDir = path.dirname(path.join(outDir, page))
  const base = path.basename(page)
  if (!fs.existsSync(pageDir)) return false
  return fs.readdirSync(pageDir).some((f) => f === base || f.startsWith(`${base}.`))
}

/** 扫产物里的残留条件编译指令 @param {string} outDir @returns {{ file: string, line: number, text: string }[]} */
function scanDirectives(outDir) {
  const hits = []
  const re = /^\s*#(?:ifdef|ifndef|endif)\b/
  for (const file of listFiles(outDir)) {
    if (!SCAN_EXTENSIONS.has(path.extname(file).toLowerCase())) continue
    const text = fs.readFileSync(file, 'utf8')
    const lines = text.split('\n')
    for (let i = 0; i < lines.length; i += 1) {
      if (re.test(lines[i])) {
        hits.push({ file: path.relative(outDir, file), line: i + 1, text: lines[i].trim() })
      }
    }
  }
  return hits
}

/** 跑单端构建 @param {SmokeTarget} target @returns {Promise<{ ok: boolean, seconds: number, log: string }>} */
function runBuild(target) {
  const started = Date.now()
  const args = ['build']
  if (target.arg) args.push('-p', target.arg)
  // uni CLI 在 node_modules/.bin 里，不在 PATH 上，直接解析全路径
  const binBase = path.resolve(root, 'node_modules/.bin/uni')
  const cmd = process.platform === 'win32' ? `${binBase}.cmd` : binBase
  return new Promise((resolve) => {
    // Windows 下 spawn .cmd 必须 shell:true（Node 安全策略）；参数是固定的 build/-p，
    // 无注入面，shell 拼接的 DEP0190 警告可忽略
    const child = spawn(cmd, args, {
      cwd: root,
      shell: process.platform === 'win32',
      env: { ...process.env, FORCE_COLOR: '0' },
    })
    let chunk = ''
    const feed = (data) => {
      chunk += data.toString()
      if (chunk.length > 4000) chunk = chunk.slice(chunk.length - 4000)
    }
    child.stdout.on('data', feed)
    child.stderr.on('data', feed)
    const timer = setTimeout(() => {
      child.kill('SIGKILL')
      resolve({
        ok: false,
        seconds: Math.round((Date.now() - started) / 1000),
        log: `构建超时（${BUILD_TIMEOUT_MS / 1000}s）\n${chunk}`,
      })
    }, BUILD_TIMEOUT_MS)
    child.on('error', (err) => {
      clearTimeout(timer)
      resolve({ ok: false, seconds: Math.round((Date.now() - started) / 1000), log: `spawn 失败：${err.message}` })
    })
    child.on('close', (code) => {
      clearTimeout(timer)
      resolve({
        ok: code === 0,
        seconds: Math.round((Date.now() - started) / 1000),
        log: chunk,
      })
    })
  })
}

/** 单端断言 @param {SmokeTarget} target @returns {Promise<{ target: SmokeTarget, build: { ok: boolean, seconds: number, log: string }, problems: string[], checks: string[] }>} */
async function smokeOne(target) {
  const outDir = path.join(distDir, target.id)
  const build = await runBuild(target)
  /** @type {string[]} */
  const problems = []
  /** @type {string[]} */
  const checks = []
  if (!build.ok) {
    const tail = build.log.split('\n').filter((l) => l.trim()).slice(-12).join('\n')
    problems.push(`构建失败（退出码非 0），日志尾部：\n${tail}`)
    return { target, build, problems, checks }
  }
  checks.push(`构建通过（${build.seconds}s）`)
  if (!fs.existsSync(outDir)) {
    problems.push(`产物目录不存在：${path.relative(root, outDir)}`)
    return { target, build, problems, checks }
  }
  for (const entry of target.entries) {
    if (!fs.existsSync(path.join(outDir, entry))) {
      problems.push(`入口文件缺失：${entry}`)
    }
  }
  if (problems.length === 0) checks.push(`入口文件齐：${target.entries.join(' / ')}`)

  const appJsonPath = path.join(outDir, 'app.json')
  if (fs.existsSync(appJsonPath)) {
    /** @type {{ pages?: string[] }} */
    let appJson = {}
    try {
      appJson = JSON.parse(fs.readFileSync(appJsonPath, 'utf8'))
    } catch {
      problems.push('app.json 解析失败')
    }
    const pages = appJson.pages ?? []
    if (pages.length === 0) {
      problems.push('app.json 的 pages 为空')
    } else {
      checks.push(`pages 数 ${pages.length}`)
      const missing = pages.filter((p) => !pageHasFiles(outDir, p))
      if (missing.length > 0) problems.push(`页面无产物文件：${missing.slice(0, 5).join('，')}${missing.length > 5 ? ' 等' : ''}`)
    }
  }

  const directives = scanDirectives(outDir)
  if (directives.length > 0) {
    problems.push(
      `产物残留条件编译指令 ${directives.length} 处：` +
        directives
          .slice(0, 5)
          .map((h) => `${h.file}:${h.line}「${h.text}」`)
          .join('；'),
    )
  } else {
    checks.push('无残留条件编译指令')
  }

  return { target, build, problems, checks }
}

/** @param {{ target: SmokeTarget, build: { ok: boolean, seconds: number }, problems: string[], checks: string[] }[]} results @returns {string} */
function renderMarkdown(results) {
  const allOk = results.every((r) => r.problems.length === 0)
  const lines = [
    `## 全端编译冒烟：${allOk ? '全部通过 ✅' : '存在失败 ❌'}（${results.length} 端）`,
    '',
    '| 端 | 状态 | 耗时 | 断言 |',
    '| --- | --- | --- | --- |',
  ]
  for (const r of results) {
    const status = r.problems.length === 0 ? '✅' : '❌'
    const tag = r.target.experimental ? '🧪' : '✅'
    lines.push(`| ${tag} ${r.target.label} | ${status} | ${r.build.seconds}s | ${r.checks.join('；') || '—'} |`)
  }
  const failed = results.filter((r) => r.problems.length > 0)
  if (failed.length > 0) {
    lines.push('', '### 失败明细', '')
    for (const r of failed) {
      lines.push(`**${r.target.label}（${r.target.id}）**`, '')
      for (const p of r.problems) lines.push(`- ${p}`, '')
    }
  }
  return lines.join('\n')
}

const onlyArg = process.argv.find((a) => a.startsWith('--only='))
const asJson = process.argv.includes('--json')
const onlyIds = onlyArg ? onlyArg.slice('--only='.length).split(',').map((s) => s.trim()) : null
const targets = onlyIds ? TARGETS.filter((t) => onlyIds.includes(t.id)) : TARGETS
if (targets.length === 0) {
  console.error(`[smoke] 未知端 id：${onlyArg}（可用：${TARGETS.map((t) => t.id).join(', ')}）`)
  process.exit(2)
}

console.error(`[smoke] 开始全端编译冒烟：${targets.map((t) => t.id).join('、')}`)
const results = []
for (const target of targets) {
  console.error(`[smoke] 构建 ${target.label}（${target.id}）…`)
  results.push(await smokeOne(target))
}

if (asJson) {
  console.log(
    JSON.stringify({
      ok: results.every((r) => r.problems.length === 0),
      results: results.map((r) => ({
        id: r.target.id,
        label: r.target.label,
        experimental: r.target.experimental,
        buildOk: r.build.ok,
        seconds: r.build.seconds,
        problems: r.problems,
        checks: r.checks,
      })),
    }),
  )
} else {
  console.log(renderMarkdown(results))
}
process.exitCode = results.some((r) => r.problems.length > 0) ? 1 : 0
