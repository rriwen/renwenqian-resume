import type { Locale } from '../i18n/translations'

export const projectCategories = [
  { id: 'ai-products', label: { zh: 'AI 产品',} },
  { id: 'design-systems', label: { zh: 'AI 设计工程',} },
  { id: 'data-tools', label: { zh: '平台工具',} },
] as const

export type ProjectCategory = (typeof projectCategories)[number]['id']

export type Project = {
  id: number
  slug: string
  title: string
  navigationTitle?: Partial<Record<Locale, string>>
  hiddenFromNavigation?: boolean
  category: ProjectCategory
  /** 封面图 URL（如 `/images/cover.gif`）；支持静态图与 GIF 动图 */
  image: string
  /** 详情页首图与项目卡片不同时，单独指定首图和预览图注。 */
  overviewImage?: { src: string; caption: string }
  /** 项目标签随记录保存，调整排序不会错配。 */
  tags: Record<Locale, string[]>
}

export const projects: Project[] = [
  {
    navigationTitle: { zh: 'Data Agent' },
    id: 1, slug: 'dataagent', title: 'Data Agent',
    category: 'ai-products',
    image: '/images/datapilot-hero.png',
    tags: { zh: ['AI Native', '用户增长', '商业化'],},
  },
  {
    id: 12, slug: 'maas', title: 'OceanBase MaaS',
    navigationTitle: { zh: 'MaaS 平台' },
    category: 'ai-products',
    image: '/images/maas/market.png',
    tags: { zh: ['开发者体验', '模型服务', '前端实现'] },
  },
  {
    navigationTitle: { zh: 'AgentOps',},
    hiddenFromNavigation: true,
    id: 2, slug: 'agentops', title: 'Agent 可观测产品',
    category: 'ai-products',
    image: '/images/agentops-execution-trace.jpg',
    tags: { zh: ['MVP', '可观测性', '产品设计'],},
  },
  {
    id: 10, slug: 'text2sql', title: 'Text2SQL',
    category: 'ai-products', image: '/images/text2sql-overview.jpg',
    tags: { zh: ['AI 辅助', 'SQL 编辑器', '产品界面设计'],},
  },
  {
    hiddenFromNavigation: true,
    id: 3, slug: 'Memory', title: 'Agent 记忆插件',
    category: 'ai-products',
    image: '/images/memory-m0-hero.jpg',
    tags: { zh: ['全栈设计'],},
  },
  {
    id: 6, slug: 'databaseops', title: '数据库运维平台',
    category: 'data-tools',
    image: '/images/databaseops-hero.jpg',
    tags: { zh: ['工具应用', '数据库运维'],},
  },
  {
    id: 5, slug: 'datadevelop', title: 'SQL 编辑器',
    navigationTitle: { zh: '开发编辑器' },
    category: 'data-tools',
    image: '/images/datadevelop-hero.jpg',
    overviewImage: { src: '/images/datadevelop-sql-editor.jpg', caption: 'SQL 编辑器布局' },
    tags: { zh: ['工具应用', '数据库开发'],},
  },
  {
    id: 11, slug: 'workflow-editor', title: '任务流编辑器',
    hiddenFromNavigation: true,
    category: 'data-tools', image: '/images/datadevelop-workflow.jpg',
    tags: { zh: ['任务编排', '复杂交互'],},
  },
  {
    id: 4, slug: 'aidesignsystem', title: 'AI 设计工程',
    category: 'design-systems',
    image: '/images/aidesignsystem-hero.jpg',
    tags: { zh: ['AI 设计工作流', '组件化设计', '设计与代码协同'],},
  },
  {
    id: 7, slug: 'design-token', title: 'Design Token',
    category: 'design-systems', image: '/images/aidesignsystem-hero.jpg',
    tags: { zh: ['设计系统'],},
  },
  {
    id: 8, slug: 'skills', title: 'Skills',
    category: 'design-systems', image: '/images/aidesignsystem-skill-exploration.jpg',
    tags: { zh: ['设计工程', 'Skills'],},
  },
  {
    id: 9, slug: 'design-md', title: 'DESIGN.md',
    category: 'design-systems', image: '/images/aidesignsystem-hero.jpg',
    tags: { zh: ['设计规范'],},
  },
]

export function getProjectGroups(items: readonly Project[] = projects) {
  return projectCategories.map((category) => ({
    ...category,
    projects: items.filter((project) => project.category === category.id),
  }))
}

export function getProjectTitle(project: Project, _locale: Locale) {
  return project.title
}

export function getProjectBySlug(slug: string | undefined): Project | undefined {
  if (!slug) return undefined
  const canonicalSlug = slug === 'ai-智能问数' ? 'dataagent' : slug
  return projects.find((p) => p.slug === canonicalSlug)
}

export function getAdjacentProjects(slug: string): { prev?: Project; next?: Project } {
  const i = projects.findIndex((p) => p.slug === slug)
  if (i === -1) return {}
  return {
    prev: i > 0 ? projects[i - 1] : undefined,
    next: i < projects.length - 1 ? projects[i + 1] : undefined,
  }
}

export function getProjectNavigationTitle(project: Project, locale: Locale) {
  return project.navigationTitle?.[locale] ?? getProjectTitle(project, locale)
}

/** 具体编辑器案例显式指定标签，合集入口仍使用默认地址。 */
export function getProjectCasePath(slug: string) {
  if (slug === 'datadevelop') return '/project/datadevelop?editor=sql'
  if (slug === 'workflow-editor') return '/project/datadevelop?editor=workflow'
  return `/project/${slug}`
}
