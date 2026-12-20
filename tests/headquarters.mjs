import test from 'node:test'
import assert from 'node:assert/strict'
import {start,restore,advance,placeItem,worth,income} from '../src/market.ts'
import {startShift} from '../src/payroll.ts'
import {buyRoom,visitRoom} from '../src/rooms.ts'
import {tiers,upgradeHQ,decorate} from '../src/headquarters.ts'

function ready(){
  const g=start()
  placeItem(g,{kind:'workstation',x:-1.5,z:1.5,turn:0})
  Object.assign(g,{employee:{id:'sara',assigned:true},upgraded:true,step:4,cash:6000000})
  startShift(g)
  g.research.level=2
  buyRoom(g,1)
  buyRoom(g,2)
  for(let i=0;i<10;i++)advance(g)
  return g
}
const reload=g=>restore(JSON.stringify(g))
test('each HQ license adds exactly one rate across three rooms and retains its cost',()=>{
  let g=ready()
  for(let i=1;i<10;i++){
    const value=worth(g),cash=g.cash
    assert.ok(upgradeHQ(g,i))
    assert.equal(upgradeHQ(g,i),false)
    assert.equal(g.cash,cash-tiers[i].cost)
    assert.equal(worth(g),value)
    assert.equal(income(g),1200+tiers[i].rate)
    assert.equal(g.hq.finishes[0],i)
    g=reload(g)
    advance(g)
    assert.equal(worth(g),value+income(g))
  }
  assert.equal(upgradeHQ(g,10),false)
  assert.equal(g.hq.tier,10)
})
test('room finishes persist independently with no repeated bonuses or charges',()=>{
  const g=ready()
  upgradeHQ(g,1)
  upgradeHQ(g,2)
  visitRoom(g,2)
  const cash=g.cash
  for(const index of [-1,.5,0,3,10])assert.equal(decorate(g,2,index),false)
  assert.equal(decorate(g,1,1),false)
  assert.ok(decorate(g,2,1))
  assert.equal(g.cash,cash)
  assert.deepEqual(reload(g).hq.finishes,[2,0,1])
})
test('format 11 keeps the original floor and refuses skipped, unaffordable and forged tiers',()=>{
  const g=ready()
  delete g.hq
  g.marketVersion=11
  const h=reload(g)
  assert.deepEqual(h.hq,start().hq)
  assert.deepEqual(h.layout,g.layout)
  h.cash=44999
  assert.equal(upgradeHQ(h,1),false)
  assert.equal(upgradeHQ(start(),1),false)
  for(const fields of [{tier:11},{tier:0},{tier:1.5},{finishes:[1,0,0]},{finishes:[0,0]}])
    assert.throws(()=>reload({...h,hq:{...h.hq,...fields}}))
})
