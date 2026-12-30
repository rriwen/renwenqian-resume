import { useEffect, useState } from 'react'
import { CopySimpleIcon } from '@phosphor-icons/react/dist/csr/CopySimple'
import { CheckIcon } from '@phosphor-icons/react/dist/csr/Check'
import type { AboutContactItem } from '../content/about'

export function ContactMethod({ label, value }: AboutContactItem) {
  const [feedback, setFeedback] = useState('')
  useEffect(() => {
    if (!feedback) return
    const timeout = window.setTimeout(() => setFeedback(''), 2200)
    return () => window.clearTimeout(timeout)
  }, [feedback])
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setFeedback('已复制')
    } catch {
      setFeedback('请手动复制')
    }
  }
  return <div className="contact-method">
    <a href={(value.includes('@') ? 'mailto:' : 'tel:') + value}>{value}</a>
    <button type="button" className="icon-button" onClick={copy} aria-label={'复制' + label} title={'复制' + label}>
      {feedback === '已复制' ? <CheckIcon/> : <CopySimpleIcon/>}
    </button>
    <span role="status">{feedback}</span>
  </div>
}
