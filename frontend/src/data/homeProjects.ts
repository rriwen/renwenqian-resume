import { getAdjacentProjects, getProjectBySlug, type Project } from './projects'
import { getProjectNavigationGroups } from './projectViews'

// Card thumbnails stay separate from the original images used by case studies and chat.
export const featuredProjects = ['dataagent', 'aidesignsystem'].map(slug => ({
  project: getProjectBySlug(slug)!,
  thumbnail: `/images/home-previews/${slug}.jpg`,
}))

const groups = getProjectNavigationGroups()
const isListed = (project: Project) => !project.hiddenFromNavigation &&
  (project.category !== 'design-systems' || project.slug === 'aidesignsystem')

export const portfolioGroups = groups.map(group => ({
  ...group, projects: group.projects.filter(isListed),
}))

const featured = featuredProjects.map(({ project }) => project)
const remaining = groups.flatMap(group => group.projects).filter(project => !featured.includes(project))
export const indexProjects = remaining.filter(isListed)

/** Follow the homepage in a loop. A legacy case can be the current page, never a destination. */
export function getProjectNeighbors(slug: string) {
  const order = [...featured, ...remaining.filter(project => isListed(project) || project.slug === slug)]
  const { prev, next } = getAdjacentProjects(slug, order)
  return { prev: prev ?? order[order.length - 1], next: next ?? order[0] }
}

export const projectDescriptions: Record<string, string> = {
  dataagent: "让一次问数变成可复用的报告",
  maas: "企业开发者的模型服务控制台",
  text2sql: "用自然语言编写和修改 SQL",
  databaseops: "全链路自助体验优化和体验度量",
  datadevelop: "SQL 开发和任务编排",
  aidesignsystem: "团队共用的 AI 设计交付流程",
};
