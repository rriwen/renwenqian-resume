import { ICONS } from './icons.js';
import { DataAgentChart } from '../../src/components/dataagent-prototype/DataAgentChart';

// Local design demonstrations, never requests to a model or production database.
export const reportDemoViews = ['document','summary','selection','overview','composition','scope','preview','filters','publish','target','followup','impact','progress','compare','draft'];
const scenarios = {
 document: ['生产日报','汇总生产结果、产线差异与计算依据。'],
 summary: ['把刚才的分析整理成生产日报。','我整理了三项可纳入报告的结果，请确认需要保留的内容。'],
 selection: ['只保留达成率与产线对比。','已选内容会用于生成报告，其他探索结果仍保留在对话中。'],
 overview: ['先让我看到昨天生产情况的重点。','报告先呈现结论和关键指标，再展开产线对比与分析依据。'],
 composition: ['把图表和解释放在一起。','每张图表紧跟对应解读，按生产概况、产线差异、明细依据组织。'],
 scope: ['这份报告使用什么口径？','固定计算规则保持可查，日期与产线作为可变条件。'],
 preview: ['预览一下准备分享的报告。','这是待核查草稿。先检查内容、口径和筛选条件，再发布。'],
 filters: ['换一天看看，数字和解释一起更新。','切换生产日期后，指标、图表和摘要使用同一日的数据。'],
 publish: ['报告核对好了，发布给团队。','请确认报告内容与可见范围。本次发布仅为本地演示。'],
 target: ['把这张产线对比图改成折线图。','已定位到「各产线计划达成率」，只调整这张图的展示方式。'],
 followup: ['为什么 B 线没有达标？','这是继续分析，结果只出现在对话中，已有报告保持不变。'],
 impact: ['把这张图按周汇总，其他内容不动。','修改仅影响选中的趋势图，顶部指标卡和全局筛选条件保持不变。'],
 progress: ['将产线对比图切换成折线图。','正在修改指定图表，完成后先进入草稿。'],
 compare: ['让我核对这次修改。','已将柱状图改为折线图。统计数据与计算口径保持不变。'],
 draft: ['这个改动团队现在能看到吗？','当前改动仍在草稿中，团队继续查看已发布版本。确认后再发布。'],
};
function createFollowupConversation(root, day) {
 const line = day.lines.find(item => item.name.startsWith('B')) ?? day.lines[1];
 const index = Math.max(0, day.lines.indexOf(line));
 const dayOutput = Math.round(line.output * [0.54, 0.52, 0.55, 0.53][index % 4]);
 const nightOutput = line.output - dayOutput;
 root.classList.add('report-followup-demo');
 root.setAttribute('aria-label', '追问 B 产线班次产量');
 root.innerHTML = `<div class="user-message">B 产线哪个班次产量更低？</div>
<details class="thinking"><summary><span>处理完成</span><span class="execution-duration">· 耗时 18 秒</span><span class="execution-chevron">${ICONS.CaretRight}</span></summary>
<p>按白班、夜班汇总 B 产线实际产量。白班为 08:00–20:00，夜班为 20:00–次日 08:00。</p>
<div class="tool tool-call"><span>${ICONS.ChartBar}</span><span class="tool-name">查询产量</span><span class="tool-detail">B 产线 · 白班 / 夜班</span></div></details>
<p class="report-followup-answer">夜班产量更低。我按日报中的生产日期，汇总了 B 产线白班（08:00–20:00）和夜班（20:00–次日 08:00）的实际产量。</p>
<article class="report-followup-chart"><h3>B 产线各班次产量</h3><div class="report-demo-chart"></div></article>
<p class="report-followup-answer">白班产量为 <strong>${dayOutput.toLocaleString()} 台</strong>，夜班为 <strong>${nightOutput.toLocaleString()} 台</strong>，夜班少 <strong>${(dayOutput - nightOutput).toLocaleString()} 台</strong>。</p>
<p class="report-followup-answer">如果要判断哪个班次拖低了达成率，可以接着核对各班的计划产量和合格产量，分别计算达成率。</p>`;
 const host = root.querySelector('.report-demo-chart');
 requestAnimationFrame(() => {
  if (!host?.isConnected) return;
  const max = Math.ceil(Math.max(dayOutput, nightOutput) / 200) * 200;
  const instance = new DataAgentChart(host, { name: '实际产量', values: [dayOutput, nightOutput], labels: ['白班', '夜班'], colorToken: '--chart-sales', max, unit: '台', type: 'bar' });
  window.addEventListener('pagehide', () => instance.dispose(), { once: true });
 });
 return root;
}
export function createReportDemo(mode, day, dates, getDay) {
 const root=document.createElement('section'); root.className='report-demo';root.setAttribute('aria-label','报告与修改 · 本地交互演示');
 if (mode === 'followup') return createFollowupConversation(root, day);
 const [question,answer]=scenarios[mode];
 root.innerHTML=`<div class="user-message">${question}</div><p>${answer}</p><div class="report-demo-surface"></div><p class="report-demo-feedback" aria-live="polite"></p>`;
 const surface=root.querySelector('.report-demo-surface');const feedback=root.querySelector('.report-demo-feedback');
 const button=(label,action,primary=false)=>{const el=document.createElement('button');el.type='button';el.textContent=label;el.className=primary?'report-demo-primary':'';el.onclick=action;return el;};
 const heading=(title,tag='草稿态')=>{const el=document.createElement('header');el.innerHTML=`<strong>${title}</strong><span>${tag}</span>`;surface.append(el);};
 const note=text=>{const p=document.createElement('p');p.textContent=text;surface.append(p);};
 const chart=(current=day,type='bar')=>{const host=document.createElement('div');host.className='report-demo-chart';surface.append(host);requestAnimationFrame(()=>{if(!host.isConnected)return;const instance=new DataAgentChart(host,{name:'计划达成率',values:current.lines.map(x=>Number(x.rate.toFixed(1))),labels:current.lines.map(x=>x.name.replace(' 产线','')),colorToken:'--chart-share',max:110,unit:'%',type,target:98});window.addEventListener('pagehide',()=>instance.dispose(),{once:true});});return host;};
 const metrics=current=>{const el=document.createElement('div');el.className='report-demo-metrics';const rate=(current.qualified/current.planned*100).toFixed(1);el.innerHTML=`<div><span>计划达成率</span><strong>${rate}<small>%</small></strong></div><div><span>合格产量 / 台</span><strong>${current.qualified.toLocaleString('zh-CN')}</strong></div>`;surface.append(el);};
 const report=current=>{heading('冰箱工厂 · 生产日报');metrics(current);const below=current.lines.filter(x=>x.rate<98);note(`本日 ${below.length} 条产线未达到 98% 目标线，需优先核查 ${below.map(x=>x.name).join('、')}。`);chart(current);};
 if(mode==='document'){
  root.classList.add('report-document-demo');
  heading('冰箱工厂 · 生产日报', '报告预览');
  note('生产日期：2026-12-03 ｜ 数据更新：08:00 ｜ 晨会冻结版计划');
  metrics(day);
  const summary=document.createElement('div');summary.className='report-document-summary';summary.innerHTML='<strong>核心结论</strong><p>全厂计划达成率未达到 98% 目标线。B、D、F 产线低于目标，应优先核查对应班次的生产缺口。原因仍需结合设备日志与质量记录验证。</p>';surface.append(summary);
  chart(day);
  note('图表解读：E 线高于目标，F 线差距最大。图中使用相同生产日期与冻结版计划，避免跨口径比较。');
  const details=document.createElement('div');details.className='report-document-evidence';details.innerHTML='<section><strong>计算口径</strong><p>计划达成率 = 合格产量 ÷ 冻结版计划 × 100%<br>达标线：98%；固定生产日，不随阅读日期变化。</p></section><section><strong>来源与核查</strong><p>生产入库记录、晨会冻结版计划<br>已确认：产量与达成率；待核实：未达标原因。</p></section>';surface.append(details);
 } else if(mode==='summary' ||mode==='selection'){
  heading(mode==='summary'?'建议纳入的分析结果':'选择报告内容','待确认');
  ['工厂计划达成率','各产线达成率对比','B 线夜班停机线索'].forEach((label,index)=>{const row=document.createElement('label');row.className='report-demo-choice';row.innerHTML=`<input type="checkbox" ${index<2?'checked':''}><span><strong>${label}</strong><small>${index===2?'待核实解释 · 默认不纳入报告':'已核查结果 · 沿用本轮日期与口径'}</small></span>`;surface.append(row);});
  surface.append(button('确认并生成报告',()=>{const count=surface.querySelectorAll('input:checked').length;feedback.textContent=count?`已确认 ${count} 项内容，报告草稿已生成。`:'请至少选择一项分析结果。';},true));
 } else if(['overview','composition','preview','filters'].includes(mode)){
  if(mode==='filters'){const label=document.createElement('label');label.className='report-demo-filter';label.textContent='生产日期 ';const select=document.createElement('select');dates.forEach(date=>select.add(new Option(date,date)));select.value=dates.at(-1);label.append(select);surface.append(label);const body=document.createElement('div');surface.append(body);const render=()=>{surface.querySelectorAll(':scope > :not(label)').forEach(el=>el.remove());report(getDay(select.value));feedback.textContent=`已同步更新 ${select.value} 的指标、图表与解读。`;};select.onchange=render;render();}
  else {report(day);if(mode==='preview')surface.append(button('已核查，进入发布',()=>{feedback.textContent='核查完成，可在发布环节确认共享范围。';},true));}
 } else if(mode==='scope'){
  heading('统计口径与数据范围','可核查');surface.innerHTML+=`<dl><dt>计算规则</dt><dd>合格产量 ÷ 晨会冻结版计划 × 100%</dd><dt>目标线</dt><dd>98% · 固定口径</dd><dt>统计范围</dt><dd>所选生产日、当前可见产线</dd><dt>数据来源</dt><dd>生产入库记录、冻结版生产计划</dd></dl>`;surface.append(button('展开计算依据',()=>{feedback.textContent=`合格产量 ${day.qualified.toLocaleString('zh-CN')} 台，计划 ${day.planned.toLocaleString('zh-CN')} 台。`;}));
 } else if(mode==='publish'||mode==='draft'){
  heading('生产日报',mode==='draft'?'有未发布修改':'待发布');note(mode==='draft'?'草稿 V2：图表已调整；团队仍查看 V1。':'核查清单：报告内容、日期范围、计算口径。');surface.innerHTML+='<label class="report-demo-filter">可见范围 <select><option>当前工作空间成员</option><option>仅自己</option></select></label>';
  surface.append(button(mode==='draft'?'发布新版本':'确认发布',()=>{surface.querySelector('header span').textContent='已发布';feedback.textContent='本地演示：发布成功，当前版本已标记为团队可见。';},true));if(mode==='draft')surface.append(button('撤销本次修改',()=>{surface.querySelector('header span').textContent='已恢复 V1';feedback.textContent='本地草稿已恢复，已发布版本未改变。';}));
 } else if(mode==='impact'){
  heading('确认修改范围','局部修改');surface.innerHTML+='<dl><dt>修改对象</dt><dd>全厂产量趋势图</dd><dt>拟调整</dt><dd>按日汇总 → 按周汇总</dd><dt>保持不变</dt><dd>顶部指标、产线对比、全局日期筛选</dd><dt>生效范围</dt><dd>先更新草稿，发布后影响共享版本</dd></dl>';surface.append(button('确认修改',()=>{feedback.textContent='本地演示：仅选中趋势图进入修改，其他内容保持不变。';},true));
 } else if(mode==='progress'){
  heading('修改各产线计划达成率','执行中');surface.innerHTML+=`<ul class="report-demo-progress"><li>${ICONS.MagnifyingGlass}已定位目标图表</li><li>${ICONS.Code}保留原始数据与计算口径</li><li>${ICONS.ChartLine}正在调整图表类型</li></ul>`;surface.append(button('查看完成状态',()=>{surface.querySelector('header span').textContent='草稿已更新';feedback.textContent='修改完成：柱状图 → 折线图，数据保持不变，尚未发布。';},true));
 } else if(mode==='compare'){
  heading('本次变更','待核查');surface.innerHTML+='<dl><dt>修改前</dt><dd>柱状图 · 比较各产线高低</dd><dt>修改后</dt><dd>折线图 · 数据与统计口径保持不变</dd></dl>';chart(day,'line');surface.append(button('确认修改结果',()=>{feedback.textContent='已确认，修改保留在草稿中。';},true));
 } else {
  heading('各产线计划达成率','已选中');surface.classList.add('report-demo-selected');chart();note('引用对象：各产线计划达成率');surface.append(button('应用折线图修改',()=>{const old=surface.querySelector('.report-demo-chart');old?.remove();chart(day,'line');feedback.textContent='已将指定图表改为折线图，其余内容未修改。';},true));
 }
 return root;
}
