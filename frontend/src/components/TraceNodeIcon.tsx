import assets from '../data/traceIcons.json'
import type { TraceSpan } from '../data/traceWaterfall'

// Concrete providers for this local demo, not a claim about DataPilot's deployment.
export function TraceNodeIcon({span}:{span:TraceSpan}) {
 if(span.id==='run') return <img className="trace-datapilot-logo" src="/images/datapilot-logo.png" alt={`DataPilot · ${span.name}`} draggable={false}/>
 if(span.kind==='llm') {
  if(['app-plan','app-generate','patch-app'].includes(span.id)) {
   const icon=assets['claude-icon']
   return <svg viewBox={icon.viewBox} role="img" aria-label="Claude · 模拟模型调用" dangerouslySetInnerHTML={{__html:icon.body}}/>
  }
  return <img src="/images/deepseek-logo.svg" alt="DeepSeek · 模拟模型调用" draggable={false}/>
 }
 if(span.kind==='skill') return <svg className="trace-symbol trace-symbol-skill" viewBox="0 0 24 24" fill="currentColor" role="img" aria-label={`Skill 调用 · ${span.name}`}><path fillRule="evenodd" d="M9 2a2 2 0 0 0-2 2v2H4a2 2 0 0 0-2 2v4h4v-2h2v2h8v-2h2v2h4V8a2 2 0 0 0-2-2h-3V4a2 2 0 0 0-2-2H9Zm0 4V4h6v2H9ZM2 14v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6h-4v2h-2v-2H8v2H6v-2H2Z"/></svg>
 const databaseTools=['schema','scope','validate-sql','query-error','query-retry','refresh-data']
 if(databaseTools.includes(span.id)) return <svg className="trace-symbol trace-symbol-database" viewBox="0 0 24 24" fill="currentColor" role="img" aria-label={`数据库 · ${span.name}`}><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 7.5c1.8 1.3 4.7 2 8 2s6.2-.7 8-2V12c0 1.7-3.6 3-8 3s-8-1.3-8-3zm0 7c1.8 1.3 4.7 2 8 2s6.2-.7 8-2V19c0 1.7-3.6 3-8 3s-8-1.3-8-3z"/></svg>
 if(span.kind==='agent') return <svg className="trace-symbol trace-symbol-agent" viewBox="0 0 24 24" fill="currentColor" role="img" aria-label={`智能体 · ${span.name}`}><path fillRule="evenodd" d="M11 2h2v3h4a4 4 0 0 1 4 4v9a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V9a4 4 0 0 1 4-4h4V2ZM8 10a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Zm8 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3ZM8 16v2h8v-2H8Z"/></svg>
 return <svg className="trace-symbol trace-symbol-tool" viewBox="0 0 24 24" fill="currentColor" role="img" aria-label={`工具 · ${span.name}`}><path d="M14.5 2a6.5 6.5 0 0 0-6.1 8.7l-6 6a3.2 3.2 0 0 0 4.5 4.5l6-6A6.5 6.5 0 0 0 21.6 7l-4.3 4.3-4.6-4.6L17 2.4a6.5 6.5 0 0 0-2.5-.4Z"/></svg>
}
