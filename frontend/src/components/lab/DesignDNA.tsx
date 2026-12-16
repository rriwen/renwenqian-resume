import { useState } from 'react'
import { ArrowCounterClockwiseIcon } from '@phosphor-icons/react/dist/csr/ArrowCounterClockwise'
import { DropdownMenu } from '../DropdownMenu'
import { DesignComponentPreview } from './DesignComponentPreview'
import { DesignPicture, DesignSource } from './designSource'
import { LabColorPicker } from './LabColorPicker'
import { LabSlider } from './LabSlider'
import { contrast, exportDesign, type Analysis, type ExportFormat } from './pixelAnalysis'

const paints = [['background', '背景'], ['text', '正文'], ['accent', '强调色']] as const
const targets = paints.map(([value, label]) => ({ value, label: '应用到' + label }))
const formats = (['CSS', 'JSON', 'DESIGN.md'] as const).map(value => ({ value, label: value }))
const sizes = [['fontSize', '字号', 10, 36], ['space', '间距', 0, 40], ['radius', '圆角', 0, 40]] as const

function TokenEditor({ analysis }: { analysis: Analysis }) {
  const [tokens, setTokens] = useState(analysis.tokens)
  const [role, setRole] = useState<typeof paints[number][0]>('accent')
  const [format, setFormat] = useState<ExportFormat>('CSS')
  function download() {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([exportDesign(tokens, format)], { type: 'text/plain;charset=utf-8' }))
    a.download = format === 'DESIGN.md' ? format : 'tokens.' + format.toLowerCase()
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  return <div className="lab-stack design-editor">
    <section className="lab-panel">
      <div className="lab-row design-split">
        <h3 className="lab-heading">从主要颜色中取色</h3>
        <DropdownMenu floating align="end" triggerClassName="design-select" label="应用取色到"
          value={role} options={targets} onSelect={setRole} />
      </div>
      <div className="design-tones">
        {analysis.tones.map(({ color, fraction }) => <button key={color} title={color} aria-label={'取色 ' + color}
          onClick={() => setTokens({ ...tokens, [role]: color })}>
          <span style={{ backgroundColor: color }} />
          {fraction < 0.001 ? '<0.1' : (fraction * 100).toFixed(1)}%
        </button>)}
      </div>
    </section>
    <section className="lab-stack lab-panel">
      <div className="lab-row design-split">
        <h3 className="lab-heading">设计变量</h3>
        <button type="button" className="icon-button design-reset" aria-label="恢复初始值" title="恢复初始值"
          onClick={() => setTokens(analysis.tokens)}>
          <ArrowCounterClockwiseIcon size={18} aria-hidden="true" />
        </button>
      </div>
      <div className="design-paints">
        {paints.map(([key, label]) => <LabColorPicker key={key} label={label} showHex value={tokens[key]}
          onChange={color => setTokens({ ...tokens, [key]: color })} />)}
      </div>
      <div>
        {sizes.map(([key, label, min, max]) => <div key={key} className="design-size">{label}
          <LabSlider label={label} min={min} max={max} value={tokens[key]} valueText={tokens[key] + ' px'}
            onChange={value => setTokens({ ...tokens, [key]: value })} />
          <output>{tokens[key]} px</output>
        </div>)}
      </div>
      <div>
        <div className="lab-row design-split lab-kicker"><span>组件预览</span><span>正文对比度 {contrast(tokens.text, tokens.background).toFixed(2)} ∶ 1</span></div>
        <DesignComponentPreview tokens={tokens} />
      </div>
      <div className="lab-row design-download">
        <DropdownMenu floating label="导出格式" value={format} options={formats} onSelect={setFormat} />
        <button className="lab-button is-primary" onClick={download}>导出变量</button>
      </div>
    </section>
  </div>
}

export default function DesignDNA() {
  return <DesignSource mode="dna">{(source, chooseFile) => <>
    <DesignPicture source={source} showCaption={false} onReplace={chooseFile} />
    <TokenEditor key={source.id} analysis={source.analysis} />
  </>}</DesignSource>
}
