import { createContext, useContext, useLayoutEffect, useRef, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

type Overlay = { id: string; index: number; top: number }
type OverlayHistory = {
  active?: Overlay
  show: (id: string, index: number) => void
  close: () => void
}

const HistoryContext = createContext<OverlayHistory | null>(null)

/** An open preview occupies one history entry, including when paging through a gallery. */
export function ProjectOverlayHistory({ children }: { children: ReactNode }) {
  const { pathname, search, hash, state, key } = useLocation()
  const navigate = useNavigate()
  const active: Overlay | undefined = state?.projectOverlay
  const closing = useRef(false)
  useLayoutEffect(() => { closing.current = false }, [key])

  function show(id: string, index: number) {
    const overlay = { id, index, top: active?.top ?? window.scrollY }
    navigate({ pathname, search, hash }, {
      state: { ...state, projectOverlay: overlay },
      replace: Boolean(active),
      preventScrollReset: true,
    })
  }

  function close() {
    if (!active || closing.current) return
    closing.current = true
    navigate(-1)
  }

  return <HistoryContext.Provider value={{ active, show, close }}>{children}</HistoryContext.Provider>
}

// History survives reloads. React-generated IDs depend on which pages were visited first.
export function useGalleryOverlay(id: string) {
  const history = useContext(HistoryContext)
  const active = history?.active?.id === id ? history.active : null
  function select(index: number | null) {
    if (index !== null) history?.show(id, index)
    else if (active) history?.close()
  }
  return [active?.index ?? null, select] as const
}

export function useProjectOverlay(id: string) {
  const [index, select] = useGalleryOverlay(id)
  return [index !== null, (open: boolean) => select(open ? 0 : null)] as const
}
