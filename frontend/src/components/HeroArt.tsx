import { useEffect, useRef } from 'react'
import { animateAscii, drawAsciiWave, type AsciiFrame } from '../lib/asciiWave'

// Four-point light field with a diagonal travelling wave and a matching glyph layer.
export function HeroArt() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const corner = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = canvas.current!
    const markReady = () => el.setAttribute('data-ready', '')
    const ctx = el.getContext('2d')
    if (!ctx) return markReady()
    let scale=1
    const hero=el.parentElement!
    const strip=corner.current!
    const ink=strip.getContext('2d')
    if (!ink) return markReady()
    const intro=hero.querySelector<HTMLElement>('.folio-intro')!
    let width=0, height=0
    const alphabet='.:+14x*#'
    let pitch=6
    // Render light at a lower resolution. Glyphs use the same field at display resolution.
    const field=document.createElement('canvas')
    // Leave extra space below the original light centre for the lower ray to taper.
    const size=640
    const resolution=size/2
    field.width=field.height=resolution
    const light=field.getContext('2d')
    if (!light) return markReady()
    const pixels=light.createImageData(resolution,resolution)
    const nightPalette=[
      [0,0,0],[1,3,14],[3,12,61],[8,32,151],[25,81,243],
      [49,139,255],[102,192,255],[178,224,255],[240,250,255],
    ]
    // Keep the paper and core white, with sky blue along the four rays.
    const dayPalette=[
      [255,255,255],[251,253,255],[238,248,255],[188,227,255],[107,194,255],
      [161,219,255],[226,246,255],[250,253,255],[255,255,255],
    ]
    const interpolate=(palette:number[][])=>Array.from({length:256},(_,i)=>{
      const position=i*8/255, low=Math.min(7,Math.floor(position))
      return palette[low].map((n,c)=>n+(palette[low+1][c]-n)*(position-low))
    })
    const night=interpolate(nightPalette)
    const day=interpolate(dayPalette)
    let entranceStart: number | undefined
    let ready=false
    const smooth=(value:number)=>{
      const t=Math.max(0,Math.min(1,value))
      return t*t*(3-2*t)
    }
    const draw = ({time, reduced, onPaper}: AsciiFrame) => {
      // Keep the entrance on time even when the continuous animation caps long frames.
      entranceStart ??= performance.now()
      const reveal=ready || reduced ? 1 : Math.min(1,(performance.now()-entranceStart)/1600)
      ink.clearRect(0,0,width,height)
      drawAsciiWave(ink,width,height,time,onPaper)
      const colors=onPaper?day:night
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
      const waveX=Array.from({length:resolution},(_,i)=>Math.sin(i*.032+phase))
      const waveY=Array.from({length:resolution},(_,i)=>Math.sin(i*.035+phase*1.3))
      const wave=Array.from({length:size},(_,i)=>.5+.5*Math.sin(i*.031+phase*3))
      const levels=pixels.data
      for(let j=0;j<resolution;j++){
        for(let i=0;i<resolution;i++){
          const px=i*2+1,py=j*2+1
          const u=px-cx, v=py-cy
          const a=Math.abs(u*ca+v*sa)/(radius*.89)
          const b=Math.abs(v*ca-u*sa)/(radius*1.32)
          const crest=wave[i+j]
          const dist=(a+b+3.2*Math.sqrt(a*b))/215
          const dist2=dist*dist, dist4=dist2*dist2
          const star=1/(1+dist4)
          const core=.22/(1+dist4*dist2)
          const tail=(u-v)*.707+13*(waveX[i]-waveY[j])
          const length=(u+v)*.707
          const width=24+Math.abs(length)*.19+crest*10
          const stream=(.21+.26*crest)/(1+(tail/width)**2)/(1+(length/360)**2)
          const aura=.16/(1+(u*u+v*v)/35000)
          // In the star's local coordinates, both ends of the long axis light up together.
          let illumination=1
          if(reveal<1){
            const reach=Math.min(1,Math.sqrt(b*b+.3*a*a)/185)
            illumination=smooth((reveal-.66*reach)/.34)
          }
          const level=illumination*Math.min(1,(.48+crest*.09)*star+core+stream*(1-.68*star)+aura)
          const index=(j*resolution+i)*4
          const intensity=Math.floor(level*255)
          const rgb=colors[intensity]
          levels[index]=rgb[0]
          levels[index+1]=rgb[1]
          levels[index+2]=rgb[2]
          // Preserve the original glyph density independently of the daytime palette.
          levels[index+3]=onPaper ? night[intensity][2] : 255
        }
      }
      light.putImageData(pixels,0,0)
      ctx.setTransform(scale,0,0,scale,0,0)
      ctx.globalAlpha=1
      ctx.globalCompositeOperation='copy'
      ctx.drawImage(field,0,0,size,size)
      ctx.globalCompositeOperation='source-over'
      ctx.textAlign='center'
      ctx.textBaseline='middle'
      ctx.font='500 '+(pitch*.96)+'px monospace'
      for(let py=pitch;py<size;py+=pitch){
        for(let px=pitch;px<size;px+=pitch){
          const k=(py/2*resolution+px/2)*4
          const blue=levels[k+(onPaper?3:2)]/255
          if(blue<.14 && !fieldFade) continue
          const seed=(px*73+py*29+px*py*3)%127
          const highlight=wave[(px+py)/2]
          const glyph=(seed+Math.floor((px+py)/85+time*1.4))%alphabet.length
          ctx.globalAlpha=Math.min(.78,fieldFade*(.1+.27*seed/127)*(.6+.4*highlight)+blue*(.08+.27*highlight+.08*(seed/127)))
          ctx.fillStyle=onPaper
            ? (levels[k]>184 || blue<.7 ? '#58a9ee' : '#ffffff')
            : (levels[k]>166?'#467eda':blue<.14?'#719aff':'#d3f5ff')
          ctx.fillText(alphabet[glyph],px,py)
        }
      }
      // Signal only after the fully revealed frame has been drawn.
      if (!ready && reveal === 1) {
        ready = true
        markReady()
      }
    }
    const resize=()=>{
      width=strip.clientWidth
      height=Math.max(0,Math.min(strip.clientHeight,hero.clientHeight-intro.offsetTop-intro.offsetHeight-16))
      const ratio=Math.min(devicePixelRatio,2)
      strip.width=Math.round(width*ratio)
      strip.height=Math.round(strip.clientHeight*ratio)
      ink.setTransform(ratio,0,0,ratio,0,strip.height-height*ratio)
      pitch=el.clientWidth<700?10:6
      scale=Math.min(Math.max(devicePixelRatio,1.5),2)*el.clientWidth/size
      el.width=el.height=Math.round(scale*size)
    }
    return animateAscii(el, resize, draw, [hero, intro, strip])
  },[])
  return <>
    <canvas className="hero-corner" aria-hidden="true" ref={corner}/>
    <canvas className="folio-art" width="640" height="640" aria-hidden="true" ref={canvas}/>
  </>
}
