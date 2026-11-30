import assert from 'node:assert/strict'
import test from 'node:test'
import { filterPrompts, parsePrompts, prompts } from '../frontend/src/data/prompts'

test('prompt search combines tags and keywords without changing copy content', () => {
  const selected = filterPrompts(prompts, '  原有  事实 ', ['写作'])
  assert.equal(selected.length, 1)
  assert.equal(selected[0].id, 'weekly-polish')
  assert.equal(selected[0].content, prompts[3].content)
  assert.equal(filterPrompts(prompts, '不存在的关键词', ['写作']).length, 0)
  assert.equal(filterPrompts(prompts, '', ['周报']).length, 5)
  assert.equal(filterPrompts(prompts, '复盘', [])[0].id, 'weekly-review')
})

test('prompt refresh rejects malformed entries and duplicate IDs', () => {
  assert.throws(() => parsePrompts({}))
  assert.throws(() => parsePrompts([{ ...prompts[0], tags: [42] }]))
  assert.throws(() => parsePrompts([prompts[0], prompts[0]]))
  assert.deepEqual(parsePrompts(prompts), prompts)
})

test('multiple tags match any selected tag and still apply keywords', () => {
  assert.equal(filterPrompts(prompts, '', ['周报', '简历']).length, 9)
  assert.equal(filterPrompts(prompts, '', ['周报', '不存在的标签']).length, 5)
  assert.deepEqual(filterPrompts(prompts, '岗位', ['周报', '简历']).map(item => item.id), ['resume-job-match', 'resume-interview'])
  assert.equal(filterPrompts(prompts, '', []).length, prompts.length)
})

test('prompt sorting uses successful copy totals, catalog recency and reversible title order', async () => {
  const { sortPrompts, parseCopyCounts } = await import('../frontend/src/data/promptSorting')
  const counts = parseCopyCounts('{"weekly-review":3,"weekly-value":1,"bad":-1,"text":"2"}')
  assert.deepEqual(counts, { 'weekly-review': 3, 'weekly-value': 1 })
  assert.deepEqual(parseCopyCounts('broken'), {})
  assert.deepEqual(parseCopyCounts('[]'), {})
  assert.deepEqual(sortPrompts(prompts, 'popular', counts).slice(0, 2).map(p => p.id), ['weekly-review', 'weekly-value'])
  assert.deepEqual(sortPrompts(prompts, 'newest', {}).map(p => p.id), prompts.map(p => p.id).reverse())
  assert.deepEqual(sortPrompts(prompts, 'az', {}).map(p => p.id).reverse(), sortPrompts(prompts, 'za', {}).map(p => p.id))
  assert.equal(prompts[0].id, 'weekly-organize')
})
