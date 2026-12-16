/** Hand a released WebGL slot to the oldest board still waiting for one. */
export function createMeshSlots(limit: number) {
  let active = 0
  const waiting = new Set<() => void>()

  return (onReady: () => void) => {
    let released = false
    const grant = () => {
      active++
      onReady()
    }
    if (active < limit) grant()
    else waiting.add(grant)

    return () => {
      if (released) return
      released = true
      if (waiting.delete(grant)) return
      active--
      const next = waiting.values().next().value
      if (next) {
        waiting.delete(next)
        next()
      }
    }
  }
}
