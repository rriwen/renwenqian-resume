import { useId, useState } from 'react'
import { CaseStudyMediaFrame } from './CaseStudyMedia'
import '../../styles/components/design-mapping-demo.css'

function PropertyChoice({ label, options, value, onChange }: {
  label: string
  options: [string, string]
  value: boolean
  onChange: (next: boolean) => void
}) {
  const name = useId()
  return <div className="mapping-choice" role="radiogroup" aria-label={label}>
    <span>{label}</span>
    <div className="mapping-options">
      {options.map((option, index) => <label key={option}>
        <input type="radio" name={name} checked={value === (index === 0)} onChange={() => onChange(index === 0)} />
        <span>{option}</span>
      </label>)}
    </div>
  </div>
}

function ButtonPreview({ primary, danger, disabled }: { primary: boolean; danger: boolean; disabled: boolean }) {
  return <div className="mapping-preview" aria-label="删除按钮外观预览" role="img">
    <span data-primary={primary} data-danger={danger} data-disabled={disabled}>删除</span>
  </div>
}

export function DesignMappingDemo() {
  const [primary, setPrimary] = useState(true)
  const [danger, setDanger] = useState(true)
  const [disabled, setDisabled] = useState(true)

  return <div className="design-mapping-demo" role="group" aria-label="删除确认按钮的设计属性与代码映射示意">
    <CaseStudyMediaFrame animated>
      <div className="mapping-comparison">
        <div>
          <strong>按钮示例</strong>
          <PropertyChoice label="按钮层级" options={['主要', '默认']} value={primary} onChange={setPrimary} />
          <PropertyChoice label="危险操作" options={['是', '否']} value={danger} onChange={setDanger} />
          <PropertyChoice label="禁用状态" options={['是', '否']} value={disabled} onChange={setDisabled} />
          <ButtonPreview primary={primary} danger={danger} disabled={disabled} />
        </div>
        <div className="mapping-api">
          <strong>组件 API 示意</strong>
          <code aria-live="polite" aria-atomic="true">
            {'<Button\n  type='}<span>{primary ? '"primary"' : '"default"'}</span>
            {'\n  danger='}<span>{`{${danger}}`}</span>
            {'\n  disabled='}<span>{`{${disabled}}`}</span>
            {'\n>\n  删除\n</Button>'}
          </code>
        </div>
      </div>
    </CaseStudyMediaFrame>
  </div>
}
