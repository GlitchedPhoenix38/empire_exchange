import type {Game} from './market.ts'

// Each license adds a permanent, company-wide amount per active market tick.
// Purchase cost stays on the books. Colors are shared by the swatches and room.
export const tiers=[
  {name:'Starter office',cost:0,rate:0,rug:0x326171,trim:0xe2bc72},
  {name:'Harbor studio',cost:45000,rate:600,rug:0x215a60,trim:0x7ddbb7},
  {name:'Copper house',cost:75000,rate:1500,rug:0x633d32,trim:0xeaa668},
  {name:'Marine offices',cost:120000,rate:2700,rug:0x1c395c,trim:0x92c7e9},
  {name:'Orchard court',cost:180000,rate:4200,rug:0x344833,trim:0xd5cf80},
  {name:'Meridian plaza',cost:280000,rate:6300,rug:0x514163,trim:0xe1b1ce},
  {name:'Pearl tower',cost:420000,rate:9300,rug:0xc2b295,trim:0x385270},
  {name:'Ember square',cost:620000,rate:13500,rug:0x632734,trim:0xffb273},
  {name:'Sterling center',cost:900000,rate:19500,rug:0x2b3844,trim:0xbadae7},
  {name:'Aurelia crown',cost:1350000,rate:28500,rug:0x132744,trim:0xffcc63}
] as const

export function newHQ(){return {tier:1,finishes:[0,0,0]}}
export function validHQ(g:Game){
  const h=g.hq
  return !!h&&Number.isInteger(h.tier)&&h.tier>=1&&h.tier<=tiers.length&&
    (h.tier===1||g.extensions.length===2)&&Array.isArray(h.finishes)&&h.finishes.length===3&&
    h.finishes.every(n=>Number.isInteger(n)&&n>=0&&n<h.tier)
}
export const licenseIncome=(g:Game)=>tiers[g.hq.tier-1].rate
export const licenseValue=(g:Game)=>tiers.slice(0,g.hq.tier).reduce((v,t)=>v+t.cost,0)

export function upgradeIssue(g:Game){
  const next=tiers[g.hq.tier]
  if(!next)return 'Top tier reached.'
  if(g.extensions.length<2)return 'Buy the annex and studio first.'
  if(g.cash<next.cost)return 'Earn more cash or sell shares.'
  return ''
}

export function upgradeHQ(g:Game,expectedTier:number){
  if(expectedTier!==g.hq.tier||upgradeIssue(g))return false
  g.cash-=tiers[expectedTier].cost
  g.hq.finishes[g.room]=expectedTier
  g.hq.tier++
  return true
}

export function decorate(g:Game,room:number,finish:number){
  if(room!==g.room||!Number.isInteger(finish)||finish<0||finish>=g.hq.tier||
    finish===g.hq.finishes[room])return false
  g.hq.finishes[room]=finish
  return true
}
