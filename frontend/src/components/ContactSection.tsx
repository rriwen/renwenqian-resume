import { useRef, useState, type FormEvent, type PointerEvent } from 'react'
import { CheckIcon } from '@phosphor-icons/react/dist/csr/Check'
import type { AboutContactItem } from '../content/about'
import { formKey, inquiryDraft, inquiryErrors, sendInquiry } from '../lib/contact'
import { ContactAscii } from './AsciiField'

function InquiryForm({ recipient }: { recipient: string }) {
  const name = useRef<HTMLInputElement>(null)
  const contact = useRef<HTMLInputElement>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const [errors, setErrors] = useState({ name: '', contact: '' })
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'failed' | 'draft'>('idle')
  const sending = status === 'sending'

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sending || status === 'sent') return
    const form = event.currentTarget
    const fields = new FormData(form)
    const problems = inquiryErrors(fields)
    setErrors(problems)
    if (problems.name || problems.contact) {
      const firstInvalid = problems.name ? name : contact
      firstInvalid.current?.focus()
      return
    }
    if (!formKey) {
      setStatus('draft')
      window.location.href = inquiryDraft(recipient, fields)
      return
    }
    setStatus('sending')
    const sent = await sendInquiry(formKey, fields).catch(() => false)
    if (sent) form.reset()
    setStatus(sent ? 'sent' : 'failed')
  }

  return <form ref={formRef} className="inquiry" aria-label="联系表单" method="post" data-clarity-mask="true" noValidate
    onSubmit={submit} onInput={() => { if (!sending) setStatus('idle') }}>
    <input hidden name="_honey" autoComplete="off" tabIndex={-1}/>
    <div className="inquiry-row">
      <div>
        <label htmlFor="inquiry-name">称呼</label>
        <input ref={name} id="inquiry-name" name="name" placeholder="怎么称呼你？" autoComplete="name"
          required maxLength={60} readOnly={sending} aria-invalid={!!errors.name}
          aria-describedby={errors.name ? 'inquiry-name-error' : undefined}
          onInput={() => setErrors(prev => ({ ...prev, name: '' }))}/>
        {errors.name && <p id="inquiry-name-error" role="alert">{errors.name}</p>}
      </div>
      <div>
        <label htmlFor="inquiry-contact">联系方式</label>
        <input ref={contact} id="inquiry-contact" name="contact" placeholder="留下你的手机号、微信或邮箱" maxLength={150}
          required autoCapitalize="none" spellCheck={false} readOnly={sending} aria-invalid={!!errors.contact}
          aria-describedby={errors.contact ? 'inquiry-contact-error' : undefined}
          onInput={() => setErrors(prev => ({ ...prev, contact: '' }))}/>
        {errors.contact && <p id="inquiry-contact-error" role="alert">{errors.contact}</p>}
      </div>
    </div>
    <div>
      <label htmlFor="inquiry-message">留言</label>
      <textarea id="inquiry-message" name="message" placeholder="选填，想聊些什么？" maxLength={1000} rows={4} readOnly={sending}
        onWheel={event => { if (event.currentTarget.scrollHeight > event.currentTarget.clientHeight) event.stopPropagation() }}/>
    </div>
    <div className="inquiry-actions">
      <button type="submit" disabled={sending || status === 'sent'}
        onPointerEnter={trackLight} onPointerMove={trackLight}>
        {status === 'sent' ? <>已提交 <CheckIcon aria-hidden="true"/></>
          : sending ? '正在发送…' : formKey ? '留 言' : '打开邮箱'}
      </button>
      <div role="status">
        {status === 'failed' && <>未能确认发送，请重试或<a href={'mailto:' + recipient}
          onClick={event => {
            if (!formRef.current) return
            event.preventDefault()
            window.location.href = inquiryDraft(recipient, new FormData(formRef.current))
          }}>直接发邮件</a>。</>}
        {status === 'sent' && '留言已提交，谢谢你的联系。'}
        {status === 'draft' && <>请在邮箱内点击发送，或写信至 {recipient}。</>}
        {status === 'idle' && !formKey && '将自动填好邮件内容，请在邮箱中发送。'}
      </div>
    </div>
  </form>
}

function trackLight(event: PointerEvent<HTMLElement>) {
  if (event.pointerType === 'touch') return
  const el = event.currentTarget
  const bounds = el.getBoundingClientRect()
  el.style.setProperty('--light-x', (event.clientX - bounds.left) / bounds.width * 100 + '%')
  el.style.setProperty('--light-y', (event.clientY - bounds.top) / bounds.height * 100 + '%')
}

export function ContactSection({ items }: { items: AboutContactItem[] }) {
  const email = items.find(item => item.value.includes('@'))
  return <section id="contact" className="folio-section folio-connect" aria-labelledby="contact-title">
    <div className="folio-heading">
      <h2 id="contact-title" onPointerMove={trackLight}>欢迎联系</h2>
    </div>
    {email && <InquiryForm recipient={email.value}/>}
    <ContactAscii/>
  </section>
}
