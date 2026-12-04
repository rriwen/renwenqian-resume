// Deterministic local demo records, not actual Haier production data.
export const productionDates = Array.from({length:7},(_,i)=>`2026-${i<4?'11':'12'}-${String(i<4?27+i:i-3).padStart(2,'0')}`);
export const productionHours = ['08:00','10:00','12:00','14:00','16:00','18:00'];
export function getProductionDay(date) {
  const day=productionDates.indexOf(date);
  if(day<0) return null;
  const lines=['一号线','二号线','三号线','四号线'].map((name,i)=>{
    const planned=1800+i*200+(day%3)*100;
    const output=planned+(date==='2026-12-02'?20:[-100,30,-50,80,10,-80,40][(day+i)%7]);
    const rejected=12+((day*7+i*11)%35);
    const qualified=output-rejected;
    return {name,planned,output,qualified,rate:qualified/planned*100,yield:qualified/output*100};
  });
  const total=key=>lines.reduce((sum,line)=>sum+line[key],0);
  const planned=total('planned'),output=total('output'),qualified=total('qualified');
  const hourly=[.14,.17,.16,.19,.18].map(weight=>Math.floor(output*weight));
  hourly.push(output-hourly.reduce((sum,value)=>sum+value,0));
  return {date,lines,planned,output,qualified,rate:qualified/planned*100,yield:qualified/output*100,gap:Math.max(0,Math.ceil(planned*.98)-qualified),hourly};
}
