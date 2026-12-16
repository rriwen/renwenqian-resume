import { PenNibIcon } from '@phosphor-icons/react/dist/csr/PenNib'
import { MagnifyingGlassIcon } from '@phosphor-icons/react/dist/csr/MagnifyingGlass'
import { CheckIcon } from '@phosphor-icons/react/dist/csr/Check'
import { ArrowUpIcon } from '@phosphor-icons/react/dist/csr/ArrowUp'
import { PromptStudioLogo } from '../PromptStudioLogo'
import type { LabId } from '../../data/playground'

const accent = '#69aaff'
const line = '#444449'
const white = '#ededed'
const dot = (id: string) => <defs><pattern id={id} width="12" height="12" patternUnits="userSpaceOnUse">
  <circle cx="6" cy="6" r=".85" fill="#303034" />
</pattern></defs>

function CardGraphic({ id }: { id: LabId }) {
  switch (id) {
    case 'generative':
      return <>
        <rect x="70" y="28" width="220" height="102" rx="12" fill="#121214" stroke="#303035" />
        <text x="88" y="52" fill="#bcbcc5" fontSize="11">本周支出</text>
        <text x="86" y="77" fontSize="21" fontWeight="500" letterSpacing="-.8">¥ 1,248</text>
        {[20,36,18,52,64,28,40].map((h,i) => <rect key={i} x={171+i*15} y={110-h} width="9" height={h} rx="2" fill={i===4 ? accent : '#364b6b'}/>)}
        <rect x="50" y="141" width="260" height="35" rx="17.5" stroke="#404044" fill="#19191b"/>
        <text x="68" y="163" fontSize="12">分析我最近一周的消费</text>
        <circle cx="291" cy="158.5" r="11.5" fill={white}/>
        <ArrowUpIcon x="283" y="150" size={16} color="black" weight="bold"/>
      </>
    case 'context':
      return <>
        <circle cx="98" cy="101" r="56" stroke="#242427" fill="none" strokeWidth="12"/>
        {[[0,22,accent],[23,29,'#ada1f3'],[53,14,'#6acbb0'],[68,6,'#ecc16b']].map(([start, size, color]) =>
          <circle key={start} cx="98" cy="101" r="56" pathLength="100" fill="none" stroke={String(color)} strokeWidth="12"
            strokeDasharray={size+' 100'} strokeDashoffset={-Number(start)} transform="rotate(-90 98 101)"/>)}
        <text x="98" y="109" textAnchor="middle" fontSize="25" letterSpacing="-1">74%</text>
        {['系统指令','历史对话','长期记忆','工具结果'].map((label,i) => <g key={label} transform={`translate(192 ${56+i*27})`}>
          <circle cx="5" cy="5" r="4" fill={[accent,'#ada1f3','#6acbb0','#ecc16b'][i]}/>
          <text x="20" y="9" fontSize="12">{label}</text>
          <text x="120" y="9" fontSize="12" textAnchor="end" fill="#aaaab2">{[23,30,15,6][i]}%</text>
        </g>)}
      </>
    case 'dna':
      return <>
        {['#202124','#20437b','#337bec','#83baff','#d9eaff'].map((color,i) =>
          <g key={color} transform={`translate(${32+i*50} 37) rotate(${i*4-8} 44 64)`}>
            <rect width="88" height="128" rx="10" fill={color} stroke="#ffffff22"/>
            <text x="11" y="46" fill={i>2?'#142d51':white} fontSize="31" letterSpacing="-1.5">Aa</text>
            <text x="12" y="112" fill={i>2?'#142d51':white} fontSize="10" fontFamily="monospace">{color.toUpperCase()}</text>
          </g>)}
      </>
    case 'arena':
      return <>
        {['A','B'].map((name,i) => <g key={name} transform={`translate(${i ? 210 : 32} 37)`}>
          <rect width="118" height="128" rx="11" fill="#131315" stroke="#363638" />
          <text x="16" y="35" fill={i?'#c5adff':accent} fontSize="21" fontWeight="600">{name}</text>
          {[86, i?57:78, i?76:53,86, i?48:62].map((size,j) =>
            <rect key={j} x="16" y={52+j*12} width={size} height="5" rx="2.5" fill={i&&j===1 || !i&&j===3 ? (i?'#736394':'#4b72aa'):line}/>)}
        </g>)}
        <text x="180" y="109" textAnchor="middle" fontSize="17" fontWeight="600" fontStyle="italic">VS</text>
      </>
    case 'inspector':
      return <>
        <rect x="76" y="34" width="208" height="134" rx="12" fill="#121214" stroke="#39393c"/>
        <text x="97" y="65" fontSize="16" fontWeight="500">创建项目</text>
        <rect x="97" y="79" width="166" height="28" rx="5" stroke="#454549" fill="#1e1e22"/>
        <text x="106" y="97" fontSize="11" fill="#aaa">项目名称</text>
        <rect x="97" y="123" width="166" height="27" rx="5" fill="#2769cb"/>
        <text x="180" y="141" fontSize="11" textAnchor="middle">确定</text>
        <path d="M97 107H310 M97 123H310 M302 107v16" stroke="#ff906a" strokeDasharray="3 2" fill="none"/>
        <text x="311" y="119" fill="#ff906a" fontSize="11">16</text>
        <path d="M58 18h244v166H58z M76 76H55 M97 76v36" stroke={accent} fill="none"/>
        {[58,302].flatMap(x=>[18,184].map(y=><rect key={x+y} x={x-3} y={y-3} width="6" height="6" fill={white} stroke={accent}/>))}
      </>
    case 'canvas':
      return <>
        {dot('canvas-grid')}<rect width="360" height="203" fill="url(#canvas-grid)"/>
        <path d="M121 101C170 101 156 51 200 51 M121 101C170 101 156 151 200 151" fill="none" stroke={accent} strokeWidth="1.5"/>
        {['创意方向','探索方案 A','探索方案 B'].map((label,i) => <g key={label} transform={`translate(${i?200:21} ${[70,20,120][i]})`}>
          <rect width={i?138:100} height="62" rx="8" fill="#161619" stroke={i?'#434349':accent}/>
          <text x="12" y="21" fontSize="11">{label}</text>
          <rect x="12" y="32" width={i?112:75} height="5" rx="2" fill={line}/>
          <rect x="12" y="44" width={i?84:44} height="5" rx="2" fill={line}/>
          <circle cx={i?0:100} cy="31" r="3.5" fill={accent}/>
        </g>)}
      </>
    case 'personality':
      return <>
        {['亲和','创意','严谨'].map((label,i) => <g key={label} transform={`translate(45 ${54+i*47})`}>
          <text x="0" y="5" fontSize="13">{label}</text>
          <rect x="45" y="-3" width="186" height="6" rx="3" fill="#333337"/>
          <rect x="45" y="-3" width={[134,67,167][i]} height="6" rx="3" fill={accent}/>
          <circle cx={45+[134,67,167][i]} cy="0" r="9" fill={white}/>
          <text x="270" y="5" fontSize="14" textAnchor="end" fontFamily="monospace">{[72,36,90][i]}</text>
        </g>)}
      </>
    case 'agents':
      return <>
        {dot('agents-grid')}<rect width="360" height="203" fill="url(#agents-grid)"/>
        <path d="M70 93H290" stroke="#55555a" strokeWidth="2" strokeDasharray="4 4"/>
        {[MagnifyingGlassIcon,PenNibIcon,CheckIcon].map((Mark,i) => <g key={i} transform={`translate(${70+i*110} 93)`}>
          <circle r="33" fill={i===1?'#0f203b':'#161619'} stroke={i===1?accent:line}/>
          <Mark size={28} x="-14" y="-14" color={i===1?accent:white}/>
          <text x="0" y="58" fontSize="12" textAnchor="middle">{['规划','设计','评审'][i]}</text>
        </g>)}
      </>
  }
}

export function LabCover({ id }: { id: LabId }) {
  switch (id) {
    case 'token': return <div className="playground-card-image"><img src="/images/tokenhub-preview.png" alt="每日 Token 消耗统计与年度热力图" loading="lazy" /></div>
    case 'editor': return <div className="playground-card-image ai-editor-cover" aria-hidden="true"><div><span className="ae-cover-toolbar">✦ <b>B</b> <i>I</i> <u>U</u> ↗</span><span className="ae-cover-line"/><span className="ae-cover-line selected"/><span className="ae-cover-line short"/></div></div>
    case 'trace': return <div className="playground-card-image trace-cover"><img src="/images/trace-waterfall-dark-preview.jpg" alt="暗色模式下的执行时间线与步骤耗时" loading="lazy" /></div>
    case 'replay': return <div className="playground-card-image replay-cover"><img src="/images/agent-replay-cover.png" alt="智能体多轮对话与数据关系图" loading="lazy" /></div>
    case 'prompts': return <div className="playground-card-image prompt-studio-logo-cover"><PromptStudioLogo /></div>
    default: return <div className="playground-card-image lab-cover" aria-hidden="true">
      <svg viewBox="0 0 360 202.5" fill={white} width="100%" height="100%"><CardGraphic id={id} /></svg>
    </div>
  }
}
