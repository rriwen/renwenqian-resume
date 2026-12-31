// An offscreen iframe can start at mobile width before its desktop preview is laid out.
// Keep the interactive dialog responsive, including its collapsible navigation.
const fixedPreview = window.frameElement?.closest('[inert]');
if (fixedPreview) collapsed = false;

// The article starts with the demo's original planning question and its generated report.
const planningExample = location.hash === '#workspace';
if (planningExample) {
  // DataPilot saves on every render. Keep this iframe's sample separate from the live demo.
  Object.defineProperty(window, 'localStorage', { value: { getItem: () => null, setItem() {} } });
  agent = seedAgent(agentName, description, true);
  state = {
    agents: [agent], agent: 0, theme: 4, lang: 1, model: modelNames.indexOf('qwen3.5-plus'),
    effort: 1, stress: false, quick: false, side: 254, chatWidth: 420, space: '汽车制造分析样例',
  };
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
