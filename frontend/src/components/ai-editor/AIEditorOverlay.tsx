import { lockBodyScroll } from '../../lib/bodyScrollLock'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { requestEditorText, type EditorIntent } from './editorAI'
import { IconClose } from '../Icons'
import { LabTitle } from '../lab/LabTitle'
import '../../styles/components/ai-editor.css'

const initialText = '好的设计，不只是让界面变得好看。它让复杂的信息有了顺序，让每一个操作都有清晰的反馈，也让用户在需要做出选择时，知道下一步可以去哪里。那些被删去的装饰、反复调整的细节，最终都藏在一次自然流畅的使用体验里。'
type Mode = 'format' | 'ask' | 'loading' | 'streaming' | 'answer' | 'error'
const formats = [{label:'加粗',command:'bold',icon:'B'},{label:'斜体',command:'italic',icon:'I'},{label:'下划线',command:'underline',icon:'U'},{label:'删除线',command:'strikeThrough',icon:'S'}]
export function AIEditorOverlay({ title, close }: { title: string; close: () => void }) {
 const dialog=useRef<HTMLDialogElement>(null), editor=useRef<HTMLDivElement>(null), shell=useRef<HTMLDivElement>(null), range=useRef<Range|null>(null)
 const [active,setActive]=useState<string[]>([])
 const excerpt = useRef('')
 const controller = useRef<AbortController | null>(null)
 const panel = useRef<HTMLDivElement>(null)
 const [panelHeight, setPanelHeight] = useState(0)
 const [at, setAt] = useState<{ x: number; y: number } | null>(null)
 const [mode, setMode] = useState<Mode>('format')
 const [intent, setIntent] = useState<EditorIntent>('edit')
 const [prompt, setPrompt] = useState('')
 const [answer, setAnswer] = useState('')
 const showReply = mode === 'streaming' || mode === 'answer' || mode === 'error'
 const cancel = () => {
  controller.current?.abort()
  controller.current = null
 }
 const dismiss=()=>{cancel();setAt(null);setMode('format');range.current=null;excerpt.current='';if('highlights' in CSS)CSS.highlights.delete('ae-selection')}
 useEffect(()=>{
  const previous=document.activeElement as HTMLElement|null, el=dialog.current
  el?.showModal()
  const releaseScroll = lockBodyScroll()
  return ()=>{cancel();if('highlights' in CSS)CSS.highlights.delete('ae-selection');el?.close();releaseScroll();previous?.focus({preventScroll:true})}
 },[])
 useEffect(()=>{const el=panel.current;if(!el)return;const observer=new ResizeObserver(()=>setPanelHeight(el.offsetHeight));observer.observe(el);return ()=>observer.disconnect()},[at!==null])
 useEffect(()=>{
  let timeout:ReturnType<typeof setTimeout>
  const update=()=>{
   if(mode!=='format')return
   const selection=window.getSelection(),root=editor.current,box=shell.current
   if(!selection?.rangeCount||selection.isCollapsed||!root||!box||!root.contains(selection.anchorNode)||!root.contains(selection.focusNode)){setAt(null);return}
   const next=selection.getRangeAt(0),rect=next.getBoundingClientRect(),origin=box.getBoundingClientRect()
   if (!selection.toString().trim()) { setAt(null); return }
   range.current=next.cloneRange()
   excerpt.current=selection.toString()
   setActive(formats.filter(item=>document.queryCommandState(item.command)).map(item=>item.command))
   setAt({x:Math.max(150,Math.min(origin.width-150,rect.left+rect.width/2-origin.left)),y:box.scrollTop+Math.max(62,rect.top-origin.top-10)})
  }
  const delayed=()=>{clearTimeout(timeout);timeout=setTimeout(update,250)}
  document.addEventListener('selectionchange',delayed);document.addEventListener('pointerup',delayed)
  return ()=>{clearTimeout(timeout);document.removeEventListener('selectionchange',delayed);document.removeEventListener('pointerup',delayed)}
 },[mode])
 function format(command:string){
  const root=editor.current,saved=range.current
  if(!root||!saved||!root.contains(saved.commonAncestorContainer))return
  root.focus({preventScroll:true})
  const selection=window.getSelection();selection?.removeAllRanges();selection?.addRange(saved)
  document.execCommand(command)
  if(selection?.rangeCount)range.current=selection.getRangeAt(0).cloneRange()
  setActive(formats.filter(item=>document.queryCommandState(item.command)).map(item=>item.command))
 }
 function backToToolbar(){
  cancel();setMode('format');setPrompt('');setAnswer('')
  if('highlights' in CSS)CSS.highlights.delete('ae-selection')
  const root=editor.current,saved=range.current
  if(root&&saved&&root.contains(saved.commonAncestorContainer)){
   root.contentEditable='true';root.focus({preventScroll:true})
   const selection=window.getSelection();selection?.removeAllRanges();selection?.addRange(saved)
  }
 }
 function enterAsk(){
  setPrompt('');setAnswer('');setMode('ask')
  if(range.current&&'highlights' in CSS)CSS.highlights.set('ae-selection',new Highlight(range.current.cloneRange()))
 }
 async function ask() {
  if (!prompt.trim() || !range.current || !excerpt.current || controller.current) return
  const request = new AbortController()
  controller.current = request
  setMode('loading')
  setAnswer('')
  try {
   const result = await requestEditorText({
    intent, instruction: prompt, selection: excerpt.current, signal: request.signal,
    onDelta(delta) {
     if (request.signal.aborted) return
     setMode('streaming')
     setAnswer(text => text + delta)
    },
   })
   if (request.signal.aborted) return
   setAnswer(result)
   setMode('answer')
  } catch (error) {
   if (request.signal.aborted) return
   setAnswer(error instanceof Error ? error.message : '生成失败，请重试。')
   setMode('error')
  } finally {
   if (controller.current === request) controller.current = null
  }
 }
 function apply(){
  const root=editor.current,selected=range.current
  if(mode !== 'answer' || intent !== 'edit' || !root || !selected || !root.contains(selected.commonAncestorContainer)) return
  const before=document.createRange();before.selectNodeContents(root);before.setEnd(selected.startContainer,selected.startOffset)
  const start=before.toString().length
  root.contentEditable='true';root.focus({preventScroll:true})
  const selection=window.getSelection();selection?.removeAllRanges();selection?.addRange(selected)
  if (!document.execCommand('insertText', false, answer)) {
   root.contentEditable = 'false'
   setAnswer('无法替换，请重新选中文字。')
   setMode('error')
   return
  }
  // The browser may insert line breaks as elements. Use its final caret as the end.
  const inserted = selection?.rangeCount ? selection.getRangeAt(0).cloneRange() : null
  dismiss()
  if (inserted && selection && root.contains(inserted.endContainer)) {
   const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
   let offset = 0
   for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const length = node.textContent?.length ?? 0
    if (start < offset + length) {
     inserted.setStart(node, start - offset)
     selection.removeAllRanges()
     selection.addRange(inserted)
     range.current = inserted.cloneRange()
     break
    }
    offset += length
   }
  }
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)root.animate([{filter:'blur(2px)',opacity:.55},{filter:'blur(0)',opacity:1}],{duration:220})
 }
 return createPortal(<dialog ref={dialog} className="ai-editor-dialog" aria-labelledby="ai-editor-title" onCancel={e=>{e.preventDefault();if(at)dismiss();else close()}} onClick={e=>{if(e.target===e.currentTarget){const b=e.currentTarget.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close()}}}>
  <header><div><LabTitle id="ai-editor-title" project="editor">{title}</LabTitle></div><div className="ae-header-actions"><button className="ae-icon" aria-label={`关闭 ${title}`} onClick={close}><IconClose/></button></div></header>
  <div className="ae-stage" ref={shell} onPointerDown={e=>{if(!(e.target as Element).closest('.ae-floating')&&mode!=='format')dismiss()}}>
   <div className="ae-document-wrap"><span className="ae-hint">试试选中一段文本 <svg width="46" height="44" viewBox="0 0 46 44" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M5 2q-2 28 30 33m-10-12 11 13-17 2"/></svg></span>
   <div ref={editor} className="ae-document" role="textbox" aria-label="编辑文档" aria-multiline="true" contentEditable={mode==='format'} suppressContentEditableWarning spellCheck={false} onPaste={e=>{e.preventDefault();document.execCommand('insertText',false,e.clipboardData.getData('text/plain'))}}>{initialText}</div></div>
   {at&&<div className={`ae-floating ae-${showReply ? 'answer' : mode}`} style={{left:at.x,top:Math.max(at.y, (shell.current?.scrollTop ?? 0) + panelHeight + 54)}} role="toolbar" aria-label="选中文字操作" onKeyDown={e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();dismiss();editor.current?.focus()}}}>
    <div className="ae-toolbar-top">
     <div className={`ae-format${mode!=='format'?' ae-swapped':''}`} aria-hidden={mode!=='format'}>
      <button tabIndex={mode==='format'?0:-1} onMouseDown={e=>e.preventDefault()} onClick={enterAsk}><span className="ae-orb"/>问 AI</button><span className="ae-divider"/>
      {formats.map(item=><button key={item.command} type="button" tabIndex={mode==='format'?0:-1} className={`ae-format-${item.command}`} aria-label={item.label} title={item.label} aria-pressed={active.includes(item.command)} onMouseDown={e=>e.preventDefault()} onClick={()=>format(item.command)}>{item.icon}</button>)}
     </div>
     {mode!=='format'&&<form className="ae-ask-row" onSubmit={e=>{e.preventDefault();void ask()}}>
      <button type="button" className="ae-back" aria-label="返回工具栏" title="返回工具栏" onMouseDown={e=>e.preventDefault()} onClick={backToToolbar}><span className="ae-orb ae-orb-busy"/><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6"/></svg></button>
      {mode==='ask'?<><input autoFocus aria-label="向 AI 提问" placeholder={intent==='edit'?'描述你想怎样修改…':'询问选中文字…'} value={prompt} onChange={e=>setPrompt(e.target.value)}/><button className="ae-send" aria-label="发送" disabled={!prompt.trim()}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></button></>:<span className="ae-query">{prompt}</span>}
      <button type="button" className="ae-close" aria-label="关闭 AI 回复" title="关闭" onClick={()=>{dismiss();editor.current?.focus()}}><IconClose/></button>
     </form>}
    </div>
    <div className="ae-panel-clip" style={{height:panelHeight}}><div ref={panel}>
     {mode==='ask'&&<div className="ae-intent" role="group" aria-label="AI 操作"><button aria-pressed={intent==='edit'} onClick={()=>setIntent('edit')}>修改</button><button aria-pressed={intent==='ask'} onClick={()=>setIntent('ask')}>提问</button></div>}
     {mode === 'loading' && <div className="ae-response ae-loading-row" role="status">
      <svg className="ae-loader" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
       {Array.from({length:8},(_,index)=><circle key={index} cx="12" cy="4" r="1.5" transform={`rotate(${index*45} 12 12)`} opacity={.25+index*.1}/>)}
      </svg>
      <span className="ae-shimmer">{intent === 'edit' ? '正在改写选中文字…' : '正在生成回答…'}</span>
     </div>}
     {showReply && <>
      <div className="ae-response" aria-live="polite" aria-busy={mode === 'streaming'}>{answer}</div>
      {mode !== 'streaming' && <div className="ae-answer-actions">
       {mode === 'answer' && intent === 'edit' && <button className="ae-apply" onClick={apply}>替换</button>}
       <button onClick={() => void ask()}>重试</button>
      </div>}
     </>}
    </div></div>
   </div>}
  </div>
 </dialog>,document.body)
}
