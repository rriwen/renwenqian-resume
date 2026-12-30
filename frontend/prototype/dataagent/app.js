import { reportDemoViews, createReportDemo } from './report-demo.js';
import { verificationMode, createVerificationDemo } from './verification.js';
import { clarificationMode, createClarificationDemo } from './clarification.js';
import { GENERATION_ICONS } from './generation-icons.js';
import { startReportSelection } from './report-selection.js';
import { productionDates, productionHours, getProductionInsights, getProductionDay as getDemoProductionDay } from './production-data.js';
import { RESOURCE_ICONS } from './resource-icons.js';
import { ICONS } from './icons.js';
import { DataAgentChart } from '../../src/components/dataagent-prototype/DataAgentChart';
// Standalone UI prototype. All records and replies are local demonstration data.
const $ = selector => document.querySelector(selector);
// Embedded views share one cacheable document. Standalone links still accept ?view=.
const params = new URLSearchParams(location.search || location.hash.slice(1));
// Keep the same-origin homepage embeds in sync even with a manual theme override.
const portfolio = window.frameElement?.ownerDocument.documentElement;
if (params.get('theme') === 'auto' && portfolio) {
  const syncTheme = () => {
    document.documentElement.dataset.theme = portfolio.dataset.theme;
    DataAgentChart.refreshColors();
  };
  syncTheme();
  const themeObserver = new MutationObserver(syncTheme);
  themeObserver.observe(portfolio, { attributes: true, attributeFilter: ['data-theme'] });
  window.addEventListener('pagehide', event => { if (!event.persisted) themeObserver.disconnect(); });
}
const view = params.get('view');
const isClarification = ['clarification-direct', 'clarification-clarify', 'clarification-chart', 'clarification-missing'].includes(view);
const isVerification = ['verification-number', 'verification-details', 'verification-reason'].includes(view);
const reportView = view?.replace(/^report-/, '');
const isReportDemo = reportDemoViews.includes(reportView);
const customChat = isClarification || isVerification || isReportDemo;
const chatOnly = customChat || ['welcome', 'follow-up', 'slash-menu', 'reference-menu'].includes(view);
const reportOnly = view === 'application' || view === 'report-version-preview';
const reportWithChat = ['report-chat', 'report-change-workspace', 'content-selection'].includes(view);
const fullWorkbench = !chatOnly && !reportOnly && !reportWithChat && view !== 'report-workspace';

// Apply the isolated layout before measuring panels. Verification opens its resource tree on demand.
if (chatOnly) document.body.classList.add('welcome-embed');
document.querySelectorAll('[data-icon]').forEach(node => { node.innerHTML = node.dataset.icon==='Skill' ? RESOURCE_ICONS.Skill : ICONS[node.dataset.icon] || ''; });
document.querySelectorAll('button[aria-label]').forEach(button => { button.title = button.getAttribute('aria-label'); });
const assetPanel = $('.assets');
assetPanel.id='asset-sidebar';
const assetToggle=document.createElement('button');
assetToggle.className='asset-panel-toggle';
assetToggle.type='button';
assetToggle.setAttribute('aria-controls','asset-sidebar');
assetToggle.innerHTML=ICONS.PanelLeft;
function syncAssetToggle(){const collapsed=document.body.classList.contains('assets-collapsed');assetToggle.setAttribute('aria-expanded',String(!collapsed));assetToggle.setAttribute('aria-label',collapsed?'展开资源面板':'收起资源面板');assetToggle.title=collapsed?'展开资源面板':'收起资源面板';assetPanel.inert=collapsed;if(collapsed)$(document.body.classList.contains('conversation-only')?'#conversation-tabs':'#resource-tabs').prepend(assetToggle);else $('.asset-tab-header').append(assetToggle);}
assetToggle.onclick=()=>{document.body.classList.toggle('assets-collapsed');syncAssetToggle();assetToggle.focus();};
syncAssetToggle();
const assetResizer=document.createElement('div');
assetResizer.className='asset-resizer';
assetResizer.tabIndex=0;
assetResizer.setAttribute('role','separator');
assetResizer.setAttribute('aria-label','调整资源面板宽度');
assetResizer.setAttribute('aria-orientation','vertical');
assetResizer.setAttribute('aria-controls','asset-sidebar');
assetResizer.title='拖动调整宽度，双击恢复默认';
assetPanel.append(assetResizer);
const defaultAssetWidth=266;
let assetWidth=defaultAssetWidth;
function resizeAssets(value){
  const max=Math.max(220,Math.min(380,window.innerWidth-680));
  assetWidth=Math.round(Math.max(220,Math.min(max,value)));
  document.documentElement.style.setProperty('--asset-width',`${assetWidth}px`);
  assetResizer.setAttribute('aria-valuemin','220');assetResizer.setAttribute('aria-valuemax',String(max));assetResizer.setAttribute('aria-valuenow',String(assetWidth));
}
let resizeStart;
assetResizer.onpointerdown=event=>{if(event.button!==0)return;event.preventDefault();assetResizer.focus();resizeStart={x:event.clientX,width:assetPanel.getBoundingClientRect().width};assetResizer.setPointerCapture(event.pointerId);document.body.classList.add('resizing-assets');};
assetResizer.onpointermove=event=>{if(resizeStart)resizeAssets(resizeStart.width+event.clientX-resizeStart.x);};
const endResize=()=>{resizeStart=null;document.body.classList.remove('resizing-assets');};
assetResizer.onpointerup=endResize;assetResizer.onpointercancel=endResize;assetResizer.onlostpointercapture=endResize;
assetResizer.ondblclick=()=>resizeAssets(defaultAssetWidth);
assetResizer.onkeydown=event=>{let width;if(event.key==='ArrowLeft')width=assetWidth-10;else if(event.key==='ArrowRight')width=assetWidth+10;else if(event.key==='Home')width=220;else if(event.key==='End')width=380;else return;event.preventDefault();resizeAssets(width);};
window.addEventListener('resize',()=>resizeAssets(assetWidth));
resizeAssets(assetWidth);
const tables = ['fee_rules', 'payments', 'merchant_category_codes', 'acquirer_countries', 'merchant_profiles', 'merchant_acquirers'];
let editedRecords={};
function getProductionDay(date) {
  const original=getDemoProductionDay(date);
  if(!original || !editedRecords[date])return original;
  const lines=editedRecords[date].map(line=>({...line,rate:line.qualified/line.planned*100,yield:line.output?line.qualified/line.output*100:0}));
  const sum=key=>lines.reduce((total,line)=>total+line[key],0);
  const planned=sum('planned'),output=sum('output'),qualified=sum('qualified');
  const hourly=[.14,.17,.16,.19,.18].map(weight=>Math.floor(output*weight));
  hourly.push(output-hourly.reduce((a,b)=>a+b,0));
  return {date,lines,planned,output,qualified,rate:qualified/planned*100,yield:output?qualified/output*100:0,gap:Math.max(0,Math.ceil(planned*.98)-qualified),hourly};
}
let productionDate=productionDates.at(-1);
let productionDay=getProductionDay(productionDate);
let section = '资产接入', chartType = 'bar', shareType = 'bar', detailType = 'table';
const reportHistory=[{date:productionDate,type:chartType,shareType,detailType,records:editedRecords}];
let reportHistoryIndex=0;
const reportVersions=[
  {id:'v2',label:'v 2.0',title:'补充产线达成率对比',date:'2026-12-02',type:'bar',status:'published'},
  {id:'v1',label:'v 1.0',title:'新增产量概览与分时统计',date:'2026-12-01',type:'bar',status:'published'}
];
let reportVersion='draft';
let reportDraft={date:productionDate,type:chartType,shareType,detailType,records:editedRecords};
function syncReportVersion() {
  const isDashboard=activeResource?.id==='dashboard';
  $('#report-version').hidden=!isDashboard;
  if(!isDashboard)return;
  const currentVersion=reportVersions.find(v=>v.id===reportVersion);
  $('#save').textContent='发 布';
  $('#report-version-menu').replaceChildren(...[{id:'draft',label:'未保存'},...reportVersions].map(version=>{
    const option=document.createElement('button');option.type='button';option.className='version-option';option.tabIndex=-1;
    option.setAttribute('role','menuitemradio');option.setAttribute('aria-checked',String(version.id===reportVersion));
    const label=document.createElement('span');label.className='version-history-label';
    const title=document.createElement('span');title.className='version-history-title';
    title.textContent=version.id==='draft'?'（未保存）':`${version.label.replace('v ','V')} · ${version.title||'更新报告内容'}`;title.title=title.textContent;
    const time=document.createElement('small');
    time.textContent=version.id==='draft'?'未保存':new Date(version.savedAt||`${version.date}T08:00:00+08:00`).toLocaleString('zh-CN',{month:'long',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'Asia/Shanghai'});
    label.append(title,time);option.append(label);
    if(version.id===reportVersion){const badge=document.createElement('span');badge.className='version-current';badge.textContent=version.status==='published'?'已发布':'草稿';option.append(badge);}
    option.onclick=()=>{selectReportVersion(version.id);closeVersionMenu(true);};return option;
  }));
  const hint=document.createElement('p');hint.className='version-history-hint';hint.textContent='仅支持保留最近 50 个版本。';$('#report-version-menu').append(hint);
  $('#save').disabled=currentVersion?.status==='published';
  $('#save-draft').disabled=reportVersion!=='draft';
  activeResource.dirty=reportVersion==='draft';
}
function markReportDraft() {
  reportVersion='draft';reportDraft={date:productionDate,type:chartType,shareType,detailType,records:editedRecords};syncReportVersion();
}
function selectReportVersion(value) {
  if(reportVersion==='draft')reportDraft={date:productionDate,type:chartType,shareType,detailType,records:editedRecords};
  reportVersion=value;
  const state=reportVersion==='draft'?reportDraft:reportVersions.find(v=>v.id===reportVersion);
  editedRecords=state.records||{};chartType=state.type;shareType=state.shareType||'bar';detailType=state.detailType||'table';renderProductionDay(state.date);renderCharts();
  reportHistory.splice(0,reportHistory.length,{date:state.date,type:state.type,shareType,detailType,records:editedRecords});reportHistoryIndex=0;
  syncReportHistory();syncReportVersion();
};

function closeVersionMenu(restoreFocus=false) {
  $('#report-version-menu').hidePopover();
  if(restoreFocus)$('#report-version').focus();
}
function openVersionMenu() {
  const menu=$('#report-version-menu'),rect=$('#report-version').getBoundingClientRect();
  menu.style.top=`${rect.bottom+6}px`;
  menu.style.left=`${Math.max(8,Math.min(rect.right-Math.min(360,window.innerWidth-16),window.innerWidth-Math.min(360,window.innerWidth-16)-8))}px`;
  menu.showPopover();menu.querySelector('[aria-checked="true"]').focus();
}
$('#report-version').onclick=()=>$('#report-version-menu').matches(':popover-open')?closeVersionMenu():openVersionMenu();
$('#report-version').onkeydown=event=>{if(['ArrowDown','ArrowUp'].includes(event.key)){event.preventDefault();openVersionMenu();}};
$('#report-version-menu').addEventListener('toggle',event=>$('#report-version').setAttribute('aria-expanded',String(event.newState==='open')));
$('#report-version-menu').onkeydown=event=>{
  const options=[...$('#report-version-menu').querySelectorAll('[role="menuitemradio"]')],index=options.indexOf(document.activeElement);
  let next;
  if(event.key==='ArrowDown')next=(index+1)%options.length;
  else if(event.key==='ArrowUp')next=(index-1+options.length)%options.length;
  else if(event.key==='Home')next=0;
  else if(event.key==='End')next=options.length-1;
  else if(event.key==='Escape'){event.preventDefault();closeVersionMenu(true);return;}
  else if(event.key==='Tab'){closeVersionMenu(true);return;}
  else return;
  event.preventDefault();options[next].focus();
};
window.addEventListener('resize', () => {
  if (!document.body.classList.contains('report-version-preview')) closeVersionMenu();
});

function syncReportHistory() {
  const enabled=activeResource?.id==='dashboard';
  $('#undo-report').disabled=!enabled || reportHistoryIndex===0;
  $('#redo-report').disabled=!enabled || reportHistoryIndex===reportHistory.length-1;
}
function setReportState(date,type=chartType,nextShareType=shareType,nextDetailType=detailType) {
  if(!getProductionDay(date)){renderProductionDay(date);return;}
  if(date===productionDate && type===chartType && nextShareType===shareType && nextDetailType===detailType)return;
  chartType=type;shareType=nextShareType;detailType=nextDetailType;renderProductionDay(date);renderCharts();
  reportHistory.splice(reportHistoryIndex+1);
  reportHistory.push({date,type,shareType,detailType,records:editedRecords});
  if(reportHistory.length>100)reportHistory.shift();
  reportHistoryIndex=reportHistory.length-1;syncReportHistory();markReportDraft();
}
function navigateReportHistory(direction) {
  const next=reportHistoryIndex+direction;
  if(activeResource?.id!=='dashboard' || next<0 || next>=reportHistory.length)return;
  reportHistoryIndex=next;
  const state=reportHistory[next];editedRecords=state.records||{};chartType=state.type;shareType=state.shareType||'bar';detailType=state.detailType||'table';
  renderProductionDay(state.date);renderCharts();syncReportHistory();markReportDraft();
}
$('#undo-report').onclick=()=>navigateReportHistory(-1);
$('#redo-report').onclick=()=>navigateReportHistory(1);


const salesChart = chatOnly ? null : new DataAgentChart($('#sales-chart'), { name: '实际产量', values: productionDay.hourly, labels: productionHours, colorToken: '--chart-sales', max: 2500, unit: '台', type: 'bar' });
const shareChart = chatOnly ? null : new DataAgentChart($('#share-chart'), { name: '计划达成率', values: productionDay.lines.map(line=>Number(line.rate.toFixed(1))), labels: productionDay.lines.map(line=>line.name.replace(' 产线','')), colorToken: '--chart-share', max: 110, unit: '%', type: 'bar', target: 98 });
let detailChart;
function renderCharts() {
  if (chatOnly) return;
  $('.detail table').hidden=detailType!=='table';
  $('#detail-chart-view').hidden=detailType==='table';
  if(detailType!=='table'){
    if(!detailChart)detailChart=new DataAgentChart($('#detail-chart'),{name:'合格产量',values:[],colorToken:'--chart-sales',max:3000,unit:'台',type:'bar'});
    detailChart.updateData(productionDay.lines.map(line=>line.qualified),productionDay.lines.map(line=>line.name),Math.ceil(Math.max(...productionDay.lines.map(line=>line.qualified))/500)*500);
    detailChart.setType(detailType);
  }
  for(const [key,type,chart] of [['sales',chartType,salesChart],['share',shareType,shareChart]]){
    const isTable=type==='table';
    $(`#${key}-chart`).hidden=isTable;
    const view=$(`#${key}-table-view`);view.hidden=!isTable;
    if(isTable){
      const headers=key==='sales'?['时段','实际产量（台）']:['产线','计划达成率','状态'];
      const rows=key==='sales'?productionDay.hourly.map((value,i)=>[productionHours[i],value.toLocaleString()]):productionDay.lines.map(line=>[line.name.replace(' 产线',''),`${line.rate.toFixed(1)}%`,line.rate>=98?'合格':'不合格']);
      const table=document.createElement('table');table.setAttribute('aria-label',key==='sales'?'分时段实际产量数据表':'各产线计划达成率数据表');
      const head=table.createTHead().insertRow();headers.forEach(text=>{const th=document.createElement('th');th.scope='col';th.textContent=text;head.append(th);});
      const body=table.createTBody();rows.forEach(values=>{const row=body.insertRow();values.forEach((text,index)=>{const cell=index===0?document.createElement('th'):document.createElement('td');if(index===0)cell.scope='row';cell.textContent=text;if(index===2)cell.className=text==='合格'?'production-pass':'production-miss';row.append(cell);});});
      view.replaceChildren(table);
    }else chart.setType(type);
  }
  document.querySelectorAll('[data-chart-type]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.chartType===(button.dataset.chart==='sales'?chartType:button.dataset.chart==='share'?shareType:detailType))));
  if (document.body.classList.contains('application-embed')) applyApplicationReport();
}
document.querySelectorAll('[data-chart-type]').forEach(button=>{
  button.onclick=()=>{setReportState(productionDate,button.dataset.chart==='sales'?button.dataset.chartType:chartType,button.dataset.chart==='share'?button.dataset.chartType:shareType,button.dataset.chart==='detail'?button.dataset.chartType:detailType);const menu=button.closest('details');menu.open=false;menu.querySelector('summary').focus();};
});
document.addEventListener('click',event=>document.querySelectorAll('.chart-type-dropdown[open]').forEach(menu=>{if(!menu.contains(event.target))menu.open=false;}));
document.addEventListener('keydown',event=>{if(event.key==='Escape')document.querySelectorAll('.chart-type-dropdown[open]').forEach(menu=>{menu.open=false;menu.querySelector('summary').focus();});});
window.addEventListener('pagehide', event => {
  if (!event.persisted) DataAgentChart.disposeAll();
});
const expandedAssets = new Map([['数据源',true],['知识库',true],['技能',true]]);
function renderAssets() {
  const isAssets=section==='资产接入';
  const list=$('#asset-list');list.replaceChildren();list.classList.toggle('generation-panel',section==='智能生成');
  const query='';
  const actionButton=(label,icon,handler)=>{const button=document.createElement('button');button.type='button';button.className='resource-action';button.title=label;button.setAttribute('aria-label',label);button.innerHTML=icon;button.onclick=event=>{event.preventDefault();event.stopPropagation();handler(button);};return button;};
  const moreActions=title=>{
    const actions=document.createElement('span');actions.className='resource-row-actions';
    const menu=document.createElement('div');menu.className='resource-more-menu';menu.setAttribute('popover','auto');
    const item=document.createElement('button');item.type='button';item.textContent='添加到对话';item.onclick=event=>{event.stopPropagation();$('#prompt').value=`查看${title}`;$('#prompt').focus();menu.hidePopover();};menu.append(item);
    const trigger=actionButton(`${title}更多操作`,'<svg class="ui-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="12" cy="19" r="1.7"/></svg>',button=>{const rect=button.getBoundingClientRect();menu.style.left=`${rect.right-132}px`;menu.style.top=`${Math.min(rect.bottom+4,window.innerHeight-48)}px`;menu.togglePopover();});
    trigger.setAttribute('aria-haspopup','menu');actions.append(trigger,menu);return actions;
  };
  const makeLabel=(icon,title)=>{const label=document.createElement('span');label.className='resource-tree-label';const badge=document.createElement('span');badge.className='resource-icon';badge.innerHTML=RESOURCE_ICONS[icon] || ICONS[icon] || '';if(icon)label.append(badge);const text=document.createElement('span');text.textContent=title;label.append(text);return label;};
  const leaf=(title,icon,description)=>{const button=document.createElement('button');button.className='resource-leaf';button.dataset.resourceKey=title;button.title=description;button.append(makeLabel(icon,title));button.onclick=()=>{list.querySelectorAll('.resource-leaf').forEach(node=>node.classList.toggle('selected',node===button));$('#prompt').value=`查看${title}`;$('#prompt').focus();};if(!isAssets)return button;const row=document.createElement('div');row.className='resource-leaf-row';row.append(button,moreActions(title));return row;};
  if(isAssets) {
    const groups=[{title:'数据源',icon:'Database',items:[...tables,'MES Reporting','Frozen Morning Plan','Equipment Downtime Log']}, {title:'知识库',icon:'FileText',items:['生产指标口径说明','生产晨会业务规则']}, {title:'技能',icon:'Skill',items:['生产缺口分析','生成晨会看板','核查异常原因']}];
    groups.forEach(group=>{
      const items=group.items.filter(name=>group.title.includes(query)||name.toLowerCase().includes(query));
      if(!items.length)return;
      const branch=document.createElement('details');branch.className='resource-branch';branch.dataset.kind=group.title==='数据源'?'data':group.title==='知识库'?'knowledge':'skill';branch.open=!!query||expandedAssets.get(group.title);
      const summary=document.createElement('summary');summary.innerHTML=ICONS.CaretRight;summary.append(makeLabel(null,group.title));branch.append(summary);
      const actions=document.createElement('span');actions.className='resource-row-actions';
      actions.append(actionButton(`添加${group.title}`,ICONS.Plus,()=>{$('#prompt').value=`添加${group.title}`;$('#prompt').focus();}),actionButton(`刷新${group.title}`,ICONS.ArrowsClockwise,button=>{button.classList.remove('is-refreshing');requestAnimationFrame(()=>button.classList.add('is-refreshing'));}));
      summary.append(actions);
      branch.addEventListener('toggle',()=>{if(!query)expandedAssets.set(group.title,branch.open);});
      const children=document.createElement('div');children.className='resource-children';
      if(group.title==='知识库'){
        const folders=[
          {title:'生产文档',documents:['生产指标口径说明','生产晨会业务规则','产线与班次划分说明','生产日报填写规范']},
          {title:'质量管理',documents:['产品质量检验标准','不良品分类与处理流程','质量异常复盘记录']},
          {title:'设备与维护',documents:['设备台账与责任人','设备点检操作规范','停机原因分类说明']},
        ];
        folders.forEach(({title,documents},index)=>{
          const folder=document.createElement('details');folder.className='resource-branch knowledge-folder';folder.open=expandedAssets.get(title)??index===0;
          const folderTitle=document.createElement('summary');folderTitle.innerHTML=ICONS.CaretRight;folderTitle.append(makeLabel(folder.open?'FolderOpen':'Folder',title));folder.append(folderTitle);
          folderTitle.append(moreActions(title));
          folder.addEventListener('toggle',()=>{expandedAssets.set(title,folder.open);folderTitle.querySelector('.resource-icon').innerHTML=RESOURCE_ICONS[folder.open?'FolderOpen':'Folder'];});
          const documentsList=document.createElement('div');documentsList.className='resource-children';
          documents.forEach(name=>documentsList.append(leaf(name,'FileText','本地示例文档 · 点击添加到提问')));
          folder.append(documentsList);children.append(folder);
        });
        children.append(leaf('计划与排班','FileText','本地示例文档 · 点击添加到提问'));
        branch.append(children);list.append(branch);return;
      }
      items.forEach(name=>{
        if(group.title!=='数据源'){children.append(leaf(name,group.icon,'本地示例资源 · 点击添加到提问'));return;}
        const detail=document.createElement('details');detail.className='table-item';detail.open=expandedAssets.get(name)||false;
        const row=document.createElement('summary');row.innerHTML=ICONS.CaretRight;row.append(makeLabel('Table',name));row.title=name;row.dataset.resourceKey=name;detail.append(row);
        row.append(moreActions(name));
        detail.addEventListener('toggle',()=>expandedAssets.set(name,detail.open));
        (name==='MES Reporting'?['Production Date','Production Line','Qualified Output']:name==='Frozen Morning Plan'?['Production Date','Production Line','Frozen Plan Qty']:name==='Equipment Downtime Log'?['Equipment','Start Time','End Time','Alarm Reason']:['id','merchant_id','created_at',name==='payments'?'amount':'name']).forEach((field,index)=>{const value=document.createElement('div');value.className='field';value.innerHTML=`<span>${field}</span><span>${['bigint','varchar','timestamp','varchar'][index]}</span>`;detail.append(value);});children.append(detail);
      });branch.append(children);list.append(branch);
    });
    if(!list.childElementCount){const empty=document.createElement('p');empty.className='empty';empty.textContent='没有匹配的资源';list.append(empty);}
  } else if(section==='智能生成') {
    const kinds=[{name:'多维表格',icon:'Table',tone:'green'},{name:'仪表盘',icon:'SquaresFour',tone:'blue'},{name:'报告',icon:'BookOpen',tone:'purple'},{name:'工作流',icon:'TreeStructure',tone:'orange'}];
    const badge=kind=>`<span class="generation-icon ${kind.tone}">${GENERATION_ICONS[kind.icon]}</span>`;
    const start=document.createElement('h3');start.textContent='开始生成';list.append(start);
    const grid=document.createElement('div');grid.className='generation-grid';
    kinds.forEach(kind=>{const button=document.createElement('button');button.type='button';button.className='generation-create';button.innerHTML=`${badge(kind)}<span>${kind.name}</span>`;button.onclick=()=>{document.body.classList.remove('conversation-collapsed');syncConversationToggle();$('#prompt').value=`帮我生成${kind.name}：`;$('#prompt').focus();};grid.append(button);});list.append(grid);
    const heading=document.createElement('h3');heading.textContent='我的构建';list.append(heading);
    const builds=[{kind:0,title:'基于 fee_rules 的多维表格',description:'按卡组织与月交易量档位透视'}, {kind:1,title:'冰箱生产日报',description:'每日产量、计划达成与质量表现'}, {kind:2,title:'2022年各月销售业绩分析报告',description:'含 KPI 卡片与各月销量图表'}, {kind:3,title:'每日销售数据同步',description:'拉取、清洗并合并多源销售明细'}];
    builds.forEach(build=>{const button=document.createElement('button');button.type='button';button.className='generation-build';button.title=build.title;button.innerHTML=`${badge(kinds[build.kind])}<span class="generation-build-copy"><strong>${build.title}</strong><small>${build.description}</small></span>`;button.onclick=()=>{if(build.kind===1){openDashboard();return;}document.body.classList.remove('conversation-collapsed');syncConversationToggle();$('#prompt').value=`查看${build.title}`;$('#prompt').focus();};list.append(button);});
  } else {
    const records=section==='语义加工'?[['计划达成率','合格产量 ÷ 晨会冻结计划产量 × 100%'],['生产合格率','合格产量 ÷ 实际产量 × 100%'],['业务指标','总销量、新能源占比、月均销量'],['实体关系','商户、支付与收单机构'],['语义校验','查看字段与业务口径映射']]:[['冰箱生产日报','仪表盘 · 4 个 KPI 与 2 张图表'],['创建分析报告','描述需求，生成结构化报告']];
    records.forEach(([title,desc])=>{const button=leaf(title,'SquaresFour',desc);list.append(button);});
  }
}
const sectionTabs=[...document.querySelectorAll('[data-section]')];
$('.asset-tabs').setAttribute('role','tablist');
$('.asset-body').id='asset-panel';
$('.asset-body').setAttribute('role','tabpanel');
function selectSection(value) {
  section=value;
  sectionTabs.forEach((button,index)=>{const selected=button.dataset.section===value;button.id=`asset-tab-${index}`;button.setAttribute('role','tab');button.setAttribute('aria-controls','asset-panel');button.setAttribute('aria-selected',String(selected));button.classList.toggle('selected',selected);button.tabIndex=selected?0:-1;if(selected)$('.asset-body').setAttribute('aria-labelledby',button.id);});
  renderAssets();
}
sectionTabs.forEach((button,index)=>{
  button.onclick=()=>selectSection(button.dataset.section);
  button.onkeydown=event=>{let next;if(event.key==='ArrowRight')next=(index+1)%sectionTabs.length;else if(event.key==='ArrowLeft')next=(index+sectionTabs.length-1)%sectionTabs.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=sectionTabs.length-1;else return;event.preventDefault();selectSection(sectionTabs[next].dataset.section);sectionTabs[next].focus();};
});
if (fullWorkbench) selectSection(section);
let productionSort={key:null,direction:0};
const sortKeys=[null,'planned','output','qualified','rate',null];
document.querySelectorAll('.detail table thead th').forEach((header,index)=>{
  const label=header.textContent;
  header.scope='col';
  if(!sortKeys[index])return;
  header.setAttribute('aria-sort','none');
  const button=document.createElement('button');button.type='button';button.className='table-sort';button.dataset.sortKey=sortKeys[index];
  button.innerHTML=`<span>${label}</span><span class="sort-indicator" aria-hidden="true">↕</span>`;
  button.title=`按${label}排序`;
  button.onclick=()=>{
    const key=sortKeys[index];
    productionSort=productionSort.key===key?{key,direction:productionSort.direction===1?-1:productionSort.direction===-1?0:1}:{key,direction:1};
    renderProductionTable();
  };
  header.replaceChildren(button);
});
function renderProductionTable(){
  const {key,direction}=productionSort;
  const lines=productionDay.lines.map((line,index)=>({...line,index}));
  const value=line=>line[key];
  if(direction)lines.sort((a,b)=>direction*(value(a)-value(b))||a.index-b.index);
  $('#sales-table').innerHTML=lines.map(line=>`<tr><td>${line.name}</td><td>${line.planned.toLocaleString()}</td><td>${line.output.toLocaleString()}</td><td>${line.qualified.toLocaleString()}</td><td>${line.rate.toFixed(1)}%</td><td class="${line.rate>=98?'production-pass':'production-miss'}"><span class="production-status-chip">${line.rate>=98?'达标':'未达标'}</span></td></tr>`).join('');
  document.querySelectorAll('.table-sort').forEach(button=>{
    const active=button.dataset.sortKey===key&&direction!==0;
    button.closest('th').setAttribute('aria-sort',active?(direction===1?'ascending':'descending'):'none');
    button.querySelector('.sort-indicator').textContent=active?(direction===1?'↑':'↓'):'↕';
    button.classList.toggle('is-sorted',active);
  });
}
function renderProductionDay(date) {
  const next=getProductionDay(date);
  if(!next)return;
  productionDate=date;productionDay=next;
  if (chatOnly) return;
  $('#production-date-label').textContent=date.replaceAll('-','/');
  $('#previous-day').disabled=date===productionDates[0];$('#next-day').disabled=date===productionDates.at(-1);
  $('#metric-qualified').textContent=next.qualified.toLocaleString();
  $('#metric-rate').textContent=next.rate.toFixed(1)+'%';$('#metric-yield').textContent=next.yield.toFixed(1)+'%';
  $('.dashboard-sheet').dataset.productionStatus=next.rate>=98?'pass':'miss';
  const insights=getProductionInsights(next);
  $('#sales-insight').textContent=insights.hourly;
  $('#share-insight').textContent=insights.lines;
  renderDailyReport(next);
  renderProductionTable();
  salesChart.updateData(next.hourly,productionHours,Math.ceil(Math.max(...next.hourly)/500)*500);
  shareChart.updateData(next.lines.map(line=>Number(line.rate.toFixed(1))),next.lines.map(line=>line.name.replace(' 产线','')),110);
}
function renderDailyReport(day) {
  const count=value=>value.toLocaleString('zh-CN');
  const end=new Date(`${day.date}T12:00:00Z`);end.setUTCDate(end.getUTCDate()+1);
  const nextDate=end.toISOString().slice(0,10);
  const shortfall=Math.max(0,day.planned-day.qualified);
  const below=day.lines.filter(line=>line.rate<98);
  $('#report-metadata').textContent=`统计期间：${day.date} 08:00—${nextDate} 07:59`;
  const weakest=below.length?below.reduce((lowest,line)=>line.rate<lowest.rate?line:lowest):null;
  const overview=$('#report-overview');
  const overviewBody=$('#report-overview-body');
  if(overview&&overviewBody){
    const showOverview = view === 'content-selection' || reportOnly;
    overview.hidden=!showOverview;
    if(showOverview){
      const gapText=day.gap?`距 98% 达标线还差 ${count(day.gap)} 台`:'已达到 98% 达标线';
      const yieldGap=count(day.output-day.qualified);
      overviewBody.textContent=day.rate>=98
        ?`当日计划达成率 ${day.rate.toFixed(1)}%，已达 98% 达标线；合格产量 ${count(day.qualified)} 台，生产合格率 ${day.yield.toFixed(1)}%。各产线整体稳定，建议继续关注质量波动，并核对次日排程与备料交接。`
        :`当日计划达成率 ${day.rate.toFixed(1)}%，未达 98% 达标线${shortfall?`，距完成计划还差 ${count(shortfall)} 台`:''}；${gapText}。合格产量 ${count(day.qualified)} 台，生产合格率 ${day.yield.toFixed(1)}%，实际与合格相差 ${yieldGap} 台。${weakest?`${below.map(line=>line.name.replace(' 产线','')).join('、')}产线偏低，其中 ${weakest.name.replace(' 产线','')} 最低（${weakest.rate.toFixed(1)}%），建议优先核查停机、缺料与返修记录，并结合分时段产量核对缺口集中班次。`:'建议继续核对产线明细与异常原因。'}`;
    }
  }
  $('#report-supplement').innerHTML=`
    <section class="report-section"><h2>报告解读</h2>
      <p>当日计划达成率 ${day.rate.toFixed(1)}%，${shortfall?`距完成计划还差 ${count(shortfall)} 台`:'已完成计划'}；${day.gap?`距 98% 达标线还差 ${count(day.gap)} 台`:'已达到 98% 达标线'}。</p>
      <p>${weakest?`${below.map(line=>line.name).join('、')}未达标，其中 ${weakest.name}达成率最低，为 ${weakest.rate.toFixed(1)}%。建议优先核查停机、缺料及返修记录。`:'各产线均已达标，建议继续关注产量与质量波动。'}</p>
      <p>生产合格率 ${day.yield.toFixed(1)}%，实际产量与合格产量相差 ${count(day.output-day.qualified)} 台，待核对待检、返修及报废明细。</p>
      <p>后续建议：${shortfall?'结合订单交期与可用产能安排补产，并跟进异常处理结果。':'核对次日排程与备料，做好质量交接。'}</p>
    </section>`;
}
let calendarMonth=productionDate.slice(0,7);
function closeCalendar(){ $('#date-calendar').hidePopover(); $('#production-date').focus(); }
function renderCalendar(focusDate) {
  const [year,month]=calendarMonth.split('-').map(Number);
  const first=new Date(year,month-1,1).getDay();
  const count=new Date(year,month,0).getDate();
  const calendar=$('#date-calendar');
  calendar.innerHTML=`<div class="calendar-heading"><button type="button" aria-label="上个月" ${calendarMonth===productionDates[0].slice(0,7)?'disabled':''}>${ICONS.CaretLeft}</button><strong>${year}年${month}月</strong><button type="button" aria-label="下个月" ${calendarMonth===productionDates.at(-1).slice(0,7)?'disabled':''}>${ICONS.CaretRight}</button></div><div class="calendar-week" aria-hidden="true">${['日','一','二','三','四','五','六'].map(day=>`<span>${day}</span>`).join('')}</div><div class="calendar-days">${'<span></span>'.repeat(first)}${Array.from({length:count},(_,i)=>{const date=`${calendarMonth}-${String(i+1).padStart(2,'0')}`;return `<button type="button" data-date="${date}" aria-label="${date}" aria-pressed="${date===productionDate}" ${productionDates.includes(date)?'':'disabled'}>${i+1}</button>`;}).join('')}</div><div class="calendar-hint">可选日期：11月27日 — 12月3日</div>`;
  calendar.querySelector('[aria-label="上个月"]').onclick=()=>changeCalendarMonth(-1);
  calendar.querySelector('[aria-label="下个月"]').onclick=()=>changeCalendarMonth(1);
  calendar.querySelectorAll('[data-date]').forEach(button=>{button.onclick=()=>{setReportState(button.dataset.date);closeCalendar();};});
  if(focusDate)calendar.querySelector(`[data-date="${focusDate}"]`)?.focus();
}
function changeCalendarMonth(offset){
  const [year,month]=calendarMonth.split('-').map(Number);
  const next=new Date(year,month-1+offset,1);
  calendarMonth=`${next.getFullYear()}-${String(next.getMonth()+1).padStart(2,'0')}`;
  renderCalendar(productionDates.find(date=>date.startsWith(calendarMonth)));
}
$('#production-date').onclick=()=>{
  const calendar=$('#date-calendar');
  if(calendar.matches(':popover-open')){closeCalendar();return;}
  calendarMonth=productionDate.slice(0,7);renderCalendar();
  const rect=$('#production-date').getBoundingClientRect();
  calendar.style.left=`${Math.max(8,Math.min(rect.right-272,window.innerWidth-280))}px`;
  calendar.style.top=`${Math.min(rect.bottom+8,window.innerHeight-340)}px`;
  calendar.showPopover();calendar.querySelector('[aria-pressed="true"]').focus();
};
$('#date-calendar').addEventListener('toggle',event=>$('#production-date').setAttribute('aria-expanded',String(event.newState==='open')));
$('#date-calendar').onkeydown=event=>{
  if(event.key==='Escape'){event.preventDefault();closeCalendar();return;}
  const date=event.target.dataset.date;
  const offset={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[event.key];
  if(!date||offset===undefined)return;
  event.preventDefault();
  const next=productionDates[Math.max(0,Math.min(productionDates.length-1,productionDates.indexOf(date)+offset))];
  calendarMonth=next.slice(0,7);renderCalendar(next);
};
window.addEventListener('resize',()=>$('#date-calendar').hidePopover());
$('#previous-day').onclick=()=>setReportState(productionDates[productionDates.indexOf(productionDate)-1]);
$('#next-day').onclick=()=>setReportState(productionDates[productionDates.indexOf(productionDate)+1]);
if (!chatOnly) renderProductionDay(productionDate);
function saveReportVersion(status){
  if(activeResource?.id==='dashboard'){
    const current=reportVersions.find(version=>version.id===reportVersion);
    if(status==='published'&&current?.status==='draft'){current.status='published';syncReportVersion();return;}
    const number=Math.max(0,...reportVersions.map(version=>Number(version.id.slice(1))))+1;
    const version={id:`v${number}`,label:`v ${number}.0`,date:productionDate,type:chartType,shareType,detailType,records:editedRecords};
    version.status=status;version.savedAt=new Date().toISOString();version.title=activeResource.title;reportVersions.unshift(version);reportVersions.splice(50);reportVersion=version.id;syncReportVersion();
  }else{$('#save').disabled=true;activeResource.dirty=false;}
}
$('#save').onclick=()=>saveReportVersion('published');
$('#save-draft').onclick=()=>{saveReportVersion('draft');$('#save-menu').hidePopover();$('#save-options').focus();};
$('#save-options').addEventListener('click',()=>{
  const rect=$('#save-options').getBoundingClientRect(),menu=$('#save-menu');
  menu.style.top=`${rect.bottom+6}px`;menu.style.left=`${Math.max(8,rect.right-140)}px`;
});
$('#save-menu').addEventListener('toggle',event=>{
  $('#save-options').setAttribute('aria-expanded',String(event.newState==='open'));
  if(event.newState==='open')$('#save-draft').focus();
});
$('#reset').onclick=()=>{setReportState(productionDates.at(-1),'bar','bar','table');};
function setContextLabel(title) { $('#context-label').textContent=title.split(' · ').at(-1); $('#context-chip').title=title; }
$('#context').onclick=()=>{setContextLabel(activeResource.title);$('#context-chip').hidden=false;activeChat.contextTitle=activeResource.title;$('#prompt').focus();};
let closeReportSelection;
$('#report-note').onclick=()=>{
  if($('#report-note').getAttribute('aria-pressed')==='true'){closeReportSelection?.();return;}
  closeReportSelection?.();
  closeReportSelection=startReportSelection($('.dashboard:not([hidden])') || $('.dashboard'), $('#report-note'), ({request,content})=>{
    const title=`${activeResource.title} · ${productionDate} · 框选内容`;
    activeChat.context=true;activeChat.contextTitle=title;
    setContextLabel(title);$('#context-chip').hidden=false;
    document.body.classList.remove('conversation-collapsed');syncConversationToggle();
    const selection=`针对报告选中内容：\n${content}\n\n修改要求：${request}`;
    $('#prompt').value=[$('#prompt').value.trim(),selection].filter(Boolean).join('\n\n');
    $('#prompt').focus();
  });
};
$('#context-chip button').onclick=()=>$('#context-chip').hidden=true;
function message(text,cls){const p=document.createElement('div');p.className=cls;p.textContent=text;$('#messages').append(p);syncChatWelcome();$('#messages').scrollTop=$('#messages').scrollHeight;}
$('#prompt').addEventListener('keydown',event=>{if(event.key==='Enter'&&!event.shiftKey&&!event.isComposing){event.preventDefault();$('#chat-form').requestSubmit();}});
$('#chat-form').onsubmit=event=>{event.preventDefault();const text=$('#prompt').value.trim();if(!text)return;const verification=verificationMode(text);if(verification){$('#messages').append(createVerificationDemo(verification,productionDay));$('#prompt').value='';syncChatWelcome();$('#messages').scrollTop=$('#messages').scrollHeight;return;}const clarification=clarificationMode(text);if(clarification){$('#messages').append(createClarificationDemo(clarification,productionDay,text));$('#prompt').value='';syncChatWelcome();$('#messages').scrollTop=$('#messages').scrollHeight;return;}message(text,'user-message');$('#prompt').value='';let reply=`${productionDate} 的模拟数据：计划 ${productionDay.planned.toLocaleString()} 台，合格 ${productionDay.qualified.toLocaleString()} 台，计划达成率 ${productionDay.rate.toFixed(1)}%。可继续核对产线明细与统计口径。`;if(/折线|柱状/.test(text)){openDashboard();setReportState(productionDate,text.includes('折线')?'line':'bar');reply=`已将 ${productionDate} 的分时段产量切换为${chartType==='line'?'折线图':'柱状图'}。`;}else if(/口径|来源/.test(text)){reply='本报告使用本地模拟数据。计划达成率 = 合格产量 ÷ 晨会冻结计划产量，达标线为 98%；生产合格率 = 合格产量 ÷ 实际产量。';}message(reply,'assistant-reply');};
$('#open-dashboard').onclick=()=>{openDashboard();document.body.classList.remove('preview-mode');$('.dashboard').scrollTo({top:0});};
renderCharts();

// Keep each tab's DOM alive so edits, expanded details and messages survive switching.
let nextTabId = 2;
const dashboardPanel = $('.dashboard');
dashboardPanel.id = 'resource-panel-dashboard';
const resources = [{id:'dashboard', title:'冰箱生产日报', panel:dashboardPanel, description:'每日产量、达成率与质量表现', dirty:false}];
let activeResource = resources[0];
const initialMessages=[...$('#messages').childNodes];
const factoryExample=$('.factory-example');
const resultDay=getProductionDay('2026-12-03');
// The dedicated examples replace this thread with their own conversation.
const equipmentConversation = customChat || reportOnly || reportWithChat ? null : buildFactoryConversation();
function buildFactoryConversation() {
  const resultNumber=value=>value.toLocaleString('zh-CN');
  const factoryResult=document.createElement('section');
  factoryResult.className='factory-result';
  factoryResult.setAttribute('aria-label','冰箱工厂达标结论');
  factoryResult.innerHTML=`<div class="factory-result-card">
<div class="factory-result-heading"><h3>冰箱工厂产量</h3><span class="factory-status">未达标</span></div>
<p class="factory-result-period">2026/12/03 08:00 ～ 12/04 07:59</p>
<div class="factory-result-metrics"><div><span class="metric-label">计划达成率<span class="metric-info"><button type="button" class="metric-info-button" aria-label="查看回复指标计算公式" aria-describedby="factory-result-formula">${ICONS.Info}</button><span class="metric-formula" id="factory-result-formula" role="tooltip">计划达成率 = 合格产量 ÷ 晨会冻结计划产量 × 100%</span></span></span><strong>${resultDay.rate.toFixed(1)}<em>%</em></strong></div><div><span>合格产量 / 台</span><strong>${resultNumber(resultDay.qualified)}</strong></div></div>
<div class="factory-progress" role="meter" aria-label="计划达成率，达标线98%" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${resultDay.rate}"><span style="width:${Math.min(100,resultDay.rate)}%"></span><i aria-hidden="true"></i></div>
<div class="factory-progress-legend"><span>0</span><span>达标线 98% · 计划 100%</span></div>
<p class="factory-result-insight">低于达标线 <strong>${(98-resultDay.rate).toFixed(1)} 个百分点</strong></p>
<div class="factory-gap-grid"><div><span>距达标还差</span><strong>${resultNumber(resultDay.gap)}<small> 台</small></strong><p>达标目标 ${resultNumber(Math.ceil(resultDay.planned*.98))} 台</p></div><div><span>距完成计划还差</span><strong>${resultNumber(resultDay.planned-resultDay.qualified)}<small> 台</small></strong><p>计划产量 ${resultNumber(resultDay.planned)} 台</p></div></div>
<div class="factory-result-basis">计算口径：合格产量 ÷ 晨会冻结计划产量</div>
</div>`;
  factoryExample.append(factoryResult);
  const shiftOutputs=resultDay.lines.map((line,index)=>{
    const day=Math.round(line.output*[.54,.52,.55,.53][index%4]);
    return {name:line.name,day,night:line.output-day,total:line.output};
  });
  const dayOutput=shiftOutputs.reduce((sum,line)=>sum+line.day,0);
  const shiftConversation=document.createElement('section');
  shiftConversation.className='factory-shift-conversation';
  shiftConversation.setAttribute('aria-label','按产线和班次查看产量');
  shiftConversation.innerHTML=`<div class="user-message">看下不同产线不同班次的产量情况</div>
<div class="assistant-reply"><p>继续看昨天冰箱工厂的<strong>实际产量</strong>，按产线和白班、夜班拆分如下。白班为 08:00–20:00，夜班为 20:00–次日 08:00。</p>
<div class="shift-output-table"><table aria-label="各产线班次实际产量（台）"><thead><tr><th scope="col">产线</th><th scope="col">白班</th><th scope="col">夜班</th><th scope="col">合计 / 台</th></tr></thead><tbody>${shiftOutputs.map(line=>`<tr><th scope="row">${line.name}</th><td>${resultNumber(line.day)}</td><td>${resultNumber(line.night)}</td><td>${resultNumber(line.total)}</td></tr>`).join('')}</tbody><tfoot><tr><th scope="row">合计</th><td>${resultNumber(dayOutput)}</td><td>${resultNumber(resultDay.output-dayOutput)}</td><td>${resultNumber(resultDay.output)}</td></tr></tfoot></table></div>
<p>白班产量 <strong>${resultNumber(dayOutput)} 台</strong>，夜班 <strong>${resultNumber(resultDay.output-dayOutput)} 台</strong>，合计 <strong>${resultNumber(resultDay.output)} 台</strong>。${[...resultDay.lines].sort((a,b)=>b.output-a.output)[0].name}产量最高；班次产量差异还需结合排班时长和计划量判断。</p>
</div>`;
  factoryExample.append(shiftConversation);
  const equipmentConversation=document.createElement('section');
  equipmentConversation.className='factory-shift-conversation';
  equipmentConversation.setAttribute('aria-label','未达标产线班次与设备异常分析');
  equipmentConversation.innerHTML=`<div class="user-message">看下产量未达标的产线在不同班次的情况，和设备异常有关系吗？</div>
<div class="assistant-reply"><p>继续按昨天的<strong>晨会冻结版计划</strong>、<strong>98% 达标线</strong>先看 B 产线和 D 产线。这里按合格产量计算达成率，两条产线的缺口都集中在<strong>夜班</strong>。</p>
<div class="shift-output-table"><table aria-label="未达标产线各班次计划与合格产量"><thead><tr><th scope="col">产线 / 班次</th><th scope="col">计划 / 台</th><th scope="col">合格 / 台</th><th scope="col">达成率</th></tr></thead><tbody>
<tr><th scope="row">B 产线 · 白班</th><td>1,000</td><td>980</td><td>98.0%</td></tr>
<tr><th scope="row">B 产线 · 夜班</th><td>1,000</td><td>890</td><td class="shift-miss">89.0%</td></tr>
<tr><th scope="row">D 产线 · 白班</th><td>1,200</td><td>1,233</td><td>102.8%</td></tr>
<tr><th scope="row">D 产线 · 夜班</th><td>1,200</td><td>1,100</td><td class="shift-miss">91.7%</td></tr>
</tbody></table></div>
<p>B 产线夜班距达标差 <strong>90 台</strong>，D 产线夜班差 <strong>76 台</strong>。D 产线白班超额完成，抵消了部分夜班缺口，因此整线缺口与夜班缺口不同。</p>
<p>对照同一时段的设备异常记录：</p>
<ul><li><strong>B 产线夜班：</strong>21:10–21:58，灌注设备报警停机 48 分钟，对应时段产出下降。</li><li><strong>D 产线夜班：</strong>次日 02:15–02:47，输送设备卡料停机 32 分钟，恢复后产出回升。</li></ul>
<p><strong>设备异常与夜班减产存在时间上的关联，可能是影响因素。</strong>但仅凭停机记录还不能确认全部缺口由设备造成，建议继续核对停机前后小时产量、标准节拍、缺料和不良品记录。</p></div>`;
  factoryExample.append(equipmentConversation);
  return equipmentConversation;
}
const factoryEnd=initialMessages.indexOf(factoryExample)+1;
const chats = [{id:'chat-1',title:'生产日报',nodes:initialMessages.slice(0,factoryEnd),draft:'',context:false,scroll:0}, {id:'chat-2',title:'销量监控',nodes:initialMessages.slice(factoryEnd),draft:'',context:false,scroll:0}];
let activeChat = chats[0];
function renderTabStrip(target, items, active, select, close, add, label, icon) {
  const bar=$(target);bar.replaceChildren();
  const list=document.createElement('div');list.className='tab-list';list.setAttribute('role','tablist');list.setAttribute('aria-label',label);
  items.forEach(item=>{
    const group=document.createElement('div');group.className='tab-item'+(item===active?' is-active':'');
    const tab=document.createElement('button');tab.className='tab-select';tab.type='button';tab.setAttribute('role','tab');tab.setAttribute('aria-selected',String(item===active));tab.tabIndex=item===active?0:-1;tab.id=`tab-${item.id}`;tab.setAttribute('aria-controls',item.panel?.id || 'messages');tab.innerHTML=icon==='SmartReport'?GENERATION_ICONS.BookOpen:ICONS[icon];const name=document.createElement('span');name.textContent=item.title;tab.append(name);tab.title=item.title;
    tab.onclick=()=>select(item);
    tab.onkeydown=event=>{const index=items.indexOf(item);let next;if(event.key==='ArrowRight')next=(index+1)%items.length;else if(event.key==='ArrowLeft')next=(index-1+items.length)%items.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=items.length-1;else if(event.key==='Delete'){event.preventDefault();close(item);return;}else return;event.preventDefault();select(items[next]);$(`#tab-${items[next].id}`).focus();};
    const remove=document.createElement('button');remove.className='tab-close';remove.innerHTML=ICONS.X;remove.setAttribute('aria-label',`关闭${label}：${item.title}`);remove.onclick=()=>close(item);
    group.append(tab,remove);list.append(group);
  });
  if(target==='#resource-tabs' && document.body.classList.contains('assets-collapsed'))bar.append(assetToggle);
  bar.append(list);
  if(add){const plus=document.createElement('button');plus.className='tab-add';plus.innerHTML=ICONS.Plus;plus.setAttribute('aria-label',`新建${label}`);plus.onclick=add;bar.append(plus);}
}
function rememberResource() { if(activeResource)activeResource.dirty=!$('#save').disabled; }
function renderResources() {
  resources.forEach(item=>{item.panel.hidden=item!==activeResource;item.panel.id=`resource-panel-${item.id}`;item.panel.setAttribute('role','tabpanel');item.panel.setAttribute('aria-labelledby',`tab-${item.id}`);});
  $('#save').disabled=!activeResource?.dirty;
  syncReportVersion();
  $('#reset').disabled=activeResource?.id!=='dashboard';
  syncReportHistory();
  document.body.classList.toggle('conversation-only',resources.length===0);
  if(!resources.length){document.body.classList.remove('conversation-collapsed','preview-mode');}
  renderTabStrip('#resource-tabs',resources,activeResource,selectResource,closeResource,null,'应用','SmartReport');
  syncConversationToggle();syncAssetToggle();
}
function selectResource(item) {rememberResource();activeResource=item;renderResources();}
function addResource() {
  rememberResource();const id=`document-${++nextTabId}`;const panel=document.createElement('section');panel.className='dashboard report-document';panel.innerHTML='<h1>未命名报告</h1><p class="muted">本地草稿</p><div class="panel"><div contenteditable="true" role="textbox" aria-label="报告正文" aria-multiline="true" data-placeholder="在这里编写报告内容…"></div></div>';
  $('.resource').append(panel);const item={id,title:`新建报告 ${nextTabId}`,panel,description:'新的分析报告',dirty:false};resources.push(item);activeResource=item;renderResources();panel.querySelector('[contenteditable]').focus();
}
function closeResource(item) {rememberResource();const index=resources.indexOf(item);resources.splice(index,1);item.panel.hidden=true;if(item.id!=='dashboard')item.panel.remove();if(item===activeResource)activeResource=resources[Math.min(index,resources.length-1)] || null;renderResources();if(activeResource)$(`#tab-${activeResource.id}`).focus();else $('#prompt').focus();}
function openDashboard() {if(!resources.some(item=>item.id==='dashboard'))resources.unshift({id:'dashboard',title:'冰箱生产日报',panel:dashboardPanel,description:'每日产量、达成率与质量表现',dirty:false});selectResource(resources.find(item=>item.id==='dashboard'));}
const toolboxButton=document.createElement('button');
toolboxButton.type='button';toolboxButton.className='composer-toolbox';
toolboxButton.setAttribute('aria-label','工具箱');toolboxButton.title='工具箱';
toolboxButton.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="7" width="18" height="14" rx="3"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12a22 22 0 0 0 18 0M9 12v3M15 12v3"/></svg>';
const toolboxPanel=document.createElement('div');
toolboxPanel.id='composer-toolbox-panel';toolboxPanel.className='composer-toolbox-panel';toolboxPanel.setAttribute('popover','auto');
const toolboxHeading=document.createElement('strong');toolboxHeading.textContent='选择分析任务';toolboxPanel.append(toolboxHeading);
['查看生产达标情况','对比各产线表现','核查指标计算口径'].forEach(task=>{
 const button=document.createElement('button');button.type='button';button.textContent=task;
 button.onclick=()=>{$('#prompt').value=task;activeChat.draft=task;toolboxPanel.hidePopover();$('#prompt').focus();};
 toolboxPanel.append(button);
});
document.body.append(toolboxPanel);
toolboxButton.setAttribute('popovertarget',toolboxPanel.id);
toolboxButton.setAttribute('aria-controls',toolboxPanel.id);
toolboxPanel.addEventListener('toggle',event=>{toolboxButton.setAttribute('aria-expanded',String(event.newState==='open'));if(event.newState==='open'){const rect=toolboxButton.getBoundingClientRect();toolboxPanel.style.left=`${Math.max(12,Math.min(rect.left,window.innerWidth-244))}px`;toolboxPanel.style.top=`${Math.max(12,rect.top-toolboxPanel.offsetHeight-8)}px`;}});
toolboxButton.setAttribute('aria-expanded','false');
const composerActions=$('#chat-form > div:last-child');composerActions.classList.add('composer-actions');

const addButton=document.createElement('button');addButton.type='button';addButton.className='composer-add';addButton.setAttribute('aria-label','添加');addButton.innerHTML=ICONS.Plus;addButton.title='添加';
const addPanel=document.createElement('div');addPanel.id='composer-add-panel';addPanel.className='composer-toolbox-panel';addPanel.setAttribute('popover','auto');
[['引用当前应用',()=>{if(activeResource){setContextLabel(activeResource.title);$('#context-chip').hidden=false;activeChat.contextTitle=activeResource.title;}}],['引用数据或知识',()=>{$('#prompt').value+='@';activeChat.draft=$('#prompt').value;$('#prompt').dispatchEvent(new Event('input',{bubbles:true}));}]].forEach(([label,action])=>{const button=document.createElement('button');button.type='button';button.textContent=label;button.onclick=()=>{action();addPanel.hidePopover();$('#prompt').focus();};addPanel.append(button);});
document.body.append(addPanel);addButton.setAttribute('popovertarget',addPanel.id);addButton.setAttribute('aria-expanded','false');
addPanel.addEventListener('toggle',event=>{addButton.setAttribute('aria-expanded',String(event.newState==='open'));if(event.newState==='open'){const rect=addButton.getBoundingClientRect();addPanel.style.left=`${Math.max(12,Math.min(rect.left,window.innerWidth-244))}px`;addPanel.style.top=`${Math.max(12,rect.top-addPanel.offsetHeight-8)}px`;}});
const modelSelect=document.createElement('select');modelSelect.className='composer-model';modelSelect.setAttribute('aria-label','模型选择');modelSelect.title='模型选择 · 本地交互演示';
[['deepseek-v3','DeepSeek V3'],['deepseek-r1','DeepSeek R1']].forEach(([value,label])=>{const option=document.createElement('option');option.value=value;option.textContent=label;modelSelect.append(option);});
composerActions.prepend(addButton,toolboxButton,modelSelect);
const welcomeTitle=document.createElement('h2');
welcomeTitle.className='chat-welcome-title';
welcomeTitle.innerHTML='<span>有什么能帮你<span class="welcome-cursor">_</span></span>';
welcomeTitle.hidden=true;
$('#chat-form').before(welcomeTitle);
const welcomeQuestions=document.createElement('div');
welcomeQuestions.className='chat-welcome-questions';
welcomeQuestions.setAttribute('aria-label','快捷问题');
welcomeQuestions.hidden=true;
const quickQuestionGroups=[
 ['昨天冰箱工厂达标了吗？','哪些产线没有完成生产计划？','生产达成率是怎么计算的？'],
 ['哪个时段的实际产量最高？','F 产线离达标还差多少台？','实际产量和合格产量有什么区别？'],
 ['昨天的生产合格率是多少？','对比各产线的计划与实际产量','完成生产计划还需要补产多少台？']
];
let quickQuestionGroup=0;
const quickQuestionButtons=[];
const questionTrack=document.createElement('div');questionTrack.className='chat-question-track';welcomeQuestions.append(questionTrack);
quickQuestionGroups[0].forEach(question=>{
  const button=document.createElement('button');
  button.type='button';
  const returnSymbol=document.createElement('span');
  returnSymbol.className='chat-welcome-return';returnSymbol.setAttribute('aria-hidden','true');returnSymbol.innerHTML='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M19 5v10H5m5-5-5 5 5 5"/></svg>';
  const label=document.createElement('span');label.textContent=question;
  button.append(label,returnSymbol);
  button.className='chat-quick-question';
  button.onclick=()=>{const value=label.textContent;$('#prompt').value=value;activeChat.draft=value;$('#prompt').focus();};
  quickQuestionButtons.push(label);
  questionTrack.append(button);
});
const refreshQuestions=document.createElement('button');
refreshQuestions.type='button';refreshQuestions.className='chat-questions-refresh';refreshQuestions.title='换一换';refreshQuestions.innerHTML='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 4v6h-6M4 20v-6h6"/><path d="M4.5 9a8 8 0 0 1 13.2-3L20 10M4 14l2.3 4A8 8 0 0 0 19.5 15"/></svg>';refreshQuestions.setAttribute('aria-label','换一换快捷问题');
refreshQuestions.onclick=()=>{questionTrack.scrollLeft=0;quickQuestionGroup=(quickQuestionGroup+1)%quickQuestionGroups.length;quickQuestionButtons.forEach((label,index)=>{label.textContent=quickQuestionGroups[quickQuestionGroup][index];});};
const questionControls=document.createElement('div');questionControls.className='chat-question-controls';
[-1,1].forEach(direction=>{const button=document.createElement('button');button.type='button';button.className='chat-question-nav';button.title=direction<0?'上一条':'下一条';button.setAttribute('aria-label',button.title+'快捷问题');button.innerHTML='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(direction<0?'m14 6-6 6 6 6':'m10 6 6 6-6 6')+'"/></svg>';button.onclick=()=>{questionTrack.scrollBy({left:direction*questionTrack.clientWidth,behavior:'smooth'});};questionControls.append(button);});
questionControls.append(refreshQuestions);welcomeQuestions.append(questionControls);
$('#chat-form').after(welcomeQuestions);
const welcomeExamples=document.createElement('section');
welcomeExamples.className='chat-welcome-examples';welcomeExamples.hidden=true;
welcomeExamples.setAttribute('aria-label','对话示例');
function buildWelcomeExamples() {
const examplesHeader=document.createElement('div');examplesHeader.className='chat-examples-header';
examplesHeader.innerHTML='<h3>看看可以怎么问</h3>';welcomeExamples.append(examplesHeader);
const exampleConversations=[
 {title:'从达标判断到异常核查',tag:'生产分析',summary:'判断达标 → 拆分产线 → 核查异常',turns:[['昨天冰箱工厂达标了吗？','按晨会冻结计划计算，计划达成率为 97.5%，低于 98% 达标线。'],['哪些产线没有达标？','B、D、F 产线未达标，可继续按班次查看缺口分布。'],['和设备异常有关系吗？','可对照同一时段的停机记录与产量变化。时间上的关联还需结合缺料、返修等记录核查。']]},
 {title:'从指标定义到明细核对',tag:'数据核查',summary:'理解指标 → 确认口径 → 查看明细',turns:[['生产达成率是怎么计算的？','本示例按合格产量 ÷ 晨会冻结计划产量计算，达标线为 98%。'],['这里的昨天是哪段时间？','本示例使用生产日：12 月 3 日 08:00 至 12 月 4 日 07:59。'],['查看各产线的计算明细','按产线展开计划量、合格产量与达成率，逐项核对汇总依据。']]}
];
exampleConversations.forEach((example,index)=>{
 const card=document.createElement('details');card.className='chat-example-card';
 const summary=document.createElement('summary');
 const text=document.createElement('span');text.className='chat-example-copy';
 const title=document.createElement('strong');title.textContent=index===0?'双周服务绩效报告':'游戏市场分析看板';
 const caption=document.createElement('span');caption.className='chat-example-caption';const typeIcon=document.createElement('span');typeIcon.className='chat-example-type-icon';typeIcon.setAttribute('aria-hidden','true');
 typeIcon.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+(index===0?'<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>':'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 9v12M13 17v-3M17 17v-5"/>')+'</svg>';
 caption.append(typeIcon,document.createTextNode(index===0?'智能报告':'智能看板'));
 text.append(title,caption);
 const cover=document.createElement('span');cover.className='chat-example-cover';
 const coverImage=document.createElement('img');coverImage.loading='lazy';coverImage.src=index===0?'/images/dataagent-report-slp.png':'/images/dataagent-report-gaming.png';coverImage.alt=index===0?'双周服务绩效报告封面':'游戏主机市场研究报告封面';coverImage.className='chat-example-cover-image';
 cover.append(coverImage);summary.append(cover,text);card.append(summary);
 const preview=document.createElement('div');preview.className='chat-example-preview';
 const note=document.createElement('p');note.className='chat-example-note';note.textContent='模拟对话 · 仅供参考';preview.append(note);
 example.turns.forEach(([question,answer])=>{const turn=document.createElement('div');turn.className='chat-example-turn';const q=document.createElement('p');q.className='chat-example-question';q.textContent=question;const a=document.createElement('p');a.className='chat-example-answer';a.textContent=answer;turn.append(q,a);preview.append(turn);});
 const use=document.createElement('button');use.type='button';use.className='chat-example-use';use.textContent='试试这个问题';use.onclick=()=>{$('#prompt').value=example.turns[0][0];activeChat.draft=example.turns[0][0];$('#prompt').focus();};preview.append(use);card.append(preview);
 card.addEventListener('toggle',()=>{if(card.open)welcomeExamples.querySelectorAll('details').forEach(other=>{if(other!==card)other.open=false;});});welcomeExamples.append(card);
});
}
welcomeQuestions.after(welcomeExamples);

function syncChatWelcome(){
  const empty=$('#messages').childElementCount===0;
  if (empty && !welcomeExamples.childElementCount) buildWelcomeExamples();
  $('.conversation').classList.toggle('is-new-chat',empty);
  welcomeTitle.hidden=!empty;welcomeQuestions.hidden=!empty;welcomeExamples.hidden=!empty;
  $('#messages').hidden=empty;
  const latestDemo = [...$('#messages').querySelectorAll('.clarification-demo')].at(-1);
  const recommendation = latestDemo?.dataset.recommendation || (!empty && $('#messages').textContent.includes('昨天冰箱工厂达标了吗') ? '哪些产线没有达标，主要差在哪里？' : '');
  $('.composer-input').classList.toggle('has-follow-up',Boolean(recommendation));
  $('#chat-form').classList.toggle('is-preview-active',document.body.classList.contains('clarification-embed') && latestDemo?.dataset.mode === 'missing');
  $('#prompt').dataset.recommendation = recommendation;
  $('#prompt').placeholder=recommendation || '/ 选择任务技能，@ 引用分析对象';
  const hint=$('.composer-hint');
  if(recommendation){hint.replaceChildren();const key=document.createElement('kbd');key.textContent='Tab';const text=document.createElement('span');text.textContent=recommendation;hint.append(key,text);}
  else hint.innerHTML='<span><kbd>/</kbd> 选择任务技能</span><span><kbd>@</kbd> 引用分析对象</span>';

}
function rememberChat() {activeChat.nodes=[...$('#messages').childNodes];activeChat.draft=$('#prompt').value;activeChat.context=!$('#context-chip').hidden;activeChat.scroll=$('#messages').scrollTop;}
function renderChats() {$('#messages').replaceChildren(...activeChat.nodes);$('#prompt').value=activeChat.draft;$('#context-chip').hidden=!activeChat.context;setContextLabel(activeChat.contextTitle || activeResource?.title || '未选择应用');$('#messages').scrollTop=activeChat.scroll;$('#messages').setAttribute('role','tabpanel');$('#messages').setAttribute('aria-labelledby',`tab-${activeChat.id}`);renderTabStrip('#conversation-tabs',chats,activeChat,selectChat,closeChat,addChat,'对话','ChatCenteredDots');syncConversationToggle();syncAssetToggle();syncChatWelcome();}
function selectChat(item) {rememberChat();activeChat=item;renderChats();}
function addChat() {rememberChat();const id=++nextTabId;const item={id:`chat-${id}`,title:`新对话 ${id}`,nodes:[],draft:'',context:false,scroll:0};chats.push(item);activeChat=item;renderChats();$('#prompt').focus();}
function closeChat(item) {
  rememberChat();
  DataAgentChart.disposeAll(item.nodes);
  const index = chats.indexOf(item);
  chats.splice(index, 1);
  if (item === activeChat) {
    activeChat = chats[Math.min(index, chats.length - 1)];
    if (!activeChat) { activeChat = item; addChat(); return; }
  }
  renderChats();
  $(`#tab-${activeChat.id}`).focus();
}
const conversationPanel=$('.conversation');
conversationPanel.id='conversation-sidebar';
const conversationToggle=document.createElement('button');
conversationToggle.type='button';conversationToggle.className='conversation-panel-toggle';
conversationToggle.setAttribute('aria-controls','conversation-sidebar');
conversationToggle.innerHTML=ICONS.PanelRight;
function syncConversationToggle(){
  const collapsed=document.body.classList.contains('conversation-collapsed');
  const solo=document.body.classList.contains('conversation-only');
  conversationToggle.hidden=solo;
  conversationToggle.setAttribute('aria-expanded',String(!collapsed));
  conversationToggle.setAttribute('aria-label',collapsed?'展开对话面板':'收起对话面板');
  conversationToggle.title=collapsed?'展开对话面板':'收起对话面板';
  conversationPanel.inert=collapsed;
  $(collapsed?'#resource-tabs':'#conversation-tabs').append(conversationToggle);
}
conversationToggle.onclick=()=>{document.body.classList.toggle('conversation-collapsed');syncConversationToggle();conversationToggle.focus();};
const conversationResizer=document.createElement('div');
conversationResizer.className='conversation-resizer';conversationResizer.tabIndex=0;
conversationResizer.setAttribute('role','separator');conversationResizer.setAttribute('aria-orientation','vertical');conversationResizer.setAttribute('aria-label','调整对话面板宽度');conversationResizer.setAttribute('aria-controls','conversation-sidebar');
conversationResizer.title='拖动调整宽度，双击恢复默认';conversationPanel.append(conversationResizer);
let conversationWidth=380,conversationResizeStart;
function resizeConversation(value){const left=document.body.classList.contains('assets-collapsed')?0:assetPanel.getBoundingClientRect().width;const max=Math.max(280,Math.min(560,window.innerWidth-left-360));conversationWidth=Math.round(Math.max(280,Math.min(max,value)));document.documentElement.style.setProperty('--conversation-width',`${conversationWidth}px`);conversationResizer.setAttribute('aria-valuemin','280');conversationResizer.setAttribute('aria-valuemax',String(max));conversationResizer.setAttribute('aria-valuenow',String(conversationWidth));}
conversationResizer.onpointerdown=event=>{if(event.button!==0)return;event.preventDefault();conversationResizer.focus();conversationResizeStart={x:event.clientX,width:conversationPanel.getBoundingClientRect().width};conversationResizer.setPointerCapture(event.pointerId);document.body.classList.add('resizing-conversation');};
conversationResizer.onpointermove=event=>{if(conversationResizeStart)resizeConversation(conversationResizeStart.width+conversationResizeStart.x-event.clientX);};
const endConversationResize=()=>{conversationResizeStart=null;document.body.classList.remove('resizing-conversation');};
conversationResizer.onpointerup=endConversationResize;conversationResizer.onpointercancel=endConversationResize;conversationResizer.onlostpointercapture=endConversationResize;
conversationResizer.ondblclick=()=>resizeConversation(380);
conversationResizer.onkeydown=event=>{let width;if(event.key==='ArrowLeft')width=conversationWidth+10;else if(event.key==='ArrowRight')width=conversationWidth-10;else if(event.key==='Home')width=280;else if(event.key==='End')width=560;else return;event.preventDefault();resizeConversation(width);};
window.addEventListener('resize',()=>resizeConversation(conversationWidth));resizeConversation(conversationWidth);
if (fullWorkbench) renderResources();
if (!reportOnly) renderChats();

$('.resource').addEventListener('input', event => { if (event.target.matches('[contenteditable]')) { activeResource.dirty=true;$('#save').disabled=false; } });

$('#plan-confirmation').addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget;
  const version = form.querySelector('input:checked').value;
  const feedback = form.querySelector('.plan-feedback');
  feedback.textContent = `已确认使用${version}，按合格产量 ÷ 计划产量、98% 达标线继续核查。当前为本地示例，尚未连接生产数据。`;
  feedback.hidden = false;
  form.querySelector('button').textContent = '已确认';
});
$('#plan-confirmation').addEventListener('change', event => {
  const form = event.currentTarget;
  form.querySelector('.plan-feedback').hidden = true;
  form.querySelector('button').textContent = '确认并继续';
});

document.querySelectorAll('[data-report-context]').forEach(button=>button.addEventListener('click',()=>{
  const title=`冰箱生产日报 · ${productionDate} · ${button.dataset.reportContext}`;
  activeChat.context=true;activeChat.contextTitle=title;
  setContextLabel(title);$('#context-chip').hidden=false;
  document.body.classList.remove('conversation-collapsed');syncConversationToggle();
  $('#prompt').focus();
}));

// Isolated welcome view shared by the portfolio and the full demo.
if(view==='welcome'){
 addChat();
 document.activeElement?.blur();
}
if(view==='follow-up'){
 document.body.classList.add('follow-up-embed');
 $('#messages').scrollTop=0;
}

// Task and reference menus update the draft without submitting automatically.
const slashPrompt=$('#prompt');
const slashMenu=document.createElement('div');
slashMenu.id='composer-slash-menu';slashMenu.className='composer-slash-menu';
slashMenu.setAttribute('popover','manual');slashMenu.setAttribute('role','listbox');slashMenu.setAttribute('aria-label','选择任务');
document.body.append(slashMenu);
const generationCommands=[
 {label:'创建报告',icon:GENERATION_ICONS.BookOpen,color:'purple'},
 {label:'创建仪表盘',icon:GENERATION_ICONS.SquaresFour,color:'blue'},
 {label:'创建数字大屏',icon:GENERATION_ICONS.Monitor,color:'green'},
];
const slashCommands=[
 ...generationCommands.map(command=>({...command,group:'智能生成'})),
 ...['生产缺口分析','生成晨会看板','核查异常原因'].map(label=>({label,group:'Skill',icon:ICONS.SkillOutline,color:'purple'})),
 {label:'钉钉 MCP',group:'MCP',icon:ICONS.MessageSend,color:'blue',title:'钉钉 MCP · 本地模拟'},
];
const referenceCommands=[
 ...tables.slice(0,2).map(label=>({label,group:'数据',icon:RESOURCE_ICONS.Table,color:'blue'})),
 ...['计划达成率','生产合格率'].map(label=>({label,group:'指标',icon:GENERATION_ICONS.Gauge,color:'purple'})),
 ...['生产指标口径说明','生产晨会业务规则'].map(label=>({label,group:'知识',icon:RESOURCE_ICONS.FileText,color:'green'})),
];
let slashMatches=[],slashIndex=0,slashRange=null,composerTrigger='/';
function closeSlashMenu(){
 if(slashMenu.matches(':popover-open'))slashMenu.hidePopover();
 slashPrompt.removeAttribute('aria-controls');slashPrompt.removeAttribute('aria-activedescendant');
 slashRange=null;
}
function positionSlashMenu(){
 const rect=$('#chat-form').getBoundingClientRect();
 slashMenu.style.width=`${Math.min(rect.width,innerWidth-24)}px`;
 slashMenu.style.left=`${Math.max(12,Math.min(rect.left,innerWidth-slashMenu.offsetWidth-12))}px`;
 slashMenu.style.top=`${Math.max(12,rect.top-slashMenu.offsetHeight-8)}px`;
}
function highlightSlashItem(){
 [...slashMenu.querySelectorAll('[role="option"]')].forEach((button,index)=>button.setAttribute('aria-selected',String(index===slashIndex)));
 slashPrompt.setAttribute('aria-activedescendant',`slash-option-${slashIndex}`);
}
function chooseSlashCommand(index){
 if(!slashRange)return;
 const command=slashMatches[index];
 if(!command)return;
 slashPrompt.setRangeText(`${composerTrigger==='@'?'@':''}${command.label} `,slashRange.start,slashRange.end,'end');
 activeChat.draft=slashPrompt.value;closeSlashMenu();slashPrompt.focus();
}
function syncSlashMenu(){
 const caret=slashPrompt.selectionStart;
 const match=slashPrompt.value.slice(0,caret).match(/([/@])([^\s/@]*)$/);
 if(!match||slashPrompt.selectionEnd!==caret){closeSlashMenu();return;}
 composerTrigger=match[1];
 slashMenu.setAttribute('aria-label',composerTrigger==='@'?'引用分析对象':'选择任务');
 const commands=composerTrigger==='@'?referenceCommands:slashCommands;
 slashMatches=commands.filter(command=>`${command.label} ${command.group}`.toLowerCase().includes(match[2].toLowerCase()));
 slashRange={start:caret-match[2].length-1,end:caret};slashIndex=0;
 renderSlashMenu();
}
function renderSlashMenu(){
 slashMenu.replaceChildren();
 const items=document.createElement('div');items.className='slash-menu-items';slashMenu.append(items);
 if(!slashMatches.length){const empty=document.createElement('div');empty.className='slash-menu-empty';empty.textContent='未找到匹配项';items.append(empty);}
 slashMatches.forEach((command,index)=>{
  if(index===0||slashMatches[index-1].group!==command.group){const heading=document.createElement('div');heading.className='slash-menu-heading';heading.textContent=command.group;items.append(heading);}
  const button=document.createElement('button');button.type='button';button.tabIndex=-1;
  button.id=`slash-option-${index}`;button.setAttribute('role','option');
  if(command.title)button.title=command.title;
  button.innerHTML=`<span class="slash-menu-icon ${command.color}" aria-hidden="true">${command.icon}</span><span>${command.label}</span>`;
  button.onpointerdown=event=>event.preventDefault();button.onclick=()=>chooseSlashCommand(index);
  button.onpointermove=()=>{slashIndex=index;highlightSlashItem();};items.append(button);
 });
 slashPrompt.setAttribute('aria-controls',slashMenu.id);
 if(slashMatches.length)highlightSlashItem();else slashPrompt.removeAttribute('aria-activedescendant');
 if(!slashMenu.matches(':popover-open'))slashMenu.showPopover();positionSlashMenu();
}
slashPrompt.addEventListener('input',syncSlashMenu);
slashPrompt.addEventListener('click',syncSlashMenu);
slashPrompt.addEventListener('blur',closeSlashMenu);
slashPrompt.addEventListener('keydown',event=>{
 if(event.isComposing||!slashMenu.matches(':popover-open'))return;
 if(['ArrowDown','ArrowUp','Enter','Escape','Tab'].includes(event.key)){
  event.preventDefault();event.stopImmediatePropagation();
  if(event.key==='Escape'||event.key==='Tab'){closeSlashMenu();return;}
  if(!slashMatches.length)return;
  if(event.key==='Enter'){chooseSlashCommand(slashIndex);return;}
  slashIndex=(slashIndex+(event.key==='ArrowDown'?1:-1)+slashMatches.length)%slashMatches.length;highlightSlashItem();
  slashMenu.querySelector(`[id="slash-option-${slashIndex}"]`)?.scrollIntoView({block:'nearest'});
 }
},true);
document.addEventListener('pointerdown',event=>{if(!slashMenu.contains(event.target)&&event.target!==slashPrompt)closeSlashMenu();});
window.addEventListener('resize',()=>{if(slashMenu.matches(':popover-open'))positionSlashMenu();});
new ResizeObserver(()=>{if(slashMenu.matches(':popover-open'))positionSlashMenu();}).observe($('#chat-form'));
if(view==='slash-menu'||view==='reference-menu'){
 document.body.classList.add('slash-menu-embed');
 const previewMessages=$('#messages');
 previewMessages.scrollTop+=equipmentConversation.getBoundingClientRect().top-previewMessages.getBoundingClientRect().top-16;
 slashPrompt.value=view==='reference-menu'?'@生产':'/';slashPrompt.setSelectionRange(slashPrompt.value.length,slashPrompt.value.length);
 syncSlashMenu();
}

// Dedicated preview routes use the same interactive scenarios as the full composer.
if (isClarification) {
 document.body.classList.add('clarification-embed');
 if (view === 'clarification-chart') {
  document.body.classList.add('clarification-process-only');
 }
 if (view === 'clarification-missing') {
  document.body.classList.add('clarification-hide-composer');
 }
 $('#messages').replaceChildren(createClarificationDemo(view.replace('clarification-', ''), resultDay));
 if (view === 'clarification-chart') $('#messages .chart-type-dropdown').open = true;
 syncChatWelcome();
 $('#messages').scrollTop = 0;
}

$('#prompt').addEventListener('keydown',event=>{
 if(event.key==='Tab'&&!event.shiftKey&&!event.isComposing&&!event.currentTarget.value&&event.currentTarget.dataset.recommendation){
  event.preventDefault();event.currentTarget.value=event.currentTarget.dataset.recommendation;
  activeChat.draft=event.currentTarget.value;event.currentTarget.dispatchEvent(new Event('input',{bubbles:true}));
 }
});

if (isVerification) {
 document.body.classList.add('verification-embed');
 if (view === 'verification-number') document.body.classList.add('verification-number-embed');
 if (view === 'verification-reason') document.body.classList.add('verification-reason-embed');
 $('#messages').replaceChildren(createVerificationDemo(view.replace('verification-', ''), resultDay));
 syncChatWelcome();
 $('#messages').scrollTop=0;
}

function locateVerificationResource(name) {
 document.body.classList.remove('assets-collapsed');
 if(document.body.classList.contains('verification-embed')) document.body.classList.add('verification-resource-embed');
 selectSection(name==='计划达成率'||name==='生产合格率'?'语义加工':'资产接入');
 syncAssetToggle();
 const target=[...document.querySelectorAll('[data-resource-key]')].find(node=>node.dataset.resourceKey===name);
 if(!target)return;
 for(let node=target.parentElement;node;node=node.parentElement)if(node.tagName==='DETAILS')node.open=true;
 document.querySelectorAll('.verification-resource-selected').forEach(node=>node.classList.remove('verification-resource-selected'));
 target.classList.add('verification-resource-selected');target.focus({preventScroll:true});target.scrollIntoView({block:'nearest'});
}
document.addEventListener('locate-verification-resource',event=>locateVerificationResource(event.detail));
if(view==='verification-details' || view==='verification-number') locateVerificationResource('MES Reporting');

if (isReportDemo) {
 document.body.classList.add('clarification-embed', 'report-embed');
 if (reportView === 'document') document.body.classList.add('report-document-embed');
 $('#messages').replaceChildren(createReportDemo(reportView, resultDay, productionDates, getDemoProductionDay));
 syncChatWelcome();
 $('#messages').scrollTop = 0;
 if (reportView === 'followup') document.body.classList.add('report-followup-embed');
 if (reportView === 'impact') {
  document.body.classList.add('report-impact-embed');
  const icon = $('#context-chip .context-icon');
  if (icon) icon.innerHTML = ICONS.ChartBar;
  setContextLabel('各产线计划达成率');
  $('#context-chip').hidden = false;
  $('#context-chip').classList.add('is-chart-reference');
  activeChat.context = true;
  activeChat.contextTitle = '各产线计划达成率';
  $('#prompt').placeholder = '继续分析...';
  const hint = $('.composer-hint');
  hint.replaceChildren();
  const text = document.createElement('span');
  text.textContent = '继续分析...';
  hint.append(text);
 }
}

function applyApplicationReport() {
  if (!document.body.classList.contains('application-embed')) return;
  $('.dashboard-sheet').dataset.productionStatus = 'miss';
  $('#production-date-label').textContent = '2026/12/03';
  $('#report-metadata').textContent = '统计期间：2026-12-03 08:00—2026-12-04 07:59 · 晨会冻结计划';
  const overview = $('#report-overview');
  const overviewBody = $('#report-overview-body');
  overview.hidden = true;
  overviewBody.textContent = '昨天冰箱工厂按晨会冻结计划核算：合格产量 11,640 台，计划产量 12,000 台，达成率 97.0%，未到 98% 达标线。距达标还差 120 台，距完成计划还差 360 台。报告先给出这个结论，再说明缺口落在哪条产线，以及停机能不能解释 B 线夜班的少产。影响量尚未核验，不把停机直接写成原因。';
  $('#metric-qualified').innerHTML = '11,640<small>计划 12,000 台</small>';
  $('#metric-rate').textContent = '97.0%';
  const gapLabel = $('#metric-yield').closest('section').querySelector('.metric-label');
  const gapText = [...gapLabel.childNodes].find(node => node.nodeType === Node.TEXT_NODE);
  if (gapText) gapText.textContent = '距完成计划';
  $('#formula-yield').textContent = '距完成计划 = 计划产量 − 合格产量，为 360 台。98% 达标线对应 11,760 台，距达标还差 120 台。';
  $('#metric-yield').innerHTML = '360<small>距达标 120 台</small>';
  const rename = (button, label) => { if (!button) return; button.setAttribute('aria-label', label); button.title = label; };
  rename($('#metric-yield').closest('section').querySelector('.card-context'), '将距完成计划添加到对话');
  rename($('#metric-yield').closest('section').querySelector('.metric-info-button'), '距完成计划怎么计算');
  $('#sales-insight').textContent = '14:00 产量最高，08:00 最低。上午起步偏低，午后升到高位，16:00 仍然接近峰值，18:00 略有回落。时段差异先对照排班、交接和停机记录，不把某一小时的高低直接写成原因。';
  $('#share-insight').textContent = 'B、D、F 产线未达到 98% 达标线，其中 F 产线最低。A、C、E、G 已达标，全厂缺口主要落在这三条未达标产线。建议先核对 F 产线的产量与质量记录，再看 B、D 是否集中在同一班次。';
  $('#report-supplement').innerHTML = `<section class="report-section"><h2>异常证据与下一步</h2><p>B 线夜班比计划少产了 <strong>320 台</strong>。晨会上可先请设备组核实这段停机，再请班组长对照工单报工核对。</p><ul><li><strong>已确认：</strong>生产记录显示 B 线夜班相对冻结计划少产 320 台；设备日志记录了 42 分钟停机。这两项分别来自生产记录和设备日志。</li><li><strong>可能解释：</strong>停机可能是夜班低产的原因之一。目前只知道停机与低产发生在同一时段；尚不清楚停机前产量是否已经偏低，或重启后是否恢复。</li><li><strong>还要核对：</strong>先确认停机起止时间与受影响工单，再对照该时段应产与实际报工。若停机前产量已下降，或重启后仍未恢复，还需继续排查缺料、换型或报工延迟等因素。</li></ul></section>`;
}

// Isolate the existing central application without recreating its report UI.
if (view === 'report-workspace') {
 document.body.classList.add('report-workspace-embed', 'assets-collapsed');
 openDashboard();
 $('#messages').scrollTop = 0;
}
if (view === 'report-version-preview') {
 document.body.classList.add('application-embed', 'report-version-preview');
 openDashboard();
 openVersionMenu();
}

if (view === 'report-change-workspace') {
 document.body.classList.add('report-chat-embed', 'report-change-embed', 'assets-collapsed');
 openDashboard();
 const target = $('#share-chart').closest('.chart-panel');
 target.classList.add('report-change-target');
 const changeChat = document.createElement('section');
 changeChat.className = 'report-chat-demo';
 changeChat.setAttribute('aria-label', '报告修改与变更反馈');
 changeChat.innerHTML = `<span class="report-change-reference"><span aria-hidden="true">${ICONS.ChartBar}</span>各产线计划达成率</span>
<div class="user-message">把各产线计划达成率图改成折线图。</div>
<details class="thinking" open><summary><span>处理完成<span class="execution-duration">(58秒)</span></span><span class="execution-chevron">${ICONS.CaretRight}</span></summary>
<p>已定位「各产线计划达成率」，沿用原始数据和口径。</p></details>
<article class="report-demo-surface report-change-summary">
<header><h3>各产线计划达成率</h3></header>
<div class="report-change-line-chart"></div>
</article>
<button type="button" class="report-demo-primary report-change-confirm">确认并继续</button>
<p class="report-change-confirmation" role="status"></p>`;
 $('#messages').replaceChildren(changeChat);
 const confirmChange = changeChat.querySelector('.report-change-confirm');
 confirmChange.addEventListener('click', () => {
  setReportState(productionDate, chartType, 'line');
  target.classList.remove('report-change-target');
  confirmChange.disabled = true;
  changeChat.querySelector('.report-change-confirmation').textContent = '已更新报告草稿，尚未发布。';
 });
 new DataAgentChart(changeChat.querySelector('.report-change-line-chart'), {
  name: '各产线计划达成率',
  values: productionDay.lines.map(line => Number(line.rate.toFixed(1))),
  labels: productionDay.lines.map(line => line.name.replace(' 产线', '')),
  colorToken: '--chart-share',
  max: 110,
  unit: '%',
  type: 'line',
  target: 98,
 });
 $('#messages').scrollTop = 0;
}

if (view === 'report-chat') {
 document.body.classList.add('report-chat-embed', 'assets-collapsed');
 const publishCursor = document.createElement('span');
 publishCursor.className = 'report-publish-cursor';
 publishCursor.setAttribute('aria-hidden', 'true');
 publishCursor.innerHTML = '<svg viewBox="0 0 32 40" fill="none"><path d="M3 2L27 23L16 24L22 36L16 39L10 27L3 35V2Z" fill="#202124" stroke="white" stroke-width="2.5" stroke-linejoin="round"/></svg>';
 $('.report-publish-actions').append(publishCursor);
 openDashboard();
 const reportChat = document.createElement('section');
 reportChat.className = 'report-chat-demo';
 reportChat.setAttribute('aria-label', '创建冰箱生产日报');
 reportChat.innerHTML = `<div class="user-message">创建一个冰箱生产日报</div>
<details class="thinking"><summary><span>处理完成</span><span class="execution-duration">（1分23秒）</span><span class="execution-chevron">${ICONS.CaretRight}</span></summary>
<p>正在整理昨日产量、计划与产线对比，并生成报告草稿。</p>
<div class="tool tool-call"><span>${RESOURCE_ICONS.Skill}</span><span class="tool-name">创建报告</span><span class="tool-detail">冰箱生产日报</span></div></details>
<p>报告已创建，目前还是草稿。里面已经放好当日产量概览、合格产量和计划达成率等核心指标，以及分时段产量、各产线对照 98% 达标线的对比。请先核对内容和口径是否符合这次汇报；确认后可以发布给读者，也可以先保存，之后再改。</p>
<div class="file-card report-chat-card"><span class="generation-icon purple">${GENERATION_ICONS.BookOpen}</span><span><strong>冰箱生产日报</strong><small>2026/12/03 08:00 - 2026/12/04 07:59</small></span></div>
<p>报告中包含</p>
<table class="report-chat-table" aria-label="报告中包含的内容"><thead><tr><th scope="col">内容</th><th scope="col">说明</th></tr></thead><tbody>
<tr><td>概览</td><td>当日产量与达成结论</td></tr>
<tr><td>核心指标</td><td>合格产量、计划达成率、生产合格率</td></tr>
<tr><td>分时段实际产量</td><td>按小时查看产量波动</td></tr>
<tr><td>各产线计划达成率</td><td>对照 98% 达标线</td></tr>
</tbody></table>`;
 $('#messages').replaceChildren(reportChat);
 $('#messages').scrollTop = 0;
}

if (view === 'application') {
 document.body.classList.add('application-embed');
 openDashboard();
 applyApplicationReport();
 if (params.get('select') === '1') {
  const presentSelection = () => {
   const block = $('#share-chart')?.closest('.chart-panel');
   const report = $('.dashboard:not([hidden])') || $('.dashboard');
   if (!block || block.getBoundingClientRect().height < 20 || !report) return false;
   closeReportSelection?.();
   closeReportSelection = startReportSelection(report, $('#report-note'), () => {}, block);
   return true;
  };
  const timer = window.setInterval(() => { if (presentSelection()) window.clearInterval(timer); }, 100);
  window.setTimeout(() => window.clearInterval(timer), 1500);
  let selectionFrame = 0;
  const scheduleSelection = () => {
   cancelAnimationFrame(selectionFrame);
   selectionFrame = requestAnimationFrame(presentSelection);
  };
  // Recreate after existing resize/scroll close handlers finish.
  window.addEventListener('resize', scheduleSelection);
  ($('.dashboard:not([hidden])') || $('.dashboard'))?.addEventListener('scroll', scheduleSelection, { passive: true });
  window.addEventListener('pagehide', () => {
   window.clearInterval(timer);
   cancelAnimationFrame(selectionFrame);
  }, { once: true });
 }
}

// First-screen workbench copy for「选对内容」; keep content editable without changing the hero embed.
if (view === 'content-selection') {
 document.body.classList.add('content-selection-embed', 'assets-collapsed');
 openDashboard();
 const salesPanel = $('#sales-chart')?.closest('.chart-panel');
 if (salesPanel) {
  salesPanel.classList.add('content-selection-insert-card');
  const insertButton = document.createElement('button');
  insertButton.type = 'button';
  insertButton.className = 'content-selection-insert-btn';
  insertButton.setAttribute('aria-label', '插入图表');
  insertButton.title = '插入图表';
  insertButton.innerHTML = ICONS.Insert;
  salesPanel.append(insertButton);
 }
 const selectionDemo = document.createElement('section');
 selectionDemo.className = 'content-selection-demo';
 selectionDemo.setAttribute('aria-label', '生成冰箱生产日报对话示例');
 selectionDemo.innerHTML = `<div class="user-message">生成一份冰箱生产日报</div>
<details class="thinking" open><summary><span>处理完成</span><span class="execution-duration">（38秒）</span><span class="execution-chevron" data-icon="CaretRight"></span></summary><p>已汇总当日产量、达成率与产线对比，准备生成报告草稿供确认。</p>
<div class="tool tool-call"><span data-icon="Skill"></span><span class="tool-name">创建报告</span><span class="tool-detail">skill.call("生成生产日报", { factory: "冰箱工厂", date: "${productionDate}" })</span></div></details>
<p>即将生成报告，报告包含：</p>
<form class="content-selection-report-form" id="content-selection-report">
<table class="content-selection-report-table" aria-label="报告内容确认">
<thead><tr><th scope="col" aria-label="选择"></th><th scope="col">图表名称</th><th scope="col">说明</th></tr></thead>
<tbody>
<tr><td><input type="checkbox" name="report-item" value="overview" checked aria-label="选择概览"></td><td>概览</td><td>当日达成结论与风险提示</td></tr>
<tr><td><input type="checkbox" name="report-item" value="hourly" checked aria-label="选择分时段实际产量"></td><td>分时段实际产量</td><td>按小时展示产量波动</td></tr>
<tr><td><input type="checkbox" name="report-item" value="lines" checked aria-label="选择各产线计划达成率"></td><td>各产线计划达成率</td><td>对比各产线达标情况</td></tr>
<tr><td><input type="checkbox" name="report-item" value="detail" checked aria-label="选择产线生产明细"></td><td>产线生产明细</td><td>计划、合格与达成率明细</td></tr>
</tbody>
</table>
<button type="submit">确认并继续</button>
<p class="plan-feedback" role="status" hidden></p>
</form>`;
 selectionDemo.querySelectorAll('[data-icon]').forEach(node => {
  node.innerHTML = node.dataset.icon === 'Skill' ? RESOURCE_ICONS.Skill : ICONS[node.dataset.icon] || '';
 });
 const reportForm = selectionDemo.querySelector('#content-selection-report');
 reportForm?.addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget;
  const count = form.querySelectorAll('input[name="report-item"]:checked').length;
  const feedback = form.querySelector('.plan-feedback');
  feedback.textContent = count ? `已确认 ${count} 项内容，正在生成报告草稿。` : '请至少选择一项报告内容。';
  feedback.hidden = false;
  if (count) form.querySelector('button[type="submit"]').textContent = '已确认';
 });
 reportForm?.addEventListener('change', event => {
  const form = event.currentTarget;
  form.querySelector('.plan-feedback').hidden = true;
  form.querySelector('button[type="submit"]').textContent = '确认并继续';
 });
 $('#messages').replaceChildren(selectionDemo);
 activeChat.nodes = [selectionDemo];
 activeChat.title = '生产日报';
 activeChat.scroll = 0;
 renderChats();
 $('#messages').scrollTop = 0;
}
