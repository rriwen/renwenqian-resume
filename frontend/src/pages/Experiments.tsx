import { useCallback, useEffect, useState } from 'react'
import { tokenHub } from '../data/playground'
import { TokenHubOverlay } from '../components/TokenHubOverlay'
import { useLanguage } from '../i18n/LanguageContext'
import '../styles/components/playground.css'

export function Experiments() {
  const { locale, m } = useLanguage()
  const [tokenHubOpen, setTokenHubOpen] = useState(false)
  const closeTokenHub = useCallback(() => setTokenHubOpen(false), [])

  useEffect(() => {
    document.title = `${m.experiments.title} | ${'泗澄'}`
  }, [locale, m.experiments.title])

  return (
    <main className="page-shell">
      <h1 className="page-title">{m.experiments.title}</h1>
      <div className="playground-grid">
        <button type="button" className="playground-card playground-card--interactive" onClick={() => setTokenHubOpen(true)} aria-haspopup="dialog" aria-label="打开 TokenHub 交互图表">
          <div className="playground-card-image">
            <img src="/images/tokenhub-preview.png" alt="TokenHub 的 AI Token 消耗统计与年度热力图" />
          </div>
          <h2>{tokenHub.title}</h2>
          <p>{tokenHub.description}</p>
        </button>
        <div className="playground-card playground-card--placeholder">
          <p>🚧 To Be Continue...</p>
        </div>
      </div>
      {tokenHubOpen && <TokenHubOverlay close={closeTokenHub} />}
    </main>
  )
}
