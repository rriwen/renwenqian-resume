import { lazy, Suspense, useContext, useEffect, useLayoutEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { PortfolioNav } from './components/PortfolioNav'
import { ChatStoreProvider } from './components/chat/ChatStoreProvider'
import { LanguageProvider } from './i18n/LanguageContext'
import { Home } from './pages/Home'
import { ProjectOverlayHistory } from './hooks/useProjectOverlay'
import { capturePagePosition, initialPagePositions, PagePositions, savePagePosition } from './lib/projectScroll'
import { legacyLabPath } from './data/playground'

const About = lazy(() => import('./pages/About').then((module) => ({ default: module.About })))
const ChatbotView = lazy(() => import('./components/ChatbotView').then((module) => ({ default: module.ChatbotView })))
const ProjectDetail = lazy(() => import('./pages/ProjectDetail').then((module) => ({ default: module.ProjectDetail })))
const Photography = lazy(() => import('./pages/Photography').then((module) => ({ default: module.Photography })))
const SqlEditorPrototype = lazy(() => import('./pages/SqlEditorPrototype').then((module) => ({ default: module.SqlEditorPrototype })))

function PageScroll() {
  const location = useLocation()
  const { pathname, search, hash, key, state } = location
  const positions = useContext(PagePositions)
  const homeKey = pathname === '/' ? key : null
  // Editor tabs update the URL within the same reading page.
  const pageSearch = new URLSearchParams(search)
  if (pathname === '/project/datadevelop') pageSearch.delete('editor')
  const scrollSearch = pageSearch.toString()

  useLayoutEffect(() => {
    const previous = history.scrollRestoration
    history.scrollRestoration = 'manual'
    return () => { history.scrollRestoration = previous }
  }, [])

  useLayoutEffect(() => {
    if (pathname !== '/' && !pathname.startsWith('/project/')) return
    const save = () => savePagePosition(key, positions)
    window.addEventListener('pagehide', save)
    return () => {
      window.removeEventListener('pagehide', save)
      // Read the outgoing sections before Routes replaces them. Strict Mode also runs cleanup on mount.
      if ((history.state?.key ?? 'default') !== key && !state?.projectOverlay) {
        positions.set(key, capturePagePosition())
      }
    }
  }, [key, pathname, positions, state])

  useLayoutEffect(() => {
    if (homeKey === null) {
      // The lazy case study restores the position once its content is mounted.
      if (positions.has(key)) return
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
      return
    }
    // Returning to an entry restores the card in view, even if its URL is /#selected.
    const top = positions.get(homeKey)?.top ?? positions.get(state?.labFrom)?.top
    const target = hash && document.getElementById(hash.startsWith('#lab/') ? 'lab' : hash.slice(1))
    if (top === undefined && target) target.scrollIntoView()
    else window.scrollTo({ top: top ?? 0, left: 0, behavior: 'instant' })
  }, [pathname, scrollSearch, homeKey, positions])

  return null
}

function AppFrame({ dark, onToggleTheme }: { dark: boolean; onToggleTheme: () => void }) {
  const location = useLocation()
  const [positions] = useState(() => initialPagePositions(location))
  return <div className="app-frame folio">
    <PortfolioNav dark={dark} toggle={onToggleTheme} />
    <div className="site-main" id="site-main">
      <div className="site-content">
        <Suspense fallback={<main className="route-loading" aria-busy="true" aria-label="页面加载中" />}>
          <PagePositions.Provider value={positions}>
            <PageScroll />
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/chat" element={<ChatbotView />} />
              <Route path="/photography" element={<Photography />} />
              <Route path="/playground" element={<Navigate replace to={legacyLabPath(location.hash)} />} />
              <Route path="/experiments" element={<Navigate replace to={legacyLabPath(location.hash)} />} />
              <Route path="/project/:slug" element={<ProjectOverlayHistory><ProjectDetail /></ProjectOverlayHistory>} />
              <Route path="/about" element={<About />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </PagePositions.Provider>
        </Suspense>
      </div>
    </div>
  </div>
}

export default function App() {
  const [dark, setDark] = useState(() => {
    try {
      const savedTheme = localStorage.getItem('as4x-theme')
      return savedTheme !== 'light'
    } catch { return true }
  })

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    try { localStorage.setItem('as4x-theme', dark ? 'dark' : 'light') } catch { /* private mode */ }
  }, [dark])

  return (
    <LanguageProvider>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <Routes>
            <Route path="/prototype/text2sql" element={
              <Suspense fallback={<main className="route-loading" aria-busy="true" aria-label="页面加载中" />}>
                <SqlEditorPrototype />
              </Suspense>
            } />
            <Route path="*" element={
              <ChatStoreProvider>
                <AppFrame dark={dark} onToggleTheme={() => setDark((value) => !value)} />
              </ChatStoreProvider>
            } />
          </Routes>
      </BrowserRouter>
    </LanguageProvider>
  )
}
