import type {Game} from './market.ts'

export const projects=[
  {name:'Market scanner',cost:14000,ticks:6,
    description:'Track the largest percentage move each tick. Flag moves of 2% or more in Market wire.'},
  {name:'Shift planner',cost:22500,ticks:10,
    description:'Unlock automatic breaks during repeat shifts. Rest at 70 morale or below and restart at 100.'}
] as const
export const newResearch=()=>({level:0,remaining:0,breaks:false})
export function validResearch(g:Game){
  const r=g.research
  if(!r||!Number.isInteger(r.level)||r.level<0||r.level>projects.length||
    !Number.isInteger(r.remaining)||r.remaining<0||r.remaining>(projects[r.level]?.ticks??0)||
    typeof r.breaks!=='boolean')return false
  if((r.level||r.remaining)&&!g.payroll.shifts)return false
  return !r.breaks||(r.level===2&&g.payroll.renew&&
    (g.payroll.remaining>0||g.payroll.morale<100))
}

export function researchIssue(g:Game){
  const project=projects[g.research.level]
  if(!project)return 'Research complete.'
  if(g.research.remaining)return 'Research underway.'
  if(!g.payroll.shifts)return 'Start a paid shift first.'
  if(g.cash<project.cost)return 'Earn more cash or sell shares.'
  if(!g.upgraded&&g.cash-project.cost<35000)return 'Keep $350 for the monitor.'
  return ''
}

export function beginResearch(g:Game,level:number){
  if(level!==g.research.level||researchIssue(g))return false
  const project=projects[level]
  g.cash-=project.cost
  g.research.remaining=project.ticks
  return true
}

export function researchTick(g:Game){
  const r=g.research
  if(r.remaining&&--r.remaining===0)return projects[r.level++].name
}

// Compare relative moves across issuers with different share prices.
export function scan(g:Game){
  if(!g.research.level)return null
  let firm=0,change=0
  g.positions.forEach(({history},i)=>{
    const before=history.at(-2)!,move=(history.at(-1)!-before)/before
    if(Math.abs(move)>Math.abs(change)){firm=i;change=move}
  })
  return {firm,change,alert:Math.abs(change)>=.02}
}
