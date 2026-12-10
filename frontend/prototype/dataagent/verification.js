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
  if (mode === 'reason') {
    const think = text => `<p>${text}</p>`;
    const tool = (icon, name, detail, failed = false) => `<div class="tool tool-call${failed ? ' is-failed' : ''}"><span>${ICONS[icon]}</span><span class="tool-name">${name}</span><span class="tool-detail">${detail}</span></div>`;
    const process = (duration, body, open = false) => `<details class="thinking clarification-process"${open ? ' open' : ''}><summary><span>处理完成</span><span class="execution-duration">（${duration}）</span><span class="execution-chevron">${ICONS.CaretRight}</span></summary>${body}</details>`;
    root.classList.add('verification-reason-flow');
    root.innerHTML = `<div class="user-message">昨天冰箱工厂达标了吗？</div>${process('42秒', `${think('先核对昨天冰箱工厂的实际产量和计划目标。')}${tool('SkillOutline', '查询指标口径', '达标线 98%，实际产量 ÷ 目标产量')}${think('口径已经明确，继续汇总工厂产量。')}${tool('Code', '执行 SQL · 汇总工厂产量', 'select actual, target from factory_output ...')}`)}<p>我查到昨天冰箱工厂的产量为 <strong>11,640 / 12,000</strong> 台，达成率 <strong>97.0%</strong>，<strong>未达标</strong>。距 98% 达标线差 <strong>120</strong> 台，距完成计划差 <strong>360</strong> 台。</p><article class="verification-simple-metric"><header><h3>冰箱工厂产量</h3><p>截至 2026/12/08 23:59:59</p></header><div class="verification-simple-metric-grid"><div><span>实际</span><strong>11,640</strong></div><div><span>目标</span><strong>12,000</strong></div><div><span>达成率</span><strong>97.0%</strong></div></div></article><div class="user-message">B 产线为什么没达标</div>${process('56秒', `${think('用户想了解 B 产线在 2026/12/08 19:59:59—23:59:59 减产 320 台的原因。')}${tool('Code', '查询数据', 'select product_xxxx from xxxxxxx...')}${tool('WarningTriangle', '日志查询', '调用失败', true)}${tool('MagnifyingGlass', '归因分析', '对照夜班产量与设备运行记录')}`, true)}<p>我定位到了设备停机时间与低时段重合，停机是夜班低产的原因之一。</p>`;
    return root;
  }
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
  }[mode];
  const duration = { number: '1分23秒', details: '38秒' }[mode];
  const process = document.createElement('details');
  process.className = 'thinking clarification-process';
  process.open = false;
  process.innerHTML = `<summary><span>处理完成</span><span class="execution-duration">（${duration}）</span><span class="execution-chevron">${ICONS.CaretRight}</span></summary>${steps.map(step => step.tool ? `<div class="tool tool-call"><span>${ICONS[step.icon]}</span><span class="tool-name">${step.tool}</span><span class="tool-detail">${step.detail}</span></div>` : `<p>${step.text}</p>`).join('')}`;
  root.append(process);
  const content = document.createElement('div');
  root.append(content);
  if (mode === 'number') {
    content.innerHTML = `<p>昨天冰箱工厂未达标。按晨会冻结计划统计，合格产量为 <strong>${number(day.qualified)}</strong> 台，计划达成率为 <strong>${day.rate.toFixed(1)}%</strong>，低于 <strong>98%</strong> 达标线。</p><article class="factory-result-card verification-number-card"><div class="factory-result-heading"><h3>冰箱工厂产量</h3><span class="factory-status">${day.rate >= 98 ? '已达标' : '未达标'}</span></div><p class="factory-result-period">2026/12/03 08:00 ～ 12/04 07:59</p><div class="factory-result-metrics"><div><span class="metric-label">计划达成率<span class="metric-info"><button type="button" class="metric-info-button" aria-label="查看计算规则说明" aria-expanded="false" aria-controls="verification-number-popover">${ICONS.Info}</button><div class="verification-metric-popover" id="verification-number-popover" role="dialog" aria-label="计算规则说明" hidden><strong class="verification-metric-popover-title">合格产量 ÷ 晨会冻结计划产量 × 100%</strong><p class="verification-metric-popover-desc">${number(day.qualified)} ÷ ${number(day.planned)} × 100% = ${day.rate.toFixed(1)}%</p><div class="verification-metric-popover-tags"><span>晨会冻结版</span><span>达标线</span></div></div></span></span><strong>${day.rate.toFixed(1)}<em>%</em></strong></div><div><span>合格产量 / 台</span><strong>${number(day.qualified)}</strong></div></div><div class="factory-progress" role="meter" aria-label="计划达成率，达标线 98%" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.min(100, day.rate)}" aria-valuetext="${day.rate.toFixed(1)}%，达标线 98%"><span style="width:${Math.max(0, Math.min(100, day.rate))}%"></span><i aria-hidden="true"></i></div><div class="factory-progress-legend"><span>0</span><span>达标线 98% · 计划 100%</span></div></article><div class="user-message">B 线的产量为什么比计划少了这么多？</div><details class="thinking clarification-process"><summary><span>处理完成</span><span class="execution-duration">（46秒）</span><span class="execution-chevron">${ICONS.CaretRight}</span></summary><p>沿用上一轮的生产日与晨会冻结计划，按班次查看 B 线产量。</p><div class="tool tool-call"><span>${ICONS.Code}</span><span class="tool-name">执行 SQL · 查询 B 线班次产量</span><span class="tool-detail">夜班比计划少产 320 台。</span></div><div class="tool tool-call"><span>${ICONS.MagnifyingGlass}</span><span class="tool-name">查询设备日志</span><span class="tool-detail">夜班有 42 分钟停机，与低产时段重合。</span></div></details><p>B 线夜班比计划少产了 <strong>320 台</strong>。晨会上可先请设备组核实这段停机，再请班组长对照工单报工核对。</p><ul class="verification-reason-findings"><li><strong>已确认：</strong>生产记录显示 B 线夜班相对冻结计划少产 320 台；设备日志记录了 42 分钟停机。这两项分别来自生产记录和设备日志。</li><li><strong>可能解释：</strong>停机可能是夜班低产的原因之一。目前只知道停机与低产发生在同一时段；尚不清楚停机前产量是否已经偏低，或重启后是否恢复。</li><li><strong>还要核对：</strong>先确认停机起止时间与受影响工单，再对照该时段应产与实际报工。若停机前产量已下降，或重启后仍未恢复，还需继续排查缺料、换型或报工延迟等因素。</li></ul><p>补查设备日志后，我找到一段 <strong>42 分钟</strong> 的停机记录，与该班次低产时段重合。</p>`;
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
    root.addEventListener('click', event => {
      if (!popover.hidden && !event.target.closest('.metric-info')) setPopover(false);
    });
  } else if (mode === 'details') {
    content.innerHTML = `<p>按同一时间范围与计划版本展开，核对分子、分母的来源。</p><article class="verification-card"><h3>对应产线明细</h3><p class="verification-caption">12/03 08:00 — 12/04 07:59 · 晨会冻结版</p><table><thead><tr><th>产线</th><th>${link('计划 / 台','Frozen Morning Plan')}</th><th>${link('合格 / 台','MES Reporting')}</th><th>${link('达成率','计划达成率')}</th></tr></thead><tbody>${day.lines.map(line=>`<tr><th>${line.name.replace(' 产线','')}</th><td>${number(line.planned)}</td><td>${number(line.qualified)}</td><td>${line.rate.toFixed(1)}%</td></tr>`).join('')}</tbody><tfoot><tr><th>合计</th><td>${number(day.planned)}</td><td>${number(day.qualified)}</td><td>${day.rate.toFixed(1)}%</td></tr></tfoot></table></article><p class="verification-confirmed">明细合计与结果数值一致</p><p>先分别汇总计划产量与合格产量，再计算总达成率；不取各产线达成率的简单平均。</p><p>关联资源：${link('MES Reporting','MES Reporting')} ${link('Frozen Morning Plan','Frozen Morning Plan')}</p>`;
  }
  root.addEventListener('click', event => {
    const target = event.target.closest('[data-resource]');
    if(target) root.dispatchEvent(new CustomEvent('locate-verification-resource', {bubbles:true, detail:target.dataset.resource}));
  });
  return root;
}
