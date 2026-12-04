import { productionDates, productionHours, getProductionDay as getDemoProductionDay } from './production-data.js';
import { RESOURCE_ICONS } from './resource-icons.js';
import { ICONS } from './icons.js';
import { DataAgentChart } from '../../src/components/dataagent-prototype/DataAgentChart';
// Standalone UI prototype. All records and replies are local demonstration data.
const $ = selector => document.querySelector(selector);
document.querySelectorAll('[data-icon]').forEach(node => { node.innerHTML = node.dataset.icon==='Skill' ? RESOURCE_ICONS.Sparkle : ICONS[node.dataset.icon] || ''; });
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
let assetWidth=260;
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
assetResizer.ondblclick=()=>resizeAssets(260);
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
  {id:'v2',label:'v 2.0',date:'2026-12-02',type:'bar',status:'published'},
  {id:'v1',label:'v 1.0',date:'2026-12-01',type:'bar',status:'published'}
];
let reportVersion='draft';
let reportDraft={date:productionDate,type:chartType,shareType,detailType,records:editedRecords};
function syncReportVersion() {
  const isDashboard=activeResource?.id==='dashboard';
  $('#report-version').hidden=!isDashboard;
  if(!isDashboard)return;
  $('#report-version').classList.toggle('is-unsaved',reportVersion==='draft');
  $('#report-version-label').textContent=reportVersion==='draft'?'（未命名）':reportVersions.find(v=>v.id===reportVersion).label;
  const currentVersion=reportVersions.find(v=>v.id===reportVersion);
  const status=reportVersion==='draft'?'未保存':currentVersion.status==='published'?'已发布':'草稿';
  $('#report-version-status').textContent=status;
  $('#report-version').dataset.status=status;
  $('#save').textContent='保存草稿';
  $('#report-version-menu').replaceChildren(...[{id:'draft',label:'（未命名）'},...reportVersions].map(version=>{
    const option=document.createElement('button');option.type='button';option.className='version-option';option.tabIndex=-1;
    option.classList.toggle('is-unsaved',version.id==='draft');
    option.setAttribute('role','menuitemradio');option.setAttribute('aria-checked',String(version.id===reportVersion));
    const label=document.createElement('span');label.className='version-option-label';label.textContent=version.label;
    {const status=document.createElement('small');status.className='version-draft-status';status.textContent=version.id==='draft'?'未保存':version.status==='published'?'已发布':'草稿';status.dataset.status=status.textContent;label.append(status);}
    option.append(label);
    option.onclick=()=>{selectReportVersion(version.id);closeVersionMenu(true);};return option;
  }));
  $('#save').disabled=reportVersion!=='draft';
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
  menu.style.left=`${Math.max(8,Math.min(rect.right-180,window.innerWidth-188))}px`;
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
window.addEventListener('resize',()=>closeVersionMenu());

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


const salesChart = new DataAgentChart($('#sales-chart'), { name: '实际产量', values: productionDay.hourly, labels: productionHours, colorToken: '--chart-sales', max: 2500, unit: '台', type: 'bar' });
const shareChart = new DataAgentChart($('#share-chart'), { name: '计划达成率', values: productionDay.lines.map(line=>Number(line.rate.toFixed(1))), labels: productionDay.lines.map(line=>line.name), colorToken: '--chart-share', max: 110, unit: '%', type: 'bar', target: 98 });
let detailChart;
function renderCharts() {
  $('.detail table').hidden=detailType!=='table';
  $('#detail-chart-view').hidden=detailType==='table';
  if(detailType!=='table'){
    if(!detailChart)detailChart=new DataAgentChart($('#detail-chart'),{name:'合格产量',values:[],colorToken:'--chart-sales',max:3000,unit:'台',type:'bar'});
    detailChart.updateData(productionDay.lines.map(line=>line.qualified),productionDay.lines.map(line=>line.name),Math.ceil(Math.max(...productionDay.lines.map(line=>line.qualified))/500)*500);
    detailChart.setType(detailType);
  }
  salesChart.setType(chartType); shareChart.setType(shareType);
  document.querySelectorAll('[data-chart-type]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.chartType===(button.dataset.chart==='sales'?chartType:button.dataset.chart==='share'?shareType:detailType))));
}
document.querySelectorAll('[data-chart-type]').forEach(button=>{
  button.onclick=()=>{setReportState(productionDate,button.dataset.chart==='sales'?button.dataset.chartType:chartType,button.dataset.chart==='share'?button.dataset.chartType:shareType,button.dataset.chart==='detail'?button.dataset.chartType:detailType);const menu=button.closest('details');menu.open=false;menu.querySelector('summary').focus();};
});
document.addEventListener('click',event=>document.querySelectorAll('.chart-type-dropdown[open]').forEach(menu=>{if(!menu.contains(event.target))menu.open=false;}));
document.addEventListener('keydown',event=>{if(event.key==='Escape')document.querySelectorAll('.chart-type-dropdown[open]').forEach(menu=>{menu.open=false;menu.querySelector('summary').focus();});});
window.addEventListener('pagehide', event => { if (!event.persisted) { salesChart.dispose(); shareChart.dispose(); detailChart?.dispose(); } });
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
  const leaf=(title,icon,description)=>{const button=document.createElement('button');button.className='resource-leaf';button.title=description;button.append(makeLabel(icon,title));button.onclick=()=>{list.querySelectorAll('.resource-leaf').forEach(node=>node.classList.toggle('selected',node===button));$('#prompt').value=`查看${title}`;$('#prompt').focus();};if(!isAssets)return button;const row=document.createElement('div');row.className='resource-leaf-row';row.append(button,moreActions(title));return row;};
  if(isAssets) {
    const groups=[{title:'数据源',icon:'Database',items:tables}, {title:'知识库',icon:'FileText',items:['生产指标口径说明','生产晨会业务规则']}, {title:'技能',icon:'Sparkle',items:['生产缺口分析','生成晨会看板','核查异常原因']}];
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
        const row=document.createElement('summary');row.innerHTML=ICONS.CaretRight;row.append(makeLabel('Table',name));row.title=name;detail.append(row);
        row.append(moreActions(name));
        detail.addEventListener('toggle',()=>expandedAssets.set(name,detail.open));
        ['id','merchant_id','created_at',name==='payments'?'amount':'name'].forEach((field,index)=>{const value=document.createElement('div');value.className='field';value.innerHTML=`<span>${field}</span><span>${['bigint','varchar','timestamp','varchar'][index]}</span>`;detail.append(value);});children.append(detail);
      });branch.append(children);list.append(branch);
    });
    if(!list.childElementCount){const empty=document.createElement('p');empty.className='empty';empty.textContent='没有匹配的资源';list.append(empty);}
  } else if(section==='智能生成') {
    const kinds=[{name:'多维表格',icon:'Table',tone:'green'},{name:'仪表盘',icon:'SquaresFour',tone:'blue'},{name:'报告',icon:'BookOpen',tone:'purple'},{name:'工作流',icon:'TreeStructure',tone:'orange'}];
    const badge=kind=>`<span class="generation-icon ${kind.tone}">${ICONS[kind.icon]}<span class="generation-spark">${ICONS.Sparkle}</span></span>`;
    const start=document.createElement('h3');start.textContent='开始生成';list.append(start);
    const grid=document.createElement('div');grid.className='generation-grid';
    kinds.forEach(kind=>{const button=document.createElement('button');button.type='button';button.className='generation-create';button.innerHTML=`${badge(kind)}<span>${kind.name}</span>`;button.onclick=()=>{document.body.classList.remove('conversation-collapsed');syncConversationToggle();$('#prompt').value=`帮我生成${kind.name}：`;$('#prompt').focus();};grid.append(button);});list.append(grid);
    const heading=document.createElement('h3');heading.textContent='我的构建';list.append(heading);
    const builds=[{kind:0,title:'基于 fee_rules 的多维表格',description:'按卡组织与月交易量档位透视'}, {kind:1,title:'冰箱工厂生产日报',description:'每日产量、计划达成与质量表现'}, {kind:2,title:'2022年各月销售业绩分析报告',description:'含 KPI 卡片与各月销量图表'}, {kind:3,title:'每日销售数据同步',description:'拉取、清洗并合并多源销售明细'}];
    builds.forEach(build=>{const button=document.createElement('button');button.type='button';button.className='generation-build';button.title=build.title;button.innerHTML=`${badge(kinds[build.kind])}<span class="generation-build-copy"><strong>${build.title}</strong><small>${build.description}</small></span>`;button.onclick=()=>{if(build.kind===1){openDashboard();return;}document.body.classList.remove('conversation-collapsed');syncConversationToggle();$('#prompt').value=`查看${build.title}`;$('#prompt').focus();};list.append(button);});
  } else {
    const records=section==='语义加工'?[['业务指标','总销量、新能源占比、月均销量'],['实体关系','商户、支付与收单机构'],['语义校验','查看字段与业务口径映射']]:[['冰箱工厂生产日报','仪表盘 · 4 个 KPI 与 2 张图表'],['创建分析报告','描述需求，生成结构化报告']];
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
selectSection(section);
let productionSort={key:null,direction:0};
const sortKeys=['name','planned','output','qualified','rate','status'];
document.querySelectorAll('.detail table thead th').forEach((header,index)=>{
  const label=header.textContent;
  header.scope='col';header.setAttribute('aria-sort','none');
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
  const value=line=>key==='name'?line.index:key==='status'?Number(line.rate>=98):line[key];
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
  $('#production-date-label').textContent=date.replaceAll('-','/');
  $('#previous-day').disabled=date===productionDates[0];$('#next-day').disabled=date===productionDates.at(-1);
  $('#metric-planned').textContent=next.planned.toLocaleString();$('#metric-qualified').textContent=next.qualified.toLocaleString();
  $('#metric-rate').textContent=next.rate.toFixed(1)+'%';$('#metric-yield').textContent=next.yield.toFixed(1)+'%';
  $('.dashboard-sheet').dataset.productionStatus=next.rate>=98?'pass':'miss';
  $('#metric-status').textContent=next.rate>=98?'已达标':'未达标';
  $('#metric-yield-status').textContent=next.yield>=98?'已达标':'未达标';
  const summary=$('#production-summary');
  summary.textContent=`${date}，计划达成率 ${next.rate.toFixed(1)}%，`;
  const conclusion=document.createElement('span');
  conclusion.textContent=next.rate>=98?'已达到当日目标。':'未达到当日目标。';
  if(next.rate<98)conclusion.className='summary-miss';
  summary.append(conclusion);
  const below=next.lines.filter(line=>line.rate<98).map(line=>line.name);
  $('#production-detail').textContent=`实际产量 ${next.output.toLocaleString()} 台，合格产量 ${next.qualified.toLocaleString()} 台。${next.gap?`距 98% 达标线还差 ${next.gap} 台合格产品。`:''}${below.length?`${below.join('、')}未达标，建议进一步核查生产与质量记录。`:'各产线均达到目标。'}`;
  renderProductionTable();
  salesChart.updateData(next.hourly,productionHours,Math.ceil(Math.max(...next.hourly)/500)*500);
  shareChart.updateData(next.lines.map(line=>Number(line.rate.toFixed(1))),next.lines.map(line=>line.name),110);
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
renderProductionDay(productionDate);
$('#save').onclick=()=>{
  if(activeResource?.id==='dashboard'){
    const number=reportVersions.length+1;
    const version={id:`v${number}`,label:`v ${number}.0`,date:productionDate,type:chartType,shareType,detailType,records:editedRecords};
    version.status='draft';reportVersions.unshift(version);reportVersion=version.id;syncReportVersion();
  }else{$('#save').disabled=true;activeResource.dirty=false;}
};
$('#reset').onclick=()=>{setReportState(productionDates.at(-1),'bar','bar','table');};
function setContextLabel(title) { $('#context-label').textContent=title.split(' · ').at(-1); $('#context-chip').title=title; }
$('#context').onclick=()=>{setContextLabel(activeResource.title);$('#context-chip').hidden=false;activeChat.contextTitle=activeResource.title;$('#prompt').focus();};
$('#report-note').onclick=()=>{ $('#context').click(); if(!$('#prompt').value.trim())$('#prompt').value='备注：'; $('#prompt').focus(); };
$('#context-chip button').onclick=()=>$('#context-chip').hidden=true;
function message(text,cls){const p=document.createElement('div');p.className=cls;p.textContent=text;$('#messages').append(p);$('#messages').scrollTop=$('#messages').scrollHeight;}
$('#prompt').addEventListener('keydown',event=>{if(event.key==='Enter'&&!event.shiftKey&&!event.isComposing){event.preventDefault();$('#chat-form').requestSubmit();}});
$('#chat-form').onsubmit=event=>{event.preventDefault();const text=$('#prompt').value.trim();if(!text)return;message(text,'user-message');$('#prompt').value='';let reply=`${productionDate} 的模拟数据：计划 ${productionDay.planned.toLocaleString()} 台，合格 ${productionDay.qualified.toLocaleString()} 台，计划达成率 ${productionDay.rate.toFixed(1)}%。可继续核对产线明细与统计口径。`;if(/折线|柱状/.test(text)){openDashboard();setReportState(productionDate,text.includes('折线')?'line':'bar');reply=`已将 ${productionDate} 的分时段产量切换为${chartType==='line'?'折线图':'柱状图'}。`;}else if(/口径|来源/.test(text)){reply='本报告使用本地模拟数据。计划达成率 = 合格产量 ÷ 晨会冻结计划产量，达标线为 98%；生产合格率 = 合格产量 ÷ 实际产量。';}message(reply,'assistant-reply');};
$('#open-dashboard').onclick=()=>{openDashboard();document.body.classList.remove('preview-mode');$('.dashboard').scrollTo({top:0});};
renderCharts();renderAssets();

// Keep each tab's DOM alive so edits, expanded details and messages survive switching.
let nextTabId = 2;
const dashboardPanel = $('.dashboard');
dashboardPanel.id = 'resource-panel-dashboard';
const resources = [{id:'dashboard', title:'冰箱工厂生产日报', panel:dashboardPanel, description:'每日产量、达成率与质量表现', dirty:false}];
let activeResource = resources[0];
const initialMessages=[...$('#messages').childNodes];
const factoryExample=$('.factory-example');
const resultDay=getProductionDay('2026-12-03');
const resultNumber=value=>value.toLocaleString('zh-CN');
const factoryResult=document.createElement('section');
factoryResult.className='factory-result';
factoryResult.setAttribute('aria-label','冰箱工厂达标结论');
factoryResult.innerHTML=`<p>昨天冰箱工厂<strong>未达标</strong>。合格产量 <strong>${resultNumber(resultDay.qualified)} 台</strong>，按晨会冻结版计划 <strong>${resultNumber(resultDay.planned)} 台</strong>计算，达成率 <strong>${resultDay.rate.toFixed(1)}%</strong>，低于达标线 <strong>${(98-resultDay.rate).toFixed(1)} 个百分点</strong>。</p>
<ul><li>离完成计划还差 <strong>${resultNumber(resultDay.planned-resultDay.qualified)} 台</strong>，目标为 ${resultNumber(resultDay.planned)} 台。</li><li>离达标还差 <strong>${resultNumber(resultDay.gap)} 台</strong>，达标线为 98%，目标为 ${resultNumber(Math.ceil(resultDay.planned*.98))} 台。</li></ul>
<div class="factory-result-card"><h3>冰箱工厂产量</h3><p class="factory-result-period">2026/12/03 08:00 ～ 12/04 07:59</p><div class="factory-result-metrics"><div><span>合格产量</span><strong>${resultNumber(resultDay.qualified)}</strong><small>离达标差 ${resultDay.gap} 台</small></div><div><span class="metric-label">计划达成率<span class="metric-info"><button type="button" class="metric-info-button" aria-label="查看回复指标计算公式" aria-describedby="factory-result-formula">${ICONS.Info}</button><span class="metric-formula" id="factory-result-formula" role="tooltip">计划达成率 = 合格产量 ÷ 晨会冻结计划产量 × 100%</span></span></span><strong>${resultDay.rate.toFixed(1)}%</strong><small>未达标</small></div></div></div>`;
factoryExample.append(factoryResult);
const shiftOutputs=resultDay.lines.map((line,index)=>{
  const day=Math.round(line.output*[.54,.52,.55,.53][index]);
  return {name:line.name,day,night:line.output-day,total:line.output};
});
const dayOutput=shiftOutputs.reduce((sum,line)=>sum+line.day,0);
const shiftConversation=document.createElement('section');
shiftConversation.className='factory-shift-conversation';
shiftConversation.setAttribute('aria-label','按产线和班次查看产量');
shiftConversation.innerHTML=`<div class="user-message">看下不同产线不同班次的产量情况</div>
<div class="assistant-reply"><p>继续看昨天冰箱工厂的<strong>实际产量</strong>，按产线和白班、夜班拆分如下。白班为 08:00–20:00，夜班为 20:00–次日 08:00。</p>
<div class="shift-output-table"><table aria-label="各产线班次实际产量（台）"><thead><tr><th scope="col">产线</th><th scope="col">白班</th><th scope="col">夜班</th><th scope="col">合计 / 台</th></tr></thead><tbody>${shiftOutputs.map(line=>`<tr><th scope="row">${line.name}</th><td>${resultNumber(line.day)}</td><td>${resultNumber(line.night)}</td><td>${resultNumber(line.total)}</td></tr>`).join('')}</tbody><tfoot><tr><th scope="row">合计</th><td>${resultNumber(dayOutput)}</td><td>${resultNumber(resultDay.output-dayOutput)}</td><td>${resultNumber(resultDay.output)}</td></tr></tfoot></table></div>
<p>白班产量 <strong>${resultNumber(dayOutput)} 台</strong>，夜班 <strong>${resultNumber(resultDay.output-dayOutput)} 台</strong>，合计 <strong>${resultNumber(resultDay.output)} 台</strong>。四号线产量最高；班次产量差异还需结合排班时长和计划量判断。</p>
</div>`;
factoryExample.append(shiftConversation);
const equipmentConversation=document.createElement('section');
equipmentConversation.className='factory-shift-conversation';
equipmentConversation.setAttribute('aria-label','未达标产线班次与设备异常分析');
equipmentConversation.innerHTML=`<div class="user-message">看下产量未达标的产线在不同班次的情况，和设备异常有关系吗？</div>
<div class="assistant-reply"><p>继续按昨天的<strong>晨会冻结版计划</strong>、<strong>98% 达标线</strong>看二号线和四号线。这里按合格产量计算达成率，两条产线的缺口都集中在<strong>夜班</strong>。</p>
<div class="shift-output-table"><table aria-label="未达标产线各班次计划与合格产量"><thead><tr><th scope="col">产线 / 班次</th><th scope="col">计划 / 台</th><th scope="col">合格 / 台</th><th scope="col">达成率</th></tr></thead><tbody>
<tr><th scope="row">二号线 · 白班</th><td>1,000</td><td>980</td><td>98.0%</td></tr>
<tr><th scope="row">二号线 · 夜班</th><td>1,000</td><td>890</td><td class="shift-miss">89.0%</td></tr>
<tr><th scope="row">四号线 · 白班</th><td>1,200</td><td>1,233</td><td>102.8%</td></tr>
<tr><th scope="row">四号线 · 夜班</th><td>1,200</td><td>1,100</td><td class="shift-miss">91.7%</td></tr>
</tbody></table></div>
<p>二号线夜班距达标差 <strong>90 台</strong>，四号线夜班差 <strong>76 台</strong>。四号线白班超额完成，抵消了部分夜班缺口，因此整线缺口与夜班缺口不同。</p>
<p>对照同一时段的设备异常记录：</p>
<ul><li><strong>二号线夜班：</strong>21:10–21:58，灌注设备报警停机 48 分钟，对应时段产出下降。</li><li><strong>四号线夜班：</strong>次日 02:15–02:47，输送设备卡料停机 32 分钟，恢复后产出回升。</li></ul>
<p><strong>设备异常与夜班减产存在时间上的关联，可能是影响因素。</strong>但仅凭停机记录还不能确认全部缺口由设备造成，建议继续核对停机前后小时产量、标准节拍、缺料和不良品记录。</p></div>`;
factoryExample.append(equipmentConversation);
const factoryEnd=initialMessages.indexOf(factoryExample)+1;
const chats = [{id:'chat-1',title:'生产日报',nodes:initialMessages.slice(0,factoryEnd),draft:'',context:false,scroll:0}, {id:'chat-2',title:'销量监控',nodes:initialMessages.slice(factoryEnd),draft:'',context:false,scroll:0}];
let activeChat = chats[0];
function renderTabStrip(target, items, active, select, close, add, label, icon) {
  const bar=$(target);bar.replaceChildren();
  const list=document.createElement('div');list.className='tab-list';list.setAttribute('role','tablist');list.setAttribute('aria-label',label);
  items.forEach(item=>{
    const group=document.createElement('div');group.className='tab-item'+(item===active?' is-active':'');
    const tab=document.createElement('button');tab.className='tab-select';tab.type='button';tab.setAttribute('role','tab');tab.setAttribute('aria-selected',String(item===active));tab.tabIndex=item===active?0:-1;tab.id=`tab-${item.id}`;tab.setAttribute('aria-controls',item.panel?.id || 'messages');tab.innerHTML=ICONS[icon];const name=document.createElement('span');name.textContent=item.title;tab.append(name);tab.title=item.title;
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
  renderTabStrip('#resource-tabs',resources,activeResource,selectResource,closeResource,null,'应用','SquaresFour');
  syncConversationToggle();syncAssetToggle();
}
function selectResource(item) {rememberResource();activeResource=item;renderResources();}
function addResource() {
  rememberResource();const id=`document-${++nextTabId}`;const panel=document.createElement('section');panel.className='dashboard report-document';panel.innerHTML='<h1>未命名报告</h1><p class="muted">本地草稿</p><div class="panel"><div contenteditable="true" role="textbox" aria-label="报告正文" aria-multiline="true" data-placeholder="在这里编写报告内容…"></div></div>';
  $('.resource').append(panel);const item={id,title:`新建报告 ${nextTabId}`,panel,description:'新的分析报告',dirty:false};resources.push(item);activeResource=item;renderResources();panel.querySelector('[contenteditable]').focus();
}
function closeResource(item) {rememberResource();const index=resources.indexOf(item);resources.splice(index,1);item.panel.hidden=true;if(item.id!=='dashboard')item.panel.remove();if(item===activeResource)activeResource=resources[Math.min(index,resources.length-1)] || null;renderResources();if(activeResource)$(`#tab-${activeResource.id}`).focus();else $('#prompt').focus();}
function openDashboard() {if(!resources.some(item=>item.id==='dashboard'))resources.unshift({id:'dashboard',title:'冰箱工厂生产日报',panel:dashboardPanel,description:'每日产量、达成率与质量表现',dirty:false});selectResource(resources.find(item=>item.id==='dashboard'));}
function rememberChat() {activeChat.nodes=[...$('#messages').childNodes];activeChat.draft=$('#prompt').value;activeChat.context=!$('#context-chip').hidden;activeChat.scroll=$('#messages').scrollTop;}
function renderChats() {$('#messages').replaceChildren(...activeChat.nodes);$('#prompt').value=activeChat.draft;$('#context-chip').hidden=!activeChat.context;setContextLabel(activeChat.contextTitle || activeResource?.title || '未选择应用');$('#messages').scrollTop=activeChat.scroll;$('#messages').setAttribute('role','tabpanel');$('#messages').setAttribute('aria-labelledby',`tab-${activeChat.id}`);renderTabStrip('#conversation-tabs',chats,activeChat,selectChat,closeChat,addChat,'对话','ChatCenteredDots');syncConversationToggle();syncAssetToggle();}
function selectChat(item) {rememberChat();activeChat=item;renderChats();}
function addChat() {rememberChat();const id=++nextTabId;const item={id:`chat-${id}`,title:`新对话 ${id}`,nodes:[],draft:'',context:false,scroll:0};chats.push(item);activeChat=item;renderChats();message('新的对话已准备好。可以提问或描述你希望修改的内容。','assistant-reply');$('#prompt').focus();}
function closeChat(item) {rememberChat();const index=chats.indexOf(item);chats.splice(index,1);if(item===activeChat){activeChat=chats[Math.min(index,chats.length-1)];if(!activeChat){activeChat=item;addChat();return;}}renderChats();$(`#tab-${activeChat.id}`).focus();}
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
renderResources();renderChats();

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
  const title=`冰箱工厂生产日报 · ${productionDate} · ${button.dataset.reportContext}`;
  activeChat.context=true;activeChat.contextTitle=title;
  setContextLabel(title);$('#context-chip').hidden=false;
  document.body.classList.remove('conversation-collapsed');syncConversationToggle();
  $('#prompt').focus();
}));
