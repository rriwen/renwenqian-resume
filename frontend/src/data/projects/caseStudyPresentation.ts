import type { Locale } from '../../i18n/translations'

/** Short display introductions; full case copy remains in projectDetails. */
const introductions: Record<string, Record<Locale, string>> = {
  dataagent: { zh: '从自然问数到可持续使用的智能分析应用' },
  agentops: { zh: '从执行链路与结果回放入手，让 Agent 的运行过程可观察、可排查',},
  text2sql: { zh: 'AI 能力融入现有工具，用自然语言辅助 SQL 编写与修改',},
  datadevelop: { zh: '围绕数据库开发任务，持续打磨 SQL 编辑与数据操作体验',},
  'workflow-editor': { zh: '通过可视化编排，组织数据任务的执行顺序与依赖关系',},
  aidesignsystem: { zh: '将设计系统面向 AI 改造，关联设计资产、规范与前端实现，支撑团队 AI 工作流转型' },
  Memory: { zh: '让 Agent 的经验可积累、可检索、可复用',},
  skills: { zh: '将组件用法与工程约束整理为可复用的 AI 协作规则',},
}
export const getCaseStudyIntroduction = (slug: string, locale: Locale) => introductions[slug]?.[locale]

/** Some project headers use a dedicated lead or cover more than one case. */
const projectLeads: Record<string, Record<Locale, string>> = {
  dataagent: { zh: '一次问数变成可复用的分析应用，让 Agent 分析可信、成果可用、修改可控' },
  maas: { zh: '面向企业应用开发者，设计模型服务控制台' },
  databaseops: { zh: '围绕新用户自助体验，重构核心任务链路的交互流程' },
  datadevelop: { zh: '围绕数据查询与任务编排，持续打磨 SQL 开发和任务编排的操作体验' },
}
export const getProjectLead = (slug: string, locale: Locale) =>
  projectLeads[slug]?.[locale] ?? getCaseStudyIntroduction(slug, locale)

/** Methods shown in the case header, independent of project categories. */
const methods: Record<string, string[]> = {
  dataagent: ['产品定义', '智能交互', '体验度量'],
  databaseops: ['复杂系统', '问题诊断', '流程重构', '体验度量'],
  maas: ['AI 基础设施', '开发者体验', '前端实现'],
  agentops: ['产品孵化', '场景分析', '原型设计'],
  text2sql: ['产品设计', 'AI 交互', '专业工具'],
  datadevelop: ['开发者体验', '用户访谈', '可用性测试', '设计规范'],
  'workflow-editor': ['流程梳理', '交互设计', '方案对比'],
  aidesignsystem: ['Agent Ready', '设计系统改造', 'AI 工作流'],
  Memory: ['产品设计', '交互设计', 'AI 辅助开发'],
  'design-token': ['Design Token'],
  skills: ['Skill 编写', '组件复用', 'AI 辅助开发'],
  'design-md': ['DESIGN.md'],
}
export const getCaseStudyMethods = (slug: string, _locale: Locale): string[] =>
  methods[slug] ?? []

const detailOnlyMethods: Record<string, string[]> = {
  databaseops: ['问题诊断'],
  datadevelop: ['用户访谈'],
}
export const getProjectSummaryMethods = (slug: string, locale: Locale) => {
  if (slug === 'dataagent') return ['AI Native', '产品判断', '智能交互', '场景验证']
  return getCaseStudyMethods(slug, locale).filter(tag => !detailOnlyMethods[slug]?.includes(tag))
}
