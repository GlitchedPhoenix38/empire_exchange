import test from 'node:test'
import assert from 'node:assert/strict'
import {chapter,chapters,lessons} from '../src/guide.ts'
import {start,restore,trade,install,placeItem,advance} from '../src/market.ts'
import {hire,assign} from '../src/staff.ts'
import {startShift} from '../src/payroll.ts'
import {beginResearch} from '../src/research.ts'
import {buyRoom} from '../src/rooms.ts'
import {upgradeHQ} from '../src/headquarters.ts'
const money=n=>'$'+n/100
test('guide tracks real actions, resumes after reload and cannot advance rewards by reading',()=>{
  const g=start(),before=structuredClone(g)
  assert.equal(chapter(g),0)
  assert.equal(chapter(g,true),1)
  assert.equal(lessons(g,0,money).length,chapters.length)
  assert.deepEqual(g,before)
  trade(g,0,2,true)
  assert.equal(chapter(g),2)
  g.positions[0].history[24]=4100
  assert.match(lessons(g,0,money)[2].example,/\$-2 open/)
  trade(g,0,2,false)
  assert.equal(chapter(g),3)
  install(g)
  assert.equal(chapter(g),4)
  placeItem(g,{kind:'workstation',x:-1.5,z:1.5,turn:0})
  assert.equal(chapter(g),5)
  hire(g,'leo')
  assert.equal(chapter(restore(JSON.stringify(g))),6)
  assign(g,'leo','C5')
  assert.equal(chapter(g),7)
  g.cash=200000
  advance(g,()=>.5)
  assert.equal(chapter(g),8)
  const cash=g.cash
  assert.match(lessons(g,0,money)[8].example,/\$18 net/)
  assert.equal(g.cash,cash)
  assert.ok(startShift(g))
  assert.equal(chapter(g),9)
  for(const level of [0,1]){
    assert.ok(beginResearch(g,level))
    assert.match(lessons(g,0,money)[9].example,/ticks left/)
    assert.equal(chapter(g),9)
    while(g.research.remaining)advance(g,()=>.5)
  }
  assert.equal(chapter(g),10)
  assert.match(lessons(g,0,money)[10].example,/annex/)
  assert.ok(buyRoom(g,1))
  assert.ok(buyRoom(g,2))
  assert.equal(chapter(g),11)
  assert.match(lessons(g,0,money)[11].example,/Harbor studio/)
  g.cash+=45000
  assert.ok(upgradeHQ(g,1))
  assert.equal(chapter(g),chapters.length)
})
test('recovery, skipped guidance and out-of-order office tasks use the actual save',()=>{
  const g=start()
  g.cash=0
  assert.match(lessons(g,0,money)[3].example,/Recovery contract.*350/)
  g.cash=100000
  g.guided=false
  placeItem(g,{kind:'workstation',x:-1.5,z:1.5,turn:0})
  hire(g,'dev')
  assign(g,'dev','C5')
  trade(g,0,1,true)
  trade(g,0,1,false)
  install(g)
  const old=restore(JSON.stringify(g))
  assert.equal(old.guided,false)
  assert.equal(chapter(old),7)
})
