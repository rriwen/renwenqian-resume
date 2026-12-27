// Single four-point glint with a short, tapered trail, separate from the hero star.
export function starWake(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!
  let x = 0, y = 0, visible = false, last = 0, opacity = 0
  const path = Array.from({ length: 18 }, () => ({ x: 0, y: 0 }))
  const star = [
    '     .     ',
    '     :     ',
    '     +     ',
    '    :x:    ',
    '   .4#4.   ',
    '.:+x#@#x+:.',
    '   .4#4.   ',
    '    :x:    ',
    '     +     ',
    '     :     ',
    '     .     ',
  ]
  let pitch=9
  function resize(size:number) {
    pitch=size
    const scale = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = Math.round(canvas.clientWidth * scale)
    canvas.height = Math.round(canvas.clientHeight * scale)
    ctx.setTransform(scale,0,0,scale,0,0)
    visible = false
    opacity = 0
  }

  function move(left: number, top: number) {
    x = left
    y = top
    if (!visible) for (const p of path) { p.x = x; p.y = y }
    visible = true
  }

  function draw(now: number) {
    if (!visible && !opacity) return
    const dt = Math.min(48, now-last)
    last = now
    opacity = Math.max(0, Math.min(1, opacity + dt / (visible ? 110 : -260)))
    ctx.clearRect(0,0,canvas.clientWidth,canvas.clientHeight)
    if (!opacity) return
    const follow = 1 - Math.exp(-dt / 14)
    path[0].x = x
    path[0].y = y
    ctx.font='600 '+pitch+'px monospace'
    ctx.textAlign='center'
    ctx.textBaseline='middle'
    ctx.fillStyle='#88cfff'
    let gap=0
    for (let i=1; i<path.length; i++) {
      const p=path[i], prev=path[i-1]
      const dx=p.x-prev.x, dy=p.y-prev.y
      const lag=Math.min(1-follow, 6/Math.max(1,Math.hypot(dx,dy)))
      p.x=prev.x+dx*lag
      p.y=prev.y+dy*lag
      gap+=Math.hypot(p.x-prev.x,p.y-prev.y)
      if(gap<pitch*.95 || Math.hypot(p.x-x,p.y-y)<pitch*3.3) continue
      gap=0
      ctx.globalAlpha=opacity*(1-i/path.length)
      ctx.fillText('x+:. '[Math.floor(i/4)],p.x,p.y)
    }
    ctx.save()
    ctx.translate(x,y)
    ctx.globalAlpha=opacity
    const radius=pitch*7
    const glow=ctx.createRadialGradient(0,0,0,0,0,radius)
    glow.addColorStop(0,'#50caffb0')
    glow.addColorStop(.4,'#116aff55')
    glow.addColorStop(1,'#163cff00')
    ctx.fillStyle=glow
    ctx.fillRect(-radius,-radius,2*radius,2*radius)
    ctx.shadowBlur=5
    ctx.shadowColor='#399aff'
    for(let j=0;j<star.length;j++){
      for(let i=0;i<star[j].length;i++){
        const mark=star[j][i]
        if(mark===' ') continue
        const dx=(i-5)*pitch*.75, dy=(j-5)*pitch*.86
        ctx.fillStyle=Math.hypot(dx,dy)<pitch*2?'#f8fdff':'#95ddff'
        ctx.fillText(mark,dx*.917+dy*.399,dy*.917-dx*.399)
      }
    }
    ctx.restore()
  }
  return {resize, move, draw, leave:()=>{visible=false}}
}
