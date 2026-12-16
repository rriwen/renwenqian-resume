import { useState } from 'react'
import { LabSlider } from './LabSlider'
import { ConversationAnswer, useLabAnswer } from './conversationAnswer'
import { voiceInstruction, voicePreview, voiceQuestion, voices, type Voice } from './conversationModel'

const axes = [
  ['warmth', '语气', '直接', '温暖'],
  ['imagination', '想象力', '平实', '发散'],
  ['detail', '篇幅', '精炼', '详细'],
  ['precision', '论证', '直观', '严谨'],
] as const

function VoicePrint({ voice }: { voice: Voice }) {
  return <div aria-hidden="true" className="cv-voiceprint">
    {Array.from({ length: 62 }, (_, i) => {
      const wave = Math.sin(i * (.14 + voice.precision / 310) + voice.detail / 42)
      const texture = Math.sin(i * (.4 + voice.imagination / 40))
      const envelope = Math.sin(Math.PI * i / 61)
      const amplitude = Math.abs(wave * .65 + texture * .35)
      return <i key={i} style={{
        height: (5 + envelope * amplitude * (60 + voice.warmth / 3)) + '%',
        opacity: .38 + .62 * envelope,
      }} />
    })}
  </div>
}

export default function AIPersonality() {
  const [voice, setVoice] = useState(voices['灵感搭子'])
  const [question, setQuestion] = useState(voiceQuestion)
  const [sent, setSent] = useState({ text: '', style: '' })
  const answer = useLabAnswer()
  const preset = Object.keys(voices).find(name => axes.every(([key]) => voice[key] === voices[name][key]))
  const style = voiceInstruction(voice)
  function generate() {
    if (!question.trim() || answer.busy) return
    setSent({ text: question.trim(), style })
    void answer.run(style, question.trim())
  }
  return <div className="cv-lab cv-voice cv-columns">
    <section className="lab-panel lab-stack">
      <div className="lab-row cv-between">
        <h3 className="lab-heading">{preset ?? '自定义性格'}</h3>
        <button className="cv-link" onClick={() => setVoice(voices['灵感搭子'])}>重置参数</button>
      </div>
      <VoicePrint voice={voice} />
      <div className="cv-presets" role="group" aria-label="性格预设">
        {Object.entries(voices).map(([name, item]) => <button key={name} className="lab-button" aria-pressed={preset === name} onClick={() => setVoice(item)}>{name}</button>)}
      </div>
      {axes.map(([key, label, left, right]) =>
        <div key={key} className="cv-axis">
          <span><strong>{label}</strong><span>{voice[key]}</span></span>
          <LabSlider min={0} max={100} label={label} value={voice[key]} onChange={value => setVoice({ ...voice, [key]: value })} />
          <span className="lab-kicker"><span>{left}</span><span>{right}</span></span>
        </div>)}
    </section>
    <div className="lab-stack">
      <section className="lab-panel lab-stack">
        <div className="lab-row cv-between">
          <h3 className="lab-heading">语气预览</h3>
          <span className="lab-kicker">本地示例 · 随参数变化</span>
        </div>
        <div className="cv-question">{voiceQuestion}</div>
        <div className="cv-answer">{voicePreview(voice)}</div>
      </section>
      <form className="lab-panel lab-stack" onSubmit={event => { event.preventDefault(); generate() }}>
        <label className="lab-heading" htmlFor="voice-prompt">用这个性格回答</label>
        <textarea className="lab-input" id="voice-prompt" maxLength={1000} rows={2} disabled={answer.busy} value={question} onChange={e => setQuestion(e.target.value)} />
        <div className="lab-row cv-between">
          <span className="lab-kicker">发送问题和当前性格参数给 AI</span>
          {answer.busy ? <button key="stop" type="button" className="lab-button" onClick={answer.clear}>停止</button> :
            <button className="lab-button is-primary" disabled={!question.trim()}>{answer.status === 'idle' ? '生成回答' : '重新生成'}</button>}
        </div>
        {answer.status !== 'idle' && <>
          {(style !== sent.style || question.trim() !== sent.text) && <span className="lab-muted">以下为上次提交的结果，重新生成以应用更改。</span>}
          <ConversationAnswer answer={answer} />
        </>}
      </form>
    </div>
  </div>
}
