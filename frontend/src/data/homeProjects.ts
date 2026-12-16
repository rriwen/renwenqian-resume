import { getProjectBySlug } from './projects'

// Card thumbnails stay separate from the original images used by case studies and chat.
export const featuredProjects = ['dataagent', 'aidesignsystem', 'databaseops', 'datadevelop'].map(slug => ({
  project: getProjectBySlug(slug)!,
  thumbnail: `/images/home-previews/${slug}.jpg`,
}))

export const projectDescriptions: Record<string, string> = {
  dataagent: "让一次问数变成可复用的报告",
  databaseops: "全链路自助体验优化和体验度量",
  datadevelop: "SQL 开发和任务编排",
  aidesignsystem: "支撑设计工作流 AI 转型的资产",
};
