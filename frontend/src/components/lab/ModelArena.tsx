import { useState } from 'react'
import { ThumbsUpIcon } from '@phosphor-icons/react/dist/csr/ThumbsUp'
import { ConversationAnswer, useLabAnswer } from './conversationAnswer'
import { arenaOrder } from './conversationModel'

const example = '怎么让第一次打开应用的人更快理解产品？'
const system = '请用中文回答。直接给出可操作的建议，使用纯文本，控制在 240 字以内。不要提及自己的名称、模型信息或来源。'
const names = { chat: 'DeepSeek Flash', reasoner: 'DeepSeek V4 Pro' }
const samples = [
  { label: '演示稿 · 从成果出发', text: '先让人看到一份完成的作品。\n\n以旅行规划工具为例，打开就是一张可以修改的行程表。让用户换一个地点，看看路线怎么变。等他们想留下这份结果，再邀请注册。' },
  { label: '演示稿 · 从阻力出发', text: '找五位第一次使用产品的人，让他们完成一个小任务。观察三个瞬间：第一眼看哪里，哪一步犹豫，何时确定自己已经成功。\n\n先改最常卡住的那一步，再请新用户复测。' },
]

export default function ModelArena() {
  const a = useLabAnswer()
  const b = useLabAnswer()
  const [question, setQuestion] = useState(example)
  const [sent, setSent] = useState('')
  const [order, setOrder] = useState(() => arenaOrder(Math.random()))
  const [vote, setVote] = useState<number>()
  const busy = a.busy || b.busy
  const voted = vote !== undefined
  const sample = !sent
  const canVote = sample || (a.status === 'ready' && b.status === 'ready')
  function start() {
    if (!question.trim() || busy) return
    const next = arenaOrder(Math.random())
    setOrder(next)
    setVote(undefined)
    setSent(question.trim())
    void a.run(system, question.trim(), next[0])
    void b.run(system, question.trim(), next[1])
  }
  function reset() {
    a.clear()
    b.clear()
    setVote(undefined)
    setQuestion(example)
    setSent('')
  }
  return <div className="cv-lab cv-arena lab-stack">
    <form className="cv-arena-form lab-stack" onSubmit={event => { event.preventDefault(); start() }}>
      <h3>同一个问题，你更喜欢哪个回答？</h3>
      <div className="cv-inline">
        <input className="lab-input" aria-label="对比问题" placeholder="输入一个问题" value={question} maxLength={1000} onChange={e => setQuestion(e.target.value)} disabled={busy} />
        {busy ? <button key="stop" type="button" className="lab-button" onClick={reset}>停止</button> :
          <button className="lab-button is-primary" disabled={!question.trim()}>{sample ? '开始盲测' : '再测一次'}</button>}
      </div>
    </form>
    {!sample && <div className="lab-row cv-between">
      <span className="lab-muted">本轮问题 · {sent}</span>
      {!busy && <button className="cv-link" onClick={reset}>返回示例</button>}
    </div>}
    <div className="cv-columns">
      {[a, b].map((answer, index) => {
        const slot = index === 0 ? 'A' : 'B'
        const model = order[index]
        const label = sample ? samples[index].label : names[model]
        return <section key={slot} className={'lab-panel cv-candidate lab-stack' + (vote === index ? ' cv-winner' : '')}>
          <div className="lab-row">
            <span className="cv-letter">{slot}</span>
            <h4 className="lab-heading">{voted ? label : '回答 ' + slot}</h4>
          </div>
          {sample ? <div className="cv-answer">{samples[index].text}</div> : <ConversationAnswer answer={answer} />}
          {answer.status === 'error' ?
            <button className="lab-button" onClick={() => void answer.run(system, sent, model)}>重试回答 {slot}</button> :
            <button className="lab-button" aria-pressed={vote === index} disabled={!canVote || voted} onClick={() => setVote(index)}>
              <ThumbsUpIcon size={16} weight={vote === index ? 'fill' : 'regular'} />{vote === index ? '已选 ' + slot : '更喜欢 ' + slot}
            </button>}
        </section>
      })}
    </div>
    <div className="lab-row cv-vote" role="status">
      {voted ? <>
        <span>{vote === 2 ? '本轮平局' : '你选择了回答 ' + (vote === 0 ? 'A' : 'B')}</span>
        {sample && <button className="cv-link" onClick={() => setVote(undefined)}>重新投票</button>}
      </> : <button className="cv-link" disabled={!canVote} onClick={() => setVote(2)}>两者相当</button>}
    </div>
  </div>
}
