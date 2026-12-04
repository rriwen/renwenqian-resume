import { productionMorningScenario as scenario } from '../../src/data/projects/dataPilotScenario';

// Portfolio scenario is the content source; this controller never queries a service.
export function createConversation({ mode = 'morning', onArtifact }) {
  const root = document.createElement('div');
  root.className = 'scenario-flow';
  let stage = mode === 'verify' ? 'timeout' : 'clarify';
  let choices;
  const add = (tag, text, className = '') => {
    const node = document.createElement(tag); node.className = className; node.textContent = text; root.append(node); return node;
  };
  const actions = entries => {
    choices = add('div', '', 'scenario-actions');
    entries.forEach(([label, next]) => { const button = document.createElement('button'); button.type = 'button'; button.textContent = label; button.onclick = () => advance(next, label); choices.append(button); });
  };
  const evidence = (title, text) => {
    const details = add('details', '', 'scenario-evidence');
    const summary = document.createElement('summary'); summary.textContent = title;
    const body = document.createElement('p'); body.textContent = text; details.append(summary, body);
  };
  const metrics = index => {
    const list = add('dl', '', 'scenario-metrics');
    scenario.steps[index].metrics.forEach(item => { const row = document.createElement('div'); const label = document.createElement('dt'); label.textContent = item.label; const value = document.createElement('dd'); value.textContent = item.value; const detail = document.createElement('small'); detail.textContent = item.detail; row.append(label, value, detail); list.append(row); });
  };
  const show = () => {
    add('div', {clarify:'01 · 确认口径',result:'查询完成 · 示例结果',breakdown:'02 · 沿用条件，拆分产线',timeout:'03 · 查询未完成',verified:'核查完成 · 保留待确认项',draft:'04 · 已生成应用草稿',edit:'05 · 确认修改范围',applied:'草稿已更新'}[stage], 'scenario-status');
    switch(stage) {
      case 'clarify':
        add('p', '你指的是产量达成率，还是工单完工率？本次先按本厂、昨天的生产日期分析。');
        actions([['按合格入库 / 冻结计划，目标 98%', 'result']]); break;
      case 'result':
        add('p', '按合格入库台数 ÷ 冻结版计划台数，昨日产量达成率为 94.2%，未达到 98% 晨会目标。'); metrics(0);
        evidence('查看口径与依据', '场景示例：生产计划 10,000 台，合格入库 9,420 台。目标缺口 9,800 − 9,420 = 380 台；计划缺口 10,000 − 9,420 = 580 台。来源为场景设定的生产计划与 MES 报工，未查询真实数据。');
        actions([['按产线和班次拆开看', 'breakdown']]); break;
      case 'breakdown':
        add('p', '继续沿用本厂、昨日、合格入库 / 冻结计划口径，只改变拆分维度。B 线占全厂计划缺口约 74%，其中夜班缺口为 260 台。'); metrics(1);
        actions([['是不是设备停机造成的？', 'timeout'], ['生成生产晨会看板', 'draft']]); break;
      case 'timeout':
        add('p', 'B 线夜班少产 260 台已核实，但设备停机记录查询超时。原因尚未核实，不能将超时解释为没有停机。');
        evidence('查看执行记录 · 只读回放', '① 生产计划与 MES 报工：完成。② 设备停机日志：查询超时。建议缩小到 B 线夜班后重试；展开回放不会重新执行查询。以上为本地模拟执行记录。');
        actions([['缩小到 B 线夜班，重试', 'verified']]); break;
      case 'verified':
        add('p', '缩小范围后查到 48 分钟停机，与产量下降时段重合。可以优先请设备组核对，但仍不能把全部 260 台缺口归因于停机。');
        evidence('查看依据与待核实项', '已知：夜班缺口 260 台；一条 48 分钟停机记录。待核实：工单报工时间与停机明细是否对应，以及节拍、物料等其他影响。时间重合不等于因果关系。');
        actions([['生成生产晨会看板', 'draft']]); break;
      case 'draft':
        onArtifact(false);
        add('p', '已在中间打开《冰箱工厂生产晨会看板》草稿，保留达成率、目标缺口、产线与班次拆分。日期和产线作为筛选参数；当前展示为示例快照。');
        evidence('查看生成范围', '固定口径：合格入库 / 冻结版计划，晨会目标 98%。可变参数：日期、产线。停机仅作为待核实线索。草稿仅在当前页面演示，尚未发布，也未设置自动更新。');
        actions([['只把第二张图改成按班次', 'edit']]); break;
      case 'edit':
        add('p', '将“产线缺口”视图改为“B 线班次缺口”，只影响第二个分析视图。全局日期、产线筛选和指标口径保持不变。是否应用到草稿？');
        actions([['确认修改草稿', 'applied'], ['取消，保留当前草稿', 'cancel']]); break;
      case 'applied':
        onArtifact(true); add('p', '第二个分析视图已改为 B 线班次缺口，草稿尚未保存。请在中间核对后保存；本演示不会发布给其他使用者。');
        actions([['继续核查生产缺口', 'breakdown']]); break;
    }
  };
  function advance(next, text) {
    choices?.remove(); add('div', text, 'user-message');
    if(next === 'cancel') { stage = 'draft'; add('p', '已取消修改，原草稿保持不变。'); actions([['只把第二张图改成按班次', 'edit']]); }
    else { stage = next; show(); }
    root.dispatchEvent(new CustomEvent('conversation-update', { bubbles: true }));
  }
  add('p', '生产晨会 · 作品集场景模拟，数字为示例数据', 'scenario-note');
  add('div', mode === 'verify' ? scenario.steps[2].messages[0].text : scenario.steps[0].messages[0].text, 'user-message');
  show();
  return { root, submit(text) {
    let next;
    if (/取消/.test(text) && stage === 'edit') next = 'cancel';
    else if (/确认/.test(text) && stage === 'edit') next = 'applied';
    else if (/改|修改/.test(text) && /班次|第二/.test(text)) {
      if (!['draft','edit','applied'].includes(stage)) { add('div', text, 'user-message'); add('p', '先生成生产晨会看板草稿，再指定需要修改的视图。'); return; }
      next = 'edit';
    }
    else if (/生成|做成|看板/.test(text)) next = stage === 'clarify' ? 'clarify' : 'draft';
    else if (/重试|缩小/.test(text)) next = 'verified';
    else if (/停机|原因/.test(text)) next = 'timeout';
    else if (/产线|班次|缺口|B\s*线/.test(text)) next = stage === 'clarify' ? 'clarify' : 'breakdown';
    else if (/98|冻结|入库|产量达成/.test(text)) next = 'result';
    if(next) advance(next, text);
    else { add('div', text, 'user-message'); add('p', '当前为生产晨会场景演示。你可以确认产量口径、按产线追问、核查停机原因，或生成看板；点击上方建议继续。'); }
  }};
}
