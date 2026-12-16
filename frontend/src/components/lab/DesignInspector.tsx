import { useEffect, useRef, useState } from 'react'
import { DesignPicture, DesignSource } from './designSource'
import { LabColorPicker } from './LabColorPicker'
import { contrast, type Analysis } from './pixelAnalysis'
import { requestLabText } from './labAI'

function findings({ faint, smallest, narrowest }: Analysis) {
  return [
    {
      title: '局部对比度', mark: faint, value: faint ? faint.ratio.toFixed(2) + ' ∶ 1' : '未识别',
      advice: !faint ? '下方可手动指定前景和背景颜色。'
        : faint.ratio < 4.5 ? '这里的色块与主背景接近。如果是正文，尝试拉开文字与底色的明度差。' : '此处与主背景的明度差较大。请再核对文字实际所在的底色。',
    },
    {
      title: '最小笔画区域', mark: smallest, value: smallest ? smallest.height + ' px' : '未识别',
      advice: !smallest ? '试试只截取一段连续的文字。' : '蓝框标记疑似文字行的像素高度。按实际显示比例检查，避免次要文字在窄屏上过小。',
    },
    {
      title: '最窄纵向留白', mark: narrowest, value: narrowest ? narrowest.height + ' px' : '未识别',
      advice: !narrowest ? '没有找到可比较的相邻行。' : '核对这两行是否属于同一组。不同分组可增加间距，同组信息应保持紧凑。',
    },
  ]
}

function InspectorNotes({ analysis }: { analysis: Analysis }) {
  const [answer, setAnswer] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const controller = useRef<AbortController>()
  useEffect(() => () => controller.current?.abort(), [])

  async function generate() {
    const task = new AbortController()
    controller.current = task
    setBusy(true)
    setError('')
    setAnswer('')
    try {
      const { faint, smallest, narrowest, tokens } = analysis
      const summary = {
        '估算的较弱对比度': faint?.ratio.toFixed(2),
        '最小疑似文字行像素高度': smallest?.height,
        '相邻行最小垂直留白像素': narrowest?.height,
        '两种代表色对比度': contrast(tokens.background, tokens.text).toFixed(2),
      }
      const result = await requestLabText({
        system: '你是中文设计评审。仅根据给出的像素扫描估值，列出两条可执行的检查建议，纯文本，120 字以内。未提供原图，不要猜测界面内容或断言可用性结论。',
        prompt: JSON.stringify(summary),
        signal: task.signal,
      })
      if (!task.signal.aborted) setAnswer(result)
    } catch {
      if (!task.signal.aborted) setError('暂时无法生成建议，可以稍后重试。')
    } finally {
      if (task === controller.current) setBusy(false)
    }
  }

  return <div className="design-notes">
    <div className="lab-row">
      <button className="lab-button is-primary" onClick={() => busy ? controller.current?.abort() : void generate()}>
        {busy ? '停止生成' : answer ? '重新生成' : '生成 AI 建议'}
      </button>
      <span className="lab-kicker">只发送图像测量数值，不发送图片和文件名</span>
    </div>
    <div role="status" className={error ? 'lab-error' : 'lab-status'}>{busy ? '正在整理建议…' : error || answer}</div>
  </div>
}

function CompareColors({ analysis }: { analysis: Analysis }) {
  const [fg, setFg] = useState(analysis.faint?.color ?? analysis.tokens.text)
  const [bg, setBg] = useState(analysis.tokens.background)
  const ratio = contrast(fg, bg)
  return <div className="lab-panel design-compare">
    <div className="lab-row design-split">
      <h3 className="lab-heading">手动校验</h3>
      <span aria-live="polite" className="lab-muted">对比度 {ratio.toFixed(2)} ∶ 1</span>
    </div>
    <div className="lab-row">
      <div className="design-sample" style={{ color: fg, background: bg }}>阅读 Aa</div>
      <LabColorPicker label="文字" value={fg} onChange={setFg} />
      <LabColorPicker label="底色" value={bg} onChange={setBg} />
    </div>
    <p className="lab-kicker">普通正文可用 4.5 ∶ 1 作参考。{ratio < 4.5 ? '尝试调整两种颜色。' : '当前两色达到参考值。'}</p>
  </div>
}

export default function DesignInspector() {
  const [selected, setSelected] = useState(0)
  return <DesignSource>{(source, chooseFile) => {
    const items = findings(source.analysis)
    return <>
      <div className="lab-stack">
        <DesignPicture source={source} mark={items[selected].mark} showCaption={false} onReplace={chooseFile} />
        <CompareColors analysis={source.analysis} />
      </div>
      <section className="lab-panel lab-stack design-findings">
        <h3 className="lab-heading">检查结果</h3>
        <p className="lab-muted">选择一项定位到图中。扫描结果按主背景和像素边缘估算，可能包含图形或图标，需要人工确认。</p>
        <div className="design-checks">
          {items.map(({ title, mark, value, advice }, i) => <button key={title} aria-pressed={i === selected} onClick={() => setSelected(i)}>
            <span className="lab-row design-split"><strong>{title}</strong><span>{value}</span></span>
            <span className="lab-muted">{advice}</span>
            {i === selected && mark && <span className="lab-kicker">X {mark.x}　Y {mark.y}　·　{mark.width} × {mark.height} px</span>}
          </button>)}
        </div>
        <InspectorNotes analysis={source.analysis} />
      </section>
    </>
  }}</DesignSource>
}
