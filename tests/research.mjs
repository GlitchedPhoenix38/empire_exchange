import test from 'node:test'
import assert from 'node:assert/strict'
import {start,advance,restore,placeItem,staffReport} from '../src/market.ts'
import {beginResearch,scan} from '../src/research.ts'
import {startShift,stopRepeating} from '../src/payroll.ts'

function office(){
  const g=start()
  placeItem(g,{kind:'workstation',x:-1.5,z:1.5,turn:0})
  Object.assign(g,{step:4,upgraded:true,employee:{id:'dev',assigned:true}})
  return g
}
const run=(g,n)=>{for(let i=0;i<n;i++)advance(g,()=>.5)}
const reload=g=>restore(JSON.stringify(g))

test('research charges once, counts active ticks, survives reload and rejects stale input',()=>{
  const g=office()
  assert.equal(beginResearch(g,0),false)
  assert.equal(startShift(g,true,true),false)
  startShift(g)
  const before=g.cash
  assert.ok(beginResearch(g,0))
  assert.equal(beginResearch(g,0),false)
  assert.equal(g.cash,before-14000)
  run(g,5)
  const h=reload(g)
  assert.equal(h.research.remaining,1)
  assert.equal(scan(h),null)
  run(h,1)
  assert.equal(h.research.level,1)
  assert.equal(beginResearch(h,0),false)
  h.cash=22499
  assert.equal(beginResearch(h,1),false)
  h.cash++
  assert.ok(beginResearch(h,1))
  run(h,10)
  assert.equal(h.research.level,2)
  assert.equal(beginResearch(h,2),false)
})
test('scanner ranks percentages, flags the exact boundary and never places orders',()=>{
  const g=office()
  startShift(g)
  beginResearch(g,0)
  run(g,6)
  for(const p of g.positions)p.history.fill(10000)
  g.positions[0].history[24]=10199
  assert.equal(scan(g).alert,false)
  g.positions[1].history.fill(5000)
  g.positions[1].history[24]=4900
  const before=structuredClone(g)
  assert.deepEqual(scan(g),{firm:1,change:-.02,alert:true})
  assert.deepEqual(g,before)
})
test('scheduled breaks persist, stop immediately on request and recheck funds before resuming',()=>{
  const g=office()
  g.research.level=2
  assert.ok(startShift(g,true,true))
  run(g,30)
  const h=reload(g)
  assert.equal(h.payroll.remaining,0)
  assert.equal(h.payroll.morale,70)
  assert.equal(h.payroll.renew,true)
  assert.equal(startShift(h),false)
  const before=structuredClone(h)
  staffReport(h,String)
  assert.deepEqual(h,before)
  stopRepeating(g)
  run(g,8)
  assert.equal(g.payroll.shifts,3)
  run(h,7)
  assert.equal(h.payroll.shifts,3)
  const broke=reload(h)
  broke.cash=0
  run(broke,1)
  assert.equal(broke.payroll.renew,false)
  assert.equal(broke.research.breaks,false)
  run(h,1)
  assert.equal(h.payroll.shifts,4)
  assert.equal(h.payroll.remaining,10)
})
test('format 9 retains active payroll and rejects fake unlocks and impossible timers',()=>{
  const g=office()
  startShift(g,true)
  run(g,3)
  delete g.research
  g.marketVersion=9
  const h=reload(g)
  assert.deepEqual(h.payroll,g.payroll)
  assert.equal(h.research.level,0)
  for(const fields of [{level:3},{remaining:7},{breaks:true},{level:2,remaining:1}]){
    assert.throws(()=>reload({...h,research:{...h.research,...fields}}))
  }
  assert.throws(()=>reload({...start(),research:{level:2,remaining:0,breaks:false}}))
})
