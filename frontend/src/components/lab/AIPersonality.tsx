import { useState } from 'react'
import { LabSlider } from './LabSlider'
import { ConversationPanel, useLabConversation } from './ConversationPanel'
import { voiceInstruction, voicePreview, voicePrompt, voiceQuestion, voices, type Voice } from './conversationModel'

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
  const chat = useLabConversation()
  const preset = Object.keys(voices).find(name => axes.every(([key]) => voice[key] === voices[name][key]))
  return <div className="cv-lab cv-voice cv-columns">
    <section className="lab-panel lab-stack cv-voice-controls">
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
    <ConversationPanel
      chat={chat}
      example={{ question: voiceQuestion, text: voicePreview(voice) }}
      placeholder="继续提问，试试不同的人设风格"
      request={(question, history) => ({
        system: voiceInstruction(voice),
        prompt: voicePrompt(history, question),
      })}
    />
  </div>
}
