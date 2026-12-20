import test from 'node:test'
import assert from 'node:assert/strict'
import {start,advance,placeItem,restore,worth,income} from '../src/market.ts'
import {buyRoom,visitRoom,roomLayout} from '../src/rooms.ts'
import {startShift} from '../src/payroll.ts'
import {desk,route,spawn} from '../src/navigation.ts'

const seat={kind:'workstation',x:-1.5,z:1.5,turn:0}
const server={kind:'server',x:3.5,z:.5,turn:0}
const reload=g=>restore(JSON.stringify(g))
function ready(){
  const g=start()
  placeItem(g,seat)
  Object.assign(g,{cash:300000,step:4,upgraded:true,employee:{id:'leo',assigned:true}})
  startShift(g)
  g.research.level=2
  return g
}
test('separate room purchases conserve assets and reject unpaid, duplicate or stale actions',()=>{
  const g=ready(),before=worth(g)
  for(const index of [-1,1.5,NaN,2,3,0]){
    assert.equal(buyRoom(g,index),false)
    assert.equal(visitRoom(g,index),false)
  }
  assert.ok(buyRoom(g,1))
  assert.equal(buyRoom(g,1),false)
  assert.equal(g.room,0)
  assert.ok(buyRoom(g,2))
  assert.equal(worth(g),before)
  const h=ready()
  h.cash=59999
  assert.equal(buyRoom(h,1),false)
  assert.equal(buyRoom(start(),1),false)
})
test('three independent floor plans preserve one desk, income, payroll and navigation',()=>{
  const g=ready()
  for(let i=0;i<3;i++){
    if(i){
      assert.ok(buyRoom(g,i))
      assert.ok(visitRoom(g,i))
      assert.equal(placeItem(g,seat),false)
    }
    assert.ok(placeItem(g,{...server,turn:i}))
    assert.ok(route(spawn,desk,roomLayout(g)).length)
    assert.equal(income(g),1200+300*(i+1))
  }
  const loaded=reload(g)
  assert.deepEqual(loaded,g)
  assert.equal(loaded.room,2)
  const before=loaded.cash
  advance(loaded)
  assert.equal(loaded.cash,before+2100+360)
  assert.equal(loaded.payroll.remaining,9)
  for(const i of [0,1,2]){
    assert.ok(visitRoom(loaded,i))
    assert.equal(roomLayout(loaded).at(-1).turn,i)
  }
  assert.deepEqual(loaded.layout,[seat,server])
})
test('format 10 migrates in place and invalid rooms or duplicate desks are rejected',()=>{
  const g=ready()
  g.marketVersion=10
  delete g.room
  delete g.extensions
  const upgraded=reload(g)
  assert.deepEqual(upgraded,ready())
  for(const fields of [{room:1},{extensions:[null]},{extensions:[[seat]]},
    {extensions:[[],[],[]]},{extensions:[[server,server]]},{room:-1}]){
    assert.throws(()=>reload({...upgraded,...fields}))
  }
})
