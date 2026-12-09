import { ICONS } from './icons.js';
// Local verification examples; numeric evidence uses the report's data source.
export function verificationMode(text) {
  if (/解释是否成立|支持证据|核查原因/.test(text)) return 'reason';
  if (/核查明细|对应明细/.test(text)) return 'details';
  if (/数字是否正确|核查数字|核查计算口径/.test(text)) return 'number';
  return null;
}
export function createVerificationDemo(mode, day) {
  const root = document.createElement('section');
  root.className = 'verification-demo';
  const link = (label, key) => `<button type="button" class="verification-resource-link" data-resource="${key}">${label} ↗</button>`;
  const number = value => value.toLocaleString('zh-CN');
  const intro = document.createElement('div');
  intro.className = 'user-message';
  intro.textContent = {number:'昨天冰箱工厂达标了吗？',details:'看一下对应的产线明细，能和汇总对上吗？',reason:'夜班未达标，能确定是设备停机造成的吗？'}[mode];
  root.append(intro);
  const steps = {
    number: [
      { text: '沿用昨日生产日与晨会冻结版，先核对达标口径。' },
      { icon: 'SkillOutline', tool: '查询指标口径', detail: '合格产量除以晨会冻结计划产量，达标线为 98%。' },
      { icon: 'Code', tool: '执行 SQL · 汇总工厂产量', detail: `合格产量 ${number(day.qualified)} 台，计划产量 ${number(day.planned)} 台。` },
    ],
    details: [
      { text: '按上轮的时间与计划版本展开产线，核对汇总是否一致。' },
      { icon: 'Code', tool: '执行 SQL · 查询产线明细', detail: `返回 ${day.lines.length} 条产线，分别汇总计划产量与合格产量，与上轮结果一致。` },
      { text: '已关联报工与冻结计划，点击字段可定位来源。' },
    ],
    reason: [
      { icon: 'MagnifyingGlass', tool: '检索夜班设备日志', detail: 'B 产线夜班出现 21:10—21:58 停机记录，与减产时段重合。' },
      { text: '时间重合只能支持可能相关，继续核对生产记录。' },
      { icon: 'Code', tool: '执行 SQL · 对照班次产量', detail: '夜班计划 1,000 台，合格 890 台；仍缺小时产量与标准节拍，无法确认停机造成的损失。' },
    ],
  }[mode];
  const duration = { number: '1分23秒', details: '38秒', reason: '56秒' }[mode];
  const process = document.createElement('details');
  process.className = 'thinking clarification-process';
  process.open = false;
  process.innerHTML = `<summary><span>处理完成</span><span class="execution-duration">（${duration}）</span><span class="execution-chevron">${ICONS.CaretRight}</span></summary>${steps.map(step => step.tool ? `<div class="tool tool-call"><span>${ICONS[step.icon]}</span><span class="tool-name">${step.tool}</span><span class="tool-detail">${step.detail}</span></div>` : `<p>${step.text}</p>`).join('')}`;
  root.append(process);
  const content = document.createElement('div');
  root.append(content);
  if (mode === 'number') {
    const target = Math.ceil(day.planned * .98);
    const gapToPlan = day.planned - day.qualified;
    content.innerHTML = `<p>昨天冰箱工厂未达标。按晨会冻结计划统计，合格产量为 ${number(day.qualified)} 台，计划达成率为 ${day.rate.toFixed(1)}%，低于 98% 达标线。</p><article class="factory-result-card verification-number-card"><div class="factory-result-heading"><h3>冰箱工厂产量</h3><span class="factory-status">${day.rate >= 98 ? '已达标' : '未达标'}</span></div><p class="factory-result-period">2026/12/03 08:00 ～ 12/04 07:59</p><div class="factory-result-metrics"><div><span class="metric-label">计划达成率<span class="metric-info"><button type="button" class="metric-info-button" aria-label="查看计算规则说明" aria-expanded="false" aria-controls="verification-number-popover">${ICONS.Info}</button><div class="verification-metric-popover" id="verification-number-popover" role="dialog" aria-label="计算规则说明" hidden><b>计算规则说明</b><p>冰箱工厂全部产线，按生产日汇总 MES 合格产量；计划采用晨会冻结版，达标线为 98%。</p><p>统计时段：12/03 08:00 — 12/04 07:59</p><b>计算公式</b><p>合格产量 ÷ 晨会冻结计划产量 × 100%</p><p>${number(day.qualified)} ÷ ${number(day.planned)} × 100% = ${day.rate.toFixed(1)}%</p><button type="button" class="verification-popover-detail">查看详情</button></div></span></span><strong>${day.rate.toFixed(1)}<em>%</em></strong></div><div><span>合格产量 / 台</span><strong>${number(day.qualified)}</strong></div></div><div class="factory-progress" role="meter" aria-label="计划达成率，达标线 98%" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.min(100, day.rate)}" aria-valuetext="${day.rate.toFixed(1)}%，达标线 98%"><span style="width:${Math.max(0, Math.min(100, day.rate))}%"></span><i aria-hidden="true"></i></div><div class="factory-progress-legend"><span>0</span><span>达标线 98% · 计划 100%</span></div><p class="factory-result-insight">低于达标线 <strong>${(98 - day.rate).toFixed(1)} 个百分点</strong></p><div class="factory-gap-grid"><div><span>距达标还差</span><strong>${number(day.gap)}<small> 台</small></strong><p>达标目标 ${number(target)} 台</p></div><div><span>距完成计划还差</span><strong>${number(gapToPlan)}<small> 台</small></strong><p>计划产量 ${number(day.planned)} 台</p></div></div></article>`;
    const infoButton = content.querySelector('.metric-info-button');
    const popover = content.querySelector('.verification-metric-popover');
    const setPopover = open => {
      popover.hidden = !open;
      infoButton.setAttribute('aria-expanded', String(open));
      content.querySelector('.verification-number-card')?.classList.toggle('is-popover-open', open);
    };
    if (document.body.classList.contains('verification-number-embed')) setPopover(true);
    infoButton.onclick = event => {
      event.stopPropagation();
      setPopover(popover.hidden);
    };
    content.querySelector('.verification-popover-detail').onclick = event => {
      event.stopPropagation();
      root.replaceWith(createVerificationDemo('details', day));
    };
    root.addEventListener('click', event => {
      if (!popover.hidden && !event.target.closest('.metric-info')) setPopover(false);
    });
  } else if (mode === 'details') {
    content.innerHTML = `<p>按同一时间范围与计划版本展开，核对分子、分母的来源。</p><article class="verification-card"><h3>对应产线明细</h3><p class="verification-caption">12/03 08:00 — 12/04 07:59 · 晨会冻结版</p><table><thead><tr><th>产线</th><th>${link('计划 / 台','晨会冻结计划')}</th><th>${link('合格 / 台','MES 报工')}</th><th>${link('达成率','计划达成率')}</th></tr></thead><tbody>${day.lines.map(line=>`<tr><th>${line.name.replace(' 产线','')}</th><td>${number(line.planned)}</td><td>${number(line.qualified)}</td><td>${line.rate.toFixed(1)}%</td></tr>`).join('')}</tbody><tfoot><tr><th>合计</th><td>${number(day.planned)}</td><td>${number(day.qualified)}</td><td>${day.rate.toFixed(1)}%</td></tr></tfoot></table></article><p class="verification-confirmed">明细合计与结果数值一致</p><p>先分别汇总计划产量与合格产量，再计算总达成率；不取各产线达成率的简单平均。</p><p>关联资源：${link('MES 报工','MES 报工')} ${link('晨会冻结计划','晨会冻结计划')}</p>`;
  } else {
    content.innerHTML = `<p>现有记录支持设备停机可能影响产量，但不能把全部缺口归因于停机。</p><article class="verification-card"><span class="verification-chip">原因判断 · 待验证</span><h3>B 产线夜班减产可能与停机有关</h3><p>该班次达成率 89%，距 98% 达标线差 90 台。</p></article><section class="verification-evidence"><h3>支持证据</h3><div class="verification-proof">${link('生产记录','MES 报工')}<p>计划 1,000 台，合格 890 台，缺口集中在夜班。</p></div><div class="verification-proof">${link('设备日志','设备停机日志')}<p>21:10—21:58 灌注设备报警，停机 48 分钟；与产出下降时段重合。</p></div></section><article class="verification-pending"><h3>仍缺少的验证</h3><ul><li>停机前后小时产量与标准节拍</li><li>同一时段的缺料、返修与不良记录</li><li>设备、工单与报工时间是否对应</li></ul></article><p class="verification-boundary">时间重合 ≠ 因果已确认</p><button type="button" class="verification-next">继续核对停机影响</button><p class="verification-followup" role="status" hidden>建议先补充小时产量与标准节拍，估算停机对应的产量损失，再对照缺料与质量记录排除其他因素。</p>`;
    content.querySelector('.verification-next').onclick=()=>{content.querySelector('[role=status]').hidden=false;};
  }
  root.addEventListener('click', event => {
    const target = event.target.closest('[data-resource]');
    if(target) root.dispatchEvent(new CustomEvent('locate-verification-resource', {bubbles:true, detail:target.dataset.resource}));
  });
  return root;
}
