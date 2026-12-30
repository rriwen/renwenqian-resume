import { useEffect, useState } from 'react'
import { CopySimpleIcon } from '@phosphor-icons/react/dist/csr/CopySimple'
import { CheckIcon } from '@phosphor-icons/react/dist/csr/Check'
import type { AboutContactItem } from '../content/about'

export function ContactMethod({ label, value }: AboutContactItem) {
  const email = value.includes('@')
  const [feedback, setFeedback] = useState<'copied' | 'failed'>()
  const copied = feedback === 'copied'
  useEffect(() => {
    if (!feedback) return
    const timeout = window.setTimeout(() => setFeedback(undefined), 2200)
    return () => window.clearTimeout(timeout)
  }, [feedback])
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setFeedback('copied')
    } catch {
      setFeedback('failed')
    }
  }
  return <div className="contact-method" data-clarity-mask="true">
    <a href={(email ? 'mailto:' : 'tel:') + value}>
      <span className="contact-method-label">{label}</span> {value}
    </a>
    <button type="button" className="icon-button" onClick={copy} aria-label={copied ? label + '已复制' : '复制' + label} title={'复制' + label}>
      {copied ? <CheckIcon/> : <CopySimpleIcon/>}
    </button>
    <span role="status">{feedback === 'failed' && '请手动复制'}</span>
  </div>
}
