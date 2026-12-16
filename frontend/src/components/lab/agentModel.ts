export const sampleBrief = '给阅读应用设计一周体验计划，让通勤读者每天都能读完一段。'

export function isDemoTask(task: string) {
  return task.trim() === sampleBrief
}

export const agents = {
  plan: {
    label: '产品经理', goal: '确定目标和范围',
    example: '先验证读者能否在一站地铁内读完。首周每天提供一篇五分钟以内的短文，允许跳过和补读，观察次日继续阅读的人数。',
  },
  design: {
    label: '设计师', goal: '规划界面和交互',
    example: '首页只保留今日短文和预计阅读时间。读完后，一枚圆点点亮本周进度，轻触空心圆点即可补读错过的文章。',
  },
  write: {
    label: '文案编辑', goal: '撰写界面文案',
    example: '首页标题用「下一站前，刚好读完」。按钮写「读一篇 · 4 分钟」。完成后显示「今天读到这里，明天再见」。',
  },
  build: {
    label: '工程师', goal: '拆解实现步骤',
    example: '按本地日期生成七个阅读槽位，用文章编号记录进度。提前缓存下一篇，离线也能继续，联网后再同步阅读记录。',
  },
  check: {
    label: '评审员', goal: '检查风险和遗漏',
    example: '检查地铁断网、中途锁屏和错过一天的情况。进度除了颜色还应提供文字说明，补读不影响当天的推荐。',
  },
}
export type Agent = keyof typeof agents
export const roles = Object.keys(agents) as Agent[]
export const defaultRoles: Agent[] = ['plan', 'design', 'check']

export function moveRole(order: Agent[], index: number, offset: number) {
  const to = index + offset
  if (offset === 0 || !order[index] || !order[to]) return order
  const copy = order.slice()
  copy.splice(to, 0, ...copy.splice(index, 1))
  return copy
}

export function handoff(task: string, order: Agent[], outputs: string[]) {
  return JSON.stringify({
    task,
    contributions: outputs.map((text, index) => ({ role: agents[order[index]].label, text })),
    next: order[outputs.length + 1] ? agents[order[outputs.length + 1]].label : null,
  })
}

export function instructions(agent: Agent) {
  const { label, goal } = agents[agent]
  return `你是${label}，负责${goal}。根据 JSON 中的 task，承接 contributions 里已有的工作，完成本角色的具体交付物。若有 next 角色，确保其可以接着工作。中文纯文本，180 字内。直接写交付物，不要复述要求、虚构执行或声称已做过用户调研。`
}

export function demoStep(agent: Agent, signal: AbortSignal) {
  return new Promise<string>((resolve, reject) => {
    signal.throwIfAborted()
    const abort = () => { clearTimeout(timer); reject(signal.reason) }
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', abort)
      resolve(agents[agent].example)
    }, 1000)
    signal.addEventListener('abort', abort, { once: true })
  })
}
