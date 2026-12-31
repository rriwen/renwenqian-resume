import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { DesignGenerationDemo } from '../frontend/src/components/project/DesignGenerationDemo'
import { ProjectArchitecture } from '../frontend/src/components/project/ProjectArchitecture'
import { DesignMappingDemo } from '../frontend/src/components/project/DesignMappingDemo'
import { DesignRuleDemo } from '../frontend/src/components/project/DesignRuleDemo'
import { DesignEngineeringFigures } from '../frontend/src/components/project/DesignEngineeringFigures'
import { DesignFeedbackLoop, DesignWorkflowComparison } from '../frontend/src/components/project/DesignWorkflowFigures'
import { getAdjacentProjects, getProjectBySlug, getProjectGroups, getProjectTitle, projectCategories, projects } from '../frontend/src/data/projects'
import { DATABASE_OPS_PROTOTYPE_URL, getProjectDetail, type ProjectGalleryItem } from '../frontend/src/data/projectDetails'
import { getProjectAnchors } from '../frontend/src/data/projectAnchors'
import { DATA_PILOT_DEMO_URL, DATA_PILOT_VISIBLE_PARTS, getDataPilotContent } from '../frontend/src/data/projects/dataPilot'
import { dataAgentRuleExample, designCliCommands, generationExample } from '../frontend/src/data/projects/designEngineering'
import { maasBoards, maasCover, maasDesignDecisions, maasFlow, maasJourney, maasModelPerformance } from '../frontend/src/data/projects/maas'
import { getDatabaseOpsFunnel, getFunnelStageMetrics } from '../frontend/src/data/projects/databaseOps'
import { translations } from '../frontend/src/i18n/translations'
import { interviewSystemPrompts } from '../frontend/src/lib/chat/interviewPrompt'
import { getChatProjectImages } from '../frontend/src/lib/chat/projectImages'
import { projectDescriptions } from '../frontend/src/data/homeProjects'
import { buildSiteCorpus } from '../frontend/src/lib/siteCorpus'

const locales = ['zh'] as const

test('legacy design pages keep their own covers and link to a published engineering section', () => {
  const engineering = getProjectDetail('aidesignsystem', 'zh')!
  const ids = getProjectAnchors(engineering, 'zh').map(item => item.id)
  for (const [slug, anchor] of [['design-token', 'foundations'], ['design-md', 'guidance']]) {
    const project = getProjectBySlug(slug)!
    const detail = getProjectDetail(slug, 'zh')!
    assert.doesNotMatch(JSON.stringify(detail.paragraphs), /内容准备中|配图待补/)
    assert.ok(existsSync('frontend/public' + project.image))
    assert.notEqual(project.image, getProjectBySlug('aidesignsystem')!.image)
    assert.ok(ids.includes(anchor))
    assert.ok(detail.paragraphs.some(p => Array.isArray(p) && p.some(run => run.href === '/project/aidesignsystem#' + anchor)))
  }
})

test('hidden POC retains deep links without entering current chat facts', () => {
  const sections = getDataPilotContent('zh').parts.poc.sections
  assert.deepEqual(new Set(sections.map(section => section.id)), new Set([
    'poc-validation', 'poc-haier-scope', 'poc-haier-metrics', 'poc-haier-task',
    'poc-haier-evaluation', 'poc-haier-delivery', 'poc-demo-data',
  ]))
  const corpus = buildSiteCorpus('zh')
  const task = sections.find(section => section.id === 'poc-haier-task')!
  assert.ok(task.beforeTable?.includes('不代表客户原话或已验证效果'))
  assert.ok(!corpus.includes('#### POC 场景验证'))
  for (const section of sections) assert.ok(!corpus.includes(section.body), 'Hidden POC prose must not enter current chat facts')
})

test('site content exposes only Chinese translations and retains complete case sections', () => {
  assert.deepEqual(Object.keys(translations), ['zh'])
  assert.deepEqual(Object.keys(interviewSystemPrompts), ['zh'])
  assert.equal(existsSync('frontend/src/content/about/en.md'), false)
  for (const project of projects) {
    assert.equal('titleEn' in project, false)
    assert.deepEqual(Object.keys(project.tags), ['zh'])
  }
  const parts = getDataPilotContent('zh').parts
  for (const part of Object.values(parts)) {
    assert.ok(part.sections.length > 0)
    assert.equal(new Set(part.sections.map(section => section.id)).size, part.sections.length)
  }
})

test('design engineering architecture shares stable identities and reaches the chat corpus', () => {
  for (const locale of locales) {
    const detail = getProjectDetail('aidesignsystem', locale)!
    const corpus = buildSiteCorpus(locale)
    const sections = detail.sections!
    const ids = sections.flatMap(({ id, legacyIds }) => [id, ...(legacyIds ?? [])])
    assert.equal(new Set(ids).size, ids.length)
    assert.ok(['design-highlights', 'project-gallery', 'connections'].every(id => ids.includes(id)))
    const architecture = sections.find(({ architecture }) => architecture)!.architecture!
    assert.deepEqual(architecture.layers.map(layer => layer.title), ['设计资产', '设计规则', '代码映射', 'Agent 接入', '质量保障'])
    assert.deepEqual(architecture.layers.flatMap(layer => layer.nodes.filter(node => node.status === 'planned').map(node => node.title)), ['Agent 使用评估（未开始）'])
    assert.deepEqual(architecture.layers[0].nodes.map(node => node.title), ['Design Token', '基础组件库', 'AI 组件'])
    assert.ok(corpus.includes('问题反馈与资产迭代'))
    assert.ok(corpus.includes('PD、设计师与前端工程师共享从设计到代码的交付标准'))
    assert.ok(corpus.includes(architecture.title))
    for (const layer of architecture.layers) {
      assert.ok(corpus.includes(layer.description ? `${layer.title}: ${layer.description}` : layer.title))
      for (const node of layer.nodes) assert.ok(corpus.includes(node.description ? `${node.title}: ${node.description}` : node.title))
    }
  }
})

test('design tokens map a base color to the button in the diagram and chat, preserving the semantic colors demo', () => {
  const foundations = getProjectDetail('aidesignsystem', 'zh')!.sections!.find(section => section.id === 'foundations')!
  const tokens = foundations.subsections!.find(item => item.id === 'design-tokens')!
  const text = buildSiteCorpus('zh').split('(slug: aidesignsystem)')[1].split('\n### ')[0]
  assert.match(text, /AntD 虽有 Token 体系[\s\S]*重新定义语义层[\s\S]*保持与现有工程的兼容性/)
  assert.equal(tokens.listItems, undefined)
  const layers = tokens.tokenLayers!.map(({ title, example, description }) => [title, example, description])
  assert.deepEqual(layers, [
    ['基础层', '基础颜色', '定义视觉基础'],
    ['语义层', '主要操作背景色', '表达设计意图'],
    ['组件层', 'Button 背景色', '对应组件实现'],
  ])
  for (const label of layers.flat()) assert.ok(text.includes(label))
  assert.deepEqual(tokens.tokenLayers!.map(layer => layer.token), ['blue-4', 'colorPrimary', 'Button.colorPrimary'])
  assert.match(text, /Token 映射示例：基础层.*blue-4.*→ 语义层.*colorPrimary.*→ 组件层.*Button\.colorPrimary/)
  const embed = tokens.prototypeEmbed!
  assert.equal(embed.url, 'https://design-token-system.vercel.app/#semantics')
  assert.ok(embed.preview?.deferHash)
  assert.ok(text.includes(embed.url))
  assert.ok(!getChatProjectImages('zh').some(image => image.src === embed.preview?.poster))
})

test('design system examples keep the input comparison, component mapping and CLI simulation out of chat facts', () => {
  const sections = getProjectDetail('aidesignsystem', 'zh')!.sections!
  const corpus = buildSiteCorpus('zh').split('(slug: aidesignsystem)')[1].split('\n### ')[0]
  const rules = renderToStaticMarkup(createElement(DesignRuleDemo))
  for (const value of Object.values(dataAgentRuleExample)) {
    assert.ok(rules.includes(value))
    assert.ok(!corpus.includes(value))
  }
  const mapping = sections.find(section => section.id === 'code-mapping')!
  assert.deepEqual(mapping.subsections!.map(item => item.id), ['component-api', 'code-connect'])
  const demo = renderToStaticMarkup(createElement(DesignMappingDemo))
  assert.match(demo, /按钮层级[\s\S]*危险操作[\s\S]*禁用状态[\s\S]*组件 API 示意/)
  assert.deepEqual(designCliCommands.slice(0, 2).map(row => row[2]), ['search button', 'component Button'])
  assert.doesNotMatch(corpus, /删除按钮|删除确认|obdesign\/|search button|component Button/)
  const loop = sections.find(s => s.id === 'quality')!.feedbackLoop!
  const diagram = renderToStaticMarkup(createElement(DesignFeedbackLoop, { data: loop }))
  for (const title of loop.steps) assert.ok(diagram.includes(title))
  assert.ok(diagram.includes(loop.returnLabel))
})

test('design engineering keeps illustrative material separate from delivery evidence', () => {
  const detail = getProjectDetail('aidesignsystem', 'zh')!
  const corpus = buildSiteCorpus('zh')
  const placeholders = detail.sections!.flatMap(s => [s, ...(s.subsections ?? [])]).filter(item => item.screenshotPlaceholder)
  assert.deepEqual(placeholders.map(item => item.id), ['code-connect'])
  for (const item of placeholders) assert.ok(!corpus.includes(item.screenshotPlaceholder!))
  const consoleImage = getChatProjectImages('zh').find(image => image.src.endsWith('design-engineering-oceanbase-memory-space.png'))
  assert.equal(consoleImage?.caption, 'OceanBase 云控制台 · 记忆空间')
  assert.equal(consoleImage.projectPath, '/project/aidesignsystem#code-delivery')
  assert.ok(corpus.includes(consoleImage.caption))
  assert.ok(!corpus.includes('组件选择、状态约束与组合模式的规则及对应界面'))
  assert.ok(!corpus.includes('DESIGN.md 文档结构示意（模拟界面）'))
  assert.ok(!getChatProjectImages('zh').some(image => image.src.endsWith('design-engineering-design-md.svg')))
  for (const description of Object.values(projectDescriptions)) assert.ok(corpus.includes(description))
  assert.ok(corpus.includes('OceanBase 云控制台'))
  assert.equal(detail.sections!.find(section => section.id === 'context')!.title, '项目背景')
  assert.equal(detail.sections!.find(section => section.id === 'code-delivery')!.imagesDisclosure, undefined)
})

test('design engineering connects design decisions, real deliveries and shared SOP in chat', () => {
  const detail = getProjectDetail('aidesignsystem', 'zh')!
  const text = buildSiteCorpus('zh').split('(slug: aidesignsystem)')[1].split('\n### ')[0]
  const anchors = getProjectAnchors(detail, 'zh')
  assert.deepEqual(anchors.map(anchor => anchor.id), [
    'project-overview', 'context', 'generation-example', 'design-approach', 'foundations', 'design-rule-consolidation',
    'guidance', 'agent-decisions', 'code-mapping', 'skill-design', 'agent-access', 'agent-workflow', 'quality', 'delivery', 'code-delivery', 'outcomes',
  ])
  const headings = text.split('\n').filter(line => line.startsWith('#### '))
  assert.deepEqual(headings, ['#### 项目背景', '#### 现状问题', '#### 设计系统改造', '#### 工作流应用'])
  for (const section of detail.sections!) {
    assert.ok(text.split('\n').includes('#'.repeat((section.headingLevel ?? 2) + 2) + ' ' + section.title))
  }
  const [intro, rest] = text.split('#### 项目背景')
  assert.ok(intro.includes('将设计系统面向 AI 改造，关联设计资产、规范与前端实现，支撑团队 AI 工作流转型'))
  const [background, insights] = rest.split('#### 设计系统改造')[0].split('#### 现状问题')
  assert.deepEqual(anchors.filter(anchor => ['context', 'generation-example', 'foundations', 'delivery'].includes(anchor.id)).map(a => a.title),
    ['项目背景', '现状问题', '设计系统改造', '工作流应用'])
  assert.match(background, /产品经理（PD）.*设计师.*工程师.*AI.*经验、沟通和设计走查.*Agent 参与研发后，这些隐性的设计判断开始影响生成结果的稳定性。/)
  assert.match(background, /如何让已有的设计系统具备服务于 Agent 的能力？.*让团队和 AI Agent 能够遵循统一的设计与开发标准。这是 AI 设计工作流转型中最大的命题。/)
  assert.match(background, /而一套面向 Agent 的设计系统，需要让 Agent 知道什么时候用什么组件、如何组合、如何实现，以及判断结果是否符合预期。/)
  assert.match(background, /角色 \| 职责 \| 成果[\s\S]*Agent Ready 设计系统\s*负责人[\s\S]*主导设计系统改造\s*协同研发建立 AI 交付流程[\s\S]*MaaS 等多产品完成代码交付并上线\s*产品设计团队共用 AI 开发交付 SOP/)
  assert.match(insights, /以简单的项目列表为例.*工具栏功能相同.*AI 生成的搜索、筛选、刷新和按钮组的位置可能各不相同/)
  assert.match(insights, /##### 协作中的设计信息缺口[\s\S]*设计说明中可能没写页面信息.*缺少状态.*现行规范冲突.*每个环节需要补给 Agent 的信息/)
  assert.doesNotMatch(background + insights, /用量监控|零值|趋势图/)
  const application = text.split('#### 工作流应用')[1]
  const practice = detail.sections!.find(section => section.id === 'code-delivery')!
  const outcomes = detail.sections!.find(section => section.id === 'outcomes')!
  assert.equal(practice.headingLevel, 3)
  assert.deepEqual(practice.legacyIds, ['delivery-code-delivery-title'])
  assert.equal(practice.images[0].hideCaption, true)
  const [delivery, adoption] = application.split('##### ' + outcomes.title)
  const maas = delivery.split('##### ' + practice.title)[1]
  assert.match(maas, /MaaS.*从 0 到 1.*试点.*Agent.*改造后的设计系统.*AI 设计研发工作流 SOP/)
  assert.ok(getProjectAnchors(getProjectDetail('maas', 'zh')!, 'zh').some(anchor => anchor.id === 'delivery'))
  assert.match(maas, /设计师负责交付前端原型和代码，工程师评审代码.*接口联调.*设计师验收.*异常流程.*我提交的 PR 已合并，MaaS 模块已上线/)
  assert.match(maas, /查看 MaaS 交付过程 \(\/project\/maas#delivery\)/)
  assert.match(adoption, /交付 SOP.*团队内开展培训.*产品经理、设计师和前端工程师开始共用/)
  assert.doesNotMatch(adoption, /双周评审与规则更新|后续需求换人接手/)
  assert.doesNotMatch(application, /\d+(?:\.\d+)?%|全员覆盖|全公司推广/)
  const aiChat = detail.sections!.find(section => section.id === 'foundations')!.subsections!.find(item => item.id === 'ai-components')!.prototypeEmbed!
  assert.ok(aiChat.preview)
  assert.equal(aiChat.url, '/prototype/astryx/index.html')
  assert.equal(aiChat.preview.showOpenLink, false)
  assert.ok(text.includes(aiChat.url))
  assert.ok(!text.includes('/prototype/dataagent/?view=welcome'))
  assert.match(text, /基于现有 AntD API 调整 Figma 组件库[\s\S]*通过 Code Connect 关联代码[\s\S]*共同制定映射方案和组件注册表/)
  assert.match(text, /Astryx CLI \(https:\/\/astryx.atmeta.com\/docs\/cli\).*查询随组件版本变化的 API/)
  assert.match(text, /Skill 统一设计规范和开发标准[\s\S]*用 CLI 按需查询组件[\s\S]*###### Agent 如何接入\s+- 已有设计稿时，优先查组件映射。\s+- 只有需求描述时，先通过 Skill 查布局和规则.*开发时通过 CLI 查询组件用法示例和 API。\s+- 两种方式共用同一套验收标准。/)
  assert.match(text, /Agent 使用示例\s+1\. 理解设计[\s\S]*2\. 查阅规范.*Skill.*布局.*规则\s+3\. 匹配组件.*CLI[\s\S]*查询用法.*CLI[\s\S]*交付检查.*Skill/)
  assert.doesNotMatch(text, /取消回调|保留原有确认步骤|取消后保留输入|查询失败|重试回调/)
  const roles = outcomes.table!
  assert.deepEqual(roles.columns, ['产品经理', '设计师', '前端工程师'])
  assert.match(String(roles.rows[0].cells[0]), /功能范围和优先级.*完成任务/)
  assert.match(String(roles.rows[0].cells[1]), /提交代码.*验收异常流程/)
  assert.match(String(roles.rows[0].cells[2]), /兼容性.*联调.*合入/)
  for (const cell of roles.rows[0].cells) assert.ok(adoption.includes(String(cell)))
  assert.doesNotMatch(text, /40–50 个验收|2–3 轮修复|obdesign\//)
  const images = getChatProjectImages('zh')
  assert.ok(!images.some(image => image.src.endsWith('design-engineering-component-guide.svg')))
})

test('design decisions match architecture layers and both delivery flows reach chat', () => {
  const detail = getProjectDetail('aidesignsystem', 'zh')!
  const sections = detail.sections!
  const text = buildSiteCorpus('zh').split('(slug: aidesignsystem)')[1].split('\n### ')[0]
  const approachSection = sections.find(s => s.id === 'design-approach')!
  const matrix = renderToStaticMarkup(createElement(DesignEngineeringFigures, { section: approachSection }))
  assert.doesNotMatch(matrix, /<a\b|<button\b|tabindex=/i)
  const decisions = approachSection.table!
  const layers = sections.find(s => s.architecture)!.architecture!.layers
  assert.deepEqual(decisions.columns, ['协作环节', '问题', '改造思路'])
  assert.deepEqual(decisions.rows.map(row => row.cells[0]), [
    { text: '方案设计', rowSpan: 2 }, null, { text: '开发实现', rowSpan: 2 }, null, '产品验收',
  ])
  assert.equal(decisions.rows.length, layers.length)
  let stage = ''
  for (const [index, row] of decisions.rows.entries()) {
    assert.ok(sections.some(section => section.id === row.id))
    const [label, issue, approach] = row.cells
    if (label !== null) stage = typeof label === 'string' ? label : label.text
    assert.ok(approach && typeof approach === 'object')
    assert.equal(approach.groups?.[0].title, layers[index].title)
    assert.ok(matrix.includes(approach.groups![0].items[0]))
    assert.doesNotMatch(String(issue), /新建|工具栏/)
    assert.ok(text.includes([stage, issue, approach.text].join(' | ')))
  }
  for (const [id, count] of [['agent-workflow', 6], ['outcomes', 4]] as const) {
    const flow = sections.find(section => section.id === id)!.workflow!
    assert.equal(flow.steps.length, count)
    for (const step of flow.steps) assert.ok(text.includes(step.title + '：' + step.body))
  }
  const sectionBody = (id: string) => text.split('##### ' + sections.find(section => section.id === id)!.title + '\n')[1]
    .split(/\n#{4,5} /)[0]
  const rules = sectionBody('design-rule-consolidation')
  assert.match(rules, /AI 输入框.*上下文和操作功能两类，分区展示[\s\S]*正反例.*布局分区和控件组合模式/)
  assert.doesNotMatch(rules, /区分上下文与操作：|保持操作区域稳定：|避免无效功能干扰：|控制组件复杂度：/)
  assert.match(rules, /DESIGN\.md 组织[\s\S]*产品定位.*Token.*交互状态.*布局模式.*验收标准[\s\S]*Data Agent 项目从 0 到 1[\s\S]*###### Agent 如何判断/)
  const inputRules = sections.find(section => section.id === 'agent-decisions')!.subsections![0]
  assert.equal(inputRules.table, undefined)
  assert.equal(inputRules.listItems?.length, 2)
  assert.doesNotMatch(rules, /以 Data Agent 输入框为例|将多条引用折叠为一组/)
  assert.match(rules, /^- 已有明确规则：按设计约束执行开发。/m)
  assert.match(rules, /^- 暂无明确规则：Agent.*设计原则和调性.*设计师审查后再细化方案.*补入 DESIGN\.md。/m)
  assert.doesNotMatch(rules, /仅适用于本次需求的例外|团队评审后再补进 DESIGN\.md 和 Skill/)
  assert.doesNotMatch(rules, /Agent 如何做判断|规范无法覆盖时怎么做/)
  assert.deepEqual(sections.find(section => section.id === 'agent-decisions')!.legacyIds,
    ['design-rule-consolidation-agent-decisions-title', 'design-rule-consolidation-rule-gaps-title'])
  const skill = sectionBody('skill-design')
  assert.match(skill, /知识的稳定性和使用时机.*Skill 和 CLI[\s\S]*Agent 理解需求时按需加载/)
  const quality = sectionBody('quality')
  assert.match(quality, /双周定期处理和评审.*是否更新组件和规范[\s\S]*人工复测.*后续计划用反馈案例评估 Agent/)
  const loop = sections.find(section => section.id === 'quality')!.feedbackLoop!
  assert.deepEqual(loop.steps, ['提交反馈', '联合评审', '分类更新', '复测原需求', '审核共享'])
  assert.ok(quality.includes(loop.steps.join(' → ')))
  assert.ok(quality.includes(loop.returnLabel))
  const delivery = sections.find(section => section.id === 'delivery')!
  assert.equal(delivery.chapterTitle, '工作流应用')
  assert.equal(delivery.headingLevel, 3)
  const comparison = delivery.workflowComparison!
  assert.deepEqual(comparison.stages.map(stage => stage.title), ['需求评审', '页面设计', '页面实现', '联合验收', '联调与交付'])
  assert.deepEqual(comparison.stages.flatMap(stage => stage.before), [
    ['产品', '需求文档'], ['设计', '追问需求'], ['设计', '交付设计稿'],
    ['研发', '按图开发'], ['研发', '追问细节'], ['研发', '接口联调'],
    ['设计', '走查页面'], ['产品', '业务验收'], ['研发', '多轮修复'],
  ])
  const workflow = sectionBody('delivery')
  assert.deepEqual(comparison.stages.flatMap(stage => stage.after.map(([role, action]) =>
    [role, role === 'Agent' ? action.operation : action],
  )), [
    ['产品', '描述需求'], ['Agent', '调用 Skill 构思关键页面'], ['Agent', '调用 CLI 实现前端'],
    ['Agent', '调用 Skill 审查页面'], ['设计', '核对页面'], ['研发', '审查代码'],
    ['研发', '接口联调'], ['Agent', '修复问题并交付'],
  ])
  assert.ok(workflow.includes(comparison.label))
  for (const change of comparison.changes) {
    assert.ok(workflow.includes(`改造前：${change.before} → 改造后：${change.after}`))
  }
  const lanes = ['产品', '设计', '研发']
  for (const stage of comparison.stages) {
    assert.ok(workflow.includes(stage.title))
    assert.ok(stage.after.filter(([role]) => role === 'Agent').length <= 1)
    for (const version of ['before', 'after'] as const) {
      const tasks = stage[version]
      // 改造后相邻的人工操作共用同一个「人」节点，只检查实际绘制的连线。
      const route = version === 'before'
        ? tasks.map(([role]) => lanes.indexOf(role))
        : tasks.map(([role]) => role === 'Agent' ? 1 : 0)
            .filter((lane, i, all) => i === 0 || lane !== all[i - 1])
      // 环节内的连线要沿同一方向依次经过各泳道，不能回折穿过前一个节点。
      assert.ok(route.length > 0)
      if (route.length > 1) {
        const direction = Math.sign(route[1] - route[0])
        assert.ok(direction && route.every((lane, i) => !i || (lane - route[i - 1]) * direction > 0))
      }
      const path = tasks.map(([role, task]) => role === 'Agent'
        ? `Agent · ${task.operation}，产出${task.output}`
        : role + ' · ' + task)
      assert.ok(workflow.includes(path.join(' → ')))
    }
  }
  assert.match(workflow, /调用 Skill 审查页面，产出审查结果 → 设计 · 核对页面 → 研发 · 审查代码/)
  assert.match(workflow, /研发 · 接口联调 → Agent · 修复问题并交付，产出页面 PR/)
  for (const section of sections) {
    assert.doesNotMatch(section.title, /[？?]/)
    for (const sub of section.subsections ?? []) assert.doesNotMatch(sub.title, /[？?]/)
  }
  assert.doesNotMatch(text, /<Button|obdesign\//)
})

test('design engineering cover shows the five layers without the toolbar walkthrough', () => {
  const architecture = getProjectDetail('aidesignsystem', 'zh')!.sections!.find(s => s.architecture)!.architecture!
  const html = renderToStaticMarkup(createElement(ProjectArchitecture, { architecture }))
  for (const layer of architecture.layers) assert.ok(html.includes(layer.title))
  assert.doesNotMatch(html, /项目列表工具栏|查看整体示例|gen-strip/)
})

test('generation example compares three AI toolbar layouts with the existing design standard', () => {
  const html = renderToStaticMarkup(createElement(DesignGenerationDemo))
  const corpus = buildSiteCorpus('zh')
  const { generated, standard } = generationExample.toolbar
  const layouts = [...generated.layouts, standard.layout]
  assert.equal(new Set(layouts.map(layout => layout.join(','))).size, 4)
  const strips = html.split('class="gen-strip"').slice(1)
  assert.equal(strips.length, layouts.length)
  layouts.forEach((layout, index) => {
    assert.deepEqual([...layout].sort(), [...standard.layout].sort())
    const order = [...strips[index].matchAll(/data-item="([^"]+)"/g)].map(match => match[1])
    assert.deepEqual(order, layout.filter(key => key !== 'space'))
  })
  assert.deepEqual(standard.layout, ['search', 'status', 'owner', 'team', 'space', 'export', 'create', 'refresh'])
  assert.deepEqual(generated.layouts.map(layout => layout[0]), ['create', 'owner', 'search'])
  assert.match(html, />AI 生成<.*出现不同控件的不同组合模式.*>设计规范<.*已有固定的组合模式，但依赖设计师经验和判断/)
  assert.doesNotMatch(html, /Before|After|需求描述|Figma 设计稿|现有代码|左侧查找项目|gen-caption|gen-role-switch/)
  assert.match(strips[3], /data-item="create">新建<\/span>/)
  assert.doesNotMatch(html, /对比工具栏布局|整体布局|搜索与筛选|操作按钮组/)
  assert.doesNotMatch(html, /居中弹窗|右侧抽屉|行内编辑|空值提交/)
  assert.ok(!corpus.includes(generationExample.title))
})

test('workflow keeps the original roles before and groups human actions beside Agent after', () => {
  const data = getProjectDetail('aidesignsystem', 'zh')!.sections!.find(s => s.id === 'delivery')!.workflowComparison!
  const html = renderToStaticMarkup(createElement(DesignWorkflowComparison, { data }))
  assert.doesNotMatch(html, /<(input|details|select|table|strong)\b/)
  assert.match(html, /<button [^>]*aria-expanded="false"[^>]*>改造前<span>多角色协同<\/span><\/button>/)
  assert.match(html, /<button [^>]*aria-expanded="true"[^>]*>改造后<span>人 \+ Agent<\/span><\/button>/)
  for (const active of ['true', 'false']) {
    assert.equal(html.split(`class="swim-route" data-active="${active}"`).length - 1, data.stages.length)
  }
  assert.equal(data.changes.length, 4)
  assert.equal(html.match(/<li class="swim-issue"><svg /g)?.length, data.changes.length)
  assert.equal(html.match(/<li class="swim-benefit"><svg /g)?.length, data.changes.length)
  for (const { before, after } of data.changes) {
    assert.ok(html.includes(`</svg><span>${before}</span></li>`))
    assert.ok(html.includes(`</svg><span>${after}</span></li>`))
  }
  assert.ok(data.stages.every(stage => !stage.highlight.before))
  const markedOutputs = data.stages.filter(stage => stage.highlight.after === 'Agent')
  assert.equal(markedOutputs.length, data.changes.length)
  assert.equal(html.match(/data-highlight="true"/g)?.length, markedOutputs.length)
  assert.doesNotMatch(html, /协作环节|信息缺口/)
  assert.ok(html.includes('<span>Agent</span><span>执行</span><span>产出</span>'))
  assert.equal(html.match(/class="swim-agent"/g)?.length, 4)
  assert.equal(html.match(/class="swim-role">人<\/span>/g)?.length, 3)
  for (const stage of data.stages) {
    assert.ok(html.includes(stage.title))
    for (const [role, action] of stage.before) {
      assert.ok(html.includes(`<span class="swim-role">${role}</span>${action}`))
    }
    const humanActions = []
    for (const [role, action] of stage.after) {
      if (role === 'Agent') {
        const { operation, output } = action
        assert.ok(operation && output)
        for (const [name, value] of [['执行', operation], ['产出', output]]) {
          const field = `<span class="swim-field-name">${name}</span><span>${value}</span>`
          assert.equal(html.split(field).length, 2)
        }
      } else {
        humanActions.push(action)
      }
    }
    if (humanActions.length) assert.ok(html.includes(`<span class="swim-role">人</span>${humanActions.join('\n')}</li>`))
  }
})

test('funnel details distinguish measured counts, estimated counts and step conversion', () => {
  const { stages } = getDatabaseOpsFunnel('zh')
  assert.deepEqual(stages.map(({ conversionRate }) => conversionRate), [undefined, 35.34, 65.97, 72.08])
  const firstTransition = getFunnelStageMetrics(stages, 1)
  assert.equal(firstTransition.dropOff, 1570)
  assert.equal(firstTransition.estimated, false)
  assert.equal(firstTransition.retainedRate.toFixed(2), '35.34')
  const lastTransition = getFunnelStageMetrics(stages, 3)
  assert.equal(lastTransition.dropOff, 158)
  assert.equal(lastTransition.estimated, true)
  assert.equal(lastTransition.retainedRate.toFixed(1), '16.8')
  assert.equal(getFunnelStageMetrics(stages, 0).retainedRate, 100)
})

test('case-study anchors cover actual content and retain stable section identities', () => {
  for (const project of projects.filter(({ slug }) => slug !== 'dataagent')) {
    for (const locale of locales) {
      const detail = getProjectDetail(project.slug, locale)!
      const anchors = getProjectAnchors(detail, locale)
      assert.equal(new Set(anchors.map(({ id }) => id)).size, anchors.length)
      assert.ok(anchors.every(({ title }) => title.trim()))
      assert.equal(anchors.some(({ id }) => id === 'responsibilities'), Boolean(detail.responsibilities))
      assert.equal(anchors.some(({ id }) => id === 'design-highlights'), Boolean(detail.highlightBullets?.length))
      assert.equal(anchors.some(({ id }) => id === 'project-gallery'), Boolean(detail.gallery.length))
      for (const section of detail.sections ?? []) {
        const anchor = anchors.find(({ id }) => id === section.id)
        if (section.hideTitle) assert.equal(anchor, undefined)
        else assert.equal(anchor?.title, section.chapterTitle ?? section.title)
      }
      const reversed = { ...detail, sections: detail.sections?.slice().reverse() }
      assert.deepEqual(new Set(getProjectAnchors(reversed, locale).map(({ id }) => id)), new Set(anchors.map(({ id }) => id)))
    }
  }
})

test('MaaS preserves developer tasks and distinguishes illustrative data from delivery facts', () => {
  const project = getProjectBySlug('maas')!
  assert.equal(project.category, 'ai-products')
  assert.ok(!project.hiddenFromNavigation)
  const detail = getProjectDetail(project.slug, 'zh')!
  assert.deepEqual(getProjectAnchors(detail, 'zh').map(anchor => anchor.id),
    ['project-overview', 'project-background', 'service-scenario', 'design-approach', 'model-selection', 'rate-limits', 'monitoring', 'delivery'])
  assert.deepEqual(maasDesignDecisions.map(item => item.features), [['模型市场'], ['用量监控', '限速限额'], ['模型性能对比']])
  const rateLimits = detail.sections!.find(section => section.id === 'rate-limits')!
  assert.equal(rateLimits.title, maasDesignDecisions[1].dimension)
  assert.deepEqual(rateLimits.images.map(image => image.src), ['/images/maas/usage-limits.png'])
  const monitoring = detail.sections!.find(section => section.id === 'monitoring')!
  assert.equal(monitoring.title, maasDesignDecisions[2].dimension)
  assert.deepEqual(monitoring.images, [])
  const { models, maxThroughput, maxLatency, description, regions } = maasModelPerformance
  assert.match(description, /示例数据/)
  assert.ok(models.length > 1)
  assert.equal(new Set(models.map(item => item.name)).size, models.length)
  assert.equal(new Set(models.map(item => item.color)).size, models.length)
  for (const model of models) {
    assert.ok(!('callout' in model), '场景提示应关联性能区域，避免推荐具体模型')
    assert.ok(model.throughput > 0 && model.throughput <= maxThroughput)
    assert.ok(model.latency > 0 && model.latency <= maxLatency)
  }
  assert.ok(maasDesignDecisions.every(item => item.purpose && item.dimension && item.purpose !== item.dimension && !item.dimension.includes('\n')))
  const delivery = detail.sections!.find(section => section.id === 'delivery')!
  assert.equal(delivery.workflow, undefined)
  const links = delivery.paragraphs.flatMap(para => typeof para === 'string' ? [] : para.map(run => run.href).filter(Boolean))
  assert.deepEqual(links, ['/project/aidesignsystem'])
  const selection = detail.sections!.find(section => section.id === 'model-selection')!
  assert.equal(selection.title, maasDesignDecisions[0].dimension)
  assert.deepEqual(selection.legacyIds, ['first-call'])
  assert.deepEqual(selection.images.map(image => image.src), ['/images/maas/chooser.png'])
  for (const section of [selection, rateLimits, monitoring]) {
    assert.equal(section.paragraphs.length, 1)
    assert.equal(section.subsections?.length ?? 0, 0)
  }
  assert.equal(project.image, maasCover.src)
  const scenario = detail.sections!.find(section => section.id === 'service-scenario')!
  assert.equal(scenario.paragraphs.length, 1)
  assert.match(String(scenario.paragraphs[0]), /智能客服.*在线答疑.*夜间工单摘要/)
  assert.equal(maasJourney.example, undefined)
  assert.equal(maasJourney.lanes.length, 2)
  assert.ok(maasJourney.lanes.every(lane => lane.processingLabel))
  const compact = Object.values(maasBoards).map(board => board.compact)
  assert.ok(compact.every(image => image.previewSize![0] < image.previewSize![1]))
  const images = [maasCover, maasFlow, ...compact, ...detail.sections!.flatMap(section => [
    ...section.images, ...(section.subsections ?? []).flatMap(part => part.images ?? []),
  ])]
  assert.equal(new Set(images.map(image => image.src)).size, 2 + 2 * Object.keys(maasBoards).length)
  for (const image of images) {
    assert.ok(image.simulated && image.zoomable && image.previewSize && image.caption)
    const png = readFileSync(new URL(`../frontend/public${image.src}`, import.meta.url))
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], image.previewSize, image.src)
  }
  const corpus = buildSiteCorpus('zh')
  assert.equal(new Set(Object.values(maasBoards).map(board => board.wide.previewSize?.join('/'))).size, 1)
  const maas = corpus.split('### OceanBase MaaS (slug: maas)')[1].split(/\n### [^#]/)[0]
  const sectionText = (title: string) => maas.split(`#### ${title}\n`)[1].split('\n#### ')[0]
  assert.ok(sectionText(scenario.title).includes('P90 首字延迟 / 平均吞吐量'))
  assert.ok(sectionText('如何设计').includes('产品功能 → 用户目的 → 设计目标'))
  assert.ok(!maas.includes('体验难点'))
  assert.equal(sectionText(rateLimits.title).trim(), rateLimits.paragraphs[0])
  assert.match(String(detail.paragraphs[0]), /接入.*批量调用.*模型性能/)
  assert.doesNotMatch(maas, /渠道对比|不同渠道|每条摘要的成本/)
  const performance = sectionText(monitoring.title)
  assert.ok(performance.includes(description))
  assert.ok(performance.includes(regions.lowLatency) && performance.includes(regions.highThroughput))
  assert.ok(sectionText(delivery.title).includes('AI 设计系统 (/project/aidesignsystem)'))
  assert.ok(!models.some(model => maas.includes(model.name)))
  assert.ok(!maas.includes('/releaseNote'))
  for (const text of ['OceanBase MaaS (slug: maas)', 'PR 已合并，平台已上线', '不代表线上实测结果',
    '模型性能对比均为模拟示意',
    ...maasDesignDecisions.map(item => [item.features.join('、'), item.purpose, item.dimension].join(' → '))]) {
    assert.ok(corpus.includes(text), text)
  }
  for (const section of [selection, rateLimits, monitoring]) {
    const description = section.paragraphs[0]
    assert.ok(typeof description === 'string' && description.length > 0 && corpus.includes(description), section.id)
  }
  assert.ok(!corpus.includes(models[0].name))
  assert.ok(!corpus.includes('swift-8k'))
  assert.ok(!getChatProjectImages('zh').some(image => image.projectPath.startsWith('/project/maas')))
})

test('project categories cover every project once with stable groups', () => {
  const groups = getProjectGroups()
  assert.deepEqual(groups.map(({ id, projects: items }) => [id, items.map(({ slug }) => slug)]), [
    ['ai-products', ['dataagent', 'maas', 'agentops', 'text2sql', 'Memory']],
    ['design-systems', ['aidesignsystem', 'design-token', 'skills', 'design-md']],
    ['data-tools', ['databaseops', 'datadevelop', 'workflow-editor']],
  ])
  assert.equal(new Set(projectCategories.map(({ id }) => id)).size, projectCategories.length)
  const grouped = groups.flatMap((group) => group.projects)
  assert.equal(grouped.length, projects.length)
  assert.equal(new Set(grouped.map(({ slug }) => slug)).size, projects.length)
  assert.deepEqual(new Set(grouped), new Set(projects))
  for (const group of groups) {
    for (const locale of locales) assert.ok(group.label[locale].trim())
  }
  const reversed = [...projects].reverse()
  const reordered = getProjectGroups(reversed)
  assert.deepEqual(reordered.map(({ id }) => id), groups.map(({ id }) => id))
  for (const group of reordered) {
    assert.deepEqual(group.projects, reversed.filter((project) => project.category === group.id))
    for (const project of group.projects) assert.equal(project, getProjectBySlug(project.slug))
  }
})

test('project routes have unique identities and complete Chinese content', () => {
  assert.equal(new Set(projects.map((project) => project.id)).size, projects.length)
  assert.equal(new Set(projects.map((project) => project.slug)).size, projects.length)
  for (const project of projects) {
    assert.equal(getProjectBySlug(project.slug), project)
    for (const locale of locales) {
      assert.ok(getProjectTitle(project, locale).trim())
      assert.ok(project.tags[locale].length)
      const detail = getProjectDetail(project.slug, locale)
      assert.ok(detail, `${project.slug}: missing ${locale} detail`)
      assert.ok(detail.paragraphs.length || detail.sections?.some(section => section.paragraphs.length), `${project.slug}: missing ${locale} copy`)
      const images: ProjectGalleryItem[] = [
        ...(project.overviewImage ? [project.overviewImage] : []),
        ...detail.gallery,
        ...(detail.sections ?? []).flatMap(section => [
          ...section.images,
          ...(section.subsections ?? []).flatMap(part => [
            ...(part.images ?? []),
            ...(part.comparison?.options ?? []).flatMap(option => option.images),
          ]),
        ]),
      ]
      const paths = new Set([project.image, ...images.flatMap(image =>
        image.previewSrc ? [image.src, image.previewSrc] : [image.src]
      )])
      for (const src of paths) {
        assert.ok(src.startsWith('/images/'), `${project.slug}: unexpected asset path ${src}`)
        assert.ok(existsSync(new URL(`../frontend/public${src}`, import.meta.url)), `Missing image: ${src}`)
      }
    }
  }
})

test('editor cover and detail images keep their own captions and SQL links', () => {
  const editor = getProjectBySlug('datadevelop')!
  const layout = getProjectDetail(editor.slug, 'zh')!.sections!
    .find(section => section.id === 'design-improvements')!.subsections!
    .find(section => section.id === 'editor-layout')!.images![0]
  assert.ok(editor.overviewImage)
  assert.equal(editor.overviewImage.src, '/images/datadevelop-sql-editor.jpg')
  assert.equal(layout.src, '/images/datadevelop-hero.jpg')
  const catalogue = getChatProjectImages('zh')
  for (const item of [editor.overviewImage, layout]) {
    const image = catalogue.find(candidate => candidate.src === item.src)
    assert.equal(image?.caption, item.caption)
    assert.ok(image?.projectPath.startsWith('/project/datadevelop?editor=sql'))
  }
})

test('database ops sections keep image associations and complete chat content', () => {
  const zhSections = getProjectDetail('databaseops', 'zh')!.sections!
  assert.deepEqual(zhSections.map(({ id }) => id), ['design-goals', 'diagnosis', 'migration-analysis', 'design-opportunities', 'interaction', 'object-selection', 'outcomes'])
  assert.equal(new Set(zhSections.map((section) => section.id)).size, zhSections.length)
  for (const locale of locales) {
    const corpus = buildSiteCorpus(locale)
    assert.ok(corpus.includes(DATABASE_OPS_PROTOTYPE_URL))
    const detail = getProjectDetail('databaseops', locale)!
    assert.equal(detail.sections!.find(({ id }) => id === 'design-goals')!.placement, 'overview')
    const stepper = detail.sections!.find(({ id }) => id === 'interaction')!
      .subsections!.find(({ id }) => id === 'continuous-setup')!.comparison!
    assert.equal(stepper.id, 'stepper-design')
    assert.equal(getProjectAnchors(detail, locale).filter(({ id }) => id === stepper.id).length, 0)
    assert.deepEqual(stepper.options.map(({ images }) => images.map(({ src }) => src)), [
      ['/images/databaseops-stepper-horizontal.gif'], ['/images/databaseops-stepper-vertical.gif'],
    ])
    for (const text of [stepper.title, ...stepper.paragraphs, ...stepper.options.flatMap((option) => [
      option.title, ...option.paragraphs, ...option.listItems, ...option.images.map(({ caption }) => caption),
    ])]) {
      assert.ok(corpus.includes(typeof text === 'string' ? text : text.map((run) => run.text).join('')), 'Nested comparisons must remain in the chat corpus')
    }
    for (const image of stepper.options.flatMap(({ images }) => images)) {
      assert.ok(existsSync(`frontend/public${image.src.split(/[?#]/)[0]}`), `Missing nested comparison image: ${image.src}`)
    }
    const diagnosis = getProjectDetail('databaseops', locale)!.sections!.find(({ id }) => id === 'diagnosis')!
    const migrationAnalysis = getProjectDetail('databaseops', locale)!.sections!.find(({ id }) => id === 'migration-analysis')!
    assert.deepEqual(diagnosis.images, [])
    assert.deepEqual(diagnosis.subsections!.find(({ id }) => id === 'journey-map')!.images?.map(({ src }) => src), ['/images/databaseops-ux-map.jpg'])
    const funnel = migrationAnalysis.subsections!.find(({ id }) => id === 'instrumentation')!.funnel!
    assert.deepEqual(funnel.stages.map(({ value, estimated }) => ({ value, estimated })), [
      { value: 2428, estimated: false }, { value: 858, estimated: false },
      { value: 566, estimated: true }, { value: 408, estimated: true },
    ])
    assert.ok(corpus.includes(funnel.title) && corpus.includes(funnel.context) && corpus.includes(funnel.legend) && corpus.includes(funnel.note))
    for (const stage of funnel.stages) {
      assert.ok(corpus.includes(`${stage.label}: ${stage.estimated ? '≈ ' : ''}${stage.value}`))
      if (stage.conversionRate !== undefined) assert.ok(corpus.includes(`${stage.conversionRate}%`))
    }
    for (const section of getProjectDetail('databaseops', locale)!.sections!) {
      const images = [...section.images, ...(section.subsections ?? []).flatMap((part) => part.images ?? [])]
      assert.ok(section.title && (section.paragraphs.length || section.subsections?.length || section.table?.rows.length))
      assert.ok(corpus.includes(section.title))
      const subsections = section.subsections ?? []
      assert.equal(new Set(subsections.map(({ id }) => id)).size, subsections.length)
      for (const subsection of subsections) {
        assert.ok(subsection.title && (subsection.paragraphs.length || subsection.listItems?.length || subsection.table?.rows.length))
        assert.ok(corpus.includes(subsection.title))
        if (subsection.comparisonPlaceholder) {
          for (const placeholder of Object.values(subsection.comparisonPlaceholder)) {
            assert.ok(!corpus.includes(placeholder.description), 'Image preparation notes must not enter the factual chat corpus')
          }
        }
      }
      for (const paragraph of [...section.paragraphs, ...subsections.flatMap((part) => [...part.paragraphs, ...(part.listItems ?? [])])]) {
        const text = typeof paragraph === 'string' ? paragraph : paragraph.map((run) => run.href ? `${run.text} (${run.href})` : run.text).join('')
        assert.ok(corpus.includes(text), `Missing ${locale} section copy: ${section.id}`)
        if (typeof paragraph !== 'string') {
          for (const run of paragraph) {
            if (run.href) {
              assert.equal(new URL(run.href).protocol, 'https:')
              assert.ok(corpus.includes(run.href))
            }
          }
        }
      }
      for (const image of images) assert.ok(corpus.includes(image.caption))
      const tables = [section.table, ...subsections.map(part => part.table)]
      for (const table of tables) {
        if (!table) continue
        assert.equal(new Set(table.rows.map(({ id }) => id)).size, table.rows.length)
        for (const column of table.columns) assert.ok(corpus.includes(column))
        const remainingSpans = Array(table.columns.length).fill(0)
        const expandedCells: string[] = Array(table.columns.length).fill('')
        for (const [rowIndex, row] of table.rows.entries()) {
          assert.equal(row.cells.length, table.columns.length)
          row.cells.forEach((cell, columnIndex) => {
            if (remainingSpans[columnIndex] > 0) {
              assert.equal(cell, null, 'Merged cells must not overlap other content')
              remainingSpans[columnIndex]--
              return
            }
            assert.notEqual(cell, null, 'Empty cells must be covered by a previous row span')
            const text = typeof cell === 'string' ? cell : cell!.text
            const rowSpan = typeof cell === 'string' ? 1 : cell!.rowSpan
            assert.ok(text && corpus.includes(text))
            assert.ok(Number.isInteger(rowSpan) && rowSpan >= 1 && rowSpan <= table.rows.length - rowIndex)
            remainingSpans[columnIndex] = rowSpan - 1
            expandedCells[columnIndex] = text
          })
          assert.ok(corpus.includes(expandedCells.join(' | ')), 'Chat must retain the metric associated with every problem row')
        }
      }
    }
  }
})

test('reordering project cards preserves their tags and legacy routes resolve', () => {
  const reversed = [...projects].reverse()
  assert.ok(reversed.find((project) => project.slug === 'dataagent')?.tags.zh.includes('商业化'))
  assert.ok(reversed.find((project) => project.slug === 'Memory')?.tags.zh.includes('全栈设计'))
  assert.equal(getProjectBySlug('ai-智能问数'), getProjectBySlug('dataagent'))
  assert.equal(getProjectBySlug(undefined), undefined)
  assert.equal(getProjectBySlug('missing'), undefined)
  assert.deepEqual(getAdjacentProjects('missing'), {})
  for (const [index, project] of projects.entries()) {
    assert.deepEqual(getAdjacentProjects(project.slug), { prev: projects[index - 1], next: projects[index + 1] })
  }
})

for (const locale of locales) {
  test(`DataPilot ${locale} page and chat use the same complete case study`, () => {
    const content = getDataPilotContent(locale)
    const detail = getProjectDetail('dataagent', locale)!
    const corpus = buildSiteCorpus(locale)
    assert.equal(detail.externalUrl, DATA_PILOT_DEMO_URL)
    assert.equal(content.demoUrl, DATA_PILOT_DEMO_URL)
    assert.deepEqual(detail.paragraphs, content.paragraphs)
    assert.ok(corpus.includes(DATA_PILOT_DEMO_URL))
    assert.ok(!corpus.includes('datapilot-rho-gilt.vercel.app'))
    assert.ok(corpus.includes(content.lead))
    for (const paragraph of content.paragraphs) assert.ok(!corpus.includes(paragraph), 'Hidden legacy introductions must not override current page content')
    for (const part of DATA_PILOT_VISIBLE_PARTS.map(key => content.parts[key])) {
      for (const section of part.sections) {
        if (section.group) assert.ok(corpus.includes(section.group.title))
        for (const image of section.images) {
          if (/占位图|placeholder/i.test(image.caption)) assert.ok(!corpus.includes(image.caption))
        }
      }
    }
    for (const part of DATA_PILOT_VISIBLE_PARTS.map(key => content.parts[key])) {
      assert.ok(part.title.trim())
      assert.ok(part.sections.length)
      assert.equal(new Set(part.sections.map((section) => section.id)).size, part.sections.length)
      for (const section of part.sections) {
        if (section.continuationOf) {
          const parent = part.sections.find(item => item.id === section.continuationOf)
          assert.ok(parent && corpus.includes(parent.title), `Missing parent: ${section.id}`)
          assert.ok(part.sections.indexOf(parent) < part.sections.indexOf(section))
        } else if (section.groupIntro) {
          assert.ok(section.group && corpus.includes(section.group.title), `Missing group: ${section.id}`)
          assert.ok(!corpus.includes(`###### ${section.title}`), `Intro must not create a subsection: ${section.id}`)
        } else assert.ok(corpus.includes(section.title), `Missing title: ${section.id}`)
        assert.ok(corpus.includes(section.body), `Missing body: ${section.id}`)
        if (section.afterTable) assert.ok(corpus.includes(section.afterTable))
        for (const row of section.table?.rows ?? []) {
          for (const cell of row.cells) {
            if (cell !== null) assert.ok(corpus.includes(typeof cell === 'string' ? cell : cell.text), `Missing table content: ${section.id}`)
          }
        }
        for (const step of section.steps ?? []) {
          assert.ok(corpus.includes(`${step.title}: ${step.detail}`), `Missing analysis step: ${section.id}`)
        }
        for (const bullet of section.bullets ?? []) assert.ok(corpus.includes(bullet))
        for (const application of section.applicationTypes ?? []) {
          assert.ok(corpus.includes(application.scene))
          assert.ok(corpus.includes(application.problem))
          assert.ok(corpus.includes(application.solution))
        }
      }
    }
  })
}


test('DataPilot experience keeps product proposals and outcomes explicit', () => {
  const zh = getDataPilotContent('zh').parts.experience.sections
  assert.ok(zh.find(({ id }) => id === 'continuous-analysis-example')!.dialogue!.visual.note.includes('不代表已验证'))
  assert.ok(zh.find(({ id }) => id === 'agent-latency')!.body.includes('AgentOps Demo'))
  assert.deepEqual(zh.filter(section => section.group?.id === 'agent-troubleshooting' && !section.groupIntro && !section.dialogueExtension).map(section => section.tabLabel), ['结果偏差', '执行异常', '执行耗时'])
  assert.ok(zh.find(({ id }) => id === 'role')!.body.includes('15% 逐步提升到 60%'))
  assert.ok(zh.find(({ id }) => id === 'role')!.bullets!.some(text => text.includes('用户发布应用数 / 创建应用数')))
  assert.ok(!zh.some(({ id }) => id === 'delivery'))
  assert.ok(!zh.some(section => section.id === 'design-collaboration'))
  assert.deepEqual(zh.filter(section => section.group?.id === 'qa-experience').map(section => section.id), ['qa-overview', 'qa-entry', 'qa-execution', 'qa-result'])
  assert.ok(zh.findIndex(section => section.id === 'qa-result') < zh.findIndex(section => section.id === 'continuous-analysis-example'))
  assert.deepEqual(zh.filter(section => section.group?.id === 'continuous-dialogue').map(section => section.id), ['continuous-analysis-example', 'conversation', 'report-editing', 'continuous-analysis-validation'])
  assert.deepEqual(zh.find(section => section.id === 'continuous-analysis-validation')!.legacyIds, ['applications'])
  const reportEditing = zh.find(section => section.id === 'report-editing')!
  assert.ok(reportEditing.dialogue!.visual.note.includes('回滚'))
  assert.ok(reportEditing.dialogue!.visual.note.includes('交互方案'))
  assert.deepEqual(zh.filter(section => section.group?.id === 'continuous-dialogue' && !section.groupIntro).map(section => section.tabLabel), ['连续追问', '修改应用', '使用应用'])
  assert.ok(!zh.filter(section => section.group?.id === 'continuous-dialogue').some(section => section.body.includes('指代')))
  assert.deepEqual(zh.filter(section => section.group?.id === 'agent-troubleshooting').map(section => section.id), ['agent-troubleshooting-overview', 'agent-replay', 'agent-evidence', 'agent-latency'])
  const corpus = buildSiteCorpus('zh')
  assert.ok(!corpus.includes('#### 产品体验设计'))
  for (const section of zh) {
    if (section.designPlaceholder) assert.ok(!corpus.includes(section.designPlaceholder))
    if (section.qaExperience?.materialBrief) assert.ok(!corpus.includes(section.qaExperience.materialBrief))
  }
  for (const sections of [zh]) {
    const results = sections.find(({ id }) => id === 'role')!
    assert.ok(results.body.includes('15%') && results.body.includes('60%'))
  }
})

test('chat uses current case headers and the edited project narrative', () => {
  const corpus = buildSiteCorpus('zh')
  const projectText = (slug: string) => corpus.split('(slug: ' + slug + ')')[1].split('\n### ')[0]
  const databaseops = projectText('databaseops')
  assert.ok(databaseops.includes('Tags: 复杂系统, 问题诊断, 流程重构, 体验度量'))
  const text2sql = projectText('text2sql')
  assert.ok(text2sql.includes('用自然语言辅助 SQL 编写与修改'))
  assert.ok(text2sql.includes('Tags: 产品设计, AI 交互, 专业工具'))
  assert.ok(text2sql.includes('我主导产品设计'))
  assert.equal(text2sql.match(/- Before：/g)?.length, 3)
  assert.equal(text2sql.match(/- After：/g)?.length, 3)
  assert.ok(text2sql.includes('同时基于 BIRD 用例评估候选模型的 SQL 与执行结果'))
  assert.ok(text2sql.includes('使用同一批 500 条用例'))
  assert.ok(text2sql.includes('综合得分 = ∑ 单例得分 ÷ 500'))
  assert.ok(text2sql.includes('最终选择 Qwen-Max'))
  assert.ok(!text2sql.includes('交付与回顾'))
  const engineering = projectText('aidesignsystem')
  assert.ok(!engineering.includes('#### 全局架构'))
  assert.ok(!engineering.includes('体系从上到下分为'))
  assert.ok(engineering.includes('Agent Ready 设计系统'))
  assert.match(engineering, /^Tags: Agent Ready, 设计系统改造, AI 工作流$/m)
  assert.match(projectText('dataagent'), /^Tags: 产品定义, 智能交互, 体验度量$/m)
})

test('Text2SQL workflow exploration and its branches remain in the shared corpus', () => {
  const detail = getProjectDetail('text2sql', 'zh')!
  const section = detail.sections!.find(section => section.id === 'workflow-exploration')!
  assert.ok(getProjectAnchors(detail, 'zh').some(anchor => anchor.id === section.id))
  const workflow = section.workflow!
  const corpus = buildSiteCorpus('zh')
  assert.equal(workflow.steps.length, 6)
  assert.ok(!workflow.steps.some(step => step.title === '检查候选结果'))
  assert.ok(corpus.includes('缺少多轮澄清与连续修改'))
  assert.ok(corpus.includes('本版本不支持多轮澄清'))
  assert.ok(corpus.includes(workflow.limitation!.body))
  assert.deepEqual(workflow.steps.map(step => step.title), ['输入需求', '信息抽取', '表与样例召回', '组装 Prompt', '生成并返回 SQL', '接受或不接受'])
  assert.ok(!corpus.includes('不接受 → 结束本次'))
  for (const step of workflow.steps) {
    assert.ok(corpus.includes(step.body))
    if (step.branch) assert.ok(corpus.includes(step.branch.body))
  }
})


test('chat follows current engineering sections and result labels without hidden footer copy', () => {
  const corpus = buildSiteCorpus('zh')
  assert.ok(!corpus.includes('## 页脚'))
  for (const line of translations.zh.footer.bioLines) assert.ok(!corpus.includes(line))
  const detail = getProjectDetail('aidesignsystem', 'zh')!
  const skill = detail.sections!.find(section => section.id === 'skill-design')!
  assert.ok(corpus.includes(`#### ${skill.title}`))
  for (const section of getDataPilotContent('zh').parts.experience.sections) {
    if (!section.adoptionResult) continue
    const result = section.adoptionResult
    assert.ok(corpus.includes(`${result.label}：${result.beforeLabel} ${result.before}% → ${result.afterLabel} ${result.after}%；${result.changeLabel}`))
    assert.ok(corpus.includes(section.bullets![0]))
  }
})


test('editor corpus includes current table decisions and Text2SQL link without retired material', () => {
  const corpus = buildSiteCorpus('zh')
  const workflow = getProjectDetail('workflow-editor', 'zh')!
  const layout = workflow.sections!.find(section => section.id === 'design-improvements')!
    .subsections!.find(section => section.id === 'layout')!.table!
  assert.deepEqual(layout.rows.map(row => row.id), ['free', 'automatic', 'grid', 'fixed'])
  for (const row of layout.rows) {
    const choice = row.decision === 'selected' ? '采用' : '不采用'
    assert.ok(corpus.includes([...row.cells, choice].join(' | ')))
  }
  assert.ok(corpus.includes('查看 Text2SQL 项目 (/project/text2sql)'))
  assert.ok(!corpus.includes('版本管理、批量操作与智能辅助保留为后续方向'))
  assert.ok(!corpus.includes('原始文章：从零到一，任务流编辑器设计分析'))
  assert.ok(!corpus.includes('/images/workflow-editor-design-article.png'))
})

test('Data Agent narrative preserves original evidence and excludes editorial requests from chat', () => {
  const { parts } = getDataPilotContent('zh')
  assert.deepEqual(DATA_PILOT_VISIBLE_PARTS, ['narrative'])
  const media = getChatProjectImages('zh').filter(image => image.projectPath.startsWith('/project/dataagent#'))
  assert.ok(media.length > 0)
  assert.ok(media.every(image => image.projectPath.includes('#narrative-')))
  assert.ok(media.every(image => existsSync(`frontend/public${image.src}`)))
  assert.ok(media.some(image => image.src.endsWith('datapilot-latency-flame.png')))
  const originalIds = new Set(Object.values(parts).filter(part => part !== parts.narrative).flatMap(part => part.sections.map(section => section.id)))
  const corpus = buildSiteCorpus('zh')
  for (const section of parts.narrative.sections) {
    assert.ok(!originalIds.has(section.id))
    // Group intros and continuations reuse the group heading; they do not emit a separate title.
    if (!section.continuationOf && !section.groupIntro) assert.ok(corpus.includes(section.title))
    for (const note of section.editorialNotes ?? []) assert.ok(!corpus.includes(note))
    for (const image of section.images) assert.ok(existsSync(`frontend/public${image.src.split(/[?#]/)[0]}`))
  }
  assert.strictEqual(parts.narrative.sections.find(section => section.id === 'narrative-results')!.adoptionResult, parts.experience.sections.find(section => section.id === 'role')!.adoptionResult)
  assert.strictEqual(parts.narrative.sections.find(section => section.id === 'narrative-workspace')!.evolutionMedia, parts.experience.sections.find(section => section.id === 'product-evolution')!.evolutionMedia)
})


test('Data Agent research pairs each reference with a screenshot separate from the designer’s own work', () => {
  const workspace = getDataPilotContent('zh').parts.narrative.sections.find(section => section.id === 'narrative-workspace')!
  const { title, categoryNotes, examples } = workspace.productResearch!
  assert.deepEqual(examples.map(({ category, product }) => [category, product]), [
    ['对话探索', 'ChatGPT'], ['对话探索', 'Tableau Agent'],
    ['报告组织', 'Power BI Copilot'], ['报告组织', 'Claude Artifacts'],
  ])
  assert.equal(new Set(examples.map(item => item.screenshot.src)).size, examples.length)
  const corpus = buildSiteCorpus('zh')
  const start = corpus.indexOf(title)
  assert.deepEqual(workspace.bodyHeadings, ['无限画布方案探索', '多栏工作台方案'])
  const paragraphs = workspace.body.split('\n\n')
  assert.equal(paragraphs.length, 2)
  assert.match(paragraphs[1], /核对指标口径.*按需展开的多栏布局/)
  assert.match(paragraphs[1], /左侧导航区.*对话、数据、知识库、应用和语义指标.*中间对话区.*打开报告或看板.*右侧成果区.*展开/)
  const end = corpus.indexOf(workspace.bodyHeadings[0], start)
  assert.ok(start >= 0 && end > start)
  for (const category of new Set(examples.map(item => item.category))) {
    const { advantage, drawback } = categoryNotes[category]
    for (const note of [advantage, drawback]) {
      assert.ok(note && corpus.slice(start, end).includes(note))
      assert.doesNotMatch(note, /[。.]/)
    }
  }
  const portfolioImages = new Set(getChatProjectImages('zh').map(image => image.src))
  for (const { product, insight, screenshot } of examples) {
    assert.ok(corpus.slice(start, end).includes(insight))
    assert.ok(screenshot.caption.includes(product))
    assert.ok(existsSync(`frontend/public${screenshot.src}`))
    assert.ok(!portfolioImages.has(screenshot.src))
  }
})

test('illustrative morning scenario stays separate from personal facts and media', () => {
  const scenario = getDataPilotContent('zh').parts.narrative.sections.find(section => section.id === 'narrative-focus')!.scenario!
  assert.equal(scenario.steps.length, 5)
  assert.equal(new Set(scenario.steps.map(step => step.id)).size, 5)
  const corpus = buildSiteCorpus('zh')
  assert.ok(!corpus.includes('11,640 / 12,000'))
  assert.ok(!corpus.includes('42 分钟停机'))
  for (const step of scenario.steps) {
    assert.ok(step.screenshot.src && existsSync(`frontend/public${step.screenshot.src}`))
    assert.ok(!corpus.includes(step.screenshot.title))
  }
  const [clarify, breakdown, verify, draft, edit] = scenario.steps
  const output = breakdown.metrics.map(item => Number(item.value.replace(/,| 台/g, '')))
  assert.deepEqual(output, [4140, 3500, 4000])
  const total = output.reduce((a, b) => a + b, 0)
  assert.equal(total, 11640)
  assert.deepEqual(clarify.metrics.map(item => item.value), [
    `${(total / 12000 * 100).toFixed(1)}%`, `${12000 * .98 - total} 台`, `${12000 - total} 台`,
  ])
  assert.deepEqual(draft.metrics, clarify.metrics)
  assert.equal(verify.metrics[0].value, `${4000 - output[1] - 180} 台`)
  assert.equal(verify.metrics[1].value, '42 分钟')
  assert.ok(edit.output.includes('B 线班次缺口'))
})
