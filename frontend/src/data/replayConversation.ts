export type ReplayArtifact =
  | { type: 'sql'; code: string }
  | { type: 'table'; columns: string[]; rows: string[][] }
  | { type: 'chart'; title: string; unit: string; items: { label: string; value: number }[] }
export type ReplayConversationStep = { message: string; call?: { kind: '工具' | 'Skill'; name: string; input: string; result: string; error?: boolean }; artifacts?: ReplayArtifact[] }
const productionTable: ReplayArtifact = { type: 'table', columns: ['范围', '计划', '实际', '缺口'], rows: [['全厂', '16,000', '15,640', '360'], ['B 线夜班', '4,000', '3,680', '320']] }
const logTable: ReplayArtifact = { type: 'table', columns: ['设备', '停机时段', '分钟'], rows: [['B-02', '01:10–01:34', '24'], ['B-05', '03:20–03:38', '18']] }
const productionSQL = "SELECT line, shift, SUM(planned_qty) AS planned,\n       SUM(actual_qty) AS actual\nFROM production_shift_summary\nWHERE business_date = '2026-11-30'\nGROUP BY line, shift;"
const logSQL = "SELECT equipment_id, stopped_at, resumed_at,\n       downtime_minutes\nFROM equipment_logs\nWHERE business_date = '2026-11-30'\n  AND line = 'B' AND shift = '夜班'\nORDER BY stopped_at;"
// Local historical conversation fixtures. Calls are displayed, never executed.
export const replayConversations: ReplayConversationStep[][] = [
  [
    { message: '我先确认昨天的统计范围与达成率口径，再读取计划和实际产量，最后把差异整理到生产日报。', call: { kind: 'Skill', name: 'production_metric_definition', input: '指标：产量达成率；日期：2026-11-30；范围：全厂。', result: '达成率 = 实际产量 / 计划产量；按业务日期、产线和班次汇总。' } },
    { message: '口径已明确。我会读取生产汇总表，并核对计划和报工数据的关联键，避免重复汇总。', call: { kind: '工具', name: 'inspect_production_schema', input: 'production_shift_summary；授权范围：全厂生产数据。', result: '唯一粒度：business_date + line + shift；计划与实际数量已按该粒度关联。' }, artifacts: [{ type: 'table', columns: ['字段', '含义'], rows: [['business_date', '业务日期'], ['line / shift', '产线 / 班次'], ['planned_qty', '计划产量'], ['actual_qty', '实际产量']] }] },
    { message: '表结构与权限已核对，使用下面的只读 SQL 查询各产线和班次。', call: { kind: '工具', name: 'execute_readonly_sql', input: '生产汇总查询；业务日期 2026-11-30。', result: '查询成功，返回生产汇总及班次明细。' }, artifacts: [{ type: 'sql', code: productionSQL }, productionTable] },
    { message: '全厂达成率为 97.75%，缺口 360 台。其中 B 线夜班少产 320 台，占总缺口的 88.9%。仅凭产量数据还不能判断原因。', call: { kind: 'Skill', name: 'production_variance_analysis', input: '复用上一步查询结果，不重复取数。', result: '核对差值与分母；B 线夜班达成率 92%。' }, artifacts: [{ type: 'chart', title: '产量缺口分布', unit: '台', items: [{ label: 'B 线夜班', value: 320 }, { label: '其他班次', value: 40 }] }] },
    { message: '已将本轮结果更新到生产日报，并保留指标口径和查询来源。昨天未达计划，建议继续核查 B 线夜班的少产原因。', call: { kind: '工具', name: 'update_production_report', input: '生产日报 v1；生产汇总结果与指标定义。', result: '已保存日报 v1，后续追问可继续使用本轮结果。' }, artifacts: [productionTable] },
  ],
  [
    { message: '我会沿用上轮的日期与“B 线夜班少产 320 台”这一结果，只补充设备日志来核查原因。', call: { kind: 'Skill', name: 'resolve_followup_context', input: '上轮生产日报 v1；当前追问：是否由停机造成。', result: '继承 2026-11-30、B 线、夜班；产量结果保持不变。' } },
    { message: '接下来匹配该班次的设备日志，并检查当前账号可读取的设备范围。', call: { kind: '工具', name: 'resolve_equipment_scope', input: 'B 线 / 夜班 / 2026-11-30。', result: '已关联设备日志表与夜班窗口，权限检查通过。' } },
    { message: '开始查询同一班次的设备停机记录。', call: { kind: '工具', name: 'execute_readonly_sql', input: '设备日志查询；读取超时阈值 3 秒。', result: 'QUERY_TIMEOUT：数据源未在 3 秒内返回。没有可用结果，不能视为零条记录。', error: true }, artifacts: [{ type: 'sql', code: logSQL }] },
    { message: '设备日志查询超时了，但上轮产量结果仍然有效。我不能把“没有返回”解释为“没有停机”。', call: { kind: 'Skill', name: 'check_evidence_boundary', input: '产量查询成功；设备日志查询失败。', result: '可确认：少产 320 台。尚不能确认：是否由停机造成。' }, artifacts: [{ type: 'table', columns: ['证据', '状态'], rows: [['B 线夜班产量', '已确认'], ['设备停机记录', '未取得'], ['少产原因', '待核实']] }] },
    { message: '已保留这次失败记录与已有产量结论。可以发起新一轮补查，只查 B 线夜班设备日志；本次失败记录不会被覆盖。', call: { kind: '工具', name: 'save_analysis_evidence', input: '日报 v1 + QUERY_TIMEOUT + 待核实原因。', result: '已保存异常记录，日报增加“原因待核实”说明。' } },
  ],
  [
    { message: '这轮只补查设备日志，沿用原日期、产线和班次，不重查全厂产量。', call: { kind: 'Skill', name: 'resolve_followup_context', input: '继承第 2 轮失败任务的范围。', result: '新建补查记录；原 QUERY_TIMEOUT 记录保留。' } },
    { message: '已将查询收窄到 B 线夜班设备和对应业务日期。', call: { kind: '工具', name: 'resolve_equipment_scope', input: '2026-11-30 / B 线 / 夜班。', result: '仅返回设备、停机起止时间与持续分钟数。' } },
    { message: '补查成功，取得两条停机记录，累计 42 分钟。', call: { kind: '工具', name: 'execute_readonly_sql', input: '限定同一业务日期、产线与班次的设备日志。', result: '返回 2 条记录，停机合计 42 分钟。' }, artifacts: [{ type: 'sql', code: logSQL }, logTable] },
    { message: '停机记录与低产时段存在重合。不过还缺少设备节拍和工单影响数据，不能直接把 320 台缺口全部归因于停机。', call: { kind: 'Skill', name: 'compare_production_downtime', input: '本轮停机记录 + 原轮夜班报工明细。', result: '时段存在关联；尚不能量化实际产量损失。' }, artifacts: [{ type: 'chart', title: '设备停机时长', unit: '分钟', items: [{ label: 'B-02', value: 24 }, { label: 'B-05', value: 18 }] }] },
    { message: '已将停机证据补充到日报，保留原轮失败记录。下一步可由设备组对照工单计划、实际报工与设备节拍，继续确认影响。', call: { kind: '工具', name: 'update_production_report', input: '日报 v1 + 设备日志 + 证据范围说明。', result: '保存日报 v2：停机记录已确认，因果与损失数量仍待核实。' }, artifacts: [logTable] },
  ],
]
