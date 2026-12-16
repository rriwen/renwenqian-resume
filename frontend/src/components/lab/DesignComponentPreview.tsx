import { useId, useState, type CSSProperties } from 'react'
import { DropdownMenu } from '../DropdownMenu'
import { contrast, type DesignTokens } from './pixelAnalysis'

const options = ['选项一', '选项二', '选项三'].map(label => ({ value: label, label }))
const actions = [
  { value: 'fill', label: '填入示例' },
  { value: 'clear', label: '清空输入' },
  { value: 'reset', label: '重置预览' },
]
const periods = ['按日', '按周', '按月']

export function DesignComponentPreview({ tokens }: { tokens: DesignTokens }) {
  const group = useId()
  const [input, setInput] = useState('')
  const [selection, setSelection] = useState('')
  const [period, setPeriod] = useState(periods[0])
  const { background, text, accent, fontSize, space, radius } = tokens
  const style = {
    '--surface': background,
    '--text': text,
    '--accent': accent,
    '--on-accent': contrast(accent, '#FFFFFF') > contrast(accent, '#000000') ? '#FFFFFF' : '#000000',
    '--preview-radius': radius + 'px',
    '--preview-gap': 4 + space / 4 + 'px',
    // 将 10–36px 的提取字号映射到站内控件的紧凑字号范围，仅影响预览。
    fontSize: Math.round(9 + fontSize / 5),
    padding: Math.min(8 + space / 2, 20),
    borderRadius: radius,
  } as CSSProperties

  return <div className="design-preview" style={style}>
    <div className="design-preview-buttons">
      <button type="button" className="lab-button is-primary">主按钮</button>
      <button type="button" className="lab-button">次按钮</button>
      <button type="button" className="lab-button" disabled>禁用按钮</button>
      <button type="button" className="lab-button is-danger">危险按钮</button>
    </div>
    <div className="design-preview-fields">
      <input className="lab-input" aria-label="输入框" placeholder="请输入内容" value={input} onChange={event => setInput(event.target.value)} />
      <DropdownMenu floating label="选择框" currentLabel="请选择" value={selection} options={options} onSelect={setSelection} />
      <DropdownMenu floating align="end" label="下拉菜单" triggerClassName="design-preview-menu" options={actions}
        onSelect={action => {
          setInput(action === 'fill' ? '示例内容' : '')
          if (action === 'reset') {
            setSelection('')
            setPeriod(periods[0])
          }
        }} />
    </div>
    <div className="design-preview-segments" role="radiogroup" aria-label="分段控制器">
      {periods.map(item => <label key={item}>
        <input type="radio" name={group} value={item} checked={period === item} onChange={() => setPeriod(item)} />
        <span>{item}</span>
      </label>)}
    </div>
  </div>
}
