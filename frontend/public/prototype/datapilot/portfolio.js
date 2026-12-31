// An offscreen iframe can start at mobile width before its desktop preview is laid out.
// Keep the interactive dialog responsive, including its collapsible navigation.
const fixedPreview = window.frameElement?.closest('[inert]');
if (fixedPreview) collapsed = false;

// The article starts with the demo's original planning question and its generated report.
const planningExample = location.hash === '#workspace';
const morningScene = location.hash === '#morning/selection';
if (planningExample || morningScene) {
  // DataPilot saves on every render. Keep this iframe's sample separate from the live demo.
  Object.defineProperty(window, 'localStorage', { value: { getItem: () => null, setItem() {} } });
  agent = seedAgent(agentName, description, true);
  state = {
    agents: [agent], agent: 0, theme: 4, lang: morningScene ? 0 : 1, model: planningExample ? modelNames.indexOf('qwen3.5-plus') : 0,
    effort: 1, stress: false, quick: false, side: 254, chatWidth: 420, space: '汽车制造分析样例',
  };
}

if (morningScene) {
  collapsed = true;
  document.documentElement.dataset.morningChat = 'selection';
  if (fixedPreview || window.frameElement?.closest('.datapilot-morning-dashboard')) document.documentElement.dataset.morningPreview = '';
  setupMorningSelection();
}

function setupMorningSelection() {
  // The stacked phone preview is taller than the article viewport. Keep native
  // tool details and the publication confirmation inside its visible portion.
  const frame = window.frameElement;
  if (frame?.closest('.datapilot-morning-dashboard')) {
    new MutationObserver(() => {
      const overlay = $('#dialogs .overlay');
      if (!overlay) return;
      const rect = frame.getBoundingClientRect();
      const scale = rect.height / innerHeight;
      const top = Math.max(0, -rect.top);
      const bottom = Math.max(0, rect.bottom - parent.innerHeight);
      if (rect.height - top - bottom < 300) return;
      overlay.style.paddingBlock = (18 + top / scale) + 'px ' + (18 + bottom / scale) + 'px';
      $('.dialog', overlay).style.maxHeight = '100%';
    }).observe($('#dialogs'), { childList: true });
  }
  agent.name = '冰箱工厂分析';
  state.space = '冰箱工厂晨会样例';
  const title = '冰箱工厂晨会看板';
  const day = MorningBoard.data[0].生产日期;
  const rows = MorningBoard.select({ from: day, to: day });
  const [factory] = MorningBoard.aggregate(rows);
  const night = rows.find(row => row.产线 === 'B线' && row.班次 === '夜班');
  const [shift] = MorningBoard.aggregate([night]);
  const [dayShift] = MorningBoard.aggregate(rows.filter(row => row.产线 === 'B线' && row.班次 === '白班'));
  const rate = total => Number(total.rate).toFixed(1) + '%';

  // Use the same steps for the message, tool detail and analysis steps dialog.
  const renderTraces = recordedTraceRenderer($('#root'));
  const originalSteps = turnSteps;
  turnSteps = turn => turn.selectionSteps ?? originalSteps(turn);
  const originalTrace = Morning.trace;
  Morning.trace = turn => turn.selectionSteps ? trace(turn, current.turns.indexOf(turn)) : originalTrace(turn);

  // The export indexes replies by question type. Keep each local revision with
  // its turn so that rendering and copying an earlier proposal remain identical.
  for (const key of ['message', 'markdown']) {
    const original = Morning[key];
    Morning[key] = (turn, index) => {
      if (!turn.selectionBody) return original(turn, index);
      const record = Morning.records[turn.kind];
      const before = record.body;
      record.body = turn.selectionBody;
      try { return original(turn, index); }
      finally { record.body = before; }
    };
  }
  const choices = [
    ['overview', '全厂达成率', '晨会核心指标', /全厂|总览|指标/],
    ['lines', '各产线达成率对比', '定位未达标产线', /产线对比|各产线|产线达成率/],
    ['shifts', 'B 线夜班异常明细', '对比白班与夜班缺口', /白班|夜班|班次|异常明细/],
    ['downtime', '设备停机影响', '缺少因果证据', /停机|设备/],
    ['action', '下一步行动', '明确后续核查事项', /行动|建议|下一步/],
  ];
  Morning.tablesByName.selection = [
    ['看板内容', '选择依据'],
    ...choices.map(([, label, reason]) => [label, reason]),
  ];
  const proposal = morningMessage(0, '把昨天全厂的情况做成晨会看板。');
  proposal.selectionBody = [
    '昨天全厂达成率为 **' + rate(factory) + '**，距目标还差 **' + fmt(-factory.gap) +
      ' 台**。建议保留全厂概况，单列 B 线夜班的异常。',
    '请确认要放进晨会看板的内容。',
    '@selection',
  ].join('\n');
  proposal.selectionSteps = [
    ['核对昨天全厂的生产情况，筛选晨会需要的内容。', [
      ['database', '汇总合格入库量', day + '，A、B、C 三条产线共入库 ' + fmt(factory.actual) + ' 台。'],
      ['chart-column', '计算全厂达成率', fmt(factory.actual) + ' ÷ ' + fmt(factory.plan) + ' = ' + rate(factory) + '，晨会目标为 98%。'],
      ['database', '核对班次缺口', '白班差 ' + -dayShift.gap + ' 台，夜班差 ' + -shift.gap + ' 台。'],
      ['search', '查看停机记录', night.设备编号 + ' 停机 ' + night.停机分钟 + ' 分钟，对产量的影响待核实。'],
    ]],
  ];
  const turns = [proposal];
  const chat = { id: id(), title: '冰箱工厂生产分析', morning: 2, turns };
  current = chat;
  agent.chats = [chat];

  // Keep the source analysis visible until the first confirmed generation.
  const timestamp = () => MorningBoard.data.at(-1).生产日期 + ' ' + new Date().toLocaleTimeString('en-GB');
  const source = {
    ...newApp(1, proposal.spec), chat: chat.id, morning: true, analysis: true, shifts: true,
    title: '昨日生产分析', desc: '冰箱工厂 · ' + day, data: rows, generated: timestamp(),
  };
  agent.apps.unshift(source);
  artifact = source;
  tabs = [source.id];
  const recommended = Object.fromEntries(choices.map(([key]) => [key, key !== 'downtime']));
  const pending = { ...recommended };
  const picked = () => choices.filter(([key]) => pending[key]);
  let board, generating;
  const changed = () => !board || choices.some(([key]) => pending[key] !== board.selection[key]);

  const applyProductionDay = () => MorningBoard.dispatch('apply', null, { dataset: { from: day, to: day } });
  const toolbar = MorningBoard.toolbar;
  MorningBoard.toolbar = app => {
    if (!app.analysis && !app.selection) return toolbar(app);
    const status = app.analysis || app.published ? '' : app.versions.some(v => v.published) ? '有未发布修改' : '草稿';
    return (status ? '<span class="subtle mb-draft">' + status + '</span>' : '') +
      icon('addToChat', 'message-square-plus', '添加到对话') + icon('refresh', 'refresh-cw', '刷新') +
      icon('mb:versions', 'history', '版本历史') + icon('share', 'share-2', '分享链接');
  };

  function updateTable(table) {
    $('.mb-actions', table)?.remove();
    const editable = table.closest('.mb-turn').matches(':last-child');
    all('th', table).forEach((cell, index) => {
      cell.scope = 'col';
      const label = Morning.tablesByName.selection[0][index];
      if (editable && index === 0) {
        cell.innerHTML = '<label><input type="checkbox" aria-label="全选看板内容">' + esc(label) + '</label>';
      } else {
        cell.textContent = label;
      }
    });
    if (!editable) return;
    const selectAll = $('th input', table);
    selectAll.onchange = () => {
      for (const [key] of choices) pending[key] = selectAll.checked;
      sync();
    };
    const controls = document.createElement('div');
    controls.className = 'row mb-choose';
    controls.innerHTML = control('mb:createBoard', board ? '更新看板' : '生成看板', '', true);
    table.after(controls);
    function sync() {
      const count = picked().length;
      selectAll.checked = count === choices.length;
      selectAll.indeterminate = count > 0 && !selectAll.checked;
      for (const input of all('tbody input', table)) input.checked = pending[input.value];
      $('.primary', controls).disabled = !count || !changed();
    }
    all('tbody tr', table).forEach((row, index) => {
      const [key, label] = choices[index];
      row.cells[0].innerHTML = '<label><input type="checkbox">' + esc(label) + '</label>';
      const input = $('input', row);
      input.value = key;
      row.onclick = event => {
        if (!event.target.closest('label')) input.click();
      };
      input.onchange = () => {
        pending[key] = input.checked;
        sync();
      };
    });
    sync();
  }

  function generate() {
    const selected = picked();
    if (generating || !selected.length || run) return;
    if (!changed()) return openApp(board);
    const owner = agent;
    const selection = { ...pending };
    const labels = selected.map(([, label]) => label).join('、');
    const verb = board ? '更新' : '生成';
    const reply = morningMessage(4, '保留' + labels + '，' + verb + '看板。');
    reply.selectionBody = '正在' + verb + '晨会看板…';
    generating = reply;
    turns.push(reply);
    render(true);
    setTimeout(() => {
      generating = null;
      if (!board) {
        MorningBoard.commit(chat, reply, owner);
        board = owner.apps.find(app => app.id === chat.board);
        board.title = board.spec.title = title;
        board.shifts = true;
      } else {
        snapshot(board);
      }
      board.selection = selection;
      board.generated = timestamp();
      board.draft = true;
      board.published = false;
      reply.selectionBody = '已按你选择的 **' + selected.length + ' 项内容**' + verb + '看板草稿。' +
        (selection.downtime ? '设备停机对产量的影响已标记为**待核实**。' : '');
      reply.selectionSteps = [[verb + '晨会看板草稿。', [
        ['layout-dashboard', '组织看板内容', labels + '。'],
      ]]];
      reply.cards = [board.id];
      reply.version = board.versions.length;
      if (current !== chat || view !== 0) return;
      openApp(board);
      if (!reply.version) applyProductionDay();
      $('.log').scrollTop = $('.log').scrollHeight;
      scrollStatus();
    }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 350 : 1150);
  }

  function syncDashboard(app) {
    const root = $('.appscroll .mb-dash');
    if (!root) return;
    const selected = app.selection ?? recommended;
    for (const section of all('[data-section]', root)) section.hidden = !selected[section.dataset.section];
    $('.mb-charts', root).hidden = !selected.lines && !selected.shifts;
  }
  function addPublishButton(app) {
    const tools = $('.appview .appTools');
    if (!tools || app.historic != null || $('[data-act="mb:review"]', tools)) return;
    tools.insertAdjacentHTML('beforeend',
      control('mb:review', app.published ? '已发布' : '发布', '', !app.published, app.published ? 'disabled' : ''));
  }
  // Publishing uses the same local-only state as the exported prototype.
  function review(app) {
    let content = '<b>' + esc(app.title) + '</b>';
    if (app.selection) {
      const selected = choices.filter(([key]) => app.selection[key]);
      if (!selected.length) return toast('请先选择看板内容');
      const list = selected.map(([key, label]) => '<li>' + esc(label) + (key === 'downtime' ? '（待核实）' : '') + '</li>').join('');
      content += '<ul>' + list + '</ul>';
    }
    modal(app.analysis ? '确认发布分析报告' : '确认发布看板', content +
      '<p class="hint">仅在本次演示中生效，不会对外发布。</p>', '确认发布', () => {
      dismiss();
      app.published = true;
      app.draft = false;
      render();
      toast('已在本次演示中发布');
    });
    $('.dialogFoot [data-act="dismiss"]').textContent = '取消';
  }
  const dispatch = Morning.dispatch;
  Morning.dispatch = (cmd, x, el) => {
    if (cmd === 'createBoard') return generate();
    if (cmd === 'review') return review(artifact);
    if (cmd === 'versions') {
      const app = artifact;
      const history = [...app.versions, app].map((v, i) =>
        item('open:' + app.id + ':' + i, v.generated,
          '', (i === app.versions.length ? '<small class="mb-latest">最新</small>' : '') +
          (v.published ? '<small class="muted">已发布</small>' : '') +
          (i === app.versions.length ? svg('check', 15) : ''))
      );
      return pop(el, '<h4>版本历史</h4>' + history.reverse().join(''), 320);
    }
    return dispatch(cmd, x, el);
  };
  // Keep the same confirmation for publication through the application menu.
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-act^="publish:"]');
    if (!button) return;
    const app = appBy(button.dataset.act.split(':')[1]);
    if ((!app?.analysis && !app?.selection) || app.published) return;
    event.stopImmediatePropagation();
    closePop();
    review(app);
  }, true);

  const ask = Morning.ask;
  Morning.ask = q => {
    if (current !== chat) return ask(q);
    if (generating) return toast('正在生成看板，请稍候');
    let matched = false;
    for (const clause of q.split(/[，。；,]/)) {
      const remove = /移除|去掉|删除|不要|不放|不保留|取消/.test(clause);
      const only = /只(保留|看|要)/.test(clause);
      if (!remove && !only && !/补充|添加|增加|加上|保留|勾选/.test(clause)) continue;
      const matches = choices.filter(([, , , pattern]) => pattern.test(clause));
      if (!matches.length) continue;
      if (only) for (const [key] of choices) pending[key] = false;
      for (const [key] of matches) pending[key] = !remove;
      matched = true;
    }
    if (!matched && !/生成|看板|确认/.test(q) && ![4, 6].includes(Morning.intent(q))) return ask(q);
    if (!matched && !picked().length) return toast('请先勾选要保留的内容');
    refs = [];
    draft = '';
    if (!matched) return generate();
    const reply = morningMessage(1, q);
    reply.selectionBody = '已调整勾选项，请在清单中确认后' + (board ? '更新' : '生成') + '看板。\n@selection';
    reply.selectionSteps = [['调整内容清单。', [['list', '已选内容', picked().map(([, label]) => label).join('、') || '未选择']]]];
    turns.push(reply);
    render(true);
  };
  const plots = MorningBoard.plots;
  let initialAnalysis = true;
  MorningBoard.plots = () => {
    // The native date filter is per tab. Apply it once before drawing the source charts.
    if (initialAnalysis && artifact === source) {
      initialAnalysis = false;
      queueMicrotask(applyProductionDay);
      return;
    }
    plots();
    renderTraces();
    const tables = all('[data-table="selection"]');
    tables.forEach(updateTable);
    if (generating && current === chat && tables.length) {
      const turn = $('.mb-turn[data-msg="' + turns.indexOf(generating) + '"]');
      $('.mb-trace', turn)?.remove();
      $(':scope > .actions', turn)?.remove();
      const text = $('p', turn);
      text.setAttribute('role', 'status');
      text.className = 'working';
      text.insertAdjacentHTML('afterbegin', '<span class="spinner"></span>');
    }
    if (current === chat && tables.length) {
      for (const button of all('.mb-turn .compactCard .cover')) {
        const turn = turns[button.closest('.mb-turn').dataset.msg];
        if (turn.version != null) button.dataset.act = 'open:' + board.id + ':' + turn.version;
      }
    }
    if ((artifact?.analysis || artifact?.selection) && $('.appscroll .mb-dash')) {
      showSelectionDetails(artifact);
      syncDashboard(artifact);
      addPublishButton(artifact);
    }
  };
}

// Reuse DataPilot's dashboard cards and the morning board's latest-day source dialog.
function showSelectionMetrics(root, latest) {
  const summary = $('.mb-kpi', root);
  if (!summary || !latest) return;
  const cards = document.createElement('div');
  cards.className = 'metrics';
  cards.innerHTML = [
    kpi('计划产量', fmt(latest.plan), '台', [['最近观测日', latest.day.slice(5)]]),
    kpi('合格入库量', fmt(latest.actual), '台', [['目标入库量', fmt(latest.target) + ' 台']]),
    kpi('达成率', latest.rate, '%', [['晨会目标', '98%']]),
    kpi('目标缺口', fmt(latest.gap), '台', [['达标情况', latest.gap < 0 ? '未达标' : '达标']]),
  ].join('');
  for (const button of all('[data-act="source"]', cards)) {
    button.dataset.act = 'mb:source:kpi';
    button.title = '查看来源';
    button.setAttribute('aria-label', '查看来源');
  }
  summary.replaceWith(cards);
}

// Use the same dates and production lines as the export's daily totals.
function showSelectionDetails(board) {
  const root = $('.appscroll .mb-dash');
  if ($('.mb-next-action', root)) return;
  if (board.analysis) $('h1', root).textContent = '冰箱工厂生产分析';
  $('[data-act="mb:reset"]', root)?.remove();
  const daily = $('[data-act="mb:source:daily"]', root).closest('.mb-box');
  const dates = new Set(all('tbody tr', daily).map(row => row.cells[0].textContent));
  const lines = all('.mb-filters [data-remove]', root).map(el => el.dataset.remove);
  const filtered = MorningBoard.select({ lines }).filter(row => dates.has(row.生产日期));
  const latest = MorningBoard.aggregate(filtered).at(-1);
  const today = filtered.filter(row => row.生产日期 === latest?.day);
  const date = dates.size > 1 && latest ? latest.day.slice(5) + '，' : '';
  const charts = $('.mb-charts', root);
  const [production, comparison] = all('.mb-chartbox', charts);
  const details = $('.mb-missing', root);
  if (!lines.length) $('[data-act="mb:lines"]', root).firstChild.textContent = '全部产线';
  showSelectionMetrics(root, latest);
  $('.metrics, .mb-kpi', root).dataset.section = daily.dataset.section = 'overview';
  production.dataset.section = 'lines';
  comparison.dataset.section = details.dataset.section = 'shifts';
  $('h4 span', production).textContent = '各产线达成率对比';
  $('h4 span', comparison).textContent = 'B 线白班与夜班缺口对比';
  $('h4 span', details).textContent = board.analysis ? '生产明细' : 'B 线班次明细';
  if (!board.analysis) $('[data-act="mb:source:details"]', details).dataset.act = 'mb:source:shifts';
  const detailRows = board.analysis ? filtered : filtered.filter(row => row.产线 === 'B线');
  if (detailRows.length) {
    $('.mb-empty', details).outerHTML = grid(detailRows.map(row => {
      const [total] = MorningBoard.aggregate([row]);
      return {
        生产日期: total.day, 产线: row.产线, 班次: row.班次,
        ...(board.analysis ? { '计划产量（台）': fmt(total.plan) } : {}), 合格入库量: total.actual,
        达成率: total.rate + '%', '缺口（台）': total.gap,
      };
    }));
  }
  const stop = today.find(row => row.停机分钟 > 0 && row.产线 === 'B线');
  const note = stop ? date + 'B 线' + stop.班次 + ' ' + stop.设备编号 + ' 停机 ' + stop.停机分钟 +
    ' 分钟，现有记录不足以判断停机是否导致减产。' : '当前筛选范围内没有 B 线停机记录。';
  charts.insertAdjacentHTML('beforebegin', '<section class="mb-box mb-note" data-section="downtime"><h4>设备停机影响' +
    (stop ? ' · 待核实' : '') + '</h4><p>' + esc(note) + '</p></section>');
  root.insertAdjacentHTML('beforeend', '<section class="mb-box mb-next-action" data-section="action"><h4>下一步行动</h4><p></p></section>');
  const next = $('.mb-next-action p', root);
  if (!latest) {
    next.textContent = '请选择有生产记录的日期和产线，再核对入库情况。';
    return;
  }
  const rates = [...new Set(today.map(row => row.产线))].map(line => {
    const [total] = MorningBoard.aggregate(today.filter(row => row.产线 === line));
    return { line, value: Number(total.rate) };
  });
  const lowest = rates.reduce((a, b) => a.value < b.value ? a : b);
  const below = lowest.value < 98;
  $('p', production).textContent = date + lowest.line.replace('线', ' 线') + '达成率 ' + lowest.value.toFixed(1) +
    '%，' + (below ? '低于晨会目标 ' + (98 - lowest.value).toFixed(1) + ' 个百分点。' :
      rates.length === 1 ? '已达到 98% 的晨会目标。' : '各产线均达到 98% 的晨会目标。');
  echarts.getInstanceByDom($('[data-plot="plan"]', production)).setOption({
    animation: false,
    tooltip: { trigger: 'axis', confine: true, valueFormatter: value => value + '%' },
    grid: { left: 48, right: 12, top: 36, bottom: 44 },
    xAxis: { type: 'category', data: rates.map(r => r.line), axisTick: { show: false }, axisLine: { lineStyle: { color: '#8c8d90' } } },
    yAxis: { type: 'value', max: 120, interval: 30, axisLabel: { formatter: '{value}%' }, splitLine: { lineStyle: { color: '#e9eaed' } } },
    series: [{
      type: 'bar', name: '达成率', barMaxWidth: 52,
      data: rates.map(({ value }) => ({ value, itemStyle: { color: value < 98 ? '#ff7012' : '#20bca1' } })),
      markLine: { silent: true, symbol: 'none', lineStyle: { type: 'dashed', color: '#697381' },
        label: { position: 'insideEndTop', formatter: '目标 98%' }, data: [{ yAxis: 98 }] },
    }],
  }, true);
  next.textContent = below ? '按班次核对计划产量和合格入库量，找出缺口最大的班次。' : '复核入库明细，确认各班次的实际产量。';
  const bLine = today.filter(row => row.产线 === 'B线');
  if (!bLine.length) return;
  echarts.getInstanceByDom($('[data-plot="shifts"]', comparison)).setOption({
    animation: false, grid: { bottom: 44, top: 36 }, yAxis: { splitNumber: 5 },
    xAxis: { axisLabel: { formatter: value => dates.size > 1 ? value.slice(5).replace(' ', '\n') : value.split(' ')[1] } },
  });
  const gaps = MorningBoard.shifts(bLine).map(shift => shift.gap);
  const minGap = Math.min(...gaps);
  const worst = bLine[gaps.indexOf(minGap)];
  const byShift = bLine.map((row, i) => row.班次 + (gaps[i] === 0 ? '刚好达标' :
    (gaps[i] < 0 ? '差 ' : '超出目标 ') + fmt(Math.abs(gaps[i])) + ' 台')).join('，');
  const share = gaps.every(gap => gap < 0) ? '，' + worst.班次 + '占 ' +
    (minGap / gaps.reduce((sum, gap) => sum + gap, 0) * 100).toFixed(1) + '%' : '';
  $('p', comparison).textContent = date + byShift + share + '。';
  if (minGap < 0) next.textContent = '核对 B 线' + worst.班次 + '的分时产量和入库记录，找出缺口出现的时段。';
}

function morningMessage(kind, q, body) {
  const record = Morning.records[kind];
  if (body !== undefined) record.body = body;
  const time = fixedPreview ? record.at : now();
  return {
    kind, q, time, completed: time, type: -1, model: state.model,
    spec: { kind: 'morning', title: q, sql: '' },
  };
}

// Use the standard disclosure for completed turns. Preserve the recording's
// original tool logs for questions that don't have a local set of steps.
function recordedTraceRenderer(root) {
  const expanded = new WeakMap();
  return () => {
    for (const slot of all('.mb-turn .mb-trace:not([data-steps])', root)) {
      const index = Number(slot.closest('.mb-turn').dataset.msg);
      const turn = current?.turns[index];
      if (!turn?.completed || turn.stopped) continue;
      slot.dataset.steps = '';
      turn.duration = Morning.records[turn.kind].seconds;
      if (turn.selectionSteps) {
        slot.innerHTML = trace(turn, index);
      } else {
        const body = $('.mb-body', slot);
        const panel = document.createElement('details');
        panel.className = 'trace';
        panel.innerHTML = `<summary>${svg('chevron-right', 13)}Worked ${turn.duration}s</summary>`;
        body.hidden = false;
        panel.append(body);
        slot.replaceChildren(panel);
      }
      const open = expanded.get(turn) ?? new Set();
      expanded.set(turn, open);
      all('details', slot).forEach((panel, i) => {
        panel.open = open.has(i);
        panel.ontoggle = () => {
          if (panel.isConnected) panel.open ? open.add(i) : open.delete(i);
        };
      });
    }
  };
}

if (planningExample) {
  current = agent.chats[0];
  const { spec } = current.turns[0];
  artifact = newApp(0, spec);
  artifact.chat = current.id;
  agent.apps.unshift(artifact);
  tabs = [artifact.id];
  current.turns.push({
    q: 'Create a Report from this analysis.', spec, type: 0, model: state.model,
    app: artifact.id, version: 0, time: '16:04', duration: 3,
  });

  // Start at the report request while keeping the preceding analysis scrollable.
  const firstRender = new MutationObserver(() => {
    const request = $('.log .builder');
    if (!request) return;
    firstRender.disconnect();
    const log = $('.log');
    const layout = new ResizeObserver(() => {
      if (!log.clientHeight || (fixedPreview && innerWidth <= 970)) return;
      layout.disconnect();
      log.scrollTop = request.getBoundingClientRect().top - log.getBoundingClientRect().top - 12;
      scrollStatus();
    });
    layout.observe(log);
  });
  firstRender.observe($('#root'), { childList: true });
}

if (location.hash === '#report') {
  task = 0;
  if (!loadWorkspace()) state.model = modelNames.indexOf('qwen3.5-plus');
  const analyst = state.agents.find(a => a.name === agentName);
  // Drop only the original demo thread, including in previously saved workspaces.
  const originalQuestion = '各计划期的整车需求量和装配产能相比，哪个时期缺口最大？';
  if (analyst) {
    analyst.chats = analyst.chats.filter(chat => !(
      chat.older && chat.title === originalQuestion && chat.turns.length === 1 &&
      chat.turns[0].q === originalQuestion && chat.turns[0].time === '16:03'
    ));
  }
}

if ((location.hash === '#report' || planningExample) && !state.portfolioChats) {
  const analyst = state.agents.find(a => a.name === agentName);
  const examples = [
    ['需求增加 10%，产能还够吗？', '如果整车需求增加 10%，现有装配产能还能满足需求吗？', '14:32'],
    ['各工厂的整车需求排名', '按工厂统计整车需求量，哪家工厂的需求最高？', '11:06'],
    ['哪些物料库存不足？', '对比物料需求和期初库存，哪些物料库存不足？', '09:15'],
    ['第 68 期各车型的需求量', '第 68 期各车型分别需要生产多少辆？', '17:20', true],
    ['各车型的电池包需求', '哪些车型需要动力电池？一共需要多少个电池包？', '13:48', true],
  ];
  analyst?.chats.unshift(...examples.map(([title, q, time, older = false]) => ({
    id: id(), title, older,
    turns: [{ q, spec: compile(q), type: -1, model: state.model, time }],
  })));
  state.portfolioChats = true;
}
