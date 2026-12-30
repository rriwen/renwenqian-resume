import { useEffect, useRef } from 'react'
import { animateAscii } from '../../lib/asciiWave'
import { AsciiField } from '../AsciiField'

const vertex = `#version 300 es
out vec2 uv;
void main() {
  uv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(uv * 2.0 - 1.0, 0.0, 1.0);
}`

const fragment = `#version 300 es
precision highp float;
in vec2 uv;
uniform float breath;
out vec4 color;

void main() {
  // The CSS mask shapes the ellipse. Keep its crest fixed as the halo expands.
  vec2 p = uv - vec2(0.5, 1.0 - 1.0 / 1.65);
  vec2 spread = vec2(0.34, 0.22) + breath * vec2(0.022, 0.028);
  vec2 q = p / spread;
  float halo = exp(-dot(q, q));
  vec2 inner = q * vec2(1.45, 2.8);
  float core = exp(-dot(inner, inner)) * (0.92 + 0.08 * breath);
  vec3 tint = mix(vec3(0.09, 0.22, 1.0), vec3(0.39, 0.22, 1.0), smoothstep(-0.3, 0.36, p.x));
  tint = mix(tint, vec3(0.06, 0.62, 1.0), core);
  float alpha = halo * (0.75 + 0.17 * breath);
  color = vec4(tint * alpha, alpha);
}`

function createGlow(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { antialias: false, depth: false, powerPreference: 'low-power' })
  const program = gl?.createProgram()
  if (!gl || !program) return
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)
    if (!shader) {
      gl.deleteProgram(program)
      return
    }
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program)
    return
  }
  gl.useProgram(program)
  const breath = gl.getUniformLocation(program, 'breath')
  return {
    draw(pulse: number) {
      gl.uniform1f(breath, pulse)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    dispose() {
      gl.useProgram(null)
      gl.deleteProgram(program)
    },
  }
}

export function LabHorizon() {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = canvas.current!
    let glow: ReturnType<typeof createGlow>
    let elapsed = 0
    // Only the soft light is rasterized at low resolution. The rim and glyphs stay sharp.
    const start = () => animateAscii(el, () => {}, ({ dt, reduced }) => {
      if (!glow && reduced) return
      glow ??= createGlow(el)
      if (!glow) return stop()
      elapsed += dt
      glow.draw(reduced ? 0 : Math.sin(elapsed * Math.PI / 4))
    })
    let stop = start()
    const onLost = (event: Event) => {
      event.preventDefault()
      stop()
      glow = undefined
    }
    const onRestored = () => { stop = start() }
    el.addEventListener('webglcontextlost', onLost)
    el.addEventListener('webglcontextrestored', onRestored)
    return () => {
      stop()
      el.removeEventListener('webglcontextlost', onLost)
      el.removeEventListener('webglcontextrestored', onRestored)
      glow?.dispose()
    }
  }, [])
  return <div className="lab-horizon" aria-hidden="true">
    <canvas className="lab-aurora" width="640" height="320" ref={canvas}/>
    <AsciiField className="lab-ascii"/>
  </div>
}
