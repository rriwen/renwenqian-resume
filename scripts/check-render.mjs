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
  ['/project/aidesignsystem', 4], ['/project/skills', 3],
])

async function launch() {
  if (process.env.CHROME_PATH) return chromium.launch({ executablePath: process.env.CHROME_PATH })
  if (process.platform !== 'linux') return chromium.launch({ channel: 'chrome' })
  const { default: binary } = await import('@sparticuz/chromium')
  return chromium.launch({ executablePath: await binary.executablePath(), args: binary.args })
}

async function checkLightAccents(page) {
  await page.getByRole('button', { name: '切换浅色模式' }).click()
  const card = page.locator('.lab-slide').first()
  await card.hover()
  const blue = await card.evaluate(el => getComputedStyle(el).backgroundColor)
  assert.notEqual(blue, 'rgba(0, 0, 0, 0)', 'AI-Lab 卡片悬停背景未显示')
  await page.getByRole('button', { name: '项目', exact: true }).click()
  const accents = await page.evaluate(() => ({
    logo: getComputedStyle(document.querySelector('.signature-diamond')).backgroundColor,
    title: getComputedStyle(document.querySelector('.folio-intro em')).backgroundColor,
    timeline: getComputedStyle(document.querySelector('.folio-about .about-career-entry'), '::before').backgroundColor,
    chart: getComputedStyle(document.querySelector('.agent-chart circle')).fill,
  }))
  for (const [label, color] of Object.entries(accents)) assert.equal(color, blue, label + ' 应使用 AI-Lab 悬停色')
  const icons = await page.locator('.project-link-icon svg').evaluateAll(nodes => nodes.map(el => getComputedStyle(el).fill))
  assert.ok(icons.length && icons.every(fill => fill.includes('#project-icon-ink')), '项目菜单图标应共用蓝色渐变')
  const stops = await page.locator('#project-icon-ink stop').evaluateAll(nodes => nodes.map(el => getComputedStyle(el).stopColor))
  assert.ok(stops.length >= 2 && stops[0] !== blue, '图标渐变需要独立的浅蓝色起点')
  assert.equal(stops.at(-1), blue, '图标渐变应以主题蓝收尾')
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: '切换深色模式' }).click()
}

// Serve only files from this build, with SPA fallback for page navigations, never for images.
async function inspect(page, path, errors) {
  await page.goto(origin + path, { waitUntil: 'domcontentloaded' })
  await page.locator('main h1').first().waitFor()
  if (path.startsWith('/project/')) {
    const { width, height } = page.viewportSize()
    const [summary, cover, body, pager, anchors] = await page.evaluate(() =>
      ['.project-summary', '.project-case-cover', '.project-body', '.project-pager', '.project-anchor-nav']
        .map(selector => document.querySelector(selector)?.getBoundingClientRect().toJSON()))
    assert.ok(Math.abs(cover.right - width) < 1 && body.top >= cover.bottom - 1, '封面应铺到右侧边缘，正文在其下方')
    if (path === '/project/aidesignsystem') {
      assert.equal(await page.locator('.project-case-cover img').getAttribute('src'), '/images/aidesignsystem-hero.jpg')
      assert.equal(await page.locator('.project-architecture').count(), 1, '设计系统架构图应只出现一次')
      assert.ok(await page.locator('.project-body #context .project-architecture').isVisible(), '设计系统架构图应位于项目背景正文中')
    }
    // The frame renders synchronously. Check its layers together before the shader starts.
    const frames = await page.evaluate(() => {
      const root = document.querySelector('.project-case-cover')
      const visible = el => !!el?.checkVisibility({ visibilityProperty: true }) && el.clientWidth > 0 && el.clientHeight > 0
      return [...root.querySelectorAll('.case-study-media')]
        .filter(el => !el.querySelector('.case-study-placeholder'))
        .map(el => ({
          layers: [...el.children].map(child => child.className),
          mesh: !!el.querySelector('.dbv-mesh-gradient'),
          ascii: visible(root.querySelector('.project-cover-ascii')),
          lights: visible(el.querySelector('.cover-browser-bar > .cover-browser-lights:only-child')),
          bar: el.querySelector('.cover-browser-bar')?.getBoundingClientRect().toJSON(),
        }))
    })
    if (path === '/project/dataagent') assert.equal(frames.length, 1, 'Data Agent 应显示一个项目封面')
    for (const { mesh, ascii, lights, bar, layers } of frames) {
      assert.ok(mesh, '项目封面缺少渐变层，当前图层：' + layers.join(', '))
      assert.ok(ascii, '项目封面应显示 ASCII 背景')
      assert.ok(lights, '封面浏览器头部应只显示三色圆点')
      assert.ok(bar && bar.y > cover.top && bar.y + bar.height < cover.bottom, '浏览器外框应完整显示在封面内')
      const sideInset = bar.x - cover.left
      assert.ok(Math.abs(sideInset - (cover.right - bar.x - bar.width)) < 1, '截图左右应等距')
      assert.ok(bar.y - cover.top < sideInset, '截图上方的留白应小于两侧')
      assert.ok(cover.height < cover.width / 2, '工具栏不应撑高封面')
    }
    if (width > 900) {
      assert.ok(summary.right <= cover.left && cover.left <= body.left, '项目信息与正文应分栏')
      if (anchors) {
        assert.ok(anchors.left >= cover.left && anchors.right < cover.left + cover.width / 2 &&
          anchors.bottom <= height && anchors.bottom > height * .8, '项目目录应在正文左下方')
      }
    } else {
      assert.ok(summary.bottom <= cover.top && cover.left === 0 && pager.top >= body.bottom, '窄屏应先展示信息和全宽封面，切换项目放在文末')
    }
  }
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
    assert.deepEqual(await page.locator('#selected .project-number').allTextContents(),
      ['[01]', '[02]', '[03]', '[04]', '[05]', '[06]'], '首页项目卡片与列表应使用方括号连续编号')
    const links = await page.locator('#selected a.showcase-card[href]').evaluateAll(
      entries => entries.map(link => link.getAttribute('href')))
    assert.deepEqual(links, ['/project/dataagent', '/project/aidesignsystem'])
    const [agent, design] = await page.locator('#selected .showcase-card').evaluateAll(
      elements => elements.map(el => el.getBoundingClientRect().toJSON()))
    const { width } = page.viewportSize()
    const contact = page.locator('#contact')
    assert.deepEqual(await contact.locator('.contact-method-label:visible').allTextContents(), ['邮件', '电话'])
    const info = await contact.locator('.folio-heading').boundingBox()
    const form = await contact.locator('form').boundingBox()
    if (width > 740) {
      assert.ok(info.x + info.width < form.x && form.width < width / 2, '联系信息在左，窄表单在右')
    } else {
      assert.ok(info.y + info.height <= form.y, '手机端表单位于联系方式下方')
    }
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
    if (width > 999) await checkLightAccents(page)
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
    assert.equal(await page.locator('.project-case-cover .case-study-media').evaluate(el => el.scrollTop), 0,
      '退出原型后封面顶部留白应保持不变')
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
