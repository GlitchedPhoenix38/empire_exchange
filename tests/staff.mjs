import test from 'node:test'
import assert from 'node:assert/strict'
import {start,placeItem,restore,worth,trade,staffReport} from '../src/market.ts'
import {hire,assign,candidates,seatName,recruitmentQuote} from '../src/staff.ts'
import {shiftQuote,startShift} from '../src/payroll.ts'
import {SaveSlot,key,backupKey} from '../src/storage.ts'

const station={kind:'workstation',x:-1.5,z:1.5,turn:0}
test('one seat, one fee, explicit assignment and persistence through a workstation move',()=>{
  for(const c of candidates){
    const g=start()
    assert.equal(hire(g,c.id),false)
    assert.ok(placeItem(g,station))
    assert.equal(hire(g,'invalid'),false)
    assert.ok(hire(g,c.id))
    assert.equal(staffReport(g,String),'')
    const pending=restore(JSON.stringify(g))
    for(const other of candidates)assert.equal(hire(pending,other.id),false)
    assert.equal(pending.cash,65000-c.fee)
    assert.equal(worth(pending),100000-c.fee)
    assert.ok(!assign(pending,'invalid','C5'))
    assert.ok(!assign(pending,c.id,'C6'))
    assert.ok(assign(pending,c.id,'C5'))
    assert.ok(!assign(pending,c.id,'C5'))
    assert.ok(placeItem(pending,{...station,x:1.5}))
    assert.equal(seatName(pending.layout),'F5')
    const loaded=restore(JSON.stringify(pending))
    assert.deepEqual(loaded.employee,{id:c.id,assigned:true})
    assert.ok(staffReport(loaded,String))
    assert.equal(loaded.cash,pending.cash)
  }
})
test('hiring respects available funds and protects the monitor reserve',()=>{
  const g=start()
  placeItem(g,station)
  g.cash=46999
  assert.ok(!hire(g,'leo'))
  assert.equal(g.cash,46999)
  g.cash++
  assert.ok(hire(g,'leo'))
  assert.equal(g.cash,35000)
  Object.assign(g,{employee:null,upgraded:true,step:3,cash:11999})
  assert.ok(!hire(g,'leo'))
  assert.equal(g.cash,11999)
})
test('staff reports use current data and never change the market',()=>{
  const g=start()
  placeItem(g,station)
  trade(g,0,1,true)
  trade(g,1,1,true)
  g.employee={id:'sara',assigned:true}
  const before=structuredClone(g)
  assert.match(staffReport(g,String),/NOVA.*61.8%/)
  assert.deepEqual(g,before)
  g.employee.id='dev'
  g.upgraded=true
  assert.match(staffReport(g,String),/^24000 /)
  g.employee.id='leo'
  for(const p of g.positions)p.history[24]=p.history[23]+1
  assert.match(staffReport(g,String),/^12 of 12/)
})
test('V2.2 saves retain inventory, backup and guide choice. Invalid staff cannot load',()=>{
  const g=start()
  g.guided=false
  placeItem(g,station)
  g.marketVersion=7
  delete g.employee
  const old=JSON.stringify({version:3,revision:9,game:g})
  const values=new Map([[key,old]])
  const slot=new SaveSlot({getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)})
  assert.equal(slot.game.employee,null)
  assert.equal(slot.game.guided,false)
  assert.deepEqual(slot.game.layout,g.layout)
  slot.write()
  assert.equal(values.get(backupKey),old)
  for(const employee of [undefined,{},[],{id:'leo',assigned:1},{id:'unknown',assigned:false}]){
    assert.throws(()=>restore(JSON.stringify({...slot.game,employee})))
  }
  assert.throws(()=>restore(JSON.stringify({...start(),employee:{id:'leo',assigned:true}})))
})

test('recruitment budget is read-only and agrees with hire, assignment and first payroll quote',()=>{
  for(const c of candidates){
    const g=start()
    assert.match(recruitmentQuote(g,c.id).issue,/workstation/)
    assert.ok(placeItem(g,station))
    const before=structuredClone(g),q=recruitmentQuote(g,c.id)
    assert.deepEqual(g,before)
    assert.equal(q.issue,'')
    assert.ok(hire(g,c.id))
    assert.equal(g.cash,q.cashAfterHire)
    assert.ok(assign(g,c.id,seatName(g.layout)))
    const payroll=shiftQuote(g)
    assert.equal(q.shiftIssue,payroll.issue)
    assert.equal(q.gross,payroll.gross)
    assert.equal(q.net,payroll.net)
    assert.equal(q.wage,payroll.wage)
    assert.equal(startShift(g),!q.shiftIssue)
    if(!q.shiftIssue)assert.equal(g.cash,q.cashAfterWage)
  }
})
test('candidate preview distinguishes hire from optional first-wage affordability',()=>{
  const g=start()
  assert.equal(recruitmentQuote(g,'invalid'),null)
  assert.ok(placeItem(g,station))
  g.cash=47000
  const q=recruitmentQuote(g,'leo')
  assert.equal(q.issue,'')
  assert.match(q.shiftIssue,/second monitor/)
  assert.equal(q.cashAfterHire,35000)
  g.cash--
  assert.match(recruitmentQuote(g,'leo').issue,/second monitor/)
  Object.assign(g,{upgraded:true,cash:12000})
  assert.match(recruitmentQuote(g,'leo').shiftIssue,/cash/)
})
