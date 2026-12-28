import {test} from 'node:test'
import assert from 'node:assert/strict'
import {start,placeItem,quotePlacement,worth,restore,advance,income,contract} from '../src/market.ts'
import {validPlan,chairApproach,desk,route,spawn,footprint} from '../src/navigation.ts'
import {SaveSlot,key,backupKey} from '../src/storage.ts'

const deskUnit={kind:'workstation',x:-1.5,z:1.5,turn:0}
const server={kind:'server',x:3.5,z:.5,turn:0}
const cabinet={kind:'cabinet',x:3.5,z:2.5,turn:0}
const planter={kind:'planter',x:1.5,z:1.5,turn:1}
const items=[planter,deskUnit,server,cabinet]

test('preview, purchase and relocation conserve total assets without repeat charges',()=>{
  const g=start()
  for(const item of items){
    const before=structuredClone(g)
    assert.ok(quotePlacement(g,item).layout)
    assert.deepEqual(g,before)
    assert.ok(placeItem(g,item))
    assert.equal(worth(g),100000)
  }
  assert.equal(g.cash,38000)
  assert.ok(placeItem(g,{...server,z:1.5,turn:3}))
  assert.equal(g.layout.length,4)
  assert.equal(g.cash,38000)
  assert.deepEqual(restore(JSON.stringify(g)),g)
  assert.deepEqual(footprint(g.layout.at(-1)),{x:3.5,z:1.5,w:1,d:1})
  assert.ok(route(spawn,desk,g.layout).length)
  assert.ok(route(chairApproach(deskUnit),desk,g.layout).length)
})

test('check both occupied tiles, staff approach and founder before charging',()=>{
  const g=start()
  assert.ok(placeItem(g,deskUnit))
  for(const [x,z] of [[-1.5,1.5],[-.5,1.5],[-1.5,2.5],[.5,.5]]){
    const before=structuredClone(g)
    assert.equal(placeItem(g,{...server,x,z}),false)
    assert.deepEqual(g,before)
  }
  assert.equal(placeItem(g,server,{x:3.5,z:.5}),false)
  assert.equal(placeItem(g,{...deskUnit,z:2.5}),false)
  assert.equal(validPlan([deskUnit,{...deskUnit,x:1.5}]),false)
  assert.equal(validPlan([{...server,kind:'toString'}]),false)
  assert.deepEqual(g.layout,[deskUnit])
})

test('reject unaffordable furniture, reserve the monitor and allow free moves at zero',()=>{
  const g=start()
  g.cash=69999
  assert.equal(placeItem(g,deskUnit),false)
  assert.equal(g.cash,69999)
  g.cash++
  assert.ok(placeItem(g,deskUnit))
  g.cash=0
  assert.equal(placeItem(g,cabinet),false)
  assert.equal(placeItem(g,{...deskUnit,turn:2,x:-.5,z:-.5}),false)
  assert.ok(placeItem(g,{...deskUnit,turn:2,x:-.5}))
  assert.equal(g.cash,0)
  assert.equal(contract(g).due,35000)
})

test('one server pays once per tick, stacks with a monitor and survives reload',()=>{
  const g=start()
  assert.ok(placeItem(g,server))
  assert.ok(placeItem(g,server))
  assert.equal(income(g),300)
  advance(g,()=>.5)
  assert.equal(g.cash,82300)
  const loaded=restore(JSON.stringify(g))
  Object.assign(loaded,{step:3,upgraded:true})
  advance(loaded,()=>.5)
  assert.equal(loaded.cash,83800)
})

test('format 6 planter migrates once, keeps a rollback snapshot and rejects foreign items',()=>{
  const original=JSON.stringify({version:3,revision:15,game:{...start(),marketVersion:6,layout:[planter]}})
  const records=new Map([[key,original]])
  const db={getItem:k=>records.get(k)??null,setItem:(k,v)=>records.set(k,v)}
  const slot=new SaveSlot(db)
  assert.deepEqual(slot.game.layout,[planter])
  assert.equal(slot.game.marketVersion,12)
  slot.write()
  assert.equal(db.getItem(backupKey),original)
  assert.ok(placeItem(slot.game,deskUnit))
  slot.write()
  assert.deepEqual(new SaveSlot(db).game,slot.game)
  assert.throws(()=>restore(JSON.stringify({...start(),marketVersion:6,layout:[server]})))
  assert.throws(()=>restore(JSON.stringify({...start(),marketVersion:13})),RangeError)
})

test('placement diagnostics never charge or alter furniture until valid confirmation',()=>{
  const g=start()
  const before=structuredClone(g)
  const blocked={...planter,x:3.5,turn:0}
  assert.equal(quotePlacement(g,blocked).error,'Item extends outside the room')
  assert.equal(placeItem(g,blocked),false)
  assert.deepEqual(g,before)
  assert.ok(placeItem(g,planter))
  const occupied={...server,x:planter.x,z:planter.z}
  const placed=structuredClone(g)
  assert.equal(quotePlacement(g,occupied).error,'F5 is occupied')
  assert.equal(placeItem(g,occupied),false)
  assert.deepEqual(g,placed)
})
