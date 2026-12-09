import { useEffect, useState, type RefObject } from 'react'

/** Defer expensive mounts until the host is near the viewport. */
export function useNearViewport(
  ref: RefObject<Element | null>,
  { rootMargin = '180px 0px', once = false }: { rootMargin?: string; once?: boolean } = {},
) {
  const [near, setNear] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node || typeof IntersectionObserver === 'undefined') {
      setNear(true)
      return
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setNear(true)
        if (once) observer.disconnect()
        return
      }
      if (!once) setNear(false)
    }, { rootMargin })

    observer.observe(node)
    return () => observer.disconnect()
  }, [ref, rootMargin, once])

  return near
}
