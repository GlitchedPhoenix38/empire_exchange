import {hire,assign} from '../src/staff.ts'
import test from "node:test"
import assert from "node:assert/strict"
import {Platform} from "../src/platform.ts"
import {SaveSlot,key,backupKey} from "../src/storage.ts"
import {start,trade,placeItem,income} from "../src/market.ts"

function mock(){
  const events=[],db=new Map()
  let initialized=false
  const sdk={
    async init(){await Promise.resolve();initialized=true},
    game:{
      settings:{muteAudio:true},
      addSettingsChangeListener(fn){sdk.settings=fn},
      gameplayStart(){events.push('start')},
      gameplayStop(){events.push('stop')}
    },
    user:{
      isUserAccountAvailable:true,
      addAuthListener(fn){sdk.login=fn}
    },
    get data(){
      assert.ok(initialized)
      return {
        getItem:k=>db.get(k)??null,
        setItem:(k,v)=>db.set(k,v)
      }
    }
  }
  return {sdk,events,db}
}
test("initialize before access, migrate a three-stock portfolio and read on a second client",async()=>{
  const {sdk,db}=mock(),p=new Platform()
  const g=start()
  trade(g,2,10,true)
  delete g.marketVersion
  g.positions.length=3
  const raw=JSON.stringify(g)
  db.set(key,raw)
  await p.connect(async()=>sdk,()=>{})
  const slot=new SaveSlot(p.progress)
  assert.equal(slot.game.positions[2].qty,10)
  slot.write()
  assert.equal(db.get(backupKey),raw)
  const other=new Platform()
  await other.connect(async()=>sdk,()=>{})
  assert.deepEqual(new SaveSlot(other.progress).game,slot.game)
  assert.ok([...db.values()].join('').length<100000)
})
test("account transition stops gameplay and blocks a queued write",async()=>{
  const {sdk,events,db}=mock(),p=new Platform()
  await p.connect(async()=>sdk,()=>events.push("change"))
  const a=new SaveSlot(p.progress)
  assert.ok(p.muted)
  sdk.settings({muteAudio:false})
  assert.equal(p.muted,false)
  for(const on of [false,true,true,false,false,true])p.play(on)
  sdk.login()
  p.play(true)
  a.write()
  assert.equal(a.status,"unavailable")
  assert.equal(db.size,0)
  assert.deepEqual(events,["start","stop","start","stop","change"])
})
test("disabled data, network failures and timeouts never create a local primary",async()=>{
  for(const mode of ["disabled","network","timeout","quota"]){
    const {sdk,db}=mock(),p=new Platform()
    if(mode==="disabled")Object.defineProperty(sdk,"data",{get(){throw Error("dataModuleDisabled")}})
    if(mode==="network")sdk.init=async()=>{throw Error("offline")}
    if(mode==="timeout")sdk.init=()=>new Promise(()=>{})
    if(mode==="quota")db.set=()=>{throw Error("dataLimitExcedeed")}
    await p.connect(async()=>sdk,()=>{},10)
    const slot=new SaveSlot(p.progress)
    slot.write()
    assert.equal(slot.status,"unavailable")
    assert.equal(db.size,0)
  }
})

test("a furnished suite survives a simulated portal handoff and stale clients cannot rebuy",async()=>{
  const {sdk,db}=mock()
  async function client(){
    const platform=new Platform()
    await platform.connect(async()=>sdk,()=>{})
    return new SaveSlot(platform.progress)
  }
  const laptop=await client()
  laptop.write()
  const phone=await client()
  const workstation={kind:'workstation',x:-1.5,z:1.5,turn:0}
  const server={kind:'server',x:3.5,z:.5,turn:0}
  assert.ok(placeItem(laptop.game,workstation))
  assert.ok(placeItem(laptop.game,server))
  laptop.write()
  const before=db.get(key)
  assert.ok(placeItem(phone.game,server))
  phone.write()
  assert.equal(phone.status,'conflict')
  assert.equal(db.get(key),before)
  const reloaded=await client()
  assert.equal(reloaded.game.cash,47000)
  assert.deepEqual(reloaded.game.layout,[workstation,server])
  assert.equal(income(reloaded.game),300)
})

test("resume a pending hire on another simulated device without paying twice",async()=>{
  const {sdk}=mock()
  async function client(){
    const platform=new Platform()
    await platform.connect(async()=>sdk,()=>{})
    return new SaveSlot(platform.progress)
  }
  const laptop=await client()
  assert.ok(placeItem(laptop.game,{kind:'workstation',x:-1.5,z:1.5,turn:0}))
  assert.ok(hire(laptop.game,'dev'))
  laptop.write()
  const phone=await client()
  assert.deepEqual(phone.game.employee,{id:'dev',assigned:false})
  assert.equal(hire(phone.game,'sara'),false)
  assert.ok(assign(phone.game,'dev','C5'))
  phone.write()
  laptop.write()
  assert.equal(laptop.status,'conflict')
  const resumed=await client()
  assert.deepEqual(resumed.game.employee,{id:'dev',assigned:true})
  assert.equal(resumed.game.cash,50000)
})
