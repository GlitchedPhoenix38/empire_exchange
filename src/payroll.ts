import type {Game} from './market.ts'
import type {Employee} from './staff.ts'

export const terms={
  leo:{wage:1800,output:360},
  sara:{wage:2400,output:460},
  dev:{wage:2100,output:410}
}
export const shiftTicks=10
export function newPayroll(){
  return {remaining:0,renew:false,morale:100,shifts:0,earned:0}
}
export type Payroll=ReturnType<typeof newPayroll>
export function validPayroll(p:Payroll,person:Employee|null,onBreak=false){
  if(!p||typeof p.renew!=='boolean'||!Number.isInteger(p.remaining)||p.remaining<0||
    p.remaining>shiftTicks||!Number.isInteger(p.morale)||p.morale<0||p.morale>100||
    !Number.isSafeInteger(p.shifts)||p.shifts<0||!Number.isSafeInteger(p.earned)||p.earned<0)return false
  if(!p.shifts)return !p.remaining&&!p.renew&&p.morale===100&&!p.earned
  if(!person?.assigned||(!p.remaining&&p.renew&&!onBreak)||(p.remaining&&p.morale<30))return false
  const ticks=p.shifts*shiftTicks-p.remaining
  const {wage,output}=terms[person.id]
  return Number.isSafeInteger(p.shifts*wage)&&p.earned<=ticks*output&&p.earned>=ticks*Math.floor(output*.58)
}

export function shiftQuote(g:Game){
  if(!g.employee?.assigned)return null
  const {wage,output}=terms[g.employee.id],p=g.payroll
  const productivity=40+Math.floor(p.morale*.6)
  const gross=Math.floor(output*productivity/100)*shiftTicks
  const issue=p.remaining?'Shift in progress.':p.renew?'Scheduled break.':p.morale<30?'Rest until morale reaches 30.':
    g.cash<wage?'Earn more cash or sell shares to pay wages.':
    !g.upgraded&&g.cash-wage<35000?'Keep $350 for the second monitor.':''
  return {wage,gross,productivity,net:gross-wage,issue}
}

export function startShift(g:Game,renew=false,breaks=false){
  const q=shiftQuote(g)
  if(!q||q.issue||typeof renew!=='boolean'||typeof breaks!=='boolean'||
    (breaks&&(!renew||g.research.level<2)))return false
  const p=g.payroll
  g.cash-=q.wage
  p.shifts++
  p.remaining=shiftTicks
  p.renew=renew
  g.research.breaks=breaks
  return true
}

export function stopRepeating(g:Game){
  g.payroll.renew=false
  g.research.breaks=false
}

function renewShift(g:Game){
  const breaks=g.research.breaks
  stopRepeating(g)
  startShift(g,true,breaks)
}

// Only the active market clock pays work, renews a shift or restores morale.
export function payrollTick(g:Game){
  const p=g.payroll
  if(!p.remaining){
    const recovery=g.layout.some(item=>item.kind==='planter')?5:4
    p.morale=Math.min(100,p.morale+recovery)
    if(p.renew&&g.research.breaks&&p.morale===100)renewShift(g)
    return
  }
  const pay=shiftQuote(g)!.gross/shiftTicks
  p.earned+=pay
  g.cash+=pay
  if(--p.remaining)return
  p.morale-=10
  if(p.renew&&!(g.research.breaks&&p.morale<=70))renewShift(g)
}

// Simulate a short forecast on copies of the only mutable fields.
export function forecast(g:Game,base:number,ticks:number){
  const copy={...g,payroll:{...g.payroll},research:{...g.research}}
  for(let i=0;i<ticks;i++){
    copy.cash+=base
    payrollTick(copy)
  }
  return copy.cash-g.cash
}
