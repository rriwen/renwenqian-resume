import { replayRounds } from './agentReplay'
import { replayConversations } from './replayConversation'

export type ReplayObject = { name: string; detail: string; step: number; steps: number[] }
export function getReplayObjects(round: number): ReplayObject[][] {
  const current = replayRounds[round]
  const production = round === 0
  const object = (name: string, detail: string, step: number, steps = [step]): ReplayObject => ({ name, detail, step, steps })
  const sql = replayConversations[round][2].artifacts?.find(item => item.type === 'sql')
  return [
    [object('问题', current.question, 0), object('答案', current.answer, 4, [3, 4])],
    production ? [
      object('生产日报', '全厂达成率 97.75%，保留查询来源。', 4),
      object('产量缺口分布图', 'B 线夜班缺口 320 台，其他班次缺口 40 台。', 3),
      object('生产明细表', '按产线、班次展示计划产量与实际产量。', 4),
    ] : [
      object('生产日报', round === 1 ? '保留原轮产量结果，原因待核实。' : '补充设备停机证据，保留原轮查询记录。', 4),
      object('证据记录', round === 1 ? '设备日志查询超时，不能推断为没有停机。' : '停机时段与低产时段重合，尚不能确认全部缺口的原因。', 3, [3, 4]),
      ...(round === 2 ? [object('设备停机时长图', 'B-02：24 分钟；B-05：18 分钟。', 3)] : []),
    ],
    [
      object('产量达成率', '实际产量 / 计划产量。全厂 97.75%，B 线夜班 92%。', 0, [0, 1, 2, 4]),
      object('计划产量', '全厂 16,000 台；B 线夜班 4,000 台。', 2, [1, 2]),
      object('实际产量', '全厂 15,640 台；B 线夜班 3,680 台。', 2, [1, 2]),
      object('产量缺口', '全厂 360 台；B 线夜班 320 台。', 3, [3, 4]),
      ...(!production ? [object('停机时长', round === 1 ? '查询超时，未取得数值。' : 'B 线夜班累计 42 分钟。', 2, [1, 2, 3])] : []),
    ],
    [object(production ? '生产汇总 SQL' : '设备日志 SQL', sql?.type === 'sql' ? sql.code : '', 2, [2, 3])],
    production ? [
      object('生产汇总表', 'production_shift_summary；业务日期 + 产线 + 班次为关联粒度。', 1, [1, 2]),
      object('生产计划表', '生产汇总表的计划数量来源。', 1, [1, 2]),
      object('生产报工表', '生产汇总表的实际报工数量来源。', 1, [1, 2]),
    ] : [
      object('设备日志表', 'equipment_logs；设备、停机开始、恢复时间、停机分钟数。', 2, [1, 2]),
      object('产线设备表', '限定 B 线关联设备。', 1, [1, 2]),
      object('班次日历', '限定同一业务日期与夜班时间窗口。', 1, [1, 2]),
    ],
  ]
}
