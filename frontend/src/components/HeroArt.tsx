import { starWake } from './asciiWake'
import { useEffect, useRef } from 'react'

// Four-point light field with a diagonal travelling wave and a matching glyph layer.
export function HeroArt() {
  const halo = useRef<HTMLSpanElement>(null)
  const glyphs = useRef<HTMLCanvasElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = canvas.current!
    const ctx = el.getContext('2d')
    if (!ctx) return
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let frame=0, active=false, last=0, time=0, scale=1
    const hero=el.parentElement!
    const glow=halo.current!
    // Only the halo follows the pointer. Keep the star's animation independent.
    const wake=starWake(glyphs.current!)
    const alphabet='.:+14x*#'
    let pitch=6
    const point=(event:PointerEvent)=>{
      if(motion.matches) return
      const bounds=hero.getBoundingClientRect()
      const x=event.clientX-bounds.left
      const y=event.clientY-bounds.top
      glow.style.transform=`translate3d(${x}px,${y}px,0) translate(-50%,-50%)`
      glow.style.opacity='1'
      wake.move(x,y)
    }
    const leave=()=>{glow.style.opacity='0'; wake.leave()}
    const release=(event:PointerEvent)=>{if(event.pointerType!=='mouse') leave()}
    hero.addEventListener('pointermove',point)
    hero.addEventListener('pointerdown',point)
    hero.addEventListener('pointerup',release)
    hero.addEventListener('pointerleave',leave)
    hero.addEventListener('pointercancel',leave)
    window.addEventListener('blur',leave)
    // Render light at a lower resolution. Glyphs use the same field at display resolution.
    const field=document.createElement('canvas')
    field.width=320
    field.height=280
    const light=field.getContext('2d')!
    const pixels=light.createImageData(320,280)
    const palette=[
      [0,0,0],[1,3,14],[3,12,61],[8,32,151],[25,81,243],
      [49,139,255],[102,192,255],[178,224,255],[240,250,255],
    ]
    const colors=Array.from({length:256},(_,i)=>{
      const position=i*8/255, low=Math.min(7,Math.floor(position))
      return palette[low].map((n,c)=>n+(palette[low+1][c]-n)*(position-low))
    })
    let entrance=0
    const smooth=(value:number)=>{
      const t=Math.max(0,Math.min(1,value))
      return t*t*(3-2*t)
    }
    const draw = () => {
      const reveal=motion.matches?1:entrance
      const fieldFade=1-smooth((reveal-.46)/.54)

      const phase=time*1.02
      const travel=(time*.16+.38)%1
      const drift=56*Math.cos(travel*Math.PI)
      // At the end of each pass the centre eases back before the next crest.
      const shift=drift*Math.sin(travel*Math.PI)
      const cx=321+shift
      const cy=274+shift
      const angle=-.41+Math.sin(phase*.53)*.035
      const ca=Math.cos(angle),sa=Math.sin(angle)
      const radius=1.16*(1.39+.055*Math.sin(phase*2))
      const waveX=Array.from({length:320},(_,i)=>Math.sin(i*.032+phase))
      const waveY=Array.from({length:280},(_,i)=>Math.sin(i*.035+phase*1.3))
      const wave=Array.from({length:600},(_,i)=>.5+.5*Math.sin(i*.031+phase*3))
      const levels=pixels.data
      for(let j=0;j<280;j++){
        for(let i=0;i<320;i++){
          const px=i*2+1,py=j*2+1
          const u=px-cx, v=py-cy
          const a=Math.abs(u*ca+v*sa)/(radius*.89)
          const b=Math.abs(v*ca-u*sa)/(radius*1.32)
          const crest=wave[i+j]
          const dist=(a+b+3.2*Math.sqrt(a*b))/215
          const star=1/(1+dist*dist*dist*dist)
          const core=.22/(1+dist**6)
          const tail=(u-v)*.707+13*(waveX[i]-waveY[j])
          const length=(u+v)*.707
          const width=24+Math.abs(length)*.19+crest*10
          const stream=(.21+.26*crest)/(1+(tail/width)**2)/(1+(length/360)**2)
          const aura=.16/(1+(u*u+v*v)/35000)
          // The light moves from the lower right through the character field.
          const illumination=reveal===1?1:smooth((reveal-.12-(1-(i+j)/600)*.43)/.45)
          const level=illumination*Math.min(1,(.48+crest*.09)*star+core+stream*(1-.68*star)+aura)
          const index=(j*320+i)*4
          const rgb=colors[Math.floor(level*255)]
          levels[index]=rgb[0]
          levels[index+1]=rgb[1]
          levels[index+2]=rgb[2]
          levels[index+3]=255
        }
      }
      light.putImageData(pixels,0,0)
      ctx.setTransform(scale,0,0,scale,0,0)
      ctx.globalAlpha=1
      ctx.drawImage(field,0,0,640,560)
      ctx.textAlign='center'
      ctx.textBaseline='middle'
      ctx.font='500 '+(pitch*.96)+'px monospace'
      for(let py=pitch;py<560;py+=pitch){
        for(let px=pitch;px<640;px+=pitch){
          const k=(py/2*320+px/2)*4
          const blue=levels[k+2]/255
          if(blue<.14 && !fieldFade) continue
          const seed=(px*73+py*29+px*py*3)%127
          const highlight=wave[(px+py)/2]
          const glyph=(seed+Math.floor((px+py)/85+time*1.4))%alphabet.length
          ctx.globalAlpha=Math.min(.78,fieldFade*(.1+.27*seed/127)*(.6+.4*highlight)+blue*(.08+.27*highlight+.08*(seed/127)))
          ctx.fillStyle=levels[k]>166?'#467eda':blue<.14?'#719aff':'#d3f5ff'
          ctx.fillText(alphabet[glyph],px,py)
        }
      }
    }
    const tick=(now:number)=>{
      wake.draw(now)
      if(now-last>32){
        const dt=Math.min(60,now-last)/1000
        entrance=Math.min(1,entrance+dt/2.8)
        time+=dt*.43
        last=now
        draw()
      }
      frame=requestAnimationFrame(tick)
    }
    const sync=()=>{
      cancelAnimationFrame(frame)
      if (!active||document.hidden||motion.matches) leave()
      if (!active||document.hidden) return
      pitch=el.clientWidth<700?10:6
      wake.resize(pitch*.96*el.clientWidth/640)
      scale=Math.min(Math.max(devicePixelRatio,1.5),2)*el.clientWidth/640
      el.width=Math.round(scale*640)
      el.height=Math.round(scale*560)
      draw()
      if(!motion.matches) frame=requestAnimationFrame(tick)
    }
    const view=new IntersectionObserver(([entry])=>{active=entry.isIntersecting;sync()})
    const resize=new ResizeObserver(sync)
    const theme=new MutationObserver(sync)
    theme.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})
    view.observe(el)
    resize.observe(el)
    resize.observe(hero)
    motion.addEventListener('change',sync)
    document.addEventListener('visibilitychange',sync)
    return ()=>{
      cancelAnimationFrame(frame)
      hero.removeEventListener('pointermove',point)
      hero.removeEventListener('pointerdown',point)
      hero.removeEventListener('pointerup',release)
      hero.removeEventListener('pointerleave',leave)
      hero.removeEventListener('pointercancel',leave)
      window.removeEventListener('blur',leave)
      resize.disconnect()
      view.disconnect()
      theme.disconnect()
      motion.removeEventListener('change',sync)
      document.removeEventListener('visibilitychange',sync)
    }
  },[])
  return <><span className="folio-glow" ref={halo} aria-hidden="true"/><canvas className="folio-wake" ref={glyphs} aria-hidden="true"/><canvas className="folio-art" width="640" height="560" aria-hidden="true" ref={canvas}/></>
}
