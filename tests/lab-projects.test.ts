import test from 'node:test'
import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom/server'
import { LabBooks } from '../frontend/src/components/lab/LabBooks'
import { TokenCalendar } from '../frontend/src/components/lab/TokenUsage'
import { LabTitle } from '../frontend/src/components/lab/LabTitle'
import { LabChoice } from '../frontend/src/components/lab/LabChoice'
import { LabProgress } from '../frontend/src/components/lab/LabProgress'
import { LabSlider } from '../frontend/src/components/lab/LabSlider'
import { handleChat } from '../api/chat'
import { labPath, labProjects, legacyLabPath } from '../frontend/src/data/playground'
import { buildSiteCorpus } from '../frontend/src/lib/siteCorpus'
import { calendarFile, parseUIDocument, samples } from '../frontend/src/components/lab/generativeModel'
import { LabResponseError, requestLabText } from '../frontend/src/components/lab/labAI'

test('AI Lab has twelve unique interactive experiments, with prompts last and shared Chinese context', () => {
  const section = buildSiteCorpus('zh').split('## AI Lab (/#lab)')[1].split('## 联系')[0]
  assert.equal(new Set(labProjects.map(p => p.id)).size, labProjects.length)
  assert.equal(labProjects.length, 12)
  assert.doesNotMatch(section, /设计走查|拖入一张界面截图/)
  assert.equal(labProjects[0].id, 'token')
  assert.equal(labProjects[0].title, 'Token 用量')
  assert.equal(labProjects[1].title, '生成式 UI')
  assert.equal(new Set(labProjects.map(p => p.title)).size, labProjects.length)
  assert.equal(labProjects[labProjects.length-1].id, 'prompts')
  for (const project of labProjects) {
    assert.ok(section.includes(project.title + '\n' + project.description))
    if ('details' in project) assert.ok(section.includes(project.details))
  }
  assert.doesNotMatch(section, /杭州三日漫游|访问趋势|一周体验计划|只有十分钟，怎么开始写一篇文章/)
})

test('the AI Lab grid lists six links with an inline Token calendar and five illustrations', () => {
  const html = renderToStaticMarkup(createElement(StaticRouter, {
    location: labPath(), children: createElement(LabBooks),
  }))
  const links = html.match(/<a\b[^>]*>.*?<\/a>/gs) ?? []
  const cards = [
    ['trace', 'Agent 执行可视化'], ['replay', 'Agent 对话回放'], ['canvas', '无限画布'],
    ['editor', '文本智能编辑'], ['dna', '设计 DNA 提取'],
    ['token', 'Token 用量'],
  ] as const
  assert.equal(links.length, cards.length)
  cards.forEach(([id, label], i) => {
    const project = labProjects.find(project => project.id === id)!
    assert.equal(project.title, label, id)
    assert.ok(links[i].includes(`href="${labPath(id)}"`), id)
    assert.ok(links[i].includes(`[0${i+1}]`), id)
    assert.ok(links[i].includes(`aria-label="${label}"`), id)
    assert.ok(links[i].includes(`class="lab-caption">${label}</span>`), id)
    assert.ok(links[i].includes(project.description), id)
    if (id === 'token') assert.doesNotMatch(links[i], /lab-illustration|<button/)
    else assert.match(links[i], /<svg class="lab-illustration"[^>]*>.*?<path\b/s, id)
  })
  assert.match(html, /token-usage/)
  assert.doesNotMatch(html, /<iframe|<dialog|lab-scale|lab-preview|lab-fold|lab-covers|lab-bar/)
})

test('the 2D calendar starts at the first recorded month of the latest year and keeps daily usage bands', () => {
  const html = renderToStaticMarkup(createElement(TokenCalendar, { usage:{ days:{
    '2023-12-31': { total:1000000 }, '2024-02-29': { total:10000000 }, '2024-03-01': { total:300000000 },
  } } }))
  assert.doesNotMatch(html, /token-readout|token-bands|token-day-label|token-month|token-origin|token-tooltip/)
  assert.match(html, /aria-label="2024-02-29 10,000,000 tokens"/)
  assert.match(html, /grid-column:29;grid-row:1/)
  assert.equal(html.match(/data-date=/g)?.length, 366 - 31)
  assert.equal(html.match(/tabindex="0"/gi)?.length, 1)
  assert.doesNotMatch(html, /2023-12-31|2024-01-|2024-02-30/)
  assert.match(html, /data-date="2024-02-01" data-band="-1"/)
  assert.match(html, /data-date="2024-02-28" data-band="-1"/)
  assert.match(html, /data-date="2024-02-29" data-band="1"/)
  assert.match(html, /data-date="2024-03-01" data-band="4"/)
})

test('old lab links resolve to home and only open known experiments', () => {
  assert.equal(legacyLabPath(''), '/#lab')
  assert.equal(legacyLabPath('#unknown'), '/#lab')
  for (const { id } of labProjects) {
    assert.equal(labPath(id), '/#lab/' + id)
    assert.equal(legacyLabPath('#' + id), labPath(id))
  }
})

test('only the Token usage dialog shows a logo and embedded titles stay plain', () => {
  for (const { id, title } of labProjects) {
    const props = { id: 'title', project: id, children: title }
    const plain = renderToStaticMarkup(createElement('h2', { id: props.id }, title))
    const html = renderToStaticMarkup(createElement(LabTitle, props))
    if (id === 'token') {
      assert.match(html, /<svg[^>]+aria-hidden="true"/)
      assert.equal(html.match(/<rect /g)?.length, 6)
      assert.equal(html.match(/#4196f5/g)?.length, 1)
      assert.ok(html.endsWith(title + '</h2>'))
    } else {
      assert.equal(html, plain, id)
    }
    assert.equal(renderToStaticMarkup(createElement(LabTitle, { ...props, embedded: true })), plain)
  }
})

test('lab sliders reflect their offset range and expose disabled and accessible values', () => {
  const markup = renderToStaticMarkup(createElement(LabSlider, {
    label: '模拟窗口大小', min: 64, max: 1024, step: 16, value: 256,
    valueText: '256 Token', disabled: true, onChange() {},
  }))
  assert.match(markup, /role="slider"/)
  assert.match(markup, /aria-valuetext="256 Token"/)
  assert.match(markup, /aria-disabled="true"/)
  assert.match(markup, /tabindex="-1"/i)
  assert.match(markup, /width:20%/)
  assert.match(markup, /left:20%/)
})

test('lab progress bars preserve unused capacity and constrain single spending shares', () => {
  const usage = renderToStaticMarkup(createElement(LabProgress, {
    label: '上下文用量', value: 96, max: 128, segments: [
      { name: '系统指令', value: 64, color: 'black' },
      { name: '当前输入', value: 32, color: 'blue' },
    ],
  }))
  assert.match(usage, /aria-valuenow="96"/)
  assert.match(usage, /width:50%.*width:25%/)
  for (const [value, expected] of [[-1, 0], [38.94, 38.94], [101, 100]]) {
    const html = renderToStaticMarkup(createElement(LabProgress, { label: '餐饮支出占比', value }))
    assert.ok(html.includes(`aria-valuenow="${expected}"`))
    assert.ok(html.includes(`width:${expected}%`))
  }
})

test('lab choices communicate selection independently of their visual check indicator', () => {
  for (const type of ['radio', 'checkbox'] as const) {
    for (const checked of [true, false]) {
      const html = renderToStaticMarkup(createElement(LabChoice, { type, checked, label: '选择轻薄款', onChange() {} }))
      assert.ok(html.includes(`role="${type}"`))
      assert.ok(html.includes(`aria-checked="${checked}"`))
      assert.ok(html.includes('aria-label="选择轻薄款"'))
    }
  }
})

test('Generative UI only accepts supported, bounded document shapes', () => {
  for (const { doc } of samples) assert.deepEqual(parseUIDocument(JSON.stringify(doc)), doc)
  const item = {label:'项目', value:'10:30', detail:'30'}
  const parse = (kind: string, value: string, count=1) => parseUIDocument(JSON.stringify({
    kind, title:'示例', items:Array(count).fill({...item,value}), script:'not rendered',
  }))
  const list = parse('list','文字')
  assert.ok(list.kind === 'list')
  assert.equal(list.items[0].value,'文字')
  assert.throws(() => parse('script',''))
  assert.throws(() => parse('spending','-99'))
  assert.throws(() => parse('meeting','24:30'))
  assert.throws(() => parse('trip','早上',13))
  assert.throws(() => parse('compare','',0))
})

test('calendar files use local input times, preserve duration and escape user text', () => {
  const data = calendarFile('评审\r\nATTENDEE:无', '2026-12-16','14:00',30)
  assert.ok(!data.includes('\nATTENDEE:'))
  const utc = (time: string) => new Date('2026-12-16T'+time).toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'
  assert.ok(data.includes('DTSTART:'+utc('14:00')))
  assert.ok(data.includes('DTEND:'+utc('14:30')))
})

test('lab transport sends only the current instruction and user input, streaming text without reasoning', async t => {
  const deltas: string[] = []
  t.mock.method(globalThis,'fetch',async (url: string, init: RequestInit) => {
    assert.equal(url,'/api/chat')
    assert.deepEqual(JSON.parse(String(init.body)),{
      labModel:'reasoner', stream:true, messages:[{role:'system',content:'指令'},{role:'user',content:'请求'}],
    })
    return new Response('data: {"choices":[{"delta":{"reasoning_content":"hidden"}}]}\n\ndata: {"choices":[{"delta":{"content":"文字"}}]}\n\ndata: [DONE]\n\n')
  })
  const result = await requestLabText({ system:'指令', prompt:'请求', model:'reasoner', signal:new AbortController().signal, onDelta:d => deltas.push(d) })
  assert.equal(result,'文字')
  assert.deepEqual(deltas,['文字'])
})

test('lab transport distinguishes empty and incomplete replies from failed requests', async t => {
  const request = () => requestLabText({
    system: '指令', prompt: '请求', signal: new AbortController().signal, requireComplete: true,
  })
  let response = new Response('data: [DONE]\n\n')
  t.mock.method(globalThis, 'fetch', async () => response)
  await assert.rejects(request(), error =>
    error instanceof LabResponseError && error.message === '模型没有返回内容，请重新生成。')

  response = new Response('data: {"choices":[{"delta":{"content":"未写完"}}]}\n\n')
  await assert.rejects(request(), error =>
    error instanceof LabResponseError && error.message === '回复不完整，请缩短选区或重试。')

  response = new Response(null, { status: 503 })
  await assert.rejects(request(), error =>
    error instanceof Error && !(error instanceof LabResponseError) && error.message === '暂时无法连接模型，请稍后重试。')
})

test('lab requests select one of two server-owned models and never change the portfolio default', async t => {
  const models: string[] = []
  t.mock.method(globalThis,'fetch',async (_url: string, init: RequestInit) => {
    const input = JSON.parse(String(init.body))
    models.push(input.model)
    return new Response('data: [DONE]\n\n')
  })
  for (const labModel of ['chat','reasoner',undefined,'arbitrary']) {
    const body = { labModel, messages:[{role:'system',content:'test'},{role:'user',content:'demo'}],stream:true }
    const res = Object.assign(new EventEmitter(), { statusCode:200, setHeader(){}, end(){}, flushHeaders(){}, write(){} })
    await handleChat({method:'POST',body} as unknown as IncomingMessage,res as unknown as ServerResponse,'test-key')
    assert.equal(res.statusCode,labModel==='arbitrary'?400:200)
  }
  assert.deepEqual(models,['deepseek-flash','deepseek-v4-pro','deepseek-chat'])
})
