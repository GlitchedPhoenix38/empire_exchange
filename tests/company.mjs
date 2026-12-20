import test from 'node:test'
import assert from 'node:assert/strict'
import {company,endurance} from '../qa/company.mjs'
import {restore} from '../src/market.ts'

test('each candidate can fund all rooms and tiers starting with a single ordinary trade',()=>{
  for(const [id,noise] of [['leo',0],['sara',.5],['dev',.999]]){
    const {g,marks}=company(id,noise)
    assert.ok(marks.research<marks.rooms&&marks.rooms<marks.tier2)
    for(let tier=3;tier<=10;tier++)assert.ok(marks['tier'+tier]>marks['tier'+(tier-1)])
    assert.ok(marks.tier10<750)
    assert.equal(g.employee.id,id)
    assert.ok(g.employee.assigned)
    assert.equal(g.extensions.length,2)
    assert.deepEqual(restore(JSON.stringify(g)),g)
  }
})
test('repeated payroll, trades, moves and reloads keep bounded records',()=>{
  const {g}=company()
  const result=endurance(g,500)
  assert.equal(result.history,40)
  assert.ok(result.bytes<100000)
})
