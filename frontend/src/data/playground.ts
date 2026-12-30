export const tokenHub = {
  title: 'Token 用量',
  description: '看看我每天的 token 消耗',
  details: '在 AI Lab 打开交互图表，可切换 2D/3D 和配色，查看每日用量详情。每次打开图表时默认静音，可通过音量按钮开启色块悬停音效。线上使用已发布的用量快照，刷新会重新读取快照；本机开发环境可通过刷新按钮读取当前已登录 Codex 账号的最新每日汇总。',
}

export const promptSquare = {
  title: '4x 提示词库',
  details: '点击打开提示词弹窗，支持卡片与列表布局切换；支持关键词搜索、标签筛选与刷新；每条包含标题、标签和 Markdown 内容，可一键复制提示词原文。',
  description: '按关键词或标签找到适合当前任务的提示词，一键复制完整内容',
}

export const generativeHelp = [
  {
    title: '解决什么问题',
    text: 'AI 用文字给出方案后，用户想改其中一项，往往要再问一轮，或把内容复制到其他工具里重新整理。',
  },
  {
    title: '对产品的价值',
    text: '生成式 UI 根据任务把回答变成可交互的卡片、图表或表单。用户可以直接调整某天的行程，也可以修改一笔支出，立即看到更新后的总额和占比。',
  },
]

/** Full catalog for experiment URLs and the site assistant. The home grid has its own order. */
export const labProjects = [
  { id: 'token', ...tokenHub },
  {
    id: 'generative', title: '生成式 UI', description: '用一句话生成行程表或账单，直接在卡片上调整日程或金额',
    details: generativeHelp.map(section => section.title + '\n' + section.text).join('\n'),
  },
  {
    id: 'context', title: '上下文管理', description: '锁定关键信息或压缩历史对话，决定 AI 回答时能参考哪些内容',
    details: '在上下文列表上方补充偏好或约束，在「对话体验」里继续追问。AI 回复以 Markdown 格式流式显示，可随时停止生成。',
  },
  {
    id: 'dna', title: '设计 DNA 提取', description: '从截图中提取配色并估算字号和间距，调整后可导出为 CSS 变量',
    details: '调整圆角时，预览里的按钮和分段控制器会同步变化。点击右上角「导出」，选择 DESIGN.md、CSS 或 JSON 即可下载当前设计变量。',
  },
  { id: 'editor', title: '文本智能编辑', description: '选中一段文字让 AI 润色或精简，确认改写效果后再替换原文', details: '选中文字后可让 DeepSeek 改写或解答问题。改写结果先预览，点击替换才会修改原文。' },
  { id: 'arena', title: '模型 A&B 测试', description: '从两份匿名回答中选出更有用的一份，投票后再揭晓模型名称' },
  { id: 'canvas', title: '无限画布', description: '沿不同的对话分支继续追问，再把各条思路整合成一份方案' },
  { id: 'trace', title: 'Agent 执行可视化', description: '对照时间轴上每一步的耗时和状态，定位响应慢或出错的环节', details: '耗时、费用与执行数据均为本地模拟，不代表真实业务成果。' },
  { id: 'replay', title: 'Agent 对话回放', description: '逐轮回放智能体的查询过程，核对每次回答引用了哪些数据', details: '只回放模拟记录，不重新执行工具。' },
  {
    id: 'personality', title: 'Agent 人设风格', description: '调整语气、篇幅和论证方式，看看 AI 会怎样回答同一个问题',
    details: '发送前，示例回答会随人设参数变化。「对话体验」支持连续追问，AI 回复以 Markdown 格式流式显示。途中切换人设会保留已有对话，新参数从下一次提问生效。',
  },
  {
    id: 'agents', title: '多 Agent 协作', description: '为智能体分配设计、写作和检查任务，逐步查看各自的成果',
    details: '默认任务可直接在本地演示。替换任务后，点击「开 始」即可让 AI 按角色顺序协作。拖动角色图标或使用上下箭头可以调整执行顺序。',
  },
  { id: 'prompts', ...promptSquare },
] as const

export type LabProject = typeof labProjects[number]
export type LabId = LabProject['id']
export type ExperimentId = Exclude<LabId, 'token' | 'editor' | 'trace' | 'replay' | 'prompts'>

export const labPath = (id?: LabId) => id ? '/#lab/' + id : '/#lab'

export function legacyLabPath(hash: string) {
  return labPath(labProjects.find(project => '#' + project.id === hash)?.id)
}
