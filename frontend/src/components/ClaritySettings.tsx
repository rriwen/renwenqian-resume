import { useEffect, useState } from 'react'
import { applyChoice, clarityProject, preferenceKey, readChoice, type Choice } from '../lib/clarity'
import '../styles/components/clarity.css'

const project = import.meta.env.PROD && typeof window !== 'undefined'
  ? clarityProject(window.location.hostname, import.meta.env.VITE_CLARITY_PROJECT_ID)
  : null

export function ClaritySettings() {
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

  const disabled = choice === 'denied'
  return <>
    <button type="button" className="privacy-settings" aria-expanded={editing}
      onClick={() => setEditing(value => !value)}>隐私设置</button>
    {editing && <section className="privacy-notice" aria-label="访问分析设置">
      <p>Microsoft Clarity 访问分析{disabled ? '已关闭' : '已开启'}。开启时，本站以无 Cookie 模式记录停留时间、点击和滚动，可能生成页面回放。对话文字已遮蔽。</p>
      <p>微软可能将设备和浏览数据用于广告服务。<a href="https://privacy.microsoft.com/zh-cn/privacystatement" target="_blank" rel="noopener noreferrer">微软隐私声明</a></p>
      <button type="button" className="ui-button" onClick={() => choose(disabled ? 'limited' : 'denied')}>
        {disabled ? '恢复 Clarity 统计' : '关闭 Clarity 统计'}
      </button>
    </section>}
  </>
}
