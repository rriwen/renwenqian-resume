import test from 'node:test'
import assert from 'node:assert/strict'
import { parseUIDocument, samples } from '../frontend/src/components/lab/generativeModel'
import { getProductionReport, lineIds, productionDates } from '../frontend/src/components/lab/productionReport'

test('Data Agent accepts only supported filters and ignores model-supplied business results', () => {
  const query = { kind: 'production', date: '2026-12-02', line: 'F', view: 'table' }
  const parse = (fields: object) => parseUIDocument(JSON.stringify({ ...query, ...fields }))
  assert.deepEqual(parse({ qualified: 999999, rate: 100, insight: '不可信结果' }), query)
  assert.deepEqual(parse({ view: 'line' }), { ...query, view: 'line' })
  assert.throws(() => parse({ date: '2026-12-04' }))
  assert.throws(() => parse({ line: 'H' }))
  assert.throws(() => parse({ view: 'html' }))
  assert.deepEqual(samples[0].doc, { kind: 'production', date: '2026-12-03', line: 'all', view: 'chart' })
})

test('factory attainment and shortfall use aggregated counts, not an average or sum of line gaps', () => {
  const day = getProductionReport('2026-12-03', 'all')
  assert.equal(day.planned, 16800)
  assert.equal(day.qualified, 16382)
  assert.equal(day.rate, 16382 / 16800 * 100)
  assert.equal(day.gap, 82)
  assert.match(day.insight, /B、D、F 产线未达标，F 产线达成率最低/)
  const previous = getProductionReport('2026-12-02', 'all')
  assert.ok(previous.rate > 100)
  assert.equal(previous.gap, 0)
  assert.match(previous.insight, /全部产线均已达标/)
})

test('production filters agree with every row and distinguish the 98% target from the full plan', () => {
  for (const date of productionDates) {
    const { rows } = getProductionReport(date, 'all')
    assert.deepEqual(rows.map(row => row.name[0]), lineIds.slice(1))
    for (const row of rows) {
      const report = getProductionReport(date, row.name[0])
      assert.deepEqual(report.rows, [row])
      assert.equal(report.rate, row.qualified / row.planned * 100)
      assert.equal(report.gap, Math.max(0, Math.ceil(row.planned * .98) - row.qualified))
    }
  }
  assert.match(getProductionReport('2026-12-03', 'F').insight, /还差 263 台/)
  assert.match(getProductionReport('2026-12-03', 'E').insight, /超出 161 台/)
  assert.throws(() => getProductionReport('2026-12-10', 'all'), RangeError)
  assert.throws(() => getProductionReport('2026-12-03', 'H'), RangeError)
})
