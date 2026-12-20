import assert from 'node:assert/strict'
import {start,restore,advance,trade,install,placeItem,worth,income} from '../src/market.ts'
import {hire,assign} from '../src/staff.ts'
import {startShift,stopRepeating} from '../src/payroll.ts'
import {beginResearch} from '../src/research.ts'
import {buyRoom,visitRoom} from '../src/rooms.ts'
import {upgradeHQ,decorate,tiers} from '../src/headquarters.ts'
import {SaveSlot,key,backupKey} from '../src/storage.ts'

// A reproducible, self-funded run. No clock for thinking or operating the UI.
// Only spend proceeds actually earned. Stop any previous schedule before a new one.
export function company(id='sara',noise=.5){
  let g=start()
  const marks={}
  function waitFor(action){
    while(!action()){
      advance(g,()=>noise)
      if(g.tick%37===0)g=restore(JSON.stringify(g))
      assert.ok(g.tick<5000,'Blocked at '+JSON.stringify(marks))
    }
  }
  const place=(kind,x,z,turn=0)=>waitFor(()=>placeItem(g,{kind,x,z,turn}))
  assert.ok(trade(g,0,1,true))
  advance(g,()=>noise)
  assert.ok(trade(g,0,1,false))
  assert.ok(install(g))
  place('workstation',-1.5,1.5)
  place('server',3.5,.5)
  place('planter',1.5,1.5,1)
  assert.ok(hire(g,id)&&assign(g,id,'C5'))
  assert.ok(startShift(g))
  marks.staff=g.tick
  waitFor(()=>beginResearch(g,0))
  waitFor(()=>beginResearch(g,1))
  waitFor(()=>g.research.level===2&&g.payroll.morale===100)
  marks.research=g.tick
  waitFor(()=>startShift(g,true,true))
  place('cabinet',3.5,2.5)
  for(const room of [1,2]){
    waitFor(()=>buyRoom(g,room))
    assert.ok(visitRoom(g,room))
    place('server',3.5,.5)
    place('cabinet',3.5,2.5)
    place('planter',1.5,1.5,1)
  }
  marks.rooms=g.tick
  assert.ok(visitRoom(g,0))
  for(let level=1;level<tiers.length;level++){
    waitFor(()=>upgradeHQ(g,level))
    marks['tier'+(level+1)]=g.tick
  }
  assert.equal(g.step,4)
  assert.equal(income(g),30600)
  assert.equal(g.hq.tier,10)
  assert.deepEqual(restore(JSON.stringify(g)),g)
  return {g,marks}
}

export function endurance(g,count){
  const store=new Map()
  const db={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}
  let slot=new SaveSlot(db)
  slot.game=structuredClone(g)
  let high=0
  const startTime=performance.now()
  for(let i=0;i<count;i++){
    const state=slot.game
    if(!state.payroll.renew&&!state.payroll.remaining&&state.payroll.morale===100)
      startShift(state,true,true)
    if(i%100===80)stopRepeating(state)
    if(i%25===0){
      visitRoom(state,(state.room+1)%3)
      decorate(state,state.room,i/25%10)
      for(let j=0;j<12;j++)trade(state,j,1,!state.positions[j].qty)
    }
    advance(state,()=>i%80<40?.03:.97)
    assert.ok(Number.isSafeInteger(worth(state))&&state.cash>=0)
    slot.write()
    assert.equal(slot.status,'saved')
    high=Math.max(high,Buffer.byteLength(store.get(key))+Buffer.byteLength(store.get(backupKey)??''))
    if(i%25===0){
      slot=new SaveSlot(db)
      assert.deepEqual(slot.game,state)
    }
  }
  return {ticks:count,ms:Math.round(performance.now()-startTime),bytes:high,history:slot.game.activity.length}
}

if(import.meta.main){
  for(const [id,noise] of [['leo',0],['sara',.5],['dev',.999]]){
    const {g,marks}=company(id,noise)
    console.log(id,marks)
    if(id==='sara')console.log(endurance(g,10000))
  }
}
