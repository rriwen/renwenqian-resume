import { useEffect, useRef, useState, type ImgHTMLAttributes } from 'react'

/** The containing media frame must be positioned and reserve its own aspect ratio. */
export function LoadingImage({ src, className = '', style, ...props }: ImgHTMLAttributes<HTMLImageElement>) {
  const image = useRef<HTMLImageElement>(null)
  const [result, setResult] = useState<{ src: string | undefined; failed: boolean } | null>(null)
  const settled = result?.src === src
  const ready = settled && !result?.failed
  useEffect(() => {
    const element = image.current
    if (!element) return
    let cancelled = false
    const fail = () => { if (!cancelled) setResult({ src, failed: true }) }
    const loaded = async () => {
      if (!element.naturalWidth) { fail(); return }
      try {
        await element.decode()
        if (!cancelled) setResult({ src, failed: false })
      } catch { fail() }
    }
    element.addEventListener('load', loaded)
    element.addEventListener('error', fail)
    if (element.complete) void loaded()
    return () => {
      cancelled = true
      element.removeEventListener('load', loaded)
      element.removeEventListener('error', fail)
    }
  }, [src])
  return <>
    <img {...props} key={src} ref={image} src={src} className={`${className} media-image${ready ? ' is-ready' : ''}`}
      aria-busy={!settled}
      style={{ ...style, minHeight: !ready && !props.height && !style?.aspectRatio && style?.position !== 'absolute' ? 160 : style?.minHeight }} />
    {!settled && <span className="media-loading" role="status"><span className="media-loading-dot" aria-hidden="true" /><span className="media-loading-label">图片加载中…</span></span>}
    {settled && result?.failed && <span className="media-load-error" role="status">图片暂时无法加载</span>}
  </>
}
