type Props = {
  label: string
  value: number
  max?: number
  valueText?: string
  segments?: { name: string; value: number; color: string }[]
}

export function LabProgress({ label, value, max = 100, valueText, segments }: Props) {
  const current = Math.max(0, Math.min(max, value))
  const parts = segments ?? [{ name: label, value: current, color: 'var(--accent)' }]
  return <div className="lab-progress" role="progressbar" aria-label={label}
    aria-valuemin={0} aria-valuemax={max} aria-valuenow={Number(current.toFixed(2))} aria-valuetext={valueText}>
    {parts.map(part => <span key={part.name} style={{ width: part.value / max * 100 + '%', background: part.color }} />)}
  </div>
}
