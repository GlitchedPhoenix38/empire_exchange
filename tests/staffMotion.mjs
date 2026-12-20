import test from 'node:test'
import assert from 'node:assert/strict'
import {chairApproach,clear,validPlan,spawn,footprint,visible} from '../src/navigation.ts'
import {StaffMotion,marketReaction} from '../src/staffMotion.ts'
import {start,restore} from '../src/market.ts'

const pending={id:'sara',assigned:false},active={...pending,assigned:true}
const seat={kind:'workstation',x:-1.5,z:1.5,turn:0}
function walking(layout){
  const staff=new StaffMotion(pending,layout,spawn)
  staff.step(30)
  assert.equal(staff.phase,'waiting')
  staff.sync(active,layout,spawn)
  assert.equal(staff.phase,'walking')
  return staff
}
test('every permitted seat routes to its ring with clearance before docking',()=>{
  let count=0
  for(let x=-3.5;x<4;x++)for(let z=-2.5;z<3;z++)for(let turn=0;turn<4;turn++){
    const station={...seat,x,z,turn},layout=[station]
    if(!validPlan(layout))continue
    const staff=walking(layout)
    let last=staff.pos
    for(const p of staff.path){
      assert.ok(visible(last,p,layout,{margin:.31}))
      last=p
    }
    assert.deepEqual(last,chairApproach(station))
    staff.step(12)
    assert.equal(staff.phase,'working')
    assert.ok(staff.stride>0)
    const center=footprint(station)
    assert.ok(Math.abs(Math.hypot(staff.pos.x-center.x,staff.pos.z-center.z)-.31)<1e-6)
    assert.ok(Math.cos(staff.yaw+turn*Math.PI/2)>.999)
    count++
  }
  assert.equal(count,62)
})
test('reroute on furniture changes and desk rotation without resetting on refresh',()=>{
  const layout=[seat],staff=walking(layout)
  staff.step(.5)
  const before=structuredClone(staff.pos)
  staff.sync(active,layout,spawn)
  assert.deepEqual(staff.pos,before)
  const changed=[{...seat,turn:1},{kind:'server',x:1.5,z:2.5,turn:0}]
  assert.ok(validPlan(changed))
  staff.sync(active,changed,spawn)
  assert.deepEqual(staff.path.at(-1),chairApproach(changed[0]))
  for(let i=0;i<300&&staff.phase==='walking';i++){
    assert.ok(clear(staff.pos.x,staff.pos.z,changed,{margin:.31}))
    staff.step(.035)
  }
  assert.equal(staff.phase,'sitting')
  staff.step(2)
  staff.sync(active,layout,spawn)
  assert.equal(staff.phase,'walking')
  staff.step(10)
  assert.equal(staff.phase,'working')
})
test('movement and periodic stretch are independent of frame rate and save state',()=>{
  const layout=[seat],a=walking(layout),b=walking(layout)
  for(let i=0;i<240;i++)a.step(1/60)
  for(let i=0;i<40;i++)b.step(.1)
  assert.equal(a.phase,b.phase)
  assert.ok(Math.abs(a.dock-b.dock)<1e-6)
  const game=restore(JSON.stringify({...start(),layout,employee:active}))
  const snapshot=JSON.stringify(game)
  const staff=new StaffMotion(game.employee,game.layout,spawn)
  assert.equal(staff.phase,'working')
  staff.step(33)
  assert.equal(staff.phase,'standing')
  assert.ok(staff.seated<1)
  staff.step(3)
  assert.equal(staff.phase,'working')
  assert.equal(JSON.stringify(game),snapshot)
})
test('monitor movement and fresh events cue short reactions, quiet moves do not',()=>{
  const g=start(),staff=new StaffMotion(active,[seat],spawn)
  for(const [delta,expected] of [[1,undefined],[150,'gain'],[-100,'loss']]){
    g.positions[0].history[24]=g.positions[0].history[23]+delta
    const signal=marketReaction(g,0)
    assert.equal(signal,expected)
    staff.react(signal)
    assert.equal(staff.reaction,expected)
    staff.step(2)
    assert.equal(staff.reaction,undefined)
  }
  g.tick=7
  g.event=0
  assert.equal(marketReaction(g,0),'event')
  g.tick++
  assert.equal(marketReaction(g,0),'loss')
})
