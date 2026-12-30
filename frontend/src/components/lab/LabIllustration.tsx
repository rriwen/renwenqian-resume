import type { LabId } from '../../data/playground'

// The drawings share a 160 × 100 artboard and the page's ink and paper colors.
const ink = 'currentColor'
const paper = 'var(--lab-paper, var(--page-bg))'
const blue = 'var(--lab-blue)'
const stagger = (i: number) => ({ animationDelay: `${i * 45}ms` })
const lineOpacity = (value: number) => `calc(${value} * var(--lab-stroke, 1))`

function Ruler({ count }: { count: number }) {
  return <path opacity=".75" d={Array.from({ length:count }, (_,i) =>
    `M${i * 6} 0v${i % 4 === 0 ? 5 : 2.5}`
  ).join('')}/>
}

function Usage() {
  return <>
    <defs>
      <pattern id="usage-lines" width="8" height="8" patternUnits="userSpaceOnUse">
        <path d="M0 1H8" opacity=".4"/>
      </pattern>
    </defs>
    <path d="M24 21H104M24 40H137" strokeDasharray="4 4" opacity=".55"/>
    <path d="M17 21H23M20 18V24" stroke={blue}/>
    <path d="M17 40H23M20 37V43" opacity=".75"/>
    {[28, 48, 37, 69, 54].map((height, i) =>
      <g key={i} className="lab-bar" style={{ ...stagger(i), translate:`${32 + i * 24}px 90px` }}>
        <path d={`M-9 -5v-${height}l9 -5 9 5v${height}L0 0Z`} fill={paper}/>
        <path d={`M0 0v-${height}l9 -5v${height}Z`} stroke="none"
          fill={i === 3 ? blue : 'url(#usage-lines)'} fillOpacity={i === 3 ? .32 : 1}/>
        <path d={`M0 0v-${height}`} opacity=".5"/>
        <path d="M-9 -5 0 -10 9 -5 0 0Z" transform={`translate(0 -${height})`}
          fill={i === 3 ? blue : ink} stroke={i === 3 ? blue : ink}/>
      </g>
    )}
  </>
}

function Interface() {
  return <>
    <g strokeWidth="1.35">
      <path d="M32 27H88M32 15H87M32 15V84H126V47" opacity=".8"/>
      <path d="M39 21h2m3 0h2m3 0h2"/>
      <rect x="42" y="36" width="27" height="38" fill={paper}/>
      <rect x="77" y="36" width="19" height="15" fill={ink}/>
      <rect x="77" y="59" width="39" height="15" strokeDasharray="5 3"/>
      <path d="M93 66.5H100M96.5 63V70"/>
      <path d="M48 43H63M48 49H58M48 55H61" opacity=".8"/>
    </g>
    <path className="lab-spark" d="M115 6Q116 25 135 26Q116 27 115 46Q114 27 95 26Q114 25 115 6Z" fill={blue} stroke={blue}/>
    <path d="M134 35Q134 42 141 42Q134 42 134 49Q134 42 127 42Q134 42 134 35Z" fill={ink}/>
  </>
}

function Swatches() {
  return <>
    {[-60,-36,-12,12,36,60].map((angle,i) =>
      <g key={angle} className="lab-swatch" style={{ rotate:`${angle}deg` }}>
        <path d="M68 12H92V77A12 12 0 0 1 68 77Z" fill={paper}/>
        <rect x="71" y="15" width="18" height="17" stroke="none"
          fill={i === 4 ? blue : ink} fillOpacity={i === 4 ? 1 : .11 + i * .1}/>
        <path d="M71 37H82M71 41H77" opacity=".8"/>
        <path d="M68 48H92" strokeDasharray="3 3" opacity=".55"/>
      </g>
    )}
    <circle cx="80" cy="77" r="3" fill={paper}/>
  </>
}

function Typography() {
  return <>
    <path d="M20 16H139M20 83H139M35 6V92M108 6V92" strokeDasharray="4 2"/>
    <g transform="translate(35 25) rotate(90)"><Ruler count={9}/></g>
    <path d="M35 49H64M79 49H108" strokeDasharray="2 4" opacity=".5"/>
    <path d="M44 23H99V34H97Q96 26 87 26H75V68Q75 73 83 73V75H60V73Q68 73 68 68V26H56Q47 26 46 34H44Z"
      fill={ink} fillOpacity=".8"/>
    <path className="lab-caret" d="M123 12V86M117 12H129M117 86H129" stroke={blue}/>
    <path d="M32 13h6v6h-6ZM105 13h6v6h-6ZM32 80h6v6h-6ZM105 80h6v6h-6Z" fill={blue} stroke={blue}/>
  </>
}

function CanvasFlow() {
  return <>
    {[23, 70].map(y =>
      <g key={y} stroke={y === 23 ? blue : ink} strokeDasharray={y === 70 ? '10 8' : undefined}>
        <path className="lab-wire" pathLength="100" d={`M44 46C55 46 54 ${y} 65 ${y}`}/>
        <path className="lab-wire" pathLength="100" style={stagger(6)} d={`M95 ${y}C106 ${y} 105 46 116 46`}/>
      </g>
    )}
    {[[14,34],[65,11],[65,58],[116,34]].map(([x,y]) => {
      const selected = y === 11
      return <g key={y + '-' + x} transform={`translate(${x} ${y})`}>
        <rect width="30" height="24" rx="2" fill={paper} stroke={selected ? blue : ink}/>
        {selected && <path d="M0 12V2Q0 0 2 0H28Q30 0 30 2V12Z" stroke="none" fill={blue}/>}
        <rect x="4" y="3" width="12" height="6" fill={ink}/>
        <path d="M20 6h1m2 0h1m2 0h1" strokeWidth="1.6"/>
        <path d="M4 15H26M4 19H19" opacity=".85"/>
        {x !== 14 && <circle cy="12" r="1.7" fill={paper}/>}
        {x !== 116 && <circle cx="30" cy="12" r="1.7" fill={paper}/>}
      </g>
    })}
  </>
}

function Trace() {
  return <>
    <path d="M34 25V39H48M56 44V58H70M78 63V77H92" strokeDasharray="3 3" opacity=".7"/>
    <rect x="24" y="15" width="109" height="11"/>
    <g transform="translate(30 15)"><Ruler count={17}/></g>
    <rect x="46" y="34" width="34" height="11" fill={ink}/>
    <rect x="82" y="34" width="18" height="11" fill={blue} stroke={blue}/>
    <rect x="68" y="53" width="68" height="11"/>
    <path d="M72 58.5H97" strokeDasharray="4 3"/>
    <rect x="90" y="72" width="29" height="11"/>
    <g className="lab-playhead" stroke={blue}>
      <path d="M109 10V91" strokeDasharray="3 3"/>
      <path d="M104 7h10l-5 8Z" fill={blue}/>
    </g>
  </>
}

function Replay() {
  return <>
    {Array.from({ length:6 }, (_,i) =>
      <path key={i} className="lab-frame" style={stagger(i)} d="M39 13 102 50 39 87Z" transform={`translate(${i*6} 0)`}
        strokeDasharray={i < 2 ? '4 3' : undefined} strokeOpacity={lineOpacity(.4 + i * .12)} fill={paper}/>
    )}
    <g className="lab-frame" style={stagger(5)}>
      <path d="M74 25V75" strokeWidth="2" pathLength="50" strokeDasharray="2 6" opacity=".8"/>
      <path d="M81 34 108 50 81 66Z" fill={blue} stroke={blue}/>
    </g>
  </>
}

function Profiles() {
  return <>
    {[4,3,2,1,0].map(i =>
      <path key={i} className="lab-profile" style={{ translate:`${i*10}px 0` }} fill={paper} strokeOpacity={lineOpacity(1 - i*.16)}
        d="M41 87V69C41 58 29 54 29 38A29 29 0 0 1 87 38L95 52H87V64Q87 70 81 70H70V87Z"/>
    )}
    <circle cx="50.5" cy="43" r="9" strokeDasharray="3 3" opacity=".75"/>
    <path d="M46 43H55M50.5 38.5V47.5" stroke={blue} strokeWidth="1.35"/>
    <circle cx="74" cy="38" r="2.4" fill={ink} stroke="none"/>
  </>
}

function Agents() {
  return <>
    <path d="M80 27 36 69H124Z" strokeDasharray="3 3"/>
    <path d="M56 46l4 4-4 4-4-4ZM104 46l4 4-4 4-4-4ZM80 65l4 4-4 4-4-4Z" fill={paper}/>
    <path d="M80 27V54L36 69M80 54 124 69" stroke={blue}/>
    <rect x="77" y="51" width="6" height="6" fill={blue} stroke={blue}/>
    {[[80,23],[32,73],[128,73]].map(([x,y],i) =>
      <g key={x} className="lab-node" style={stagger(i*2)} transform={`translate(${x} ${y}) scale(${i === 0 ? 1 : .82})`}>
        <path d="M-16 -9 0 -18 16 -9V9L0 18 -16 9Z" fill={paper}/>
        <path d="M-16 -9 0 -18 16 -9 0 0Z" fill={i === 0 ? blue : '#fff'}/>
        <path d="M0 0V18"/>
      </g>
    )}
  </>
}

// Keep the right and bottom edges on the artwork. Extra space on the other
// two sides balances the footprint of wide, narrow and densely filled shapes.
const drawings = {
  token:       { art: <Usage/>,      viewBox: '14 8 123 82' },
  trace:       { art: <Trace/>,      viewBox: '10 1 126 84' },
  replay:      { art: <Replay/>,     viewBox: '21 13 111 74' },
  editor:      { art: <Typography/>, viewBox: '7 3 132 88' },
  canvas:      { art: <CanvasFlow/>, viewBox: '14 -2 132 84' },
  dna:         { art: <Swatches/>,   viewBox: '4 -3 138 92' },
  generative:  { art: <Interface/>,  viewBox: '21 4 120 80' },
  personality: { art: <Profiles/>,   viewBox: '16 8 119 79' },
  agents:      { art: <Agents/>,     viewBox: '9 0 135 90' },
} satisfies Partial<Record<LabId, { art: JSX.Element; viewBox: string }>>

export function LabIllustration({ id }: { id: keyof typeof drawings }) {
  const { art, viewBox } = drawings[id]
  return <svg className="lab-illustration" viewBox={viewBox} preserveAspectRatio="xMaxYMax meet"
    fill="none" stroke={ink} strokeLinejoin="round" aria-hidden="true">
    {art}
  </svg>
}
