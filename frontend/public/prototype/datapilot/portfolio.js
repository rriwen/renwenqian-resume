// An offscreen iframe can start at mobile width before its desktop preview is laid out.
// Keep the interactive dialog responsive, including its collapsible navigation.
const fixedPreview = window.frameElement?.closest('[inert]');
if (fixedPreview) collapsed = false;

// The article starts with the demo's original planning question and its generated report.
const planningExample = location.hash === '#workspace';
const deliveryScene = /^#morning\/(report|preview|target|changes|history)$/.exec(location.hash)?.[1];
const morningScene = deliveryScene ? 'selection' : /^#morning\/(1|chart|evidence|verification|selection)$/.exec(location.hash)?.[1];
const inputScene = /^#input\/(welcome|follow-up|slash|reference)$/.exec(location.hash)?.[1];
if (planningExample || morningScene || inputScene) {
  // DataPilot saves on every render. Keep this iframe's sample separate from the live demo.
  Object.defineProperty(window, 'localStorage', { value: { getItem: () => null, setItem() {} } });
  agent = seedAgent(agentName, description, true);
  state = {
    agents: [agent], agent: 0, theme: 4, lang: inputScene || ['verification', 'selection'].includes(morningScene) ? 0 : 1, model: planningExample ? modelNames.indexOf('qwen3.5-plus') : 0,
    effort: 1, stress: false, quick: false, side: 254, chatWidth: 420, space: '汽车制造分析样例',
  };
}

// The four input examples share DataPilot's composer, menus and morning replay.
if (inputScene) {
  collapsed = true;
  document.documentElement.dataset.inputGuide = inputScene;
  if (fixedPreview) document.documentElement.dataset.inputPreview = '';
  if (inputScene === 'welcome') {
    dictionary['Ask. Analyze. Build.'][0] = '有什么问题可以帮你';
    const defaultPlaceholder = welcomePlaceholder;
    welcomePlaceholder = () => task < 0 ? '输入问题，或选择下方的示例' : defaultPlaceholder();
    const questions = [
      '昨天冰箱工厂入库了多少台，达标了吗？',
      '昨天的产量缺口主要来自哪条线？',
      '能把每天的产量和缺口做成看板吗？',
    ];
    const taskSuggestions = welcomeSuggestions;
    welcomeSuggestions = () => task < 0
      ? '<div class="questions">' + questions.map((q, i) =>
          btn('mb:example:' + i, svg('arrow-up-right', 15) + esc(q), 'question')).join('') + '</div>'
      : taskSuggestions();
    // Start just the selected question, without seeding the earlier recorded turns.
    const dispatch = Morning.dispatch;
    Morning.dispatch = (cmd, index, el) => cmd === 'example' ? Morning.open(questions[index]) : dispatch(cmd, index, el);
  } else {
    const question = Morning.starters[0];
    const answer = '按晨会冻结版计算，昨天冰箱工厂**未达标**。\n合格入库 **11,640 台**，计划产量 12,000 台，达成率 **97.0%**。\n要达到 98% 的晨会目标，还差 **120 台**。';
    current = { id: id(), title: question, morning: 2, turns: [morningMessage(0, question, answer)] };
    agent.chats = [current];
    showMorningTrace($('#root'), [
      ['按晨会冻结计划核对昨天的合格入库量。', [
        ['database', '查询生产记录', '12 月 8 日，3 条产线，4 条生产记录。'],
        ['chart-column', '计算达成率', '11,640 ÷ 12,000 = 97.0%，晨会达标线为 98%。'],
      ]],
    ]);
    setupInputGuide(inputScene);
  }
}

function setupInputGuide(scene) {
  const suggestion = '哪些产线没有达标，主要差在哪里？';
  const commands = [
    ['智能生成', '创建报告', 0], ['智能生成', '创建看板', 1], ['智能生成', '创建数字大屏', 2],
    ['技能', '生产缺口分析', 'chart-column'], ['技能', '生成晨会看板', 'layout-dashboard'],
    ['技能', '核查异常原因', 'search'], ['MCP', '钉钉 MCP', 'send', '#1987ff'],
  ];
  const references = [
    ['数据', '生产入库明细', 3], ['数据', '生产计划表', 3],
    ['指标', '生产计划达成率', 'gauge', '#e97d21'], ['指标', '生产合格率', 'gauge', '#e97d21'],
    ['知识', '生产指标口径说明', 6], ['知识', '生产晨会业务规则', 6],
  ];
  draft = scene === 'slash' ? '/' : scene === 'reference' ? '对比昨天各产线的 @生产' : '';

  function showOptions(prompt, entries, query = '') {
    const matches = entries.filter(([, label]) => label.toLowerCase().includes(query.toLowerCase()));
    if (!matches.length) return;
    const options = matches.map(([group, label, icon, color], i) => {
      const heading = group !== matches[i - 1]?.[0] ? '<h4>' + esc(group) + '</h4>' : '';
      const artwork = typeof icon === 'number' ? taskIcon(icon, 16) : svg(icon, 16, color);
      return heading + btn('guide:' + i, artwork + clip(label), 'item');
    });
    const composer = prompt.closest('.compose');
    composer.dataset.act = 'inputGuide';
    pop(composer, options.join(''), Math.min(composer.clientWidth, 360), false, true);
    delete composer.dataset.act;
    const menu = $('.pop[data-owner="inputGuide"]');
    if (!menu) return;
    const buttons = all('button', menu);
    buttons[0].classList.add('chosen');
    buttons.forEach((button, i) => {
      button.onclick = event => {
        event.stopPropagation();
        const label = matches[i][1];
        closePop();
        if (entries === references) return askWithRef(label);
        const end = prompt.selectionStart;
        const start = prompt.value.slice(0, end).endsWith('/' + query) ? end - query.length - 1 : end;
        prompt.setRangeText(label + ' ', start, end, 'end');
        focusChat(prompt.value);
      };
    });
  }

  // The last script in the export defines these two handlers just before boot.
  const firstRender = new MutationObserver(() => {
    const prompt = $('#prompt');
    if (!prompt) return;
    firstRender.disconnect();
    skills = (prompt, query) => showOptions(prompt, commands, query);
    refMenu = (prompt, query) => showOptions(prompt, references, query);
    if (!fixedPreview) prompt.focus({ preventScroll: true });
    if (draft) {
      prompt.setSelectionRange(draft.length, draft.length);
      prompt.dispatchEvent(new Event('input', { bubbles: true }));
    } else {
      prompt.placeholder = ' ';
      const hint = document.createElement('button');
      hint.className = 'guide-suggestion';
      hint.innerHTML = '<kbd>Tab</kbd>' + esc(suggestion);
      hint.onclick = () => focusChat(suggestion);
      prompt.after(hint);
    }
  });
  firstRender.observe($('#root'), { childList: true });
  window.addEventListener('resize', () => {
    if ($('.pop[data-owner="inputGuide"]')) $('#prompt').dispatchEvent(new Event('input', { bubbles: true }));
  });
  document.addEventListener('keydown', event => {
    if (event.target.id !== 'prompt' || event.isComposing || event.shiftKey) return;
    if (event.key === 'Tab' && !draft && $('.guide-suggestion')) {
      event.preventDefault();
      focusChat(suggestion);
      return;
    }
    const options = all('.pop[data-owner="inputGuide"] button');
    if (!options.length || !['ArrowUp', 'ArrowDown', 'Enter'].includes(event.key)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const index = options.findIndex(option => option.classList.contains('chosen'));
    if (event.key === 'Enter') return options[index].click();
    const next = (index + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length;
    options[index].classList.remove('chosen');
    options[next].classList.add('chosen');
    options[next].scrollIntoView({ block: 'nearest' });
  }, true);
}

// Start inside a single conversation. Loading the full recording first also
// opens its dashboard and history, which can cover the thread in narrow frames.
if (morningScene) {
  collapsed = true;
  document.documentElement.dataset.morningChat = morningScene;
  if (fixedPreview || window.frameElement?.closest('.datapilot-morning-dashboard')) document.documentElement.dataset.morningPreview = '';

  if (morningScene === 'selection') {
    setupMorningSelection();
  } else if (morningScene === 'verification') {
    // Compare both thresholds under the factory total, in the same answer.
    const [{ plan, actual, target }] = MorningBoard.aggregate(MorningBoard.data);
    const number = value => value.toLocaleString('zh-CN');
    const planGap = number(plan - actual);
    const targetGap = number(target - actual);
    const comparison = `完成计划还差 ${number(plan)} − ${number(actual)} = **${planGap} 台**。` +
      `晨会按计划量的 **98%** 考核，目标为 ${number(plan)} × 98% = ${number(target)} 台。` +
      `距达标还差 ${number(target)} − ${number(actual)} = **${targetGap} 台**。`;
    Morning.records[0].body = Morning.records[0].body
      .replace(/^@total\n.+/m, `@total\n${comparison}`)
      .replace('### 缺口来源', '### 缺口来源\n@target')
      .replace(/^- A线超出计划.+/m, `- A线超出计划 140 台，C线刚好完成计划，抵消后全厂距完成计划还差 **${planGap} 台**。`);
    const turns = (fixedPreview ? [0, 3] : [0, 2, 3]).map(kind => morningMessage(kind, Morning.prompts[kind]));
    current = { id: id(), title: turns[0].q, morning: 2, turns };
    agent.chats = [current];
    const root = $('#root');
    new MutationObserver(recordedTraceRenderer(root)).observe(root, { childList: true, subtree: true });
  } else {
    startMorningExample();
  }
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
  const delivery = deliveryScene && setupMorningDelivery(source, proposal, recommended, day);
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
    if (app.delivery && !delivery.canPublish()) return toast('请先返回当前草稿');
    let content = '<b>' + esc(app.title) + '</b>';
    if (app.selection) {
      const selected = choices.filter(([key]) => app.selection[key]);
      if (!selected.length) return toast('请先选择看板内容');
      const list = selected.map(([key, label]) => '<li>' + esc(label) + (key === 'downtime' ? '（待核实）' : '') + '</li>').join('');
      content += '<ul>' + list + '</ul>';
    }
    if (app.delivery) content += '<p>可见范围 · 冰箱工厂晨会团队</p>';
    modal(app.analysis ? '确认发布分析报告' : app.report ? '确认发布日报' : '确认发布看板', content +
      '<p class="hint">仅在本次演示中生效，不会对外发布。</p>', '确认发布', () => {
      dismiss();
      app.published = true;
      app.draft = false;
      const name = app.analysis || app.report ? app.title : app.title + ' V' + (app.versions.length + 1);
      deliveryNotice(chat, name + ' 已发布，晨会团队可见。');
      render(true);
    });
    $('.dialogFoot [data-act="dismiss"]').textContent = '取消';
  }
  const dispatch = Morning.dispatch;
  Morning.dispatch = (cmd, x, el) => {
    if (delivery && cmd === 'delivery') return delivery.action(x);
    if (delivery && cmd === 'versions' && artifact === source && !source.report) return delivery.action('history');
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
    if (!app?.analysis && !app?.selection) return;
    event.stopImmediatePropagation();
    closePop();
    if (app.published) {
      app.published = false;
      app.draft = true;
      deliveryNotice(chat, app.title + ' 已取消发布。');
      return render(true);
    }
    review(app);
  }, true);

  const ask = Morning.ask;
  Morning.ask = q => {
    if (current !== chat) return ask(q);
    if (delivery && artifact === source) return delivery.ask(q);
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
    if (current === chat) {
      for (const element of all('.mb-turn')) {
        const turn = turns[element.dataset.msg];
        for (const text of turn?.notices ?? []) {
          element.insertAdjacentHTML('beforeend', '<div class="delivery-notice" role="status">' + svg('circle-check', 15) + esc(text) + '</div>');
        }
      }
    }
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
      if (delivery && artifact === source) delivery.draw();
    }
  };
}

function deliveryNotice(chat, text) {
  const last = chat.turns.at(-1);
  if (last) (last.notices ??= []).push(text);
}

// Each entry point opens the same sample at a different point in the review.
function setupMorningDelivery(app, turn, recommended, day) {
  const scene = deliveryScene;
  const report = scene === 'report' || scene === 'preview';
  document.documentElement.dataset.deliveryScene = scene;
  Object.assign(app, {
    analysis: false, report, delivery: true, selection: { ...recommended },
    title: report ? '冰箱工厂生产日报' : '冰箱工厂晨会看板',
    published: !report, draft: report, tables: { plan: false, shifts: false },
    revisionNote: '产线达成率与班次缺口',
  });
  const labels = { plan: '各产线达成率对比', shifts: 'B 线白班与夜班缺口对比' };
  const format = table => table ? '明细表' : '柱状图';
  let target = 'shifts';
  let mode = scene;
  let viewing = null;
  const revisions = () => [...app.versions, app];
  const published = () => revisions().findLastIndex(v => v.published);
  const button = (key, label, primary = false) => control('mb:delivery:' + key, label, '', primary);

  function revise(tables, note) {
    snapshot(app);
    app.tables = { ...tables };
    app.revisionNote = note;
    app.generated = MorningBoard.data.at(-1).生产日期 + ' ' + new Date().toLocaleTimeString('en-GB');
    app.draft = true;
    app.published = false;
    viewing = null;
  }
  function swap() {
    const next = !app.tables[target];
    revise({ ...app.tables, [target]: next }, (target === 'plan' ? '产线达成率' : 'B 线班次缺口') + '改为' + format(next));
  }
  if (scene === 'changes' || scene === 'history') swap();
  if (scene === 'history') {
    app.published = true;
    app.draft = false;
    target = 'plan';
    swap();
    viewing = 0;
  }
  // The conversation records requests and outcomes. All document operations stay in the viewer.
  const chat = current;
  function answer(message, question, body) {
    message.q = question;
    message.selectionBody = body;
    message.selectionSteps = [[question, [
      ['database', '核对数据范围', day + '，冰箱工厂全部产线，按晨会冻结版计划计算。'],
      [report ? 'file-text' : 'chart-column', app.title, body.replaceAll('**', '')],
    ]]];
  }
  function reply(question, body) {
    const message = morningMessage(1, question);
    answer(message, question, body);
    chat.turns.push(message);
    return message;
  }
  if (report) {
    answer(turn, '昨天全厂达标了吗？', '昨天合格入库 **11,640 台**，达成率 **97%**。按晨会 98% 的目标计算，还差 **120 台**。');
    reply('整理成一份生产日报，把缺口和后续要查的事写清楚。',
      '缺口主要来自 **B 线夜班**。日报里列出了白班和夜班的差距，并建议核对夜班的分时产量和入库记录。');
    deliveryNotice(chat, '生产日报已保存为草稿，团队暂不可见。');
  } else {
    answer(turn, '晨会上要看各条产线的达成率，B 线再按班次拆开。',
      'B 线达成率最低，只有 **87.5%**。看板里保留了全厂指标，并单列了 B 线的白班和夜班缺口。');
    if (scene === 'target') {
      reply('夜班的缺口更大，和设备停机有关吗？',
        '夜班距目标差 **280 台**，白班差 **140 台**。夜班有 42 分钟停机记录，还需核对分时产量才能判断原因。');
      refs = [labels.shifts];
      draft = '把这张图改成明细表，其他内容不动。';
    } else {
      reply('把 B 线的班次缺口改成表格，其他内容不动。',
        '已将 **B 线班次缺口** 改成明细表。白班和夜班分别差 **140 台** 和 **280 台**，口径不变。');
      if (scene === 'changes') {
        deliveryNotice(chat, '已保存为 V2 草稿，团队仍在使用 V1。');
      } else {
        deliveryNotice(chat, 'V2 已发布，团队可见。');
        reply('各产线达成率也换成表格。', '已按产线列出达成率和目标值。全厂指标和班次明细保持不变。');
        deliveryNotice(chat, '已保存为 V3 草稿，团队仍在使用 V2。');
      }
    }
  }

  function action(key) {
    if (mode === 'working') return;
    if (key === 'plan' || key === 'shifts') {
      target = key;
      refs = [labels[key]];
      mode = 'target';
      viewing = null;
    } else if (key === 'before' || key === 'after') {
      viewing = key === 'before' ? app.versions.length - 1 : null;
    } else if (key === 'close' || (key === 'history' && mode === 'history')) {
      viewing = null;
      mode = 'board';
    } else if (key === 'history' || key.startsWith('version-')) {
      mode = 'history';
      const index = key === 'history' ? app.versions.length : Number(key.slice(8));
      viewing = app.versions[index] ? index : null;
    } else if (key === 'restore' || key === 'undo') {
      const index = key === 'undo' ? app.versions.length - 1 : viewing;
      if (index == null || !app.versions[index]) return;
      const note = key === 'undo' ? '已撤销上次修改' : '已恢复 V' + (index + 1) + ' 的布局';
      revise(app.versions[index].tables, note);
      mode = 'board';
      deliveryNotice(chat, note + '，已保存为 V' + revisions().length + ' 草稿。' + teamStatus());
      return render(true);
    }
    render();
  }

  function teamStatus() {
    const index = published();
    return index < 0 ? '暂未发布。' : '团队正在使用 V' + (index + 1) + '。';
  }

  function ask(q) {
    if (mode === 'working') return toast('正在修改图表，请稍候');
    const reference = Object.keys(labels).find(key => refs.includes(labels[key]));
    const object = /各产线|产线达成率/.test(q) ? 'plan' : /班次|夜班|白班/.test(q) ? 'shifts' : reference;
    refs = [];
    draft = '';
    if (/版本|发布|回滚|恢复|撤销/.test(q)) {
      reply(q, app.published ? '当前版本已发布，晨会团队可见。' :
        (report ? '日报已保存为草稿，尚未发布。' : '当前草稿为 V' + revisions().length + '。' + teamStatus()));
      return render(true);
    }
    const wantsChange = /改为|换成|改成|改回|切换成|改一下/.test(q);
    if (report || !wantsChange || !object || viewing !== null) {
      const summary = all('.mb-chartbox p').map(el => el.textContent);
      const result = summary[object === 'shifts' ? 1 : 0] || '当前筛选范围内没有相应的生产记录。';
      const response = wantsChange && viewing !== null ? '当前正在预览历史版本。退出预览后才能修改草稿。' :
        wantsChange && !object ? '想修改哪张图？请选中要修改的图表，或告诉我图表名称。' :
        /停机/.test(q) ? '有停机记录，但还不能据此判断减产原因。需要对照停机时段的生产记录。' :
        result + (report ? '' : '看板未修改。');
      reply(q, response);
      return render(true);
    }
    target = object;
    const table = /表格|明细表|数据表/.test(q) ? true : /柱状图|图表/.test(q) ? false : null;
    if (table === null || table === app.tables[target]) {
      reply(q, table === null ? '想把「' + labels[target] + '」改成柱状图还是明细表？' :
        '「' + labels[target] + '」已经是' + format(table) + '，看板未修改。');
      return render(true);
    }
    mode = 'working';
    const message = reply(q, '正在把「' + labels[target] + '」改为' + format(table) + '…');
    render(true);
    setTimeout(() => {
      swap();
      mode = 'changes';
      answer(message, q, '已将 **' + labels[target] + '** 改为' + format(table) + '。其他图表、筛选条件和计算口径保持不变。');
      deliveryNotice(chat, '已保存为 V' + revisions().length + ' 草稿。' + teamStatus());
      if (current === chat) render(true);
    }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 250 : 950);
  }

  function historyPanel() {
    const current = app.versions.length;
    const team = published();
    const versions = revisions().map((v, i) =>
      '<button type="button" class="delivery-version" data-act="mb:delivery:version-' + i + '" aria-pressed="' + (i === (viewing ?? current)) + '">' +
      '<span>V' + (i + 1) + '</span><span>' + esc(v.revisionNote) + '</span><small>' +
      (i === team ? '使用中' : i === current ? '草稿' : '历史') + '</small></button>').reverse();
    return '<aside class="delivery-history" aria-label="版本历史"><div class="row">' + svg('history', 16) +
      '<strong class="grow">版本历史</strong>' + icon('mb:delivery:close', 'x', '关闭版本历史') + '</div>' +
      versions.join('') + (viewing === null ? '' : '<p>仅恢复图表布局，保留当前数据和筛选条件。</p>' +
      '<div class="row">' + button('close', '退出预览') + button('restore', '恢复为草稿', true) + '</div>') + '</aside>';
  }

  function comparison() {
    return '<div class="delivery-compare"><span>' + esc(app.revisionNote) + '</span>' +
      [['before', '修改前'], ['after', '修改后']].map(([key, label]) =>
        '<button type="button" data-act="mb:delivery:' + key + '" aria-pressed="' + ((key === 'after') === (viewing === null)) + '">' +
        label + '</button>').join('') + (app.published ? '' : icon('mb:delivery:undo', 'undo-2', '撤销修改')) + '</div>';
  }
  function draw() {
    const root = $('.appscroll .mb-dash');
    const version = app.versions[viewing] ?? app;
    if (report) showDailyReport(root);
    else {
      for (const plot of all('.mb-chartbox .mb-graph', root)) {
        const key = plot.dataset.plot;
        const box = plot.closest('.mb-chartbox');
        if (version.tables[key]) showChartTable(plot, key);
        if (mode !== 'history' && target === key) box.classList.add('delivery-selected');
        if (mode !== 'history') {
          $('h4', box).insertAdjacentHTML('beforeend',
            btn('mb:delivery:' + key, svg('message-square-plus', 15), 'icon mini delivery-reference', '引用' + labels[key]));
          box.onclick = event => {
            if (!event.target.closest('button')) action(key);
          };
        }
      }
    }
    if (!canPublish()) {
      const publish = $('[data-act="mb:review"]');
      publish.disabled = true;
      publish.textContent = viewing !== null ? '预览 V' + (viewing + 1) : '修改中';
    }
    if (mode === 'history') $('.appview').insertAdjacentHTML('beforeend', historyPanel());
    if (mode === 'changes') $('.mb-charts', root).insertAdjacentHTML('beforebegin', comparison());
  }
  function canPublish() {
    return viewing === null && mode !== 'working';
  }
  return { action, draw, ask, canPublish };
}

function showChartTable(plot, key) {
  const option = echarts.getInstanceByDom(plot).getOption();
  const rows = option.xAxis[0].data.map((label, index) => {
    const value = option.series[0].data[index];
    return key === 'plan' ? { 产线: label, 达成率: value.value + '%', 目标: '98%' } :
      { 班次: label, '距目标（台）': fmt(value) };
  });
  plot.hidden = true;
  plot.insertAdjacentHTML('afterend', '<div class="delivery-table">' + grid(rows) + '</div>');
}

function showDailyReport(root) {
  root.classList.add('delivery-report');
  const metrics = $('.metrics', root);
  const overview = $('.mb-next-action', root);
  if (!metrics) return;
  const [plan, actual, rate, gap] = all('.kvalue', metrics).map(el => el.firstChild.textContent.trim());
  const delta = Number(gap.replaceAll(',', ''));
  const verdict = delta < 0 ? '距目标还差 ' + fmt(-delta) + ' 台' : delta ? '超出目标 ' + gap + ' 台' : '刚好达标';
  metrics.insertAdjacentHTML('beforebegin', '<p class="delivery-conclusion">计划生产 ' + plan + ' 台，合格入库 <strong>' +
    actual + ' 台</strong>，达成率 <strong>' + rate + '%</strong>，' + verdict + '。</p>');
  metrics.remove();
  $('.mb-charts', root).after(overview);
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

function startMorningExample() {
  const root = $('#root');
  const startReplay = Morning.ask;
  const factory = Morning.starters[0];
  let latest;
  const plans = ['晨会冻结版', '当日调整版'];
  if (morningScene === 'chart') {
    latest = morningMessage(2, '对比一下各产线的达成率。', '**B 线**达成率 **87.5%**，低于目标 **10.5 个百分点**。A、C 线均达标。');
    showMorningTrace(root, [
      ['合并 B 线白班和夜班的产量，再按冻结计划计算各产线的达成率。', [
        ['database', '按产线汇总', '合并 B 线白班和夜班的产量，将 4 条记录汇总为 3 条产线。'],
        ['chart-column', '计算达成率', '合格入库量 ÷ 晨会冻结计划产量。达标线为 98%。'],
      ]],
    ]);
    addMorningChart(root);
  } else if (morningScene === 'evidence') {
    latest = morningMessage(1, '按当日调整版判断。', '合格入库 **11,640 台**，缺少调整版计划量，暂时无法判断是否达标。\n请补充 **12 月 8 日调整后的计划产量（台）**，我再核算。');
    showMorningTrace(root, [
      ['核对 12 月 8 日的入库记录，查找当天调整后的计划产量。', [
        ['database', '核对生产记录', '12 月 8 日，冰箱工厂合格入库 11,640 台。'],
        ['search', '查询当日调整版', '未查到调整后的计划产量。冻结版计划为 12,000 台，不能代替调整版。'],
      ]],
    ]);
    enablePlanReplies(plans, true);
  } else {
    latest = morningMessage(0, factory, '昨天合格入库 **11,640 台**，晨会达标线是 **98%**。若计划量有调整，达标结论可能不同。按哪版计划判断是否达标？');
    showMorningTrace(root, [
      ['先查冰箱工厂 12 月 8 日的生产记录，汇总各产线、各班次的合格入库量。', [
        ['file-text', '读取知识', 'Manufacturing Planning Playbook'],
        ['terminal', '运行 Python', '合计 4 条生产记录的合格入库量：4,140 + 1,820 + 1,680 + 4,000 = 11,640 台。'],
      ]],
      ['再查晨会考核规则，核对达成率的计算公式和达标线。', [
        ['wrench', '读取业务语义', '达成率 = 合格入库量 ÷ 计划产量。晨会达标线为 98%。'],
      ]],
      ['最后核对两版计划的用途。晨会考核用冻结版，生产调度用当日调整版。', [
        ['wrench', '读取业务语义', '晨会考核使用冻结版，生产调度使用当日调整版。'],
      ]],
    ]);
    addPlanChoices(root, plans);
    enablePlanReplies(plans, false);
  }

  current = { id: id(), title: latest.q, morning: 2, turns: fixedPreview ? [latest] : [] };
  agent.chats = [current];
  if (!fixedPreview) {
    const firstRender = new MutationObserver(() => {
      firstRender.disconnect();
      Morning.prompts[latest.kind] = latest.q;
      startReplay(latest.q);
      // The first starter normally includes a CSV attachment in its bubble.
      if (current.turns.at(-1)?.q === Morning.first) {
        current.turns.at(-1).q = latest.q;
        render();
      }
    });
    firstRender.observe(root, { childList: true });
  }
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

// The export contains frozen production plans only. For a dispatch plan the
// user must supply the adjusted quantity before a verdict can be calculated.
function enablePlanReplies(choices, awaitingQuantity) {
  const day = MorningBoard.aggregate(MorningBoard.data)[0];
  const number = n => n.toLocaleString('zh-CN');
  const ask = Morning.ask;
  function reply(q, body) {
    current.turns.push(morningMessage(current.turns.at(-1).kind + 1, q, body));
    draft = '';
    render(true);
    $('#prompt')?.focus({ preventScroll: true });
  }
  Morning.ask = q => {
    const first = morningScene === '1' && current.turns.length === 1;
    if (!first && !awaitingQuantity) return ask(q);
    const adjusted = /调整|调度/.test(q);
    const frozen = /冻结|晨会|考核/.test(q);
    if (first && !adjusted && !frozen) return toast('请选择晨会冻结版或当日调整版');
    const amount = q.match(/(?:^|[^\d.,，+\-])([1-9]\d*|[1-9]\d{0,2}(?:[,，]\d{3})+)\s*台?[。！]?$/);
    const quantity = amount ? Number(amount[1].replace(/[,，]/g, '')) : NaN;
    const useAdjusted = adjusted || (awaitingQuantity && !frozen);
    if (useAdjusted && (!Number.isSafeInteger(quantity) || quantity <= 0)) {
      if (awaitingQuantity) return toast('请输入调整后的计划台数');
      awaitingQuantity = true;
      return reply(q, '已选**当日调整版**。目前只有冻结版的计划量，请补充当天调整后的计划台数。');
    }
    awaitingQuantity = false;
    const plan = useAdjusted ? quantity : day.plan;
    const target = Math.ceil(plan * 98 / 100);
    const gap = day.actual - target;
    const verdict = gap < 0 ? '未达标' : '已达标';
    const difference = gap < 0 ? '还差 ' + number(-gap) + ' 台' : gap ? '超出目标 ' + number(gap) + ' 台' : '刚好达标';
    reply(q, `按${choices[useAdjusted ? 1 : 0]}计算，昨天冰箱工厂**${verdict}**。
合格入库 ${number(day.actual)} 台，计划 ${number(plan)} 台，达成率 **${(day.actual * 100 / plan).toFixed(1)}%**。
按 98% 的达标线，目标是 ${number(target)} 台，**${difference}**。`);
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

// Use DataPilot's standard trace and tool detail dialog for this recorded turn.
// Both look up the same steps, including when a tool is opened after a reply.
function showMorningTrace(root, steps) {
  const defaultSteps = turnSteps;
  turnSteps = turn => turn === current?.turns[0] ? steps : defaultSteps(turn);
  const disclosure = new Map();
  const observer = new MutationObserver(() => {
    const slot = $('.mb-turn[data-msg="0"] .mb-trace:not([data-steps])', root);
    if (!slot) return;
    slot.dataset.steps = '';
    const turn = current.turns[0];
    turn.duration = Morning.records[turn.kind].seconds;
    // The morning player advances in recorded seconds, the standard trace in stages.
    if (run?.turn === turn) {
      run.started = Date.now() - run.seconds * 1000;
      run.stage = Math.floor(run.seconds * steps.length / turn.duration);
    }
    slot.innerHTML = trace(turn, 0);
    all('details', slot).forEach((panel, i) => {
      panel.open = disclosure.get(i) ?? (i === 0);
      panel.ontoggle = () => {
        if (panel.isConnected) disclosure.set(i, panel.open);
      };
    });
  });
  observer.observe(root, { childList: true, subtree: true });
}

function addPlanChoices(root, choices) {
  const onRender = new MutationObserver(() => {
    const answer = $('.mb-turn:only-child > .actions:not(.askActs)');
    if (!answer || current.turns[0].stopped) return;
    const suggestions = document.createElement('div');
    suggestions.className = 'questions';
    choices.forEach((name, i) => {
      const q = '按' + name + '判断';
      suggestions.insertAdjacentHTML('beforeend',
        btn('planReply:' + i, svg('arrow-up-right', 15) + q + (i ? '（生产调度）' : '（晨会考核）'), 'question'));
      suggestions.lastElementChild.onclick = event => {
        event.stopPropagation();
        Morning.ask(q + '。');
      };
    });
    answer.before(suggestions);
  });
  onRender.observe(root, { childList: true });
}

// Use the same per-line totals for the chart and the detail table. In
// particular, B's two shifts count as one production line.
function addMorningChart(root) {
  const day = MorningBoard.data[0].生产日期;
  const records = MorningBoard.select({ from: day, to: day });
  const lines = [...new Set(records.map(row => row.产线))].map(name => {
    const [total] = MorningBoard.aggregate(records.filter(row => row.产线 === name));
    return { name, rate: Number(total.rate), pass: total.actual >= total.target };
  });
  const modes = [['柱状图', 'chart-column'], ['折线图', 'chart-line'], ['表格', 'table-2']];
  let mode = 0;
  const onRender = new MutationObserver(() => {
    const answer = $('.mb-turn[data-msg="0"] > .actions:not(.askActs)');
    if (!answer || current.turns[0].stopped) return;
    const card = document.createElement('section');
    card.className = 'result morning-rates';
    card.innerHTML = `<div class="row between">
      <b>各产线计划达成率</b>
      <details class="chart-type-dropdown">
        <summary class="icon" aria-label="切换图表类型">${svg(modes[mode][1], 16)}</summary>
        <div class="rate-menu">${modes.map(([label, symbol], i) =>
          btn('rateType:' + i, svg(symbol, 15) + label, 'item', '', 'aria-pressed="' + (i === mode) + '"')
        ).join('')}</div>
      </details>
    </div>`;
    answer.before(card);
    const menu = $('details', card);
    if (fixedPreview) menu.open = true;
    menu.onfocusout = event => {
      if (!menu.contains(event.relatedTarget)) menu.open = false;
    };
    menu.onkeydown = event => {
      if (event.key === 'Escape' && menu.open) {
        event.preventDefault();
        menu.open = false;
        $('summary', menu).focus();
      }
    };
    all('button', menu).forEach((button, index) => {
      button.onclick = event => {
        event.stopPropagation();
        mode = index;
        render();
        queueMicrotask(() => $('.chart-type-dropdown summary')?.focus({ preventScroll: true }));
      };
    });
    if (mode === 2) {
      card.insertAdjacentHTML('beforeend', grid(lines.map(line => ({
        产线: line.name, 计划达成率: line.rate + '%', 判定: line.pass ? '达标' : '未达标',
      }))));
      return;
    }
    card.insertAdjacentHTML('beforeend', '<div class="rate-key"><span>达标</span><span>未达标</span></div><div class="plot"></div>');
    const plot = $('.plot', card);
    const graph = echarts.init(plot, null, { renderer: 'svg' });
    charts.push(graph);
    ro.observe(plot);
    graph.setOption({
      animationDuration: fixedPreview ? 0 : 300,
      tooltip: { trigger: 'axis', confine: true, valueFormatter: value => value + '%' },
      grid: { left: 44, right: 38, top: fixedPreview ? 29 : 19, bottom: 29 },
      xAxis: { type: 'category', data: lines.map(line => line.name), axisTick: { show: false } },
      yAxis: { type: 'value', max: 120, interval: 30, axisLabel: { formatter: '{value}%' }, splitLine: { lineStyle: { type: 'dashed' } } },
      series: [{
        name: '计划达成率', type: mode === 0 ? 'bar' : 'line', color: '#20bca1', barMaxWidth: 44,
        symbolSize: 9, symbol: 'circle',
        data: lines.map(line => ({ value: line.rate, itemStyle: { color: line.pass ? '#20bca1' : '#ff7012' } })),
        markLine: { symbol: 'none', silent: true, data: [{ yAxis: 98 }], lineStyle: { color: '#687588' }, label: { formatter: '98%' } },
      }],
    });
  });
  onRender.observe(root, { childList: true });
}

if (planningExample) {
  current = agent.chats[0];
  const { spec } = current.turns[0];
  artifact = newApp(0, spec);
  artifact.chat = current.id;
  agent.apps.unshift(artifact);
  tabs = [artifact.id];
  const reportId = artifact.id;
  const reportTime = '16:04';
  const reportDate = new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' });
  current.turns.push({
    q: 'Create a Report from this analysis.', spec, type: 0, model: state.model,
    app: reportId, version: 0, time: reportTime, duration: 3,
  });

  // The export rebuilds the toolbar on every render, including scenario changes.
  new MutationObserver(() => {
    if (artifact?.id !== reportId) return;
    const stamp = $('.viewerActions .generated');
    if (!stamp) return;
    stamp.classList.add('planning-generated');
    const label = document.createElement('span');
    label.textContent = '生成于 ';
    stamp.replaceChildren(label, reportDate + ' · ' + reportTime);
    stamp.title = stamp.textContent;
  }).observe($('#root'), { childList: true });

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
