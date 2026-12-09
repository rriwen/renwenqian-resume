import { DataAgentChart } from '../../src/components/dataagent-prototype/DataAgentChart';
import { ICONS } from './icons.js';

// Local interactive scenarios shared by the full demo and portfolio previews.
export function clarificationMode(text) {
  if (/能耗|用电|找不到数据/.test(text)) return 'missing';
  if (/各产线.*达成率|达成率.*各产线/.test(text)) return 'chart';
  if (/达标了吗|是否达标|判断.*达标/.test(text)) return /冻结|98%/.test(text) ? 'direct' : 'clarify';
  return null;
}

export function createClarificationDemo(mode, day, question) {
  const root = document.createElement('section');
  root.className = 'clarification-demo';
  root.dataset.mode = mode;
  if (mode === 'missing') root.dataset.recommendation = '需要补充哪些能耗数据，才能计算单位能耗？';
  root.setAttribute('aria-label', '分析与澄清交互演示');
  const prompts = {
    direct: '按晨会冻结计划、98% 达标线，昨天工厂达标了吗？',
    clarify: '昨天冰箱工厂达标了吗？',
    chart: '对比昨天各产线的计划达成率',
    missing: '分析昨天各产线的单位能耗',
  };
  const add = (tag, text, className = '') => {
    const el = document.createElement(tag); el.textContent = text; el.className = className; root.append(el); return el;
  };
  add('div', question || prompts[mode], 'user-message');
  const processing = {
    direct: [
      { icon: 'Code', tool: '执行 SQL · 读取昨日生产汇总', detail: `合格产量 ${day.qualified.toLocaleString('zh-CN')} 台，晨会冻结计划 ${day.planned.toLocaleString('zh-CN')} 台。` },
      { text: '你已指定计划版本和达标线，可以直接计算，无需再次确认。' },
    ],
    clarify: [
      { text: '“达标”需要对应计划版本，先核对晨会考核规则。' },
      { icon: 'SkillOutline', tool: '查询计算规则', detail: '达成率按合格产量 ÷ 计划产量计算，达标线为 98%。' },
      { text: '规则一致，但发现冻结计划和调整计划并存。' },
      { icon: 'MagnifyingGlass', tool: '核对计划版本', detail: '晨会冻结版用于考核；当日调整版用于调度。两者的计划台数可能不同，不能代替用户选择。' },
    ],
    chart: [
      { text: '这次关注产线之间的差异，沿用当前日期和晨会口径。' },
      { icon: 'Code', tool: '执行 SQL · 按产线聚合', detail: `已返回 ${day.lines.length} 条产线，保留计划产量、合格产量和达成率。` },
      { text: `共 ${day.lines.length} 个对比项，使用柱状图更容易看出高低，同时标出 98% 达标线。` },
    ],
    missing: [
      { icon: 'MagnifyingGlass', tool: '检索能耗数据', detail: '检索“能耗”“用电量”“电表”相关表和字段，未找到可用记录。' },
      { text: '没有找到用电量，再检查已有报工数据能否补齐。' },
      { icon: 'MagnifyingGlass', tool: '检查报工字段', detail: '报工记录包含日期、产线与合格产量，不包含用电量，无法计算单位能耗。' },
    ],
  }[mode];
  const duration = { direct: '1分23秒', clarify: '46秒', chart: '1分08秒', missing: '32秒' }[mode];
  const process = add('details', '', 'thinking clarification-process');
  process.open = true;
  process.innerHTML = `<summary><span>处理完成</span><span class="execution-duration">（${duration}）</span><span class="execution-chevron">${ICONS.CaretRight}</span></summary>${processing.map(item => item.tool ? `<details class="tool"><summary><span>${ICONS[item.icon]}</span><span>${item.tool}</span><span class="execution-chevron">${ICONS.CaretRight}</span></summary><p>${item.detail}</p></details>` : `<p>${item.text}</p>`).join('')}`;
  const result = () => {
    const card = add('div', '', 'factory-result-card');
    card.classList.add('clarification-result');
    card.innerHTML = `<div class="factory-result-heading"><h3>冰箱工厂产量</h3><span class="factory-status">${day.rate >= 98 ? '已达标' : '未达标'}</span></div><div class="factory-result-metrics"><div><span class="clarification-metric-label">计划达成率 <span title="合格产量 ÷ 晨会冻结计划产量 × 100%" aria-label="计划达成率说明">${ICONS.Info}</span></span><strong>${day.rate.toFixed(1)}<em>%</em></strong></div><div><span>合格产量 / 台</span><strong>${day.qualified.toLocaleString('zh-CN')}</strong></div></div><div class="factory-progress" role="meter" aria-label="计划达成率，达标线 98%" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.min(100, day.rate)}" aria-valuetext="${day.rate.toFixed(1)}%，达标线 98%"><span style="width:${Math.max(0,Math.min(100,day.rate))}%"></span><i aria-hidden="true"></i></div><div class="factory-progress-legend"><span>0</span><span>达标线 98% · 计划 100%</span></div>`;
  };
  if (mode === 'direct') {
    add('p', '统计范围与计算口径已明确，直接按昨天的晨会冻结计划分析。');
    result();
    add('p', `计划达成率为 ${day.rate.toFixed(1)}%，${day.rate >= 98 ? '已达到' : '未达到'} 98% 达标线。可继续按产线查看差异。`);
  } else if (mode === 'clarify') {
    add('p', '找到两套生产计划，选择不同版本会影响达成率，需要先确认计算口径。');
    const form = add('form', '', 'plan-confirmation');
    form.innerHTML = '<fieldset><legend>按哪个版本的计划判断？</legend><label><input type="radio" name="demo-plan" value="晨会冻结版" checked><span>晨会冻结版<small>用于晨会考核，按冻结计划计算</small></span></label><label><input type="radio" name="demo-plan" value="当日调整版"><span>当日调整版<small>用于生产调度，按调整计划计算</small></span></label></fieldset><button type="submit">确认并继续</button><p role="status" hidden></p>';
    form.onsubmit = event => {
      event.preventDefault();
      const version = form.querySelector('input:checked').value;
      const feedback = form.querySelector('[role=status]');
      feedback.hidden = false;
      feedback.textContent = `已确认${version}，沿用合格产量 ÷ 所选计划、98% 达标线继续分析。`;
      root.querySelector('.factory-result-card')?.remove();
      if (version === '晨会冻结版') result();
      else feedback.textContent += ' 当前示例未提供调整计划台数，补充后即可计算。';
    };
  } else if (mode === 'chart') {
    add('p', '按产线对比达成率，已自动生成柱状图。展示方式可以调整，计算口径保持不变。');
    const card = add('div', '', 'factory-result-card');
    card.classList.add('clarification-report-chart');
    card.innerHTML = `<div class="clarification-chart-heading"><h3>各产线计划达成率</h3><details class="chart-type-dropdown"><summary aria-label="切换图表类型">${ICONS.ChartBar}</summary><div class="chart-type-switch" role="group" aria-label="图表类型"><button type="button" data-type="bar" aria-pressed="true">${ICONS.ChartBar}柱状图</button><button type="button" data-type="line" aria-pressed="false">${ICONS.ChartLine}折线图</button><button type="button" data-type="table" aria-pressed="false">${ICONS.Table}表格</button></div></details></div><div class="legend production-legend" aria-label="达标与未达标图例"><span><i class="legend-pass" aria-hidden="true"></i>达标</span><span><i class="legend-fail" aria-hidden="true"></i>未达标</span></div><div class="clarification-chart chart"></div>`;
    requestAnimationFrame(() => {
      const host = card.querySelector('.clarification-chart');
      if (!host.isConnected) return;
      const chart = new DataAgentChart(host, {
        name: '计划达成率', values: day.lines.map(line => Number(line.rate.toFixed(1))),
        labels: day.lines.map(line => line.name.replace(' 产线', '')),
        colorToken: '--chart-share', max: 110, unit: '%', type: 'bar', target: 98,
      });
      const table = document.createElement('div');
      table.className = 'chart-table-view';
      table.hidden = true;
      table.tabIndex = 0;
      const dataTable = document.createElement('table');
      dataTable.setAttribute('aria-label', '各产线计划达成率');
      const header = dataTable.createTHead().insertRow();
      for (const label of ['产线', '计划达成率']) { const th = document.createElement('th'); th.scope = 'col'; th.textContent = label; header.append(th); }
      const body = dataTable.createTBody();
      for (const line of day.lines) { const row = body.insertRow(); row.insertCell().textContent = line.name; row.insertCell().textContent = `${line.rate.toFixed(1)}%`; }
      table.append(dataTable); host.after(table);
      card.querySelectorAll('[data-type]').forEach(button => {
        button.onclick = () => {
          const type = button.dataset.type;
          host.hidden = type === 'table';
          table.hidden = type !== 'table';
          card.querySelector('.legend').hidden = type === 'table';
          if (type !== 'table') chart.setType(type);
          card.querySelector('summary').innerHTML = ICONS[type === 'table' ? 'Table' : type === 'line' ? 'ChartLine' : 'ChartBar'];
          card.querySelectorAll('[data-type]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
          card.querySelector('details').open = false;
          card.querySelector('summary').focus();
        };
      });
      window.addEventListener('pagehide', () => chart.dispose(), { once: true });
    });
    add('p', '可以继续追问未达标产线，也可以切换图表类型。');
  } else {
    const reply = add('p', '', 'clarification-missing-reply');
    reply.innerHTML = '已找到产量数据，但还缺少能耗记录。请补充包含 <span class="missing-field-tag">生产日期</span> <span class="missing-field-tag">产线</span> <span class="missing-field-tag">用电量（kWh）</span> 的数据，并确保 <span class="missing-field-tag">统计时段</span> 与产量一致。补齐后即可按用电量 ÷ 合格产量计算单位能耗。';

  }
  return root;
}
