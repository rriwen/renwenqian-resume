import { useLayoutEffect, useRef, useState } from 'react'
import { CaseStudyMediaFrame } from './CaseStudyMedia'
import { designCliCommands } from '../../data/projects/designEngineering'

const components = [
  {
    name: 'Button', purpose: '带文字的操作按钮',
    usage: 'Button\n  type      primary | default\n  danger    boolean\n  disabled  boolean\n  loading   boolean\n\n<Button type="primary" danger disabled>删除</Button>',
  },
  {
    name: 'IconButton', purpose: '仅显示图标的操作按钮',
    usage: 'IconButton\n  icon        ReactNode\n  aria-label  string\n  disabled    boolean\n\n<IconButton icon={<Search />} aria-label="搜索" />',
  },
]

const examples = {
  docs: 'Design Token\n  基础层 · 语义层 · 组件层',
  theme: '主题\n  light（默认）\n  dark',
  build: '页面搭建流程\n  1. 选择模板\n  2. 阅读组件规则\n  3. 组合页面',
  upgrade: '迁移预览\n  演示不会修改文件。',
}

function runCommand(command: string): string {
  const prefix = /^obdesign(?:\/|\s+)/
  const normalized = command.replace(prefix, '').trim()
  if (!prefix.test(command)) return '此处仅模拟 obdesign 命令，输入 obdesign/help 查看示例。'
  if (['help', '--help'].includes(normalized)) return '可用示例\n' + designCliCommands.map(([, , sample]) => `  obdesign/${sample}`).join('\n')
  const [name, ...args] = normalized.split(/\s+/)
  const entry = designCliCommands.find(([key]) => key === name)
  if (!entry) return '演示暂不支持该命令，输入 obdesign/help 查看示例。'
  const json = args[args.length - 1] === '--json'
  if (json) args.pop()
  const argument = args.join(' ').toLowerCase()
  const [key, , sample] = entry
  let output: string
  if (key === 'search' || key === 'component') {
    const matches = components.filter(({ name }) => key === 'search'
      ? name.toLowerCase().includes(argument)
      : name.toLowerCase() === argument)
    if (!matches.length) return '演示仅收录 Button 和 IconButton，请输入 obdesign/search button 查看。'
    output = key === 'search'
      ? matches.map(({ name, purpose }) => name.padEnd(12) + purpose).join('\n')
      : matches[0].usage
  } else {
    if (argument && [key, argument].join(' ') !== sample) return `此命令仅演示 obdesign/${sample}。`
    output = examples[key]
  }
  if (json) return JSON.stringify({ demo: true, command: key, result: output }, null, 2)
  return `${output}\n\n[demo]`
}

type Entry = { command: string; output: string }
export function DesignCliDemo() {
  const [input, setInput] = useState('')
  const [entries, setEntries] = useState<Entry[]>([])
  const [history, setHistory] = useState<string[]>([])
  const [cursor, setCursor] = useState(0)
  const [mode, setMode] = useState<'open' | 'minimized' | 'closed'>('open')
  const [expanded, setExpanded] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const outputRef = useRef<HTMLDivElement>(null)
  const draft = useRef('')
  useLayoutEffect(() => {
    const output = outputRef.current
    if (output) output.scrollTop = output.scrollHeight
  }, [entries])
  const submit = (value = input.trim()) => {
    if (!value) return
    setEntries(previous => value === 'clear' || value === 'obdesign/clear' ? [] : [...previous, { command: value, output: runCommand(value) }].slice(-50))
    setHistory(previous => [...previous, value].slice(-50))
    setCursor(Math.min(history.length + 1, 50))
    setInput('')
    draft.current = ''
  }
  return <CaseStudyMediaFrame animated><div className={`design-cli-stage${expanded ? ' design-cli-stage--expanded' : ''}`}>
    {mode === 'closed' ? <button className="design-cli-reopen" onClick={() => { setMode('open'); requestAnimationFrame(() => inputRef.current?.focus()) }}>Open Terminal</button> :
      <section className="design-cli" aria-label="OBDesign CLI 交互模拟">
        <header className="design-cli-header" onDoubleClick={() => setExpanded(value => !value)}>
          <div className="design-cli-controls">
            <button className="design-cli-close" aria-label="关闭模拟终端" onClick={() => setMode('closed')}><span>×</span></button>
            <button className="design-cli-minimize" aria-label={mode === 'minimized' ? '恢复模拟终端' : '最小化模拟终端'} onClick={() => setMode(value => value === 'open' ? 'minimized' : 'open')}><span>−</span></button>
            <button className="design-cli-zoom" aria-label="切换终端窗口大小" aria-pressed={expanded} onClick={() => { setExpanded(value => !value); setMode('open') }}><span>+</span></button>
          </div>
          <strong>obdesign — zsh</strong><span className="design-cli-demo">demo</span>
        </header>
        {mode === 'open' &&
          <div className="design-cli-session">
            {designCliCommands.slice(0, 2).map(([name, , sample]) => (
              <button type="button" key={name} onClick={() => submit('obdesign/' + sample)}>
                {name === 'search' ? '查找按钮' : '查看属性'}
              </button>
            ))}
            <span>输入 obdesign/help 查看命令</span>
          </div>}
        {mode === 'open' && <div ref={outputRef} className="design-cli-output" onClick={event => {
          if (event.target === event.currentTarget && !window.getSelection()?.toString()) inputRef.current?.focus()
        }}>
          <div role="log" aria-label="Terminal output" aria-live="polite" aria-relevant="additions">
            {entries.map((entry, index) => <div className="design-cli-entry" key={index}>
              <div className="design-cli-echo"><span>designer@Mac ~ % </span>{entry.command}</div>
              {entry.output && <pre>{entry.output}</pre>}
            </div>)}
          </div>
          <form className="design-cli-form" onSubmit={event => { event.preventDefault(); submit() }}>
            <label htmlFor="design-cli-input">designer@Mac ~ %</label>
            <input id="design-cli-input" ref={inputRef} aria-label="CLI 指令" value={input} autoComplete="off" autoCapitalize="off" spellCheck={false} onChange={event => setInput(event.target.value)} onKeyDown={event => {
              if ((event.ctrlKey && event.key.toLowerCase() === 'l') || (event.metaKey && event.key.toLowerCase() === 'k')) { event.preventDefault(); setEntries([]); return }
              if (event.ctrlKey && event.key.toLowerCase() === 'c') { event.preventDefault(); setEntries(previous => [...previous, { command: `${input}^C`, output: '' }].slice(-50)); setInput(''); setCursor(history.length); return }
              if (event.key === 'Tab' && !event.shiftKey && input.startsWith('obdesign/')) {
                const matches = ['help', ...designCliCommands.map(([name]) => name)].filter(name => `obdesign/${name}`.startsWith(input))
                if (matches.length === 1 && input !== `obdesign/${matches[0]}`) { event.preventDefault(); setInput(`obdesign/${matches[0]}`) }
                return
              }
              if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
              event.preventDefault()
              if (cursor === history.length) draft.current = input
              const next = Math.max(0, Math.min(history.length, cursor + (event.key === 'ArrowUp' ? -1 : 1)))
              setCursor(next); setInput(history[next] ?? draft.current)
            }} />
          </form>
        </div>}
      </section>}
  </div></CaseStudyMediaFrame>
}
