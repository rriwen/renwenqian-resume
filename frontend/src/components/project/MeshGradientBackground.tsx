import { useEffect, useRef, useState } from 'react'
import { ShaderMount, ShaderFitOptions, getShaderColorFromString, meshGradientFragmentShader } from '@paper-design/shaders'
import { useNearViewport } from '../../hooks/useNearViewport'

const paletteTokens = ['--showcase-ice', '--showcase-sky', '--showcase-blue', '--showcase-lavender']

/** Cap concurrent WebGL mounts so project pages with many boards stay responsive. */
const ACTIVE_MOUNTS = new Set<object>()
const MAX_ACTIVE_MOUNTS = 2
const MAX_PIXEL_COUNT = 960 * 540

/** Matches the mesh gradient and motion settings on oceanbase.com/product/datapilot. */
export function MeshGradientBackground({ speed = 1 }: { speed?: number } = {}) {
  const hostRef = useRef<HTMLDivElement>(null)
  const nearViewport = useNearViewport(hostRef, { rootMargin: '120px 0px' })
  const [generation, setGeneration] = useState(0)
  const [slotReady, setSlotReady] = useState(false)
  const tokenRef = useRef({})

  useEffect(() => {
    if (!nearViewport) {
      setSlotReady(false)
      return
    }

    const token = tokenRef.current
    const tryAcquire = () => {
      if (ACTIVE_MOUNTS.has(token)) {
        setSlotReady(true)
        return
      }
      if (ACTIVE_MOUNTS.size >= MAX_ACTIVE_MOUNTS) {
        setSlotReady(false)
        return
      }
      ACTIVE_MOUNTS.add(token)
      setSlotReady(true)
    }

    tryAcquire()
    const timer = window.setInterval(tryAcquire, 700)
    return () => {
      window.clearInterval(timer)
      ACTIVE_MOUNTS.delete(token)
      setSlotReady(false)
    }
  }, [nearViewport])

  useEffect(() => {
    const host = hostRef.current
    if (!host || !nearViewport || !slotReady) return

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let mount: ShaderMount | undefined
    let contextLost = false
    const readColors = () => {
      const style = getComputedStyle(host)
      const colors = paletteTokens.map(token => style.getPropertyValue(token).trim())
      return colors.every(color => /^#[\da-f]{6}$/i.test(color)) ? colors.map(getShaderColorFromString) : null
    }
    const sync = () => {
      if (contextLost) return
      if (!mount) initialize()
      if (!mount) return
      const colors = readColors()
      if (colors) mount.setUniforms({ u_colors: colors })
      mount.setSpeed(motion.matches || document.hidden ? 0 : speed)
    }
    const onLost = (event: Event) => {
      event.preventDefault()
      contextLost = true
      mount?.setSpeed(0)
      if (mount) mount.canvasElement.style.opacity = '0'
    }
    const onRestored = () => setGeneration(value => value + 1)
    const initialize = () => {
      if (mount) return
      const colors = readColors()
      if (!colors) return // The CSS gradient is the fallback.
      try {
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
        }, { powerPreference: 'low-power', antialias: false }, motion.matches ? 0 : speed, 0, 1, MAX_PIXEL_COUNT)
        mount.canvasElement.addEventListener('webglcontextlost', onLost)
        mount.canvasElement.addEventListener('webglcontextrestored', onRestored)
      } catch {
        host.replaceChildren()
      }
    }

    const frame = requestAnimationFrame(initialize)
    motion.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    if (import.meta.hot) import.meta.hot.on('vite:afterUpdate', sync)
    return () => {
      cancelAnimationFrame(frame)
      motion.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
      if (import.meta.hot) import.meta.hot.off('vite:afterUpdate', sync)
      if (mount) {
        mount.canvasElement.removeEventListener('webglcontextlost', onLost)
        mount.canvasElement.removeEventListener('webglcontextrestored', onRestored)
        mount.dispose()
      }
    }
  }, [generation, speed, nearViewport, slotReady])

  return <div ref={hostRef} className="dbv-mesh-gradient" aria-hidden="true" />
}
