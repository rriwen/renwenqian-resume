import type { ProjectDetailBlock, ProjectGalleryItem } from '../projectDetailTypes'
import type { DataPilotSection } from './dataPilot'
import { getCaseStudyMethods, getProjectLead } from './caseStudyPresentation'

function figure(name: string, caption: string, previewSize: [number, number]): ProjectGalleryItem {
  return { src: `/images/maas/${name}.png`, caption, previewSize, simulated: true, zoomable: true }
}

export const maasIntroduction = getProjectLead('maas', 'zh')
export const maasCover = { ...figure('market', '模型市场', [2560, 1436]), hideCaption: true }
export const maasFlow = figure('flow', '开发者任务路径', [2006, 968])

function board(name: string, caption: string, compactHeight: number) {
  return {
    wide: { ...figure(name, caption, [2008, 1104]), hideCaption: true },
    compact: { ...figure(name + '-compact', caption, [780, compactHeight]), hideCaption: true },
  }
}

export const maasBoards = {
  selection: board('chooser', '从模型市场查看所选模型的调用示例', 1838),
  usage: board('usage-limits', '对照同一 API Key 的用量监控与限速限额', 2098),
}

// Illustrative coordinates only. Keep model values out of the site corpus.
export const maasModelPerformance = {
  description: '不同模型的平均吞吐量与 P90 首字延迟对比（示例数据）',
  regions: {
    lowLatency: '适合实时对话',
    highThroughput: '适合长文本生成',
    balanced: '低延迟 · 高吞吐',
  },
  maxThroughput: 170,
  maxLatency: 4,
  models: [
    { name: 'DeepSeek-V4.1-Flash-1017', throughput: 158, latency: 0.28, color: '#4b72de' },
    { name: 'DeepSeek-V4-Pro', throughput: 62, latency: 1.15, color: '#139b77' },
    { name: 'Qwen3.5-Plus', throughput: 81, latency: 0.64, color: '#ff8546' },
    { name: 'Qwen3.5-Flash', throughput: 128, latency: 0.91, color: '#825ace' },
    { name: 'GLM-5.3', throughput: 109, latency: 1.66, color: '#df60be' },
    { name: 'GLM-5.3-Flash', throughput: 138, latency: 1.4, color: '#e8545c' },
    { name: 'GLM-5.2', throughput: 43, latency: 1.88, color: '#47aed7' },
    { name: 'Doubao-Seed-2.1-Pro', throughput: 88, latency: 2.13, color: '#80b54c' },
    { name: 'MiniMax-M2.5', throughput: 141, latency: 2.39, color: '#219baf' },
    { name: 'Kimi-K2.5', throughput: 39, latency: 2.68, color: '#cc5482' },
    { name: 'DeepSeek-V3.2', throughput: 25, latency: 3.12, color: '#6156af' },
    { name: 'Doubao-Seed-2.0-Lite', throughput: 105, latency: 3.58, color: '#efb023' },
  ],
}

const selectionGoal = '让模型接入更简单'
const usageGoal = '让批量调用更可控'
const performanceGoal = '让模型对比更直观'

export const maasDesignColumns = ['产品功能', '用户目的', '设计目标']

export const maasDesignDecisions = [
  {
    features: ['模型市场'],
    purpose: '用业务样本验证模型效果',
    dimension: selectionGoal,
  },
  {
    features: ['用量监控', '限速限额'],
    purpose: '在限额内按时完成批量任务',
    dimension: usageGoal,
  },
  {
    features: ['模型性能对比'],
    purpose: '权衡首字延迟与输出速度',
    dimension: performanceGoal,
  },
]

export const maasJourney: NonNullable<DataPilotSection['diagram']> = {
  kind: 'paths',
  caption: maasFlow.caption,
  lanes: [
    {
      title: '在线客服',
      steps: [
        { title: '用户提问', actor: 'requester', actorLabel: '开发者任务' },
        { title: '流式调用模型' },
        { title: '回复慢', actor: 'bi', actorLabel: '观察信号' },
        { title: '对比模型性能', detail: 'P90 首字延迟 / 平均吞吐量', actor: 'ai', actorLabel: '判断依据' },
        { title: '试用候选模型' },
        { title: '实测响应' },
      ],
      processingLabel: '关注用户要等多久才能看到回复，以及后续输出是否流畅',
    },
    {
      title: '离线工单处理',
      steps: [
        { title: '工单入队' },
        { title: '批量调用模型' },
        { title: '部分返回 429', actor: 'bi', actorLabel: '观察信号' },
        { title: '核对限流规则', detail: '请求次数 / Token 用量', actor: 'ai', actorLabel: '判断依据' },
        { title: '调整批次与间隔' },
        { title: '复测耗时' },
      ],
      processingLabel: '关注每分钟能处理多少条工单，整批摘要能否按时完成',
    },
  ],
}

export const maasDetail: ProjectDetailBlock = {
  tags: getCaseStudyMethods('maas', 'zh'),
  paragraphs: ['为应用开发者设计模型服务控制台，支持接入并验证模型、规划批量调用、对比模型性能。'],
  sections: [
    {
      id: 'project-background',
      title: '项目背景',
      paragraphs: [
        'OceanBase MaaS 通过统一 API 接入多家模型服务，企业可按项目分配额度、按应用管理用量。',
      ],
      table: {
        columns: ['我的职责', '目标', '交付成果'],
        rows: [{
          id: 'maas-background-summary',
          cells: [
            '交互与界面设计\n前端实现与验收',
            '从 0 到 1 搭建 MaaS 平台\n验证 AI Native 产研协作流程',
            'PR 提交合并\n平台上线',
          ],
        }],
      },
      images: [],
    },
    {
      id: 'service-scenario',
      title: '用户场景',
      paragraphs: [
        '以智能客服为例，开发者先用典型问答和工单验证模型效果。在线答疑要尽快响应，夜间工单摘要则要按调用限额分批生成，在早班交接前完成。',
      ],
      images: [],
    },
    {
      id: 'design-approach',
      title: '如何设计',
      paragraphs: [],
      images: [],
    },
    {
      id: 'model-selection',
      legacyIds: ['first-call'],
      title: selectionGoal,
      paragraphs: [
        '开发者可按近期性能和可用率初筛模型，直接用调用示例验证效果，减少查文档、核对参数的步骤。',
      ],
      images: [maasBoards.selection.wide],
    },
    {
      id: 'rate-limits',
      title: usageGoal,
      paragraphs: [
        '长工单可能先触发 Token 限流。开发者可对照请求数和 Token 上限，估算每分钟能处理多少条工单。',
      ],
      images: [maasBoards.usage.wide],
    },
    {
      id: 'monitoring',
      title: performanceGoal,
      paragraphs: [
        '首字返回快，整段内容未必生成得快。开发者可结合首字延迟和吞吐量初筛模型，再用业务样本验证。',
      ],
      images: [],
    },
    {
      id: 'delivery',
      title: '设计交付',
      paragraphs: [
        [
          { text: '借助 ' },
          { text: 'AI 设计系统', href: '/project/aidesignsystem' },
          { text: ' 提供的 Skill 和 CLI 工具，设计师与 Agent 协作完成设计与前端实现。研发负责代码评审与联调，设计师验收并优化异常流程。' },
          { text: '提交的 PR 已合并，平台已上线', bold: true },
          { text: '。团队开始共用这套 AI Native 交付流程。' },
        ],
      ],
      images: [],
    },
  ],
  gallery: [],
}
