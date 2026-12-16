import { useEffect, useRef } from 'react'
import type { ShaderMount } from '@paper-design/shaders'
import { useNearViewport } from '../../hooks/useNearViewport'
import { createMeshSlots } from './meshSlots'

const paletteTokens = ['--showcase-ice', '--showcase-sky', '--showcase-blue', '--showcase-lavender']
const reserveSlot = createMeshSlots(2)
const MAX_PIXEL_COUNT = 960 * 540

function attachMesh(host: HTMLDivElement, initialSpeed: number) {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let speed = initialSpeed
  let visible = true
  let disposed = false
  let contextLost = false
  let mount: ShaderMount | undefined
  let frame: number | undefined
  let updateColors: (() => void) | undefined

  const playbackSpeed = () => visible && !motion.matches && !document.hidden && !contextLost ? speed : 0
  const sync = () => mount?.setSpeed(playbackSpeed())
  const onLost = (event: Event) => {
    event.preventDefault()
    contextLost = true
    sync()
    if (mount) mount.canvasElement.style.opacity = '0'
  }
  const releaseMount = () => {
    if (!mount) return
    mount.canvasElement.removeEventListener('webglcontextlost', onLost)
    mount.canvasElement.removeEventListener('webglcontextrestored', onRestored)
    mount.dispose()
    mount = undefined
  }
  const onRestored = () => {
    releaseMount()
    contextLost = false
    schedule()
  }

  // Import only after an on-screen board has a slot. Ignore a late resolution after navigation.
  const initialize = async () => {
    const { ShaderMount, ShaderFitOptions, getShaderColorFromString, meshGradientFragmentShader } = await import('@paper-design/shaders')
    if (disposed) return
    const readColors = () => {
      const style = getComputedStyle(host)
      const colors = paletteTokens.map(token => style.getPropertyValue(token).trim())
      return colors.every(color => /^#[\da-f]{6}$/i.test(color)) ? colors.map(getShaderColorFromString) : null
    }
    const colors = readColors()
    if (!colors) return dispose()
    mount = new ShaderMount(host, meshGradientFragmentShader, {
      u_colors: colors,
      u_colorsCount: colors.length,
      u_distortion: 0.15,
      u_swirl: 0.27,
      u_grainMixer: 0,
      u_grainOverlay: 0,
      u_fit: ShaderFitOptions.cover,
      u_scale: 1.2,
      u_rotation: 136,
      u_offsetX: -0.02,
      u_offsetY: 0.04,
      u_originX: 0.5,
      u_originY: 0.5,
      u_worldWidth: 1280,
      u_worldHeight: 720,
    }, { powerPreference: 'low-power', antialias: false }, playbackSpeed(), 0, 1, MAX_PIXEL_COUNT)
    mount.canvasElement.addEventListener('webglcontextlost', onLost)
    mount.canvasElement.addEventListener('webglcontextrestored', onRestored)
    updateColors = () => {
      if (!mount || contextLost) return
      const colors = readColors()
      if (colors) mount.setUniforms({ u_colors: colors })
    }
  }
  const schedule = () => {
    frame = requestAnimationFrame(() => {
      void initialize().catch(() => {
        if (disposed) return
        dispose()
        host.replaceChildren() // Retain the CSS gradient if WebGL or the shader chunk is unavailable.
      })
    })
  }
  const releaseSlot = reserveSlot(schedule)
  const themeChanged = () => updateColors?.()
  const observer = new MutationObserver(themeChanged)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  motion.addEventListener('change', sync)
  document.addEventListener('visibilitychange', sync)
  import.meta.hot?.on('vite:afterUpdate', themeChanged)

  function dispose() {
    if (disposed) return
    disposed = true
    if (frame !== undefined) cancelAnimationFrame(frame)
    observer.disconnect()
    motion.removeEventListener('change', sync)
    document.removeEventListener('visibilitychange', sync)
    import.meta.hot?.off('vite:afterUpdate', themeChanged)
    releaseMount()
    releaseSlot()
  }

  return {
    play(nextSpeed: number) {
      visible = true
      speed = nextSpeed
      sync()
    },
    pause() {
      visible = false
      sync()
      return Boolean(mount)
    },
    dispose,
  }
}

/** Matches the mesh gradient and motion settings on oceanbase.com/product/datapilot. */
export function MeshGradientBackground({ speed = 1 }: { speed?: number } = {}) {
  const hostRef = useRef<HTMLDivElement>(null)
  const visible = useNearViewport(hostRef, { rootMargin: '0px' })
  const mesh = useRef<ReturnType<typeof attachMesh>>()

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    if (visible) {
      if (mesh.current) mesh.current.play(speed)
      else mesh.current = attachMesh(host, speed)
      return
    }
    if (!mesh.current) return
    const release = () => {
      mesh.current?.dispose()
      mesh.current = undefined
    }
    // Cancel queued work immediately. Reuse a paused canvas across a short scroll reversal.
    if (!mesh.current.pause()) return release()
    const timer = window.setTimeout(release, 250)
    return () => window.clearTimeout(timer)
  }, [speed, visible])

  useEffect(() => () => {
    mesh.current?.dispose()
    mesh.current = undefined
  }, [])

  return <div ref={hostRef} className="dbv-mesh-gradient" aria-hidden="true" />
}
