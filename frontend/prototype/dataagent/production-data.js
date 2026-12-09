// Deterministic local demo records, not actual Haier production data.
export const productionDates = Array.from({length:7},(_,i)=>`2026-${i<4?'11':'12'}-${String(i<4?27+i:i-3).padStart(2,'0')}`);
export const productionHours = ['08:00','10:00','12:00','14:00','16:00','18:00'];
export function getProductionDay(date) {
  const day=productionDates.indexOf(date);
  if(day<0) return null;
  const lines=['A 产线','B 产线','C 产线','D 产线','E 产线','F 产线','G 产线'].map((name,i)=>{
    const planned=1800+i*200+(day%3)*100;
    const rejected=12+((day*7+i*11)%35);
    // Additional demo lines vary in attainment while keeping quantities consistent.
    const demoRate=date==='2026-12-02'?[103.6,98.4,100.8][i-4]:[104.2,88.6,99.3][i-4]+(day-6)*.25;
    const output=i>=4?Math.round(planned*demoRate/100)+rejected:planned+(date==='2026-12-02'?20:[-100,30,-50,80,10,-80,40][(day+i)%7]);
    const qualified=output-rejected;
    return {name,planned,output,qualified,rate:qualified/planned*100,yield:qualified/output*100};
  });
  const total=key=>lines.reduce((sum,line)=>sum+line[key],0);
  const planned=total('planned'),output=total('output'),qualified=total('qualified');
  const hourly=[.14,.17,.16,.19,.18].map(weight=>Math.floor(output*weight));
  hourly.push(output-hourly.reduce((sum,value)=>sum+value,0));
  return {date,lines,planned,output,qualified,rate:qualified/planned*100,yield:qualified/output*100,gap:Math.max(0,Math.ceil(planned*.98)-qualified),hourly};
}

export function getProductionInsights(day) {
  const peak=Math.max(...day.hourly), low=Math.min(...day.hourly);
  const times=value=>productionHours.filter((_,i)=>day.hourly[i]===value).join('、');
  const hourly=`${times(peak)} 产量最高，${times(low)} 最低。建议结合排班与停机记录核查时段差异。`;
  const below=day.lines.filter(line=>line.rate<98);
  const weakest=[...day.lines].sort((a,b)=>a.rate-b.rate)[0];
  const lines=below.length?`${below.map(line=>line.name).join('、')}未达标，${weakest.name}达成率最低。建议优先核查其产量与质量记录。`:'各产线均已达标，建议继续关注产量与质量波动。';
  return {hourly,lines};
}
