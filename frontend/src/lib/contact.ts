const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function contactError(value: string) {
  const contact = value.trim()
  if (!contact) return '请留下你的手机号、微信或邮箱'
  if (contact.includes('@')) return emailPattern.test(contact) ? '' : '请检查邮箱格式'
  if (/^[+\d\s()-]+$/.test(contact)) {
    return /^\+?\d{6,15}$/.test(contact.replace(/[\s()-]/g, '')) ? '' : '请检查电话号码'
  }
  return /^[a-zA-Z][a-zA-Z0-9_-]{5,19}$/.test(contact) ? '' : '请检查微信号，或填写邮箱、手机号'
}

export function inquiryErrors(fields: FormData) {
  return {
    name: String(fields.get('name') ?? '').trim() ? '' : '请填写称呼',
    contact: contactError(String(fields.get('contact') ?? '')),
  }
}

// Web3Forms' public form ID is shared by the local and deployed builds.
// An explicitly empty override switches to a prefilled email draft.
export const formKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY?.trim() ?? '6fdbdd6a-9d1a-48d3-bbe9-baa0cdae718a'
const subject = 'DESIGN.4x · 新的作品集留言'

export function inquiryDraft(recipient: string, fields: FormData) {
  const read = (key: string) => String(fields.get(key) ?? '').trim()
  const lines = [
    read('name') && '称呼：' + read('name'),
    '联系方式：' + read('contact'),
    read('message') && '\n' + read('message'),
  ].filter(Boolean)
  const body = lines.join('\n').replace(/\r?\n/g, '\r\n')
  return 'mailto:' + recipient + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body)
}

export async function sendInquiry(accessKey: string, fields: FormData) {
  const read = (key: string) => String(fields.get(key) ?? '').trim()
  const errors = inquiryErrors(fields)
  if (!accessKey.trim() || errors.name || errors.contact || read('_honey')) return false

  const contact = read('contact')
  // Web3Forms misreads UTF-8 field names in multipart headers. JSON keeps the
  // Chinese labels intact in the notification and in the submissions inbox.
  const body = {
    access_key: accessKey,
    subject,
    from_name: 'DESIGN.4x',
    称呼: read('name'),
    [contact.includes('@') ? 'email' : '联系方式']: contact,
    留言: read('message') || undefined,
  }

  const response = await fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15000),
  })
  if (!response.ok) return false
  const result = await response.json()
  return result.success === true
}
