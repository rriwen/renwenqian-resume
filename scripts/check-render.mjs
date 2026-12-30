import assert from 'node:assert/strict'
import { existsSync, statSync } from 'node:fs'
import { resolve, sep } from 'node:path'
import { chromium } from 'playwright-core'
import { auditImages } from './check-images.mjs'

const dist = resolve(process.argv[2] || 'dist')
const { routes } = await auditImages(dist)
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
    assert.equal(await page.locator('#showcase-title').textContent(), '我的项目')
    const links = await page.locator('#selected a.showcase-card[href]').evaluateAll(
      entries => entries.map(link => link.getAttribute('href')))
    assert.deepEqual(links, ['/project/dataagent', '/project/aidesignsystem'])
    const [agent, design] = await page.locator('#selected .showcase-card').evaluateAll(
      elements => elements.map(el => el.getBoundingClientRect().toJSON()))
    const { width } = page.viewportSize()
    if (width > 700) {
      assert.ok(Math.abs(agent.right - design.left) < 1 && Math.abs(agent.width - design.width) < 1,
        '项目区应为两张等宽卡片')
      assert.ok(agent.top === design.top && agent.bottom === design.bottom, '项目卡片上下未对齐')
    } else {
      // The two stacked cards share a divider, with no gap between them.
      assert.ok(agent.height > 0 && design.height > 0 && agent.bottom <= design.top &&
        agent.left === design.left && agent.right === design.right, '窄屏项目应等宽竖排且不重叠')
    }
    const cover = page.locator('#selected .agent-card .project-preview')
    await cover.scrollIntoViewIfNeeded()
    assert.ok(await cover.locator('.agent-chart').isVisible(), 'DataPilot 分时产量图未显示')
    assert.ok(await cover.locator('.agent-question').isVisible(), 'DataPilot 提问未显示')
    assert.equal(await cover.locator('iframe').count(), 0, '点击封面前不应加载完整工作区')
    assert.equal(await cover.locator('button').count(), 0, '封面不应拦截项目详情链接')
    assert.equal(await cover.evaluate(el => el.closest('a')?.pathname), '/project/dataagent')
    const rows = page.locator('#work .folio-row')
    assert.equal(await rows.count(), 4)
    for (const entry of await rows.all()) {
      assert.ok(!links.includes(await entry.getAttribute('href')), '精选项目不应重复出现在列表')
      const preview = entry.locator('img')
      assert.equal(await preview.count(), 1, '项目封面缺失')
      const row = preview.locator('..')
      await row.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
      await row.hover()
      assert.ok(await entry.locator('strong').isVisible(), '项目名称未显示')
      assert.ok(await entry.locator('.project-case-tag').first().isVisible(), '项目标签未显示')
      if (width <= 700 || width > 999) {
        assert.ok(await preview.isHidden(), '仅平板宽度应显示列表缩略图')
        continue
      }
      assert.ok(await preview.isVisible(), '平板宽度应显示列表缩略图')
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
  if (path === '/project/dataagent') {
    await page.getByRole('button', { name: '放大体验 Data Agent' }).click()
    const dialog = page.getByRole('dialog', { name: 'Data Agent 交互原型' })
    await dialog.locator('.is-interactive iframe').waitFor()
    await dialog.frameLocator('iframe').locator('.asset-panel-toggle').waitFor({ state: 'attached' })
    assert.equal(await dialog.frameLocator('iframe').locator('html').getAttribute('data-theme'),
      await page.locator('html').getAttribute('data-theme'), '原型主题与页面不符')
    await page.getByRole('button', { name: '退出交互' }).click()
    await dialog.waitFor({ state: 'hidden' })
  }
  await page.waitForFunction(() => [...document.querySelectorAll('main img')].every(img =>
    !img.getClientRects().length || (img.complete && img.getAttribute('aria-busy') !== 'true')))
  const result = await images.evaluateAll(async elements => {
    const failed = []
    let displayed = 0
    for (const img of elements) {
      if (!img.getClientRects().length) continue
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
  if (await page.locator('main .media-load-error:visible').count()) errors.push('页面出现图片加载错误')
  if (errors.length) throw new Error([...new Set(errors)].join('\n'))
  return result.displayed
}

const browser = await launch()
try {
  const context = await browser.newContext({ reducedMotion: 'reduce', serviceWorkers: 'block' })
  const allPages = ['/', '/about', ...routes]
  for (const [width, height, paths] of [[1440, 950, allPages], [768, 1024, ['/']], [390, 844, allPages]]) {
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
    for (const path of paths) {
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
