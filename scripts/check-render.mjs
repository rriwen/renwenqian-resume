import assert from 'node:assert/strict'
import { existsSync, statSync } from 'node:fs'
import { resolve, sep } from 'node:path'
import { chromium } from 'playwright-core'
import { auditImages } from './check-images.mjs'

const dist = resolve(process.argv[2] || 'dist')
const { cards, routes } = await auditImages(dist)
const origin = 'http://localhost'
// Minimum visible images on first visit after scrolling. Intentional placeholders have no minimum.
const minimum = new Map([
  ['/project/dataagent', 2], ['/project/maas', 3], ['/project/agentops', 4],
  ['/project/text2sql', 5], ['/project/Memory', 3], ['/project/databaseops', 9],
  ['/project/datadevelop?editor=sql', 4], ['/project/datadevelop?editor=workflow', 5],
  ['/project/aidesignsystem', 3], ['/project/skills', 3],
])

async function launch() {
  if (process.env.CHROME_PATH) return chromium.launch({ executablePath: process.env.CHROME_PATH })
  if (process.platform !== 'linux') return chromium.launch({ channel: 'chrome' })
  const { default: binary } = await import('@sparticuz/chromium')
  return chromium.launch({ executablePath: await binary.executablePath(), args: binary.args })
}

// Serve only files from this build, with SPA fallback for page navigations, never for images.
async function inspect(page, path, errors) {
  await page.goto(origin + path, { waitUntil: 'domcontentloaded' })
  await page.locator('main h1').first().waitFor()
  await page.evaluate(async () => {
    document.querySelectorAll('details').forEach(section => { section.open = true })
    await document.fonts.ready
    // Exercise real IntersectionObservers, including galleries far below the fold.
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * 0.8) {
      scrollTo({ top: y, behavior: 'instant' })
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    }
  })
  const images = page.locator('main img')
  if (path === '/') {
    const previews = page.locator('.folio-features .folio-plate img')
    assert.equal(await previews.count(), cards.length, '首页项目卡片数量不符')
    for (const preview of await previews.all()) {
      await preview.evaluate(img => img.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }))
      await preview.evaluate(async img => {
        await img.decode()
        const fraction = await new Promise(resolve => {
          const observer = new IntersectionObserver(([entry]) => {
            observer.disconnect()
            resolve(entry.intersectionRatio)
          })
          observer.observe(img)
        })
        if (fraction < 0.95) throw new Error('首页卡片被遮挡或裁切 ' + img.src)
      })
    }
  }
  await page.waitForFunction(() => [...document.querySelectorAll('main img')].every(img =>
    !img.getClientRects().length || (img.complete && img.getAttribute('aria-busy') !== 'true')))
  const result = await images.evaluateAll(async elements => {
    const failed = []
    let displayed = 0
    for (const img of elements) {
      if (!img.getClientRects().length && !img.matches('.folio-features .folio-plate img')) continue
      const src = img.currentSrc || img.src
      try { await img.decode() } catch { failed.push('解码失败 ' + src); continue }
      const rect = img.getBoundingClientRect()
      if (!img.naturalWidth || !img.naturalHeight || rect.width < 1 || rect.height < 1 ||
          !img.checkVisibility({ opacityProperty: true, visibilityProperty: true })) failed.push('图片不可见 ' + src)
      else displayed++
    }
    return { displayed, failed }
  })
  errors.push(...result.failed)
  const expected = minimum.get(path) ?? 0
  if (result.displayed < expected) errors.push(`只显示了 ${result.displayed} 张图片，预期至少 ${expected} 张`)
  if (path === '/') {
    const actual = await page.locator('.folio-features .folio-plate img').evaluateAll(list => list.map(img => new URL(img.currentSrc).pathname))
    assert.deepEqual(actual, cards, '首页精选项目封面缺失或顺序不符')
  }
  if (await page.locator('main .media-load-error:visible').count()) errors.push('页面出现图片加载错误')
  if (errors.length) throw new Error([...new Set(errors)].join('\n'))
  return result.displayed
}

const browser = await launch()
try {
  const context = await browser.newContext({ reducedMotion: 'reduce', serviceWorkers: 'block' })
  for (const [width, height] of [[1440, 950], [390, 844]]) {
    const page = await context.newPage()
    await page.setViewportSize({ width, height })
    page.setDefaultTimeout(15000)
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.route('**/*', route => {
      const request = route.request()
      const url = new URL(request.url())
      if (url.origin !== origin) return route.abort()
      const name = decodeURIComponent(url.pathname)
      let file = resolve(dist, '.' + name)
      if (!file.startsWith(dist + sep) && file !== dist) return route.abort()
      if (existsSync(file) && statSync(file).isDirectory()) file = resolve(file, 'index.html')
      if (existsSync(file)) return route.fulfill({ path: file })
      if (request.isNavigationRequest()) return route.fulfill({ path: resolve(dist, 'index.html') })
      if (request.resourceType() === 'image') errors.push('缺少图片 ' + name)
      return route.fulfill({ status: 404 })
    })
    for (const path of ['/', '/about', ...routes]) {
      try {
        const count = await inspect(page, path, errors)
        console.log(`✓ ${width}px ${path} 显示 ${count} 张图片`)
      } catch (error) {
        throw new Error(`${width}px ${path} 检查失败 ${errors.join(' ')}\n${error.message}`, { cause: error })
      }
    }
    await page.close()
  }
} finally {
  await browser.close()
}
