import type { Locale } from '../i18n/translations'
import type { ProjectDetailBlock } from './projectDetailTypes'
import { getDataPilotContent } from './projects/dataPilot'
import { getDesignEngineeringContent } from './projects/designEngineering'
import { maasDetail } from './projects/maas'
import { text2sqlDetail } from './projects/text2sql'
import { workflowEditorDetail } from './projects/workflowEditor'
import { databaseOpsDetail } from './projects/databaseOpsDetail'
import { sqlEditorDetail } from './projects/sqlEditor'
import { agentOpsDetail } from './projects/agentOps'

export type * from './projectDetailTypes'
export { DATABASE_OPS_PROTOTYPE_URL } from './projects/databaseOpsDetail'

const details = new Map<string, ProjectDetailBlock>([
  ['Memory', {
    tags: ['记忆系统', 'Agent 友好', '产品设计'],
    paragraphs: [
      'seekdb M0 是面向 OpenClaw 一键部署的轻量级记忆插件产品。',
      '产品通过一键部署（基于 Skills）让 Agent 获得可检索、可复用的记忆能力，相比原生方案响应更快、token 消耗更低；同时内置经验自动提取与多轮验证机制，驱动 Agent 持续进化。',
      '我作为产品设计师负责：',
    ],
    highlightBullets: [
      {
        keyword: '产品设计创新探索',
        text: '设计基于 Skills 的一键部署流程方案，让 Agent 零配置启用记忆能力；设计「 OpenClaw 工作经验自动提取 → 多轮验证 → 反馈优化」的闭环机制，驱动 Agent 持续进化。',
      },
      {
        keyword: '设计与前端交付',
        text: '独立完成产品官网与记忆管理后台的视觉设计、内容规划和前端代码；结合 AI 辅助开发，使用 Skill 与组件库完成页面和组件实现，在 2 周内完成从设计到上线的交付。',
      },
    ],
    afterHighlightBullets:
      '产品在两周内快速孵化落地，目前已进入公测阶段、正在启动商业化规划。',
    externalUrl: 'https://m0.seekdb.ai/',
    gallery: [
      { src: '/images/memory-m0-admin.gif', previewSize: [3024, 1510], caption: '记忆管理交互' },
      { src: '/images/memory-m0-experience-flow.png', previewSize: [1024, 1024], caption: '经验沉淀逻辑' },
    ],
  }],
  ['maas', maasDetail],
  ['text2sql', text2sqlDetail],
  ['workflow-editor', workflowEditorDetail],
  ['design-token', { tags: ['设计系统'], paragraphs: ['内容准备中。'], gallery: [] }],
  ['skills', {
    tags: ['设计工程', 'Skills'],
    paragraphs: ['将组件用法、工程安装与交互约束整理为 Skill，结合组件库应用于 Data Agent、记忆插件及官网开发，交付页面与组件代码。'],
    gallery: [
      { src: '/images/aidesignsystem-skill-exploration.jpg', previewSize: [3023, 1607], caption: 'Skill 探索' },
      { src: '/images/aidesignsystem-design-agent.jpg', previewSize: [3024, 1646], caption: '设计 Agent 搭建' },
    ],
  }],
  ['design-md', { tags: ['设计规范'], paragraphs: ['内容准备中。'], gallery: [] }],
  ['databaseops', databaseOpsDetail],
  ['datadevelop', sqlEditorDetail],
  ['agentops', agentOpsDetail],
])

export function getProjectDetail(slug: string, locale: Locale): ProjectDetailBlock | undefined {
  if (slug === 'aidesignsystem') return getDesignEngineeringContent(locale)
  if (slug === 'dataagent') {
    const content = getDataPilotContent(locale)
    return {
      tags: content.tags,
      paragraphs: content.paragraphs,
      externalUrl: content.demoUrl,
      gallery: Object.values(content.parts).flatMap((part) => part.sections.flatMap((section) => section.images)),
    }
  }
  return details.get(slug)
}
