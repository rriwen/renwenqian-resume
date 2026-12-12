import { icon as renderIcon } from './icons.js';
document.querySelectorAll('[data-icon]').forEach(element=>{element.innerHTML=renderIcon(element.dataset.icon);});
const $=s=>document.querySelector(s);
const announce=message=>{$('#feedback').textContent=message;};
const initial=[["迁移订单数据", "迁移", 100, 48, "来源：业务库 orders\n增量字段：updated_at\n目标：staging.orders", []], ["迁移商品数据", "迁移", 360, 48, "来源：业务库 products\n同步方式：全量\n目标：staging.products", []], ["订单去重与空值处理", "清洗", 100, 144, "主键去重：order_id\n过滤缺失订单号\n金额转换为 decimal(18,2)", [0]], ["商品字段标准化", "清洗", 360, 144, "统一商品编码\n品类空值填充：其他\n过滤已删除商品", [1]], ["关联订单与商品", "关联", 230, 240, "关联方式：LEFT JOIN\n关联键：product_id\n输出：订单、金额、品类", [2, 3]], ["数据质量校验", "校验", 230, 336, "校验：订单号唯一\n校验：金额非负\n校验：商品品类非空", [4]], ["按日期与品类汇总", "聚合", 100, 432, "分组：order_date, category\n汇总：SUM(amount)\n计数：COUNT(order_id)", [5]], ["整理订单明细", "SQL", 360, 432, "SELECT order_id, category, amount\nFROM verified_orders\nWHERE order_date = :biz_date", [5]], ["写入日报汇总表", "输出", 100, 528, "目标：analytics.daily_sales\n写入：覆盖当日分区\n用途：经营日报", [6]], ["写入订单明细表", "输出", 360, 528, "目标：analytics.order_details\n写入：追加并去重\n用途：报表下钻核查", [7]]];
const executionView=new URLSearchParams(location.search).get('view')==='execution';
if(executionView)document.body.classList.add('execution-view');
const typeIcons={迁移:"database",清洗:"clean",关联:"join",校验:"check",聚合:"aggregate",输出:"output",SQL:"sql"};
let nodes,selected=2,runToken=0,running=false;
function reset(){runToken++;running=false;nodes=initial.map(([name,type,x,y,params,parents])=>({name,type,x,y,params,parents,state:'待执行',book:'经营日报加工',database:'OceanBase AP · analytics',source:name.includes('商品')?'业务库 · 商品':'业务库 · 订单'}));if(executionView){const source=nodes;nodes=[0,1,2,5,6,8].map((index,i)=>({...source[index],x:i%2?360:100,y:60+Math.floor(i/2)*140,parents:i<2?[]:[i-2],state:['已完成','已完成','执行中','失败','待执行','待执行'][i]}));nodes[3].params='校验：商品编码唯一\n发现重复编码，需检查源数据';nodes[4].name='按日期汇总';}$('#run').disabled=false;render();select(executionView?3:2);announce('选择节点配置参数，上线后模拟执行');}
function render(){renderEdges();for(const [target,tree] of [['#nodes',false],['#tree',true]]){const container=$(target);container.replaceChildren();nodes.forEach((n,i)=>{if(tree&&!n.name.includes($('#search').value))return;const b=document.createElement('button');b.className=(tree?'':'node ')+(selected===i?'selected':'');b.dataset.state=n.state;b.dataset.type=n.type;b.title=n.name+' · '+n.type+'\n'+n.params;b.setAttribute('aria-label',n.name+'，'+n.state);b.setAttribute('aria-pressed',String(selected===i));if(!tree){b.style.left=n.x+'px';b.style.top=n.y+'px';}const icon=document.createElement('span');icon.className='sql-icon';icon.innerHTML=renderIcon(typeIcons[n.type]||'sql');const text=document.createElement('span');text.className='node-copy';const title=document.createElement('b');title.textContent=n.name;text.append(title);if(!tree){const meta=document.createElement('span');meta.className='node-meta';meta.textContent=n.params.split('\n')[0]||'待配置';text.append(meta);if(executionView){const mark=document.createElement('span');mark.className='execution-mark';mark.setAttribute('aria-label',n.state);if(n.state==='失败')mark.innerHTML='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2 19 18H1Z" fill="#e5484d"/><path d="M10 7v5" stroke="white" stroke-width="1.7" stroke-linecap="round"/><circle cx="10" cy="15" r="1" fill="white"/></svg>';b.append(mark);}else if(n.state!=='待执行'){const state=document.createElement('small');state.textContent=n.state;state.className='node-state';b.append(state);}}b.append(icon,text);b.onclick=()=>select(i);container.append(b);});}}
function select(i){selected=i;render();const n=nodes[i];$('#name').value=n.name;$('#params').value=n.params;$('#book').value=n.book;$('#database').value=n.database;$('#source').value=n.source;$('#source-label').hidden=n.type!=='迁移';if(executionView)renderExecutionDetails(n);}
function renderExecutionDetails(n){
  let panel=$('.execution-details');
  if(!panel){panel=document.createElement('section');panel.className='execution-details';$('.properties').append(panel);}
  panel.replaceChildren();
  const add=(tag,className,text,parent=panel)=>{const el=document.createElement(tag);el.className=className;el.textContent=text;parent.append(el);return el;};
  const heading=add('div','detail-heading','');
  const icon=add('span','detail-type-icon','',heading);icon.innerHTML=renderIcon(typeIcons[n.type]||'sql');
  add('h3','',n.name,heading);
  if(n.state==='失败'){
    const error=add('div','detail-error','');
    add('strong','','商品编码唯一性校验失败',error);
    add('p','','发现重复商品编码，下游任务未执行',error);
  }
  add('h4','detail-section-label','输入');
  const input=add('dl','detail-fields','');
  const rows=n.type==='校验'?[['数据表','staging.products'],['校验字段','product_id'],['校验规则','唯一且非空']]:[['任务类型',n.type],['数据库',n.database],['任务参数',n.params]];
  rows.forEach(([key,value])=>{add('dt','',key,input);add('dd','',value,input);});
  add('h4','detail-section-label','输出');
  add('div','detail-output',n.state==='失败'?'未生成输出':n.state==='已完成'?'任务已完成':n.state==='执行中'?'等待执行结果':'上游任务完成后执行');
}
function saveConfiguration(){const n=nodes[selected];if(!$('#name').value.trim()){ $('#name').focus();return;}Object.assign(n,{name:$('#name').value.trim(),params:$('#params').value,book:$('#book').value,database:$('#database').value,source:$('#source').value});render();announce('节点配置已保存');};
$('#save').onclick=()=>{saveConfiguration();announce('流程已保存到本次演示');};
async function run(fail){if(running)return;running=true;const token=++runToken;nodes.forEach(n=>n.state='待执行');$('#run').disabled=true;for(let i=0;i<nodes.length;i++){if(token!==runToken)return;nodes[i].state='执行中';select(i);announce('正在执行：'+nodes[i].name);await new Promise(r=>setTimeout(r,850));if(token!==runToken)return;if(fail&&nodes[i].type==='校验'){nodes[i].state='失败';nodes.slice(i+1).forEach(n=>n.state='未执行');select(i);announce('流程中断：数据质量校验失败，下游任务未执行。选择失败节点查看原因，修改配置后可重新模拟运行。');break;}nodes[i].state='已完成';render();if(i===nodes.length-1){select(i);announce('模拟完成：已生成 daily_sales（248 行）与 order_details（12,860 行），供日报与下钻核查使用（示例数据）');}}running=false;$('#run').disabled=false;}
$('#run').onclick=()=>run(false);$('#reset').onclick=reset;$('#search').oninput=render;
reset();

$('#variables').onclick=()=>{ announce('演示变量：业务日期 2026-12-10');};$('#info').onclick=()=>{announce('经营日报数据加工 · 本地模拟');};

$('#add').onclick=()=>{nodes.push({name:'新建 SQL 节点',type:'SQL',x:0,y:600,parents:[],params:'',state:'待执行',book:'经营日报加工',database:'OceanBase AP · analytics',source:'业务库 · 订单'});select(nodes.length-1);$('#name').focus();announce('已添加独立演示节点');};

$('#tree-add').onclick=()=>$('#add').click();

function renderEdges(){const group=document.querySelector('.graph>svg g');group.replaceChildren();nodes.forEach(n=>(n.parents||[]).forEach(parent=>{const source=nodes[parent];const x1=source.x+100,y1=source.y+64,x2=n.x+100,y2=n.y;const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d',`M${x1} ${y1} C${x1} ${(y1+y2)/2},${x2} ${(y1+y2)/2},${x2} ${y2}`);path.classList.toggle('is-related',!executionView&&(nodes[selected]===n||nodes[selected]===source));group.append(path);}));}

if(executionView){
  $('#tree-add').disabled=true;
  const toolbar=$('.toolbar');
  const spacer=$('.toolbar-spacer');
  const info=$('#info');
  const actions=[
    ['运行',renderIcon('play')],
    ['重试',renderIcon('redo')],
    ['暂停','<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M7 5h3v14H7zM14 5h3v14h-3z"/></svg>'],
    ['终止','<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="1"/></svg>'],
  ].map(([label,icon])=>{
    const button=document.createElement('button');
    button.disabled=true;
    if(label==='运行'||label==='重试')button.classList.add('execution-action-highlight');
    const symbol=document.createElement('i');
    symbol.innerHTML=icon;
    button.append(symbol,document.createTextNode(label));
    return button;
  });
  toolbar.replaceChildren(...actions,spacer,info);
}
