import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { applyChoice, clarityProject, preferenceKey, readChoice, type Choice } from '../lib/clarity'
import '../styles/components/clarity.css'

const project = import.meta.env.PROD && typeof window !== 'undefined'
  ? clarityProject(window.location.hostname, import.meta.env.VITE_CLARITY_PROJECT_ID)
  : null

export function ClaritySettings({ drawerOpen }: { drawerOpen: boolean }) {
  const [choice, setChoice] = useState(readChoice)
  const [editing, setEditing] = useState(false)

  useEffect(() => {
    if (!project) return
    const sync = (event: StorageEvent) => {
      if (event.key === preferenceKey || event.key === null) setChoice(readChoice())
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])
  useEffect(() => {
    if (project) applyChoice(project, choice)
  }, [choice])

  if (!project) return null

  function choose(next: Choice) {
    try { localStorage.setItem(preferenceKey, next) } catch { /* This tab only. */ }
    setChoice(next)
    setEditing(false)
  }

  if (choice && !editing) return (
    <button type="button" className="privacy-settings" onClick={() => setEditing(true)}>
      隐私设置
    </button>
  )

  const notice = (
    <section className="privacy-notice" aria-label="访问分析设置">
      <p>允许 Microsoft Clarity 使用 Cookie 记录停留时间、点击和滚动，生成访问回放吗？</p>
      <details>
        <summary>隐私说明</summary>
        <p>微软会收集设备和浏览数据，可能用于微软广告服务。本站关闭广告存储，遮蔽对话文字。你可在侧栏随时更改选择。<a href="https://privacy.microsoft.com/zh-cn/privacystatement" target="_blank" rel="noopener noreferrer">微软隐私声明</a></p>
      </details>
      <div>
        <button type="button" className="ui-button" aria-pressed={choice === 'denied'} onClick={() => choose('denied')}>拒绝</button>
        <button type="button" className="ui-button" aria-pressed={choice === 'granted'} onClick={() => choose('granted')}>允许</button>
      </div>
    </section>
  )
  return <>
    {notice}
    {!choice && !drawerOpen && createPortal(<div className="privacy-mobile">{notice}</div>, document.body)}
  </>
}
