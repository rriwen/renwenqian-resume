// Overlapping dialogs can unmount in either order during route changes.
type OverflowStyle = Pick<CSSStyleDeclaration, 'overflow'>
const locks = new WeakMap<OverflowStyle, { previous: string; count: number }>()

export function lockBodyScroll(style: OverflowStyle = document.body.style) {
  const lock = locks.get(style) ?? { previous: style.overflow, count: 0 }
  if (lock.count++ === 0) {
    locks.set(style, lock)
    style.overflow = 'hidden'
  }

  let released = false
  return () => {
    if (released) return
    released = true
    if (--lock.count === 0) {
      style.overflow = lock.previous
      locks.delete(style)
    }
  }
}
