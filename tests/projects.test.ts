import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { getAdjacentProjects, getProjectBySlug, getProjectGroups, getProjectTitle, projectCategories, projects } from '../frontend/src/data/projects'
import { DATABASE_OPS_PROTOTYPE_URL, getProjectDetail, type ProjectGalleryItem } from '../frontend/src/data/projectDetails'
import { getProjectAnchors } from '../frontend/src/data/projectAnchors'
import { DATA_PILOT_DEMO_URL, DATA_PILOT_VISIBLE_PARTS, getDataPilotContent } from '../frontend/src/data/projects/dataPilot'
import { maasBoards, maasCover, maasDesignDecisions, maasFlow, maasJourney, maasModelPerformance } from '../frontend/src/data/projects/maas'
import { getDatabaseOpsFunnel, getFunnelStageMetrics } from '../frontend/src/data/projects/databaseOps'
import { translations } from '../frontend/src/i18n/translations'
import { interviewSystemPrompts } from '../frontend/src/lib/chat/interviewPrompt'
import { getChatProjectImages } from '../frontend/src/lib/chat/projectImages'
import { projectDescriptions } from '../frontend/src/data/homeProjects'
import { buildSiteCorpus } from '../frontend/src/lib/siteCorpus'

const locales = ['zh'] as const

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

test('design engineering screenshot briefs stay outside chat facts and media', () => {
  const detail = getProjectDetail('aidesignsystem', 'zh')!
  const corpus = buildSiteCorpus('zh')
  const items = detail.sections!.flatMap(section => [section, ...(section.subsections ?? [])])
  const requests = items.filter(item => item.screenshotPlaceholder)
  assert.deepEqual(requests.map(item => item.id), ['code-connect'])
  const consoleImage = getChatProjectImages('zh').find(image => image.src.endsWith('design-engineering-oceanbase-memory-space.png'))
  assert.equal(consoleImage?.caption, 'OceanBase 云控制台 · 记忆空间')
  assert.equal(consoleImage.projectPath, '/project/aidesignsystem#code-delivery')
  assert.ok(corpus.includes(consoleImage.caption))
  assert.ok(!corpus.includes('组件选择、状态约束与组合模式的规则及对应界面'))
  assert.ok(!corpus.includes('DESIGN.md 文档结构示意（模拟界面）'))
  assert.ok(!getChatProjectImages('zh').some(image => image.src.endsWith('design-engineering-design-md.svg')))
  for (const description of Object.values(projectDescriptions)) assert.ok(corpus.includes(description))
  for (const { screenshotPlaceholder } of requests) {
    assert.ok(!corpus.includes(screenshotPlaceholder!))
    assert.ok(!getChatProjectImages('zh').some(image => image.caption.includes(screenshotPlaceholder!)))
  }
  assert.ok(corpus.includes('OceanBase 云控制台'))
  assert.equal(detail.sections!.find(section => section.id === 'context')!.title, '项目背景')
  assert.ok(corpus.includes('交付可运行的关键页面和前端代码'))
})

test('design engineering connects design decisions, real deliveries and shared SOP in chat', () => {
  const detail = getProjectDetail('aidesignsystem', 'zh')!
  const text = buildSiteCorpus('zh').split('(slug: aidesignsystem)')[1].split('\n### ')[0]
  const anchors = getProjectAnchors(detail, 'zh')
  assert.deepEqual(anchors.map(anchor => anchor.id), [
    'project-overview', 'context', 'design-approach', 'foundations', 'design-rule-consolidation',
    'guidance', 'code-mapping', 'skill-design', 'agent-access', 'agent-workflow', 'quality', 'delivery', 'code-delivery', 'outcomes',
  ])
  const headings = text.split('\n').filter(line => line.startsWith('#### '))
  assert.deepEqual(headings, ['#### 项目背景', '#### 设计系统改造', '#### AI 工作流应用'])
  for (const section of detail.sections!) {
    assert.ok(text.split('\n').includes('#'.repeat((section.headingLevel ?? 2) + 2) + ' ' + section.title))
  }
  const context = text.split('#### 项目背景')[1].split('#### 设计系统改造')[0]
  assert.ok(text.includes('将现有设计系统改造为 Agent Ready，关联设计资产、规范与前端实现，支撑团队向 AI 辅助的产品设计开发工作流转型'))
  const question = '如何让已有的设计系统具备服务于 Agent 的能力？'
  const observation = '结合团队利用 AI 辅助开发过程观察，我主要发现以下问题：'
  assert.deepEqual(detail.sections!.find(section => section.id === 'context')!.paragraphs[1], [
    { text: question, bold: true }, { text: observation },
  ])
  assert.match(context, /过去，设计系统主要服务于设计师和前端工程师。.*经验、沟通和设计走查.*AI 开始参与产品研发流程.*设计判断需要被 Agent 重新理解。/)
  assert.ok(context.includes(question + observation))
  assert.doesNotMatch(context, /设计意图的还原仍依赖|并主导对设计资产、组件规范与代码映射的改造|在云控制台 MaaS 项目中/)
  assert.ok(context.includes([
    '问题 | 改造思路 | 对应能力',
    '同一用途混用多个颜色变量\n只看色号难以判断状态 | 用语义明确设计意图 | 设计资产',
    '相同需求，组件组合不一\n同类工具栏按钮顺序不同 | 定义组件选用与组合规则 | 设计规则',
    '界面相似，未复用已有组件 | 建立设计属性与代码 API 的对应关系 | 代码映射',
    'Agent 难以查到组件用法\n组件名称相近，容易选错 | 按任务提供必要的设计知识 | Agent 接入',
    '同一问题在多页反复出现 | 将问题反馈到公共设计系统 | 质量保障',
    '我希望将现有设计系统改造为 Agent Ready，让团队和 AI Agent 能够遵循统一的设计与开发标准。',
    '角色 | 职责 | 成果',
    'Agent Ready 设计系统\n负责人 | 主导设计系统改造\n协同研发建立 AI 交付流程 | MaaS 产品完成代码交付并上线\n团队开始共用 AI 交付 SOP',
  ].join('\n\n')))
  assert.doesNotMatch(context, /Data Agent|推动团队向 AI 辅助的设计与开发转型|协同团队建立统一的交付流程/)
  assert.match(text, /##### 设计规则\s+.*组件选用规则、正反例和布局组合模式.*为 Agent 提供明确的设计约束[\s\S]*###### 规范文档[\s\S]*AI 对话输入框/)
  const delivery = text.split('#### AI 工作流应用')[1].split('##### 项目成果')[0]
  assert.deepEqual(delivery.split('\n').filter(line => line.startsWith('##### ')), [
    '##### 从交付设计稿到交付可运行的页面',
    '##### OceanBase 云控制台实践',
  ])
  const practice = detail.sections!.find(section => section.id === 'code-delivery')!
  assert.equal(practice.headingLevel, 3)
  assert.deepEqual(practice.legacyIds, ['delivery-code-delivery-title'])
  assert.equal(practice.images[0].hideCaption, true)
  const maas = delivery.split('##### OceanBase 云控制台实践')[1]
  assert.equal(practice.paragraphs.length, 1)
  assert.equal(typeof practice.paragraphs[0], 'string')
  assert.match(maas, /MaaS 是云控制台需要快速上线的新模块.*复用现有设计系统.*适合试点/)
  assert.match(maas, /借助 Agent.*模型市场、API Key 管理、限速限流和模型性能监控.*页面设计与前端实现/)
  assert.match(maas, /前端审核代码并与后端联调后，我验收并优化了异常流程/)
  assert.ok(maas.includes('PR 已合并，模块已上线。'))
  const aiChat = detail.sections!.find(section => section.id === 'foundations')!.subsections!.find(item => item.id === 'ai-components')!.prototypeEmbed!
  assert.ok(aiChat.preview)
  assert.equal(aiChat.url, '/prototype/astryx/index.html')
  assert.equal(aiChat.preview.showOpenLink, false)
  assert.ok(text.includes(aiChat.url))
  assert.ok(!text.includes('/prototype/dataagent/?view=welcome'))
  assert.doesNotMatch(delivery, /设计与开发协作流程的变化|当团队成员都能用 AI 生成页面|组件复用与规则更新|clarification-clarify/)
  assert.match(text, /Skill 统一设计规范和开发标准[\s\S]*用 CLI 按需查询组件[\s\S]*###### Agent 如何接入\s+已有设计稿时优先查组件映射.*只有需求描述时先通过 Skill 查设计规则.*开发时通过 CLI 查询组件用法示例和 API.*共用同一套验收标准/)
  assert.match(text, /Agent 使用示例\s+1\. 理解设计[\s\S]*2\. 查阅规范.*Skill.*布局.*规则\s+3\. 匹配组件.*CLI[\s\S]*查询用法.*CLI[\s\S]*交付检查.*Skill/)
  const roles = detail.sections!.find(section => section.id === 'outcomes')!.table!
  assert.deepEqual(roles.columns, ['产品经理', '设计师', '前端工程师'])
  assert.match(String(roles.rows[0].cells[0]), /功能范围.*优先级.*产品验收条件/)
  for (const cell of roles.rows[0].cells) assert.ok(text.includes(String(cell)))
  assert.match(text, /Figma.*前端 API/)
  assert.match(text, /跑通.*交付 SOP/)
  assert.ok(!text.includes('AI 辅助设计开发交付 SOP'))
  assert.ok(text.includes('设计与实现：利用 Skill 交付可运行的关键页面'))
  assert.match(text, /培训.*产品经理、设计师和前端工程师.*SOP.*不同角色.*直接交付/)
  assert.doesNotMatch(text, /40–50 个验收|2–3 轮修复|obdesign\//)
  const images = getChatProjectImages('zh')
  assert.ok(!images.some(image => image.src.endsWith('design-engineering-component-guide.svg')))
})

test('design decisions link to real sections and both delivery flows reach chat', () => {
  const detail = getProjectDetail('aidesignsystem', 'zh')!
  const sections = detail.sections!
  const text = buildSiteCorpus('zh').split('(slug: aidesignsystem)')[1].split('\n### ')[0]
  const decisions = sections.find(s => s.id === 'design-approach')!.table!
  const layers = sections.find(s => s.architecture)!.architecture!.layers
  assert.deepEqual(decisions.columns, ['问题', '改造思路', '对应能力'])
  assert.deepEqual(decisions.rows.map(row => row.cells[2]), layers.map(layer => layer.title))
  for (const row of decisions.rows) {
    assert.ok(sections.some(section => section.id === row.id))
    assert.ok(text.includes(row.cells.join(' | ')))
  }
  for (const [id, count] of [['agent-workflow', 6], ['outcomes', 4]] as const) {
    const flow = sections.find(section => section.id === id)!.workflow!
    assert.equal(flow.steps.length, count)
    for (const step of flow.steps) assert.ok(text.includes(step.title + '：' + step.body))
  }
  const rules = text.split('##### 设计规则')[1].split('##### 代码映射')[0]
  const ruleItems = sections.find(section => section.id === 'design-rule-consolidation')!
    .subsections!.find(item => item.id === 'rule-practice')!.listItems!
  assert.equal(ruleItems.length, 4)
  assert.ok(ruleItems.every(item => typeof item === 'string'))
  assert.ok(rules.includes([
    '以 AI 对话输入框为例，随着文件上传、对象引用和任务选择等能力增加，输入框需要承载越来越多的信息。我将这些内容分为上下文和操作功能两类。由于两者的交互目的不同，我在输入框内将它们分区展示。',
    '- 区分上下文与操作：附件和引用对象展示在输入内容上方。',
    '- 保持操作区域稳定：上传和发送按钮位于底部操作区。',
    '- 避免无效功能干扰：仅在支持文件分析时提供上传入口。',
    '- 控制组件复杂度：仅在支持多种任务类型时提供任务选择器。',
  ].join('\n\n')))
  assert.doesNotMatch(rules, /设计判断 \| Agent 执行规则|我将这些内容分为两类。/)
  assert.match(rules, /###### DESIGN\.md 组织[\s\S]*产品定位.*Token.*全局样式.*交互状态.*布局模式.*验收标准/)
  assert.match(rules, /全局设计约束[\s\S]*Data Agent 项目从 0 到 1.*持续迭代.*DESIGN\.md.*指导和约束 Agent 生成和检查页面/)
  assert.doesNotMatch(rules, /AI 写作助手|日报\.xlsx|对比这条产线近两周的产量|把附件和引用混在底部操作区/)
  const quality = text.split('##### 质量保障')[1].split('#### AI 工作流应用')[0]
  assert.match(quality, /用 Skill 交付需求.*双周定期处理和评审.*是否更新组件和规范/)
  assert.doesNotMatch(quality, /每周走查|问题反馈与迭代机制|区分项目特例和共性问题/)
  assert.doesNotMatch(quality, /反馈示例|多个页面重复实现同一套提问澄清流程|已上传的附件与上传按钮混在一起|旧版组件不支持的属性/)
  assert.ok(quality.includes('后续计划用反馈案例评估 Agent'))
  const loop = sections.find(section => section.id === 'quality')!.feedbackLoop!
  assert.deepEqual(loop.steps, ['提交反馈', '联合评审', '分类更新', '复测原需求', '审核共享'])
  assert.ok(quality.includes(loop.steps.join(' → ')))
  assert.ok(quality.includes(loop.returnLabel))
  const delivery = sections.find(section => section.id === 'delivery')!
  assert.equal(delivery.chapterTitle, 'AI 工作流应用')
  assert.equal(delivery.headingLevel, 3)
  const comparison = delivery.workflowComparison!
  assert.deepEqual(comparison.columns, ['环节', '传统工作流', 'AI 辅助工作流'])
  assert.deepEqual(comparison.rows, [
    ['设计表达', '设计稿与交互标注', '设计规则与可运行页面'],
    ['页面实现', '前端根据设计稿实现', '设计师等角色借助 Agent 实现'],
    ['体验验收', '页面完成后设计走查', '实现过程中验证交互状态'],
    ['工程审核', '前端负责实现与调整', '前端审核代码并完成联调'],
    ['问题沉淀', '修复当前页面', '同步改进公共组件与规则'],
  ])
  const workflow = text.split('##### 从交付设计稿到交付可运行的页面')[1].split('##### OceanBase 云控制台实践')[0]
  assert.ok(workflow.includes([
    '环节 | Before · 传统工作流 | After · AI 辅助工作流',
    ...comparison.rows.map(row => row.join(' | ')),
  ].join('\n\n')))
  assert.doesNotMatch(text, /共同明确验收条件|按映射复用组件/)
  assert.doesNotMatch(text, /<Button|obdesign\//)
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
      for (const section of detail.sections ?? []) assert.equal(anchors.some(({ id, title }) => id === section.id && title === section.title), !section.hideTitle)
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
  assert.ok(engineering.includes('Tags: Agent Ready, 设计系统改造, AI 工作流, 工程协作'))
  assert.ok(projectText('dataagent').includes('Tags: AI Native, 产品判断, 智能交互, 场景验证'))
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
