import test from 'node:test'
import assert from 'node:assert/strict'
import { traceSpans, traceDuration, visibleTraceSpans, traceSelfIntervals } from '../frontend/src/data/traceWaterfall'
test('trace spans stay inside their parent and timeline',()=>{
 for(const span of traceSpans){assert.ok(span.start>=0 && span.duration>0 && span.start+span.duration<=traceDuration+1e-9);if(span.parent){const parent=traceSpans.find(s=>s.id===span.parent)!;assert.ok(parent);assert.ok(span.start>=parent.start && span.start+span.duration<=parent.start+parent.duration+1e-9)}}
})
test('collapse hides descendants while search can still find a nested error',()=>{
 assert.equal(visibleTraceSpans('', ['run']).length,1)
 assert.ok(!visibleTraceSpans('', ['query']).some(s=>s.id==='query-retry'))
 assert.deepEqual(visibleTraceSpans('模拟查询超时',['run']).map(s=>s.id),['query-error'])
 assert.equal(visibleTraceSpans('没有此步骤',[]).length,0)
})

test('Data Agent demo preserves semantic, query, application and modification dependencies',()=>{
 const find=(id:string)=>traceSpans.find(s=>s.id===id)!
 for(const [before,after] of [['semantic','query'],['query','application'],['application','modify']]){
  assert.ok(find(before).start+find(before).duration<=find(after).start)
 }
 const retry=find('query-retry'), failure=find(retry.retryOf!)
 assert.ok(failure.error)
 assert.equal(retry.parent,failure.parent)
 assert.ok(failure.start+failure.duration<=retry.start)
 assert.equal(traceSpans.filter(s=>s.error).length,1)
 for(const span of traceSpans)assert.ok(span.input && span.output)
 const models=traceSpans.filter(s=>s.kind==='llm')
 assert.equal(find('run').tokensIn,models.reduce((sum,s)=>sum+(s.tokensIn||0),0))
 assert.equal(find('run').tokensOut,models.reduce((sum,s)=>sum+(s.tokensOut||0),0))
})

test('duration sorting preserves sibling groups and contiguous subtrees',()=>{
 const rows=visibleTraceSpans('',[],'duration')
 assert.equal(rows.length,traceSpans.length)
 for(const parent of traceSpans){
  const children=rows.filter(s=>s.parent===parent.id)
  assert.deepEqual(children.map(s=>s.duration),children.map(s=>s.duration).sort((a,b)=>b-a))
  for(const child of children)assert.ok(rows.indexOf(parent)<rows.indexOf(child))
 }
 const writerIndex=rows.findIndex(s=>s.id==='query')
 const writerChildren=rows.filter(s=>s.parent==='query')
 assert.deepEqual(rows.slice(writerIndex+1,writerIndex+1+writerChildren.length),writerChildren)
 assert.deepEqual(visibleTraceSpans('',[]).map(s=>s.id),traceSpans.map(s=>s.id))
 assert.ok(!visibleTraceSpans('', ['query'],'duration').some(s=>s.id==='query-retry'))
 assert.deepEqual(visibleTraceSpans('模拟查询超时',[],'duration').map(s=>s.id),['query-error'])
})

test('self execution segments exclude overlapping child tasks and future time',()=>{
 const parent={id:'p',name:'parent',kind:'agent' as const,start:0,duration:20}
 const children=[{...parent,id:'a',start:2,duration:6},{...parent,id:'b',start:5,duration:5},{...parent,id:'c',start:12,duration:3}]
 assert.deepEqual(traceSelfIntervals(parent,children,20),[{start:0,duration:2},{start:10,duration:2},{start:15,duration:5}])
 assert.deepEqual(traceSelfIntervals(parent,children,7),[{start:0,duration:2}])
 assert.deepEqual(traceSelfIntervals(parent,children,11),[{start:0,duration:2},{start:10,duration:1}])
})


test('token sorting uses input plus output tokens and preserves hierarchy and filters',()=>{
 const rows=visibleTraceSpans('',[],'tokens')
 for(const parent of traceSpans){
  const children=rows.filter(s=>s.parent===parent.id)
  const totals=children.map(s=>(s.tokensIn??0)+(s.tokensOut??0))
  assert.deepEqual(totals,[...totals].sort((a,b)=>b-a))
  for(const child of children)assert.ok(rows.indexOf(parent)<rows.indexOf(child))
 }
 const queryIndex=rows.findIndex(s=>s.id==='query')
 const children=rows.filter(s=>s.parent==='query')
 assert.deepEqual(rows.slice(queryIndex+1,queryIndex+1+children.length),children)
 const zeroTokens=children.filter(s=>!s.tokensIn&&!s.tokensOut)
 assert.deepEqual(zeroTokens,traceSpans.filter(s=>s.parent==='query'&&!s.tokensIn&&!s.tokensOut))
 assert.ok(!visibleTraceSpans('', ['query'],'tokens').some(s=>s.id==='query-retry'))
 assert.deepEqual(visibleTraceSpans('模拟查询超时',[],'tokens').map(s=>s.id),['query-error'])
})
