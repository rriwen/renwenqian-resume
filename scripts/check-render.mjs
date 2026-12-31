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

async function checkMorningDashboard(page) {
  const board = page.locator('#narrative-exploration .datapilot-board-section').first()
  await board.scrollIntoViewIfNeeded()
  const preview = board.frameLocator('iframe[src$="#morning/selection"]')
  const tables = preview.locator('[data-table="selection"]')
  const table = tables.last()
  const graph = preview.locator('[data-plot="plan"] svg')
  const chart = preview.locator('[data-plot="shifts"] svg')
  const factory = ['12,000台', '11,640台', '97.00%', '-120台']
  const create = preview.locator('[data-act="mb:createBoard"]')
  const publish = preview.locator('[data-act="mb:review"]')
  const positionDemo = async block => {
    if (await preview.locator('.workspace').evaluate(el => getComputedStyle(el).flexDirection === 'column')) {
      await board.locator('iframe').evaluate((el, block) => el.scrollIntoView({ block, behavior: 'instant' }), block)
    }
  }
  await chart.waitFor()
  await positionDemo('start')
  async function checkNavigation(frame) {
    assert.ok(await frame.locator('.head [data-act="collapse"]').isVisible())
    assert.ok(await frame.locator('.rail [data-act="nav:0"]').isVisible())
    assert.equal(await frame.locator('.side:visible, .history:visible').count(), 0)
  }
  async function checkMetrics(frame, expected, title = '冰箱工厂晨会看板') {
    const dashboard = frame.locator('.appscroll .mb-dash')
    assert.equal(await dashboard.locator('h1').evaluate(el => el.firstChild.textContent), title)
    assert.equal(await dashboard.locator('[data-act="mb:reset"]').count(), 0)
    const values = await dashboard.locator('.metrics .kpi .kvalue').allInnerTexts()
    assert.deepEqual(values.map(value => value.replace(/\s+/g, '')), expected)
  }
  await checkNavigation(preview)
  const traces = preview.locator('.trace:not([open]) > summary')
  assert.deepEqual(await traces.allInnerTexts(), ['Worked 25s'])
  assert.deepEqual(await preview.locator('.mb-turn .bubble').allInnerTexts(), ['把昨天全厂的情况做成晨会看板。'])
  const summary = preview.locator('.mb-turn > p').first()
  assert.match(await summary.innerText(), /全厂达成率为 97\.0%.*120 台.*B 线夜班/)
  assert.equal(await preview.locator('.mb-trace-bar').count(), 0)
  assert.ok(await preview.locator('.composerFoot #prompt').isVisible())
  assert.equal(await board.getByRole('button', { name: /放大体验/ }).count(), 0)
  const selectAll = table.getByRole('checkbox', { name: '全选看板内容' })
  const choices = table.locator('tbody').getByRole('checkbox')
  const overview = table.getByRole('checkbox', { name: '全厂达成率' })
  const lines = table.getByRole('checkbox', { name: '各产线达成率对比' })
  const shifts = table.getByRole('checkbox', { name: 'B 线夜班异常明细' })
  const stop = table.getByRole('checkbox', { name: '设备停机影响' })
  const action = table.getByRole('checkbox', { name: '下一步行动' })
  const selected = () => choices.evaluateAll(boxes => boxes.map(box => box.checked))
  const recommended = [true, true, true, false, true]
  assert.deepEqual(await selected(), recommended)
  assert.ok(await selectAll.evaluate(box => box.indeterminate))
  assert.ok(await create.isEnabled())
  assert.equal(await preview.locator('.mb-choose').innerText(), '生成看板')
  assert.ok(await create.evaluate(el => Math.abs(el.getBoundingClientRect().left -
    el.closest('.mb-choose').previousElementSibling.getBoundingClientRect().left) < 1))
  assert.equal(await preview.locator('.compactCard').count(), 0)
  await checkMetrics(preview, factory, '冰箱工厂生产分析')
  assert.match(await graph.textContent(), /A线.*B线.*C线/)
  assert.match(await chart.textContent(), /白班.*夜班/)
  assert.equal(await preview.locator('.mb-missing tbody tr').count(), 4)
  const toolbar = preview.locator('.appTools')
  assert.doesNotMatch(await toolbar.innerText(), /分析结果|生成时间/)
  assert.equal(await toolbar.locator('.mb-draft').count(), 0)
  assert.equal(await toolbar.locator(':scope > :last-child').innerText(), '发布')
  await selectAll.click()
  assert.ok(await selectAll.isChecked())
  assert.deepEqual(await selected(), [true, true, true, true, true])
  await selectAll.press('Space')
  assert.deepEqual(await selected(), [false, false, false, false, false])
  assert.ok(await selectAll.evaluate(box => !box.checked && !box.indeterminate))
  assert.ok(await create.isDisabled())
  await checkMetrics(preview, factory, '冰箱工厂生产分析')
  assert.ok(await graph.isVisible() && await chart.isVisible())
  await selectAll.check()
  await table.getByText('缺少因果证据').click()
  assert.ok(await selectAll.evaluate(box => box.indeterminate))
  assert.deepEqual(await selected(), recommended)
  assert.deepEqual(await table.locator('th').allInnerTexts(), ['看板内容', '选择依据'])
  assert.match(await table.innerText(), /设备停机影响\s*缺少因果证据/)
  assert.equal(await table.locator('th button').count(), 0)
  for (const item of [traces, table, summary, create]) {
    assert.ok(await item.evaluate(el => {
      const rect = el.getBoundingClientRect()
      const log = el.closest('.log').getBoundingClientRect()
      return rect.top >= log.top - 1 && rect.bottom <= log.bottom + 1
    }), '首次展示应能看到待确认的勾选项和生成按钮')
  }
  async function requestSelection(text) {
    await preview.locator('#prompt').fill(text)
    await preview.locator('[data-act="send"]').click()
    await create.waitFor()
    assert.equal(await tables.locator('input').count(), 6, '只有最新清单可以勾选')
    assert.equal(await tables.first().locator('input').count(), 0)
  }
  async function confirmSelection() {
    const cells = table.locator('tbody td')
    const contents = await cells.allTextContents()
    await create.click()
    assert.equal(await tables.locator('input, button').count(), 0)
    assert.equal(await create.count(), 0)
    await preview.locator('.mb-turn:last-child .compactCard').waitFor()
    assert.deepEqual(await cells.allTextContents(), contents)
    assert.equal(await tables.locator('input, button').count(), 0)
    assert.equal(await create.count(), 0)
  }
  await positionDemo('center')
  await publish.click()
  assert.match(await preview.locator('.dialogBody').innerText(), /昨日生产分析/)
  await preview.locator('.dialogFoot [data-act="dismiss"]').click()
  assert.equal(await publish.innerText(), '发布')
  await publish.click()
  await preview.locator('.dialog [data-act="confirm"]').click()
  assert.equal(await publish.innerText(), '已发布')
  assert.ok(await publish.isDisabled())
  await positionDemo('start')
  await confirmSelection()
  await chart.waitFor()
  assert.match(await preview.locator('.mb-turn:last-child .bubble').innerText(), /全厂达成率.*下一步行动.*生成看板/s)
  assert.match(await preview.locator('.mb-turn:last-child > p').innerText(), /4 项内容.*生成看板草稿/)
  assert.deepEqual(await preview.locator('.appTools button').evaluateAll(nodes =>
    nodes.map(el => el.dataset.act.split(':')[0])), ['addToChat', 'refresh', 'mb', 'share', 'appmenu', 'mb'])
  assert.equal(await preview.locator('.viewerActions > :first-child').innerText(), '草稿')
  assert.doesNotMatch(await toolbar.innerText(), /生成时间/)
  assert.equal(await preview.locator('.appTools > :last-child').innerText(), '发布')
  await checkMetrics(preview, factory)
  const nextAction = preview.locator('.mb-next-action')
  const note = preview.locator('.mb-note')
  const details = preview.locator('.mb-missing')
  assert.deepEqual(await preview.locator('.mb-chartbox h4 span').allInnerTexts(),
    ['各产线达成率对比', 'B 线白班与夜班缺口对比'])
  assert.match(await graph.textContent(), /A线.*B线.*C线/)
  const readings = preview.locator('.mb-chartbox p')
  assert.match(await readings.first().innerText(), /B 线达成率 87\.5%.*10\.5 个百分点/)
  assert.match(await readings.last().innerText(), /白班差 140 台.*夜班差 280 台.*66\.7%/)
  assert.ok(await readings.last().evaluate(el =>
    el.clientHeight <= Math.ceil(parseFloat(getComputedStyle(el).lineHeight)) && el.scrollWidth <= el.clientWidth
  ), '班次缺口解读应完整显示在一行内')
  const chatSize = await preview.locator('.mb-turn > p').first().evaluate(p => getComputedStyle(p).fontSize)
  assert.deepEqual(await readings.evaluateAll(nodes => nodes.map(p => getComputedStyle(p).fontSize)), [chatSize, chatSize])
  assert.match(await nextAction.innerText(), /下一步行动[\s\S]*B 线夜班的分时产量/)
  assert.equal(await note.isVisible(), false)
  for (const item of [traces.last(), preview.locator('.compactCard'), graph, chart]) {
    assert.ok(await item.evaluate(el => {
      const bounds = el.getBoundingClientRect()
      const pane = el.closest('.log, .appscroll').getBoundingClientRect()
      return bounds.width > 0 && bounds.height > 0 && bounds.top >= pane.top - 1 && bounds.bottom <= pane.bottom + 1
    }), '生成后应完整展示看板生成记录、看板入口和两张图')
  }
  await positionDemo('start')
  await requestSelection('添加设备停机影响')
  assert.ok(await stop.isChecked())
  assert.equal(await note.isVisible(), false)
  await confirmSelection()
  assert.match(await note.innerText(), /待核实[\s\S]*B-07 停机 42 分钟/)
  assert.ok(await nextAction.evaluate(el => {
    const dashboard = el.closest('.mb-dash')
    return el === dashboard.lastElementChild &&
      el.getBoundingClientRect().top >= dashboard.querySelector('.mb-missing').getBoundingClientRect().bottom
  }), '下一步行动应位于看板最下方，在明细表之后')
  await requestSelection('去掉各产线达成率对比')
  assert.equal(await lines.isChecked(), false)
  await confirmSelection()
  assert.equal(await graph.isVisible(), false)
  assert.ok(await chart.isVisible())
  await requestSelection('去掉夜班异常明细')
  assert.equal(await shifts.isChecked(), false)
  await confirmSelection()
  assert.equal(await details.isVisible(), false)
  assert.equal(await chart.isVisible(), false)
  await requestSelection('去掉下一步行动')
  assert.equal(await action.isChecked(), false)
  await confirmSelection()
  assert.equal(await nextAction.isVisible(), false)
  await requestSelection('去掉全厂达成率')
  assert.equal(await overview.isChecked(), false)
  await confirmSelection()
  assert.equal(await preview.locator('.metrics').isVisible(), false)
  await requestSelection('移除停机记录')
  assert.ok(await create.isDisabled())
  assert.ok(await note.isVisible())
  for (const box of [overview, lines, shifts, action, stop]) await box.check()
  await confirmSelection()
  assert.ok(await chart.isVisible() && await graph.isVisible())
  assert.ok(await nextAction.isVisible())
  assert.match(await details.innerText(), /白班.*-140[\s\S]*夜班.*-280/)
  await positionDemo('center')
  await preview.locator('.appTools .appMore').click()
  await preview.locator('.pop [data-act^="publish:"]').click()
  await preview.locator('.dialogFoot [data-act="dismiss"]').click()
  assert.equal(await publish.innerText(), '发布')
  await publish.click()
  assert.match(await preview.locator('.dialogBody').innerText(), /设备停机影响（待核实）/)
  await preview.locator('.dialog [data-act="confirm"]').click()
  assert.equal(await publish.innerText(), '已发布')
  await positionDemo('start')
  await requestSelection('移除停机记录')
  assert.equal(await publish.innerText(), '已发布')
  await confirmSelection()
  assert.equal(await preview.locator('.mb-draft').innerText(), '有未发布修改')
  assert.equal(await publish.innerText(), '发布')
  assert.equal(await note.isVisible(), false)
  await positionDemo('center')
  await preview.locator('[data-act="mb:lines"]').click()
  await preview.locator('[data-act="mb:line:1"]').click()
  await checkMetrics(preview, ['4,000台', '3,500台', '87.50%', '-420台'])
  assert.doesNotMatch(await graph.textContent(), /A线|C线/)
  await preview.locator('.mb-dash h1').click()
  await preview.locator('.mb-filters [data-remove="B线"]').click()
  await checkMetrics(preview, factory)
  const toggle = preview.locator('.head [data-act="collapse"]')
  await toggle.click()
  await preview.locator('.side .history').first().waitFor()
  await toggle.click()
  await checkNavigation(preview)
  await preview.locator('.tab.on [data-act^="closeApp:"]').click()
  const trace = preview.locator('.mb-turn:has([data-table="selection"]) .trace').first()
  const button = trace.locator(':scope > summary')
  assert.equal(await trace.getAttribute('open'), null)
  await button.click()
  await trace.locator('.toolslist > summary').first().click()
  for (const [tool, detail] of [
    ['汇总合格入库量', /11,640 台/],
    ['核对班次缺口', /夜班差 280 台/],
  ]) {
    await trace.getByRole('button', { name: new RegExp(tool) }).click()
    assert.match(await preview.locator('.dialogBody').innerText(), detail)
    await preview.locator('.dialog [data-act="dismiss"]').click()
  }
  await button.click()
  assert.equal(await trace.locator('.toolslist').first().isVisible(), false)
  await requestSelection('添加设备停机影响')
  await confirmSelection()
  await note.waitFor()
  await requestSelection('移除停机记录')
  assert.equal(await stop.isChecked(), false)
  await confirmSelection()
  assert.equal(await note.isVisible(), false)
  await positionDemo('center')
  await preview.locator('[data-act="mb:dates"]').click()
  await preview.locator('[data-act="mb:clear"]').click()
  assert.equal(await details.locator('tbody tr').count(), 4)
  await checkMetrics(preview, ['12,000台', '11,940台', '99.50%', '180台'])
  assert.match(await readings.last().innerText(), /白班超出目标 20 台，夜班刚好达标/)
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
    assert.ok(Math.abs(cover.height - cover.width * .47) < 1, '项目首屏封面高度应统一')
    const groups = page.locator('.project-summary .project-facts > div')
    assert.equal(await groups.count(), 3, '项目摘要应分三段')
    assert.ok(await groups.evaluateAll(items => items.every(group => {
      const lines = [...group.querySelectorAll('dd > ul > li')]
      return group.querySelector('dt')?.textContent.trim() && lines.length &&
        lines.every(line => line.textContent.trim() && getComputedStyle(line).listStyleType === 'disc')
    })), '摘要每段均应有标题与圆点列表')
    if (path === '/project/aidesignsystem') {
      assert.equal(await page.locator('.project-case-cover img').getAttribute('src'), '/images/aidesignsystem-hero.jpg')
      assert.equal(await page.locator('.project-architecture').count(), 1, '设计系统架构图应只出现一次')
      assert.ok(await page.locator('.project-body #context .project-architecture').isVisible(), '设计系统架构图应位于项目背景正文中')
    }
    if (path.startsWith('/project/datadevelop')) {
      const query = page.locator('.project-case-cover .sql-cover-query')
      await query.waitFor()
      const sample = await query.textContent()
      assert.match(sample, /SELECT[\s\S]*JOIN[\s\S]*GROUP BY[\s\S]*ORDER BY/)
      assert.ok(await query.evaluate(el => el.scrollHeight <= el.clientHeight && el.scrollWidth <= el.clientWidth),
        'SQL 示例不应截断')
      await page.locator('.project-case-cover .sql-cover-trigger').click()
      const expanded = page.getByRole('dialog').locator('.sql-cover-query')
      await expanded.waitFor()
      assert.equal(await expanded.textContent(), sample, '全屏预览应保留封面 SQL')
      await page.keyboard.press('Escape')
      await expanded.waitFor({ state: 'hidden' })
    }
    // The frame renders synchronously. Check its layers together before the shader starts.
    const frames = await page.evaluate(() => {
      const root = document.querySelector('.project-case-cover')
      const visible = el => !!el?.checkVisibility({ visibilityProperty: true }) && el.clientWidth > 0 && el.clientHeight > 0
      return [...root.querySelectorAll('.case-study-media')]
        .map(el => ({
          layers: [...el.children].map(child => child.className),
          mesh: !!el.querySelector('.dbv-mesh-gradient'),
          ascii: visible(root.querySelector('.project-cover-ascii')),
          lights: visible(el.querySelector('.cover-browser-bar > .cover-browser-lights:only-child')),
          bar: el.querySelector('.cover-browser-bar')?.getBoundingClientRect().toJSON(),
        }))
    })
    assert.equal(frames.length, 1, '每个项目应显示一个首屏封面')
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
      const navBottom = await page.locator('.folio-nav').evaluate(el => el.getBoundingClientRect().bottom)
      assert.ok(cover.top - navBottom >= 8, '导航栏和项目封面之间应保留间距')
      const sidebar = await page.locator('.project-sidebar').boundingBox()
      assert.ok(Math.abs(frames[0].bar.y - sidebar.y) < 1, '项目封面窗口顶部应与左侧卡片对齐')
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
    assert.ok(await page.locator('#selected .project-info p').evaluateAll(leads =>
      leads.every(lead => lead.scrollWidth <= lead.clientWidth && lead.scrollHeight <= lead.clientHeight)),
      '精选项目摘要应完整显示')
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
    const productLink = page.locator('.project-title-row').getByRole('link', { name: '查看产品' })
    assert.equal(await productLink.textContent(), '')
    assert.ok(await productLink.locator('svg').isVisible(), 'DataPilot 产品链接应显示外跳图标')
    assert.equal(await productLink.getAttribute('href'), 'https://en.oceanbase.com/product/datapilot')
    assert.equal(await productLink.getAttribute('target'), '_blank')
    assert.ok(await productLink.evaluate(el =>
      Math.abs(el.getBoundingClientRect().right - el.parentElement.getBoundingClientRect().right) < 1
    ), '产品链接应靠标题行右侧对齐')
    const arrowColor = () => productLink.locator('svg').evaluate(el => getComputedStyle(el).color)
    const idleColor = await arrowColor()
    await productLink.hover()
    assert.equal(await arrowColor(), idleColor, '悬停时应保持产品箭头的原色')
    assert.equal(await productLink.evaluate(el => getComputedStyle(el, '::after').content), '"查看产品"')
    const cover = page.locator('.project-case-cover')
    const preview = cover.locator('.case-study-prototype iframe')
    const demoUrl = '/prototype/datapilot/DataPilot.html#report'
    assert.equal(await preview.getAttribute('src'), demoUrl)
    const workspace = preview.contentFrame()
    await workspace.getByPlaceholder('Describe the report you want to create').waitFor()
    assert.equal(await workspace.locator('.history').count(), 5, '封面应只显示五条模拟对话')
    const inputBottom = await preview.evaluate(frame => {
      const rect = frame.getBoundingClientRect()
      const input = frame.contentDocument.querySelector('.compose').getBoundingClientRect()
      return rect.top + input.bottom * rect.height / frame.clientHeight
    })
    const fadeTop = await cover.evaluate(el =>
      el.getBoundingClientRect().bottom - parseFloat(getComputedStyle(el, '::after').height))
    assert.ok(inputBottom <= fadeTop, '封面渐隐不应遮挡 DataPilot 输入框')
    await page.getByRole('button', { name: '放大体验 Data Agent' }).click()
    const dialog = page.getByRole('dialog', { name: 'Data Agent 交互原型' })
    assert.equal(await dialog.locator('.is-interactive iframe').getAttribute('src'), demoUrl)
    const demo = dialog.frameLocator('iframe')
    await demo.getByPlaceholder('Describe the report you want to create').waitFor()
    assert.ok(await demo.locator('.brand .clip').evaluate(el => el.scrollWidth <= el.clientWidth), '原型标题应完整展示')
    assert.equal(await demo.locator('.welcome .examples button').count(), 3)
    const dashboard = demo.getByRole('button', { name: 'Dashboard', exact: true })
    await dashboard.click()
    assert.equal(await dashboard.getAttribute('aria-pressed'), 'true', 'DataPilot 应可切换到 Dashboard')
    await page.getByRole('button', { name: '退出交互' }).click()
    await dialog.waitFor({ state: 'hidden' })
    assert.equal(await page.locator('.project-case-cover .case-study-media').evaluate(el => el.scrollTop), 0,
      '退出原型后封面顶部留白应保持不变')
    const layout = page.locator('#narrative-workspace .datapilot-layout-decision')
    await layout.scrollIntoViewIfNeeded()
    assert.deepEqual(await layout.locator('.datapilot-layout-labels strong').allTextContents(), ['导航区', '对话区', '成果区'])
    const planningFrame = layout.locator('.case-study-prototype iframe')
    const planning = planningFrame.contentFrame()
    if (page.viewportSize().width > 999) {
      // Simulate an offscreen frame booting before it receives its desktop dimensions.
      await planning.locator('.appview .report').waitFor()
      const originalWidth = await planningFrame.evaluate(async frame => {
        const original = frame.style.width
        frame.style.width = '300px'
        const loaded = new Promise(resolve => frame.addEventListener('load', resolve, { once: true }))
        frame.contentWindow.location.reload()
        await loaded
        return original
      })
      await planning.locator('.appview .report').waitFor({ state: 'attached' })
      await planningFrame.evaluate((frame, value) => { frame.style.width = value }, originalWidth)
    }
    await planning.locator('.history.active').waitFor()
    assert.equal(await planning.locator('.history').count(), 6, '多栏预览应保留当前会话和五条历史会话')
    await page.waitForFunction(frame => {
      const log = frame.contentDocument.querySelector('.chat .log')
      const request = log?.querySelector('.builder')
      return request && request.getBoundingClientRect().top < log.getBoundingClientRect().bottom
    }, await planningFrame.elementHandle())
    for (const title of ['.history.active .clip', '.chat > .bar .title']) {
      assert.ok(await planning.locator(title).evaluate(el =>
        getComputedStyle(el).whiteSpace === 'nowrap' && getComputedStyle(el).textOverflow === 'ellipsis'
      ), '会话列表与对话区标题应单行显示，超长时省略')
    }
    assert.equal(await planning.locator('.appview .report h1').innerText(), 'Vehicle Demand vs. Capacity')
    await layout.getByRole('button', { name: '放大体验 整车需求与装配产能分析' }).click()
    const workbench = layout.frameLocator('dialog iframe')
    const report = workbench.locator('.appview')
    await report.getByRole('button', { name: /^Close Vehicle Demand/ }).click()
    await report.waitFor({ state: 'hidden' })
    await workbench.locator('.chat .artifactCard .cover').click()
    await report.getByRole('button', { name: 'Demand +10%' }).click()
    assert.match(await report.locator('.report h2 + p').first().innerText(), /30,800.*28,000.*2,800/)
    await report.getByRole('button', { name: 'More Actions' }).click()
    await workbench.getByRole('menuitem', { name: 'Edit report' }).click()
    await report.getByRole('button', { name: 'Save changes' }).waitFor()
    await layout.getByRole('button', { name: '退出交互' }).click()
    // Closing the dialog returns through history before React unmounts the demo.
    await layout.locator('dialog iframe').waitFor({ state: 'detached' })
    await preview.contentFrame().locator('.welcome').waitFor()
    await checkMorningDashboard(page)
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
  if (path === '/project/datadevelop?editor=workflow' || path === '/project/dataagent') {
    const name = path.endsWith('workflow') ? /放大查看任务流编辑器/ : /放大查看报告修改进度与变更对照/
    await page.getByRole('button', { name }).click()
    const viewer = page.getByRole('dialog')
    await viewer.getByRole('button', { name: '放大查看', exact: true }).click()
    const area = viewer.getByRole('region', { name: /放大图片/ })
    await area.locator('iframe').waitFor()
    assert.ok(await area.evaluate(el => el.scrollWidth > el.clientWidth), '放大后应能平移查看演示')
    await page.keyboard.press('Escape')
    await viewer.waitFor({ state: 'hidden' })
  }
  if (path === '/project/databaseops' && page.viewportSize().width === 390) {
    for (const action of ['预览创建流程', '预览对象选择', '预览迁移流程原型']) {
      await page.getByRole('button', { name: action }).click()
      const viewer = page.getByRole('dialog')
      await viewer.locator('img').evaluate(image => image.decode())
      const link = viewer.getByRole('link', { name: /建议电脑查看/ })
      assert.equal(new URL(await link.getAttribute('href')).hostname, 'oah5w3.axshare.com')
      await page.keyboard.press('Escape')
      await viewer.waitFor({ state: 'hidden' })
    }
  }
  if (path === '/project/maas') {
    const next = page.locator('.project-pager a[rel="next"]')
    await next.scrollIntoViewIfNeeded()
    const previousTop = await page.evaluate(() => window.scrollY)
    assert.ok(previousTop > 0)
    await next.click()
    await page.getByRole('heading', { name: 'Text2SQL', level: 1 }).waitFor()
    await page.goBack()
    await page.waitForFunction(top => location.pathname === '/project/maas' && Math.abs(window.scrollY - top) <= 1, previousTop)
  }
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
    // Vercel renders the WebGL backgrounds and embedded demos in software.
    page.setDefaultTimeout(process.env.VERCEL ? 60_000 : 15_000)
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
