import {test} from 'node:test'
import assert from 'node:assert/strict'
import {validPlan,planIssue,footprintLabel,clear,footprint,route,desk,spawn,visible} from '../src/navigation.ts'
import {start,restore} from '../src/market.ts'
const item={kind:'planter',x:1.5,z:1.5,turn:0}
test('rotate at grid edges and reject placing through founder, counter or desk aisle',()=>{
  assert.ok(validPlan([item]))
  assert.ok(!validPlan([item],{x:2.5,z:1.5}))
  assert.ok(!validPlan([{...item,x:3.5}]))
  assert.ok(validPlan([{...item,x:3.5,turn:2}]))
  assert.ok(!validPlan([{...item,x:-1.5,z:-.5}]))
  assert.ok(!validPlan([{...item,x:.5,z:.5}]))
  for(const turn of [4,-1,.5])assert.ok(!validPlan([{...item,turn}]))
})
test('every accepted placement leaves a traversable route from spawn',()=>{
  let count=0
  for(let x=-3.5;x<4;x++)for(let z=-2.5;z<3;z++)for(let turn=0;turn<4;turn++){
    const items=[{...item,x,z,turn}]
    if(!validPlan(items))continue
    count++
    const box=footprint(items[0])
    assert.equal(clear(box.x,box.z,items),false)
    let last=spawn
    for(const point of route(spawn,desk,items)){
      assert.ok(visible(last,point,items))
      last=point
    }
    assert.deepEqual(last,desk)
  }
  assert.ok(count>20)
})
test('save migration leaves old furniture alone and rejects an invalid plan',()=>{
  const old=start()
  delete old.layout
  old.marketVersion=5
  const g=restore(JSON.stringify(old))
  assert.deepEqual(g.layout,[])
  g.layout=[item]
  assert.deepEqual(restore(JSON.stringify(g)),g)
  for(const bad of [null,[null],[item,item],[{...item,x:2}],[{...item,kind:"unknown"}]])
    assert.throws(()=>restore(JSON.stringify({...g,layout:bad})))
})

test('full footprint labels and specific placement reasons track actual geometry',()=>{
  assert.equal(footprintLabel(item),'F5 / G5')
  assert.equal(footprintLabel({...item,turn:1}),'F5 / F6')
  assert.equal(footprintLabel({...item,x:3.5}),'H5 / outside')
  assert.equal(planIssue([{...item,x:3.5}]),'Item extends outside the room')
  assert.equal(planIssue([{...item,x:-1.5,z:-.5}]),'C3 is reserved')
  assert.equal(planIssue([{...item,x:.5,z:.5}]),'Entrance needs space')
  assert.equal(planIssue([item],{x:2.5,z:1.5}),'Founder needs space')
  assert.equal(planIssue([item,{kind:'server',x:2.5,z:1.5,turn:0}]),'G5 is occupied')
  assert.equal(planIssue([{kind:'workstation',x:-1.5,z:2.5,turn:0}]),'Staff chair needs space')
  assert.equal(planIssue([item]),null)
})
