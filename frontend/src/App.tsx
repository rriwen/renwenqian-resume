import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { PortfolioNav } from './components/PortfolioNav'
import { ContactOverlay } from './components/ContactOverlay'
import { ChatStoreProvider } from './components/chat/ChatStoreProvider'
import { LanguageProvider } from './i18n/LanguageContext'
import { Home } from './pages/Home'
import { legacyLabPath } from './data/playground'

const About = lazy(() => import('./pages/About').then((module) => ({ default: module.About })))
const ChatbotView = lazy(() => import('./components/ChatbotView').then((module) => ({ default: module.ChatbotView })))
const ProjectDetail = lazy(() => import('./pages/ProjectDetail').then((module) => ({ default: module.ProjectDetail })))
const Photography = lazy(() => import('./pages/Photography').then((module) => ({ default: module.Photography })))
const SqlEditorPrototype = lazy(() => import('./pages/SqlEditorPrototype').then((module) => ({ default: module.SqlEditorPrototype })))

function ScrollToTop() {
  const { pathname, search, hash, key, state } = useLocation()
  const previous = useRef<{ key: string; labFrom?: string; scrollY?: number } | null>(null)
  // Editor tabs update the URL within the same reading page.
  const pageSearch = new URLSearchParams(search)
  if (pathname === '/project/datadevelop') pageSearch.delete('editor')
  const scrollSearch = pageSearch.toString()

  useEffect(() => {
    // Preserve the exact reading position when opening or returning from an AI Lab dialog.
    const last = previous.current
    previous.current = { key, labFrom:state?.labFrom }
    if (last && state?.labFrom === last.key) {
      previous.current.scrollY = window.scrollY
      return
    }
    if (last?.labFrom === key && last.scrollY !== undefined) {
      window.scrollTo(0, last.scrollY)
      return
    }
    if (pathname === "/" && hash) {
      const target = document.getElementById(hash.startsWith('#lab/') ? 'lab' : hash.slice(1))
      if (target) { target.scrollIntoView(); return }
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }, [pathname, scrollSearch, pathname === "/" ? key : ""])

  return null
}

function AppFrame({ dark, onToggleTheme }: { dark: boolean; onToggleTheme: () => void }) {
  const [contactOpen, setContactOpen] = useState(false)
  const location = useLocation()

  const openContact = useCallback(() => setContactOpen(true), [])
  const closeContact = useCallback(() => setContactOpen(false), [])
  useEffect(closeContact, [location.key, closeContact])
  return <div className="app-frame folio">
    <ScrollToTop />
    <PortfolioNav dark={dark} toggle={onToggleTheme} contact={openContact} />
    <div className="site-main" id="site-main">
      <div className="site-content">
      <Suspense fallback={<main className="route-loading" aria-busy="true" aria-label="页面加载中" />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/chat" element={<ChatbotView />} />
          <Route path="/photography" element={<Photography />} />
          <Route path="/playground" element={<Navigate replace to={legacyLabPath(location.hash)} />} />
          <Route path="/experiments" element={<Navigate replace to={legacyLabPath(location.hash)} />} />
          <Route path="/project/:slug" element={<ProjectDetail />} />
          <Route path="/about" element={<About />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      </div>
    </div>
    <ContactOverlay dark={dark} open={contactOpen} close={closeContact} />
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
