import type { Locale } from '../../i18n/translations'
import { getProjectLead } from './caseStudyPresentation'

/** 展示文案。项目事实、表格与证据由 databaseOpsDetail 维护。 */
export function getDatabaseOpsVisualCopy(locale: Locale) {
  return {
    intro: getProjectLead('databaseops', locale),
    coverCaption: '迁移对象选择设计方案，保留早期版本的步骤名称',
    background: '背景目标',
    journey: '从完整旅程，找到关键卡点',
    interaction: '① 把「准备、配置、帮助」放进同个流程',
    flowLabel: '优化后的任务创建链路',
    flow: ['连接数据源', '设置迁移类型', '选择迁移对象'],
    flowNotes: ['源端与目标端', '确定迁移方式', '明确迁移范围'],
    sourceCaption: '创建流程原型：新建数据源与帮助文档并置，保留早期版本的步骤名称',
    before: '卡点', after: '优化',
    sourceEvidence: '查看原流程界面',
    prototype: '体验交互原型', openPrototype: '单独打开原型',
    strengths: '优', limitations: '劣',
    objectTitle: '① 让选择对象，回到可见的操作',
    ruleTitle: '② 把复杂规则拆成可操作的条件',
    resultsTitle: '验证结果',
    baseline: '优化前 · 全量用户', observed: '优化后 · 新用户',
    metric: '任务创建完成率',
    resultsCaption: '按原始对比图重绘，转化率为相邻阶段转化率；优化前后两步数量为估算。原图优化后为 92 / 160（57.5%），与上方 75% 指标分别保留，统计口径待核对。',
    measurement: '两项数据来自不同时间、不同用户群的同类行为埋点，可观察任务完成情况。任务耗时受其他因素影响，未达到预期目标，但目标用户对交互重构给予正向反馈。',
    original: '阅读原版案例',
  }
}

export const DATABASE_OPS_SETUP_IMAGE = '/images/databaseops-visual-source-setup.jpg'
export const DATABASE_OPS_RULE_IMAGE = '/images/databaseops-visual-rule-matching.jpg'

export const databaseOpsPrototypeSteps = {
  setup: {
    src: DATABASE_OPS_SETUP_IMAGE,
    caption: '配置目标端时，可直接新建数据源。',
    sourceRegion: { x: 208, y: 180, width: 360, height: 540, sourceWidth: 1280, sourceHeight: 720 },
  },
  selection: {
    src: DATABASE_OPS_RULE_IMAGE,
    caption: '选择迁移对象时，可按规则批量匹配表。',
    sourceRegion: { x: 236, y: 266, width: 380, height: 330, sourceWidth: 1440, sourceHeight: 1098 },
  },
}


