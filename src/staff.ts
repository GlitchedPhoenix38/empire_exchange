import type {Game} from './market.ts'
import {inspectTile,type Placement} from './navigation.ts'
import {newPayroll,shiftQuote} from './payroll.ts'

export const candidates=[
  {id:'leo',name:'Leo Thorne',role:'Junior trader',fee:12000,service:'Market breadth',
    detail:'Counts companies trading above their previous quote.',coat:0x30598b,hair:0x553526,skin:0xc9895c},
  {id:'sara',name:'Sara Kim',role:'Analyst',fee:18000,service:'Portfolio risk',
    detail:'Finds your largest holding and its share of invested cash at current prices.',coat:0x865466,hair:0x30232a,skin:0xe7ae86},
  {id:'dev',name:'Dev Patel',role:'Technician',fee:15000,service:'Income forecast',
    detail:'Projects your office income over the next active minute.',coat:0x246960,hair:0x211e26,skin:0x955e43},
] as const
export type Employee={id:typeof candidates[number]['id'],assigned:boolean}
export function workstation(layout:Placement[]){
  return layout.find(item=>item.kind==='workstation')
}
export function seatName(layout:Placement[]){
  const seat=workstation(layout)
  return seat?inspectTile(seat)!.name:''
}
export function validEmployee(person:Employee|null,layout:Placement[]){
  return person===null||!!(person&&typeof person.assigned==='boolean'&&
    candidates.some(c=>c.id===person.id)&&workstation(layout))
}

export function hireIssue(g:Game,id:string){
  const candidate=candidates.find(c=>c.id===id)
  if(!candidate)return 'Choose a candidate.'
  if(g.employee)return 'The starter suite has one staff seat.'
  if(!workstation(g.layout))return 'Place a workstation first.'
  if(g.cash<candidate.fee)return 'Earn more cash or sell shares to cover the fee.'
  if(!g.upgraded&&g.cash-candidate.fee<35000)return 'Keep $350 for the second monitor.'
  return ''
}

// Quote candidate economics from the exact hire and payroll rules, without mutation.
export function recruitmentQuote(g:Game,id:string){
  const candidate=candidates.find(c=>c.id===id)
  if(!candidate)return null
  const issue=hireIssue(g,id)
  const cashAfterHire=g.cash-candidate.fee
  const firstShift=shiftQuote({...g,cash:cashAfterHire,
    employee:{id:candidate.id,assigned:true},payroll:newPayroll()})!
  return {fee:candidate.fee,issue,cashAfterHire,
    wage:firstShift.wage,net:firstShift.net,gross:firstShift.gross,
    cashAfterWage:cashAfterHire-firstShift.wage,
    shiftIssue:issue||firstShift.issue}
}

export function hire(g:Game,id:string){
  const candidate=candidates.find(c=>c.id===id)
  if(!candidate||hireIssue(g,id))return false
  g.employee={id:candidate.id,assigned:false}
  g.cash-=candidate.fee
  return true
}

// A stale assignment action must not attach to another employee or a moved seat.
export function assign(g:Game,id:string,seat:string){
  const employee=g.employee
  if(!employee||employee.id!==id||employee.assigned||!seat||seat!==seatName(g.layout))return false
  employee.assigned=true
  return true
}
