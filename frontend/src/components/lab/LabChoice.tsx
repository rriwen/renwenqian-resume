import { CheckIcon } from '@phosphor-icons/react/dist/csr/Check'

type Props = {
  type: 'radio' | 'checkbox'
  label: string
  checked: boolean
  tabIndex?: number
  onChange: () => void
}

export function LabChoice({ type, label, checked, tabIndex, onChange }: Props) {
  return <button type="button" role={type} className="lab-choice" aria-label={label}
    aria-checked={checked} tabIndex={tabIndex} onClick={onChange}
    onKeyDown={event => {
      if (type !== 'radio') return
      const direction = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[event.key]
      if (!direction) return
      const group = event.currentTarget.closest('[role="radiogroup"]')
      if (!group) return
      event.preventDefault()
      const options = Array.from(group.querySelectorAll<HTMLButtonElement>('[role="radio"]'))
      const next = options[(options.indexOf(event.currentTarget) + options.length + direction) % options.length]
      next.focus()
      next.click()
    }}>
    <span>{type === 'checkbox' && checked && <CheckIcon size={13} weight="bold" aria-hidden="true" />}</span>
  </button>
}
