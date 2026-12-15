import { CodeIcon, CursorIcon, FunnelSimpleIcon, MagnifyingGlassIcon, PlusIcon, QuestionIcon, RobotIcon } from '@phosphor-icons/react'

// These miniatures illustrate the adjacent examples. They are not project screenshots.
const blue = '#2468ed'
const stroke = '#b7c7dd'
const red = '#d14b48'

function TokenMatching() {
  return <>
    <path d="M27 32H40M53 16H44Q40 16 40 20V44Q40 48 44 48H53" stroke={blue} strokeWidth="1.4" strokeDasharray="3 3" />
    <rect x="6" y="19" width="26" height="26" rx="6" fill="white" stroke={stroke} />
    <rect x="10" y="23" width="18" height="18" rx="3" fill="#93a6c0" />
    <rect x="54" y="6" width="59" height="20" rx="4" stroke="#93a6c0" strokeWidth="2" fill="white" />
    <path d="M61 16h21" stroke={stroke} strokeWidth="3" />
    <path d="M54 48h59" stroke="#93a6c0" strokeWidth="2" />
    <path d="M61 40h27M61 56h40" stroke={stroke} strokeWidth="3" />
    {[16, 48].map(y => <circle key={y} cx="54" cy={y} r="3" fill={blue} stroke="white" />)}
    <CursorIcon x="90" y="18" size={20} color={blue} weight="fill" stroke="white" strokeWidth={18} />
  </>
}

function ToolbarOrder() {
  return <>{[false, true].map(separated => (
    <g key={String(separated)} transform={separated ? 'translate(0 36)' : 'translate(0 6)'}>
      <rect x="5" width="54" height="22" rx="4" fill="white" stroke={stroke} />
      <MagnifyingGlassIcon x="10" y="5" width="12" height="12" color="#67778d" />
      <path d="M27 11h22" stroke={stroke} strokeWidth="3" />
      <g transform={separated ? 'translate(93 0)' : 'translate(64 0)'}>
        <rect width="22" height="22" rx="4" fill="white" stroke={stroke} />
        <FunnelSimpleIcon x="4" y="4" width="14" height="14" color="#334666" />
      </g>
      <g transform={separated ? 'translate(64 0)' : 'translate(93 0)'}>
        <rect width="22" height="22" rx="4" fill={blue} />
        <PlusIcon x="4" y="4" width="14" height="14" color="white" weight="bold" />
      </g>
    </g>
  ))}</>
}

function DesignToCode() {
  return <>
    <rect x="5" y="18" width="42" height="28" stroke={blue} />
    <rect x="9" y="22" width="34" height="20" rx="4" fill={blue} />
    <path d="M18 32h16" stroke="white" strokeWidth="3" />
    {[5, 47].map(x => [18, 46].map(y =>
      <rect key={`${x}-${y}`} x={x - 2} y={y - 2} width="4" height="4" fill="white" stroke={blue} />
    ))}
    <path d="M48 32h30" stroke="#859abc" strokeWidth="1.5" strokeDasharray="2 3" />
    <circle cx="62" cy="32" r="9" fill="white" />
    <QuestionIcon x="52" y="22" size={20} color={blue} weight="bold" />
    <rect x="78" y="11" width="38" height="42" rx="4" fill="white" stroke={stroke} />
    <path d="M79 21h36" stroke={stroke} />
    <path d="M83 16h1m3 0h1m3 0h1" stroke="#879bb5" strokeWidth="2" />
    <CodeIcon x="85" y="25" size={24} color={blue} />
  </>
}

function ComponentChoice() {
  return <>
    <RobotIcon x="48" y="0" size={24} color={blue} />
    <path d="M60 24v6M27 37v-4q0-3 3-3h60q3 0 3 3v4" stroke="#859abc" strokeWidth="1.5" />
    <rect x="4" y="38" width="46" height="22" rx="4" fill={blue} />
    <PlusIcon x="10" y="43" width="12" height="12" weight="bold" color="white" />
    <path d="M27 49h15" stroke="white" strokeWidth="3" />
    <rect x="82" y="38" width="22" height="22" rx="4" fill={blue} />
    <PlusIcon x="86" y="42" width="14" height="14" weight="bold" color="white" />
  </>
}

function RecurringIssue() {
  return <>{[true, false].map(fixed => (
    <g key={String(fixed)} transform={fixed ? 'translate(5 9)' : 'translate(65 9)'}>
      <rect width="46" height="44" rx="4" fill="white" stroke={stroke} />
      <path d="M1 10H45" stroke={stroke} />
      <path d="M5 5h1m3 0h1m3 0h1" stroke="#879bb5" strokeWidth="2" />
      <path d="M7 17h22M7 23h31" stroke={stroke} strokeWidth="3" />
      <rect x={fixed ? 7 : 19} y="29" width="20" height="8" rx="2" fill={blue} />
      <circle cx="44" cy="42" r="9" fill={fixed ? '#11805e' : red} stroke="white" />
      <path d={fixed ? 'm40 42 3 3 5-6' : 'm41 39 6 6m0-6-6 6'} stroke="white" strokeWidth="1.8" />
    </g>
  ))}</>
}

const sketches = {
  foundations: TokenMatching,
  'design-rule-consolidation': ToolbarOrder,
  'code-mapping': DesignToCode,
  'skill-design': ComponentChoice,
  quality: RecurringIssue,
}

export function DesignIssueSketch({ topic }: { topic: string }) {
  const Sketch = sketches[topic as keyof typeof sketches]
  return Sketch && <svg aria-hidden="true" viewBox="0 0 120 64" fill="none" strokeLinecap="round" strokeLinejoin="round">
    <Sketch />
  </svg>
}
