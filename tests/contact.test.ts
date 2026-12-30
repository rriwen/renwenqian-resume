import assert from 'node:assert/strict'
import test from 'node:test'
import { contactError, inquiryDraft, sendInquiry } from '../frontend/src/lib/contact'

function inquiry(contact: string) {
  const form = new FormData()
  form.set('name', '小林')
  form.set('contact', contact)
  return form
}

test('the contact field accepts an email address, a phone number or a WeChat ID', () => {
  for (const value of [' hi+work@example.com ', '+86 138-0000-0000', 'wechat_4x']) {
    assert.equal(contactError(value), '')
  }
  for (const value of ['  ', 'me@', '@example.com', '123', '----', '<script>']) {
    assert.ok(contactError(value))
  }
})

test('only send allowed fields, with a required name and an optional message', async t => {
  const requests: Array<Record<string, string>> = []
  t.mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => {
    assert.equal(url, 'https://api.web3forms.com/submit')
    assert.equal(init.method, 'POST')
    assert.equal(new Headers(init.headers).get('Content-Type'), 'application/json')
    assert.ok(typeof init.body === 'string')
    requests.push(JSON.parse(init.body))
    return Response.json({ success: true, message: 'Thank you! Your message was sent.' })
  })
  const fields = inquiry(' visitor@example.org ')
  fields.set('access_key', 'other-key')
  fields.set('to', 'other@example.org')
  fields.set('_cc', 'other@example.org')
  fields.set('message', '  ')
  assert.equal(await sendInquiry('test-form-key', fields), true)
  assert.deepEqual(Object.keys(requests[0]).sort(), ['access_key', 'email', 'from_name', 'subject', '称呼'])
  assert.equal(requests[0].称呼, '小林')
  assert.equal(requests[0].access_key, 'test-form-key')
  assert.equal(requests[0].email, 'visitor@example.org')

  const message = inquiry('wx_12345')
  message.set('name', '  小陈 ')
  message.set('message', '第一行\n第二行')
  assert.equal(await sendInquiry('test-form-key', message), true)
  assert.equal(requests[1].联系方式, 'wx_12345')
  assert.equal(requests[1].称呼, '小陈')
  assert.equal(requests[1].留言, '第一行\n第二行')
  assert.equal(requests[1].email, undefined)
})

test('invalid inquiries and hidden field spam never leave the page', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => { throw new Error('unexpected submission') })
  const fields = inquiry('wx_12345')
  fields.delete('name')
  assert.equal(await sendInquiry('test-form-key', fields), false)
  fields.set('name', '  ')
  assert.equal(await sendInquiry('test-form-key', fields), false)
  fields.set('name', '小林')
  fields.set('_honey', 'spam')
  assert.equal(await sendInquiry('test-form-key', fields), false)
  assert.equal(await sendInquiry('test-form-key', inquiry(' ')), false)
  assert.equal(await sendInquiry('', inquiry('wx_12345')), false)
  assert.equal(fetch.mock.callCount(), 0)
})

test('reject unsuccessful and ambiguous responses', async t => {
  const responses = [
    Response.json({ success: true }, { status: 429 }),
    Response.json({ success: false }),
    Response.json({ success: 'false' }),
    Response.json({}),
  ]
  let index = 0
  t.mock.method(globalThis, 'fetch', async () => responses[index++])
  for (let i = 0; i < responses.length; i++) {
    assert.equal(await sendInquiry('test-form-key', inquiry('wx_12345')), false)
  }
})

test('the manual fallback keeps the message, with all visitor input encoded in the body', () => {
  const fields = inquiry('user+web@example.org')
  fields.set('message', '方案 A & B\n?bcc=other@example.com')
  const draft = new URL(inquiryDraft('owner@example.org', fields))
  assert.equal(draft.protocol, 'mailto:')
  assert.equal(draft.pathname, 'owner@example.org')
  assert.deepEqual([...draft.searchParams.keys()], ['subject', 'body'])
  assert.equal(draft.searchParams.get('body'), '称呼：小林\r\n联系方式：user+web@example.org\r\n\r\n方案 A & B\r\n?bcc=other@example.com')
})
