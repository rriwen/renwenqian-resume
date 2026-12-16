import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { CheckIcon } from '@phosphor-icons/react/dist/csr/Check'
import { CopyIcon } from '@phosphor-icons/react/dist/csr/Copy'

export function PreviewHeading({ title, copyText, copyTarget }: {
  title: string
  copyText?: string
  copyTarget: HTMLSpanElement | null
}) {
  const [status, setStatus] = useState('')
  useEffect(() => { setStatus('') }, [copyText])
  useEffect(() => {
    if (status !== '已复制') return
    const timer = window.setTimeout(() => setStatus(''), 1800)
    return () => window.clearTimeout(timer)
  }, [status])
  async function copy() {
    try {
      await navigator.clipboard.writeText(title + '\n' + copyText)
      setStatus('已复制')
    } catch { setStatus('无法访问剪贴板') }
  }
  return <>
    <h3 className="gen-title">{title}</h3>
    {copyTarget && copyText !== undefined && createPortal(<>
      {status === '无法访问剪贴板' && <span className="lab-error" role="alert">{status}</span>}
      <button type="button" className="lab-button gen-icon-button" onClick={copy}
        aria-label="复制结果" title={status || '复制结果'}>
        {status === '已复制' ? <CheckIcon size={18} weight="bold" color="var(--success)" aria-hidden="true" />
          : <CopyIcon size={18} aria-hidden="true" />}
      </button>
    </>, copyTarget)}
  </>
}
