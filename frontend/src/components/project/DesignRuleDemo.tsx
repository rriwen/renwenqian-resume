import { ArrowUp, At, CaretDown, CheckCircle, FileXls, Paperclip, X, XCircle } from '@phosphor-icons/react'
import { dataAgentRuleExample as example } from '../../data/projects/designEngineering'
import '../../styles/components/design-rule-demo.css'

function ComposerExample({ recommended }: { recommended: boolean }) {
  const VerdictIcon = recommended ? CheckCircle : XCircle
  const context = (
    <div className="rule-composer-context">
      <span><FileXls aria-hidden />{example.attachment}<X aria-hidden /></span>
      <span><At aria-hidden />{example.reference}<X aria-hidden /></span>
    </div>
  )
  return (
    <div className={recommended ? 'is-recommended' : 'is-avoid'}>
      <div className="design-rule-verdict">
        <VerdictIcon aria-hidden weight="fill" />
        <strong>{recommended ? 'Do' : 'Don’t'}</strong>
        {recommended ? example.recommended : example.avoid}
      </div>
      <div className="rule-composer" aria-hidden="true">
        {recommended && context}
        <div className="rule-composer-draft">{example.draft}</div>
        <div className="rule-composer-tools">
          <Paperclip />
          <span className="rule-composer-task">任务<CaretDown /></span>
          {!recommended && context}
          <span className="rule-composer-send"><ArrowUp weight="bold" /></span>
        </div>
      </div>
    </div>
  )
}

export function DesignRuleDemo() {
  return (
    <figure className="design-rule-demo" aria-label="Data Agent 输入框布局对比">
      <div className="design-rule-chat">
        <ComposerExample recommended />
        <ComposerExample recommended={false} />
      </div>
    </figure>
  )
}
