import {validPlan,type Placement} from './navigation.ts'
import type {Game} from './market.ts'

export const rooms=[
  {name:'Starter suite',floor:1,cost:0,detail:'Your team, original trading desk and furnishings.'},
  {name:'Operations annex',floor:1,cost:60000,detail:'A separate room with a trading terminal, space for another server and storage.'},
  {name:'Sky studio',floor:2,cost:120000,detail:'An upstairs trading room with a coastal view and space for one more server.'}
] as const
export const roomLayout=(g:Game)=>g.room===0?g.layout:g.extensions[g.room-1]
export const layouts=(g:Game)=>[g.layout,...g.extensions]

export function validRooms(g:Game){
  return Array.isArray(g.extensions)&&g.extensions.length<rooms.length&&
    Number.isInteger(g.room)&&g.room>=0&&g.room<=g.extensions.length&&
    (!g.extensions.length||(g.research.level===2&&g.upgraded))&&
    g.extensions.every(layout=>validPlan(layout)&&!layout.some(i=>i.kind==='workstation'))
}

export function roomIssue(g:Game,index:number){
  if(!Number.isInteger(index)||!rooms[index])return 'Unknown room.'
  if(index<=g.extensions.length)return index===g.room?'Current room':''
  if(g.research.level<2||!g.upgraded)return 'Install the monitor and finish both research projects.'
  if(index!==g.extensions.length+1)return 'Buy the annex first.'
  if(g.cash<rooms[index].cost)return 'Earn more cash or sell shares.'
  return ''
}

// Purchase and travel are distinct actions. A stale purchase cannot move or rebill.
export function buyRoom(g:Game,index:number){
  if(index<=g.extensions.length||roomIssue(g,index))return false
  g.cash-=rooms[index].cost
  g.extensions.push([])
  return true
}
export function visitRoom(g:Game,index:number){
  if(index>g.extensions.length||roomIssue(g,index))return false
  g.room=index
  return true
}
