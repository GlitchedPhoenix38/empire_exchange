import test from 'node:test'
import assert from 'node:assert/strict'
import {start,restore,advance,staffReport,placeItem} from '../src/market.ts'
import {startShift,shiftQuote,terms,forecast} from '../src/payroll.ts'
import {SaveSlot,key,backupKey} from '../src/storage.ts'

function office(id='dev'){
  const g=start()
  placeItem(g,{kind:'workstation',x:-1.5,z:1.5,turn:0})
  g.employee={id,assigned:true}
  return g
}
function run(g,n){for(let i=0;i<n;i++)advance(g,()=>.5)}
test('wage is prepaid once and each role earns the quoted gross over ten ticks',()=>{
  for(const id of Object.keys(terms)){
    const g=office(id),q=shiftQuote(g),initial=g.cash
    assert.ok(startShift(g))
    assert.equal(startShift(g,true),false)
    assert.equal(g.cash,initial-q.wage)
    run(g,4)
    const loaded=restore(JSON.stringify(g))
    run(loaded,6)
    assert.equal(loaded.cash,initial+q.net)
    assert.equal(loaded.payroll.remaining,0)
    assert.equal(loaded.payroll.morale,90)
    assert.ok(shiftQuote(loaded).gross<q.gross)
    run(loaded,3)
    assert.equal(loaded.payroll.morale,100)
    assert.equal(loaded.cash,initial+q.net)
  }
})
test('automatic renewal stops for morale or low funds and cannot take the upgrade reserve',()=>{
  const g=office()
  assert.ok(startShift(g,true))
  run(g,80)
  assert.equal(g.payroll.shifts,8)
  assert.equal(g.payroll.morale,20)
  assert.equal(g.payroll.renew,false)
  assert.equal(startShift(g),false)
  run(g,3)
  assert.ok(startShift(g,true))
  g.cash=0
  run(g,10)
  assert.equal(g.payroll.remaining,0)
  assert.equal(startShift(g),false)
  const h=office()
  startShift(h,true)
  h.cash=0
  run(h,10)
  assert.equal(h.payroll.shifts,1)
  assert.equal(h.payroll.renew,false)
  assert.equal(h.cash,4100)
  h.employee.assigned=false
  h.cash=50000
  assert.equal(startShift(h),false)
  assert.equal(startShift(start()),false)
})
test('forecast includes renewal, paid output and equipment without mutating the office',()=>{
  const g=office()
  g.step=3
  g.upgraded=true
  startShift(g,true)
  run(g,3)
  const initial=g.cash,before=structuredClone(g),amount=forecast(g,1200,20)
  assert.match(staffReport(g,String),new RegExp('^'+amount+' '))
  assert.deepEqual(g,before)
  run(g,20)
  assert.equal(g.cash-initial,amount)
  g.payroll.renew=false
  run(g,7)
  assert.equal(g.payroll.remaining,0)
  assert.equal(g.payroll.shifts,3)
})
test('format 8 staff migrate with no debit and retain backup. Reject malformed payroll',()=>{
  const g=office()
  g.marketVersion=8
  delete g.payroll
  const raw=JSON.stringify({version:3,revision:6,game:g})
  const map=new Map([[key,raw]])
  const db={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)}
  const slot=new SaveSlot(db)
  slot.write()
  assert.equal(map.get(backupKey),raw)
  assert.equal(slot.game.cash,g.cash)
  assert.deepEqual(slot.game.employee,g.employee)
  assert.equal(slot.game.payroll.shifts,0)
  for(const invalid of [{remaining:1},{morale:-2},{renew:1},{remaining:11},{earned:1},{shifts:-1}]){
    assert.throws(()=>restore(JSON.stringify({...slot.game,payroll:{...slot.game.payroll,...invalid}})))
  }
  startShift(slot.game)
  slot.game.employee.assigned=false
  assert.throws(()=>restore(JSON.stringify(slot.game)))
})
