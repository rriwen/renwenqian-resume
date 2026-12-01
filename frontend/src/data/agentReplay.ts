import { traceSpans, type TraceSpan } from './traceWaterfall'
export type ReplayStep = { title: string; status: '完成' | '异常'; duration: string; summary: string; input: string; output: string; confirmed: string; pending: string; layers: number[] }
export type ReplayRound = { question: string; time: string; answer: string; nodes: string[]; steps: ReplayStep[] }
export const replayLayers = ['Agent', '应用', '指标', 'SQL', '数据']
const scenarioRounds: ReplayRound[] = [
  { question: '昨天冰箱工厂达标了吗？', time: '08:36:00', answer: '昨日完成 15,640 台，达成率 97.75%。B 线夜班较计划少 320 台，需要进一步核查原因。', nodes: ['昨日产量是否达标', '生产日报 · 97.75%', '产量 / 计划产量', '查询生产实绩', '生产报工表'], steps: [
    { title: '确认统计范围', status: '完成', duration: '1.2s', summary: '明确日期、工厂和达成率口径。', input: '问题：昨天冰箱工厂达标了吗？\n范围：昨日，全厂，各产线及班次。', output: '统计日期：2026-11-30\n达成率 = 实际产量 / 计划产量。', confirmed: '统计日期与计算口径已明确', pending: '尚未读取实际产量', layers: [0, 2] },
    {"title": "关联生产数据来源", "status": "完成", "duration": "0.9s", "summary": "找到计划与报工数据，核查字段和访问范围。", "input": "昨日全厂各产线及班次。", "output": "已关联生产计划表与报工表。", "confirmed": "数据来源可用", "pending": "尚未计算产量", "layers": [2, 4]},
    { title: '查询计划与实际产量', status: '完成', duration: '3.8s', summary: '按产线与班次关联计划和报工数据。', input: '数据对象：生产计划表、生产报工表\n分组：产线、班次\n日期：2026-11-30', output: '计划 16,000 台，实际 15,640 台。\nB 线夜班计划 4,000 台，实际 3,680 台。', confirmed: 'B 线夜班少产 320 台', pending: '缺口原因尚未核实', layers: [2, 3, 4] },
    {"title": "核对产量缺口", "status": "完成", "duration": "0.9s", "summary": "核对计划与实际差值，定位缺口所在班次。", "input": "计划 16,000 台，实际 15,640 台。", "output": "全厂缺口 360 台，其中 B 线夜班缺口 320 台。", "confirmed": "差值与达成率一致", "pending": "少产原因仍需核查", "layers": [1, 2]},
    { title: '汇总生产日报', status: '完成', duration: '2.1s', summary: '展示达成率，并保留数据来源。', input: '本轮查询结果：计划、实际、产线与班次明细。', output: '全厂达成率 97.75%，少于计划 360 台。\n其中 B 线夜班缺口为 320 台。', confirmed: '未达到生产计划', pending: '不能从产量缺口直接推断原因', layers: [0, 1, 2] },
  ] },
  { question: 'B 线夜班少产，是设备停机造成的吗？', time: '08:40:00', answer: '已确认 B 线夜班少产 320 台，但设备日志查询超时，暂时无法判断是否由停机造成。', nodes: ['少产是否由停机造成', '原因分析 · 待核实', 'B 线 / 夜班', '设备日志查询超时', '设备运行日志'], steps: [
    { title: '继承上轮分析范围', status: '完成', duration: '0.8s', summary: '继承上轮日期与产量缺口，收窄到 B 线夜班。', input: '上轮结果：B 线夜班少产 320 台。\n追问：是否由设备停机造成？', output: '沿用 2026-11-30，B 线，夜班。\n新增核查对象：设备停机日志。', confirmed: '分析范围与上轮一致', pending: '停机记录尚未查询', layers: [0, 1, 2] },
    {"title": "匹配设备日志来源", "status": "完成", "duration": "0.9s", "summary": "关联 B 线设备和夜班日志时间窗口。", "input": "2026-11-30，B 线，夜班。", "output": "已匹配产线设备与夜班起止时间。", "confirmed": "设备与班次映射明确", "pending": "尚未取得停机记录", "layers": [2, 4]},
    { title: '查询设备停机日志', status: '异常', duration: '10.0s', summary: '设备日志查询超时，本次未取得有效返回。', input: '工具：query_equipment_logs\n产线：B\n班次：夜班\n日期：2026-11-30', output: 'QUERY_TIMEOUT\n查询超过 10 秒，未返回日志。', confirmed: '本次调用失败', pending: '超时不代表没有停机', layers: [2, 3, 4] },
    {"title": "核对失败影响范围", "status": "完成", "duration": "0.9s", "summary": "区分失败调用与已有结果。", "input": "设备日志超时；产量查询成功。", "output": "失败仅影响原因判断，产量缺口结果不受影响。", "confirmed": "原产量结果仍可引用", "pending": "不能把超时解读为没有停机", "layers": [1, 3]},
    { title: '标明证据缺口', status: '完成', duration: '1.4s', summary: '保留已确认的产量结果，明确原因判断仍缺少证据。', input: '产量查询成功；设备日志查询超时。', output: '少产 320 台已确认。\n停机原因尚未核实，可缩小范围后发起新任务补查。', confirmed: '产量缺口仍然有效', pending: '不能将缺口归因于停机', layers: [0, 1, 3] },
  ] },
  { question: '只补查 B 线夜班的设备日志。', time: '08:43:00', answer: '补查发现 42 分钟停机与低产时段重合，现有证据不足以将 320 台缺口全部归因于停机。', nodes: ['只补查夜班停机', '停机 · 42 分钟', 'B 线 / 夜班', '补查设备日志', '设备运行日志'], steps: [
    { title: '确认补查范围', status: '完成', duration: '0.6s', summary: '只补查设备日志，保留已有产量结果。', input: '当前指令：只补查 B 线夜班设备日志。', output: '创建新的补查任务。\n原轮次失败记录保留，不覆盖已有查询结果。', confirmed: '补查对象和范围已明确', pending: '等待设备日志返回', layers: [0, 2, 3] },
    {"title": "限定日志查询窗口", "status": "完成", "duration": "0.9s", "summary": "按产线设备与班次时间收窄范围。", "input": "B 线夜班设备运行日志。", "output": "只查询相同日期与班次，不重查全厂数据。", "confirmed": "补查窗口与产量结果一致", "pending": "等待日志查询结果", "layers": [2, 4]},
    { title: '补查设备停机日志', status: '完成', duration: '2.6s', summary: '取得设备日志，并与低产时段对照。', input: '工具：query_equipment_logs\n产线：B；班次：夜班\n日期：2026-11-30', output: '停机累计 42 分钟。\n停机时间与低产时段存在重合。', confirmed: '同一班次存在停机记录', pending: '实际造成的产量损失尚未计算', layers: [1, 2, 3, 4] },
    {"title": "对照停机与低产时段", "status": "完成", "duration": "0.9s", "summary": "核查停机时间与生产报工时段的重合情况。", "input": "停机累计 42 分钟；夜班报工明细。", "output": "时段存在重合，缺少设备节拍与工单影响数据。", "confirmed": "时间上存在关联", "pending": "尚不能量化停机造成的损失", "layers": [1, 2, 4]},
    { title: '说明证据支持范围', status: '完成', duration: '1.8s', summary: '区分时间重合与因果判断，提示下一步核查方向。', input: 'B 线夜班少产 320 台；停机累计 42 分钟。', output: '优先由设备组核对停机记录。\n继续对照工单计划、实际报工与设备节拍。', confirmed: '停机记录存在且与低产时段重合', pending: '不能把 320 台全部归因于停机', layers: [0, 1, 2] },
  ] },
]

// Reuse Trace call types and timings with scenario-specific inputs and outputs.
const traceTemplates = [
  ['plan', 'schema', 'query-retry', 'analyze', 'app-bind'],
  ['plan', 'scope', 'query-error', 'analyze', 'save-result'],
  ['plan', 'scope', 'query-retry', 'analyze', 'app-bind'],
]
const executionTitles = [
  ['理解问题与规划任务', '读取表结构与关联', '执行生产聚合查询', '解读产量差异', '绑定日报数据与指标'],
  ['理解意图', '读取语义指标', '查询设备日志', '分析原因', '保存异常记录'],
  ['规划设备日志补查', '读取授权范围与语义', '执行设备日志补查', '解读停机与产量差异', '更新日报与证据来源'],
]
export type ReplayExecutionStep = ReplayStep & { traceId: string; kind: TraceSpan['kind']; start: number; connections: [number, number][] }
export const replayCallLabels = { agent: 'Agent', llm: '模型调用', tool: '工具调用', skill: 'Skill 调用' }
export const replayRounds = scenarioRounds.map((round, roundIndex) => {
  let nextStart = 0.5
  const steps: ReplayExecutionStep[] = round.steps.map((step, index) => {
    const trace = traceSpans.find(span => span.id === traceTemplates[roundIndex][index])!
    const start = nextStart
    nextStart += trace.duration + 0.3
    const layers = index === 0 ? [0, 2] : index === 1 ? [2, 4] : index === 2 ? [2, 3, 4] : index === 3 ? [3, 0, 1] : [0, 1, 2]
    return { ...step, title: executionTitles[roundIndex][index], duration: `${trace.duration.toFixed(1)}s`,
      input: step.input.replace('10 秒', '3 秒'), output: step.output.replace('10 秒', '3 秒'),
      traceId: trace.id, kind: trace.kind, start, layers,
      connections: layers.slice(1).map((layer, i) => [layers[i], layer] as [number, number]),
    }
  })
  return { ...round, steps }
})

// Additional scene objects provide context around the primary execution path.
export const replaySceneObjects = [
  ['任务规划 Agent', '指标核对 Agent', '查询 Agent', '报告 Agent'],
  ['产量概览卡', '班次明细表', '差异分析图', '证据记录'],
  ['计划产量', '实际产量', '产量缺口', '达成率', '停机时长'],
  ['生产汇总 SQL', '班次筛选 SQL', '设备日志 SQL', '差异聚合 SQL'],
  ['生产计划表', '生产报工表', '设备日志表', '产线设备表', '班次日历'],
]
