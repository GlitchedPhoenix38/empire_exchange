import {test} from "node:test"
import assert from "node:assert/strict"
import {start,trade,contract,settle,worth,restore,advance,install,invoices,equipment} from "../src/market.ts"

test("free jobs close only an actual shortfall and are safe to retry",()=>{
  for(const [row,{qty,rate}] of invoices.entries()){
    const g=start(),answer=qty*rate
    assert.equal(settle(g,answer,row),0)
    g.cash=0
    assert.equal(settle(g,answer+100,row),0)
    assert.equal(g.cash,0)
    assert.equal(settle(g,answer,row),equipment)
    assert.equal(settle(restore(JSON.stringify(g)),answer,row),0)
    assert.equal(g.step,0)
  }
})
test("no grant for illiquid holdings, fee tracks the market and stops after installation",()=>{
  const g=start()
  trade(g,0,21,true)
  trade(g,0,1,false)
  g.cash=0
  assert.equal(contract(g),null)
  g.positions[0].history[24]=600
  assert.equal(contract(g).due,23000)
  g.positions[0].history[24]=700
  assert.equal(settle(g,5000,0),21000)
  assert.equal(worth(g),equipment)
  assert.equal(install(g),false)
  trade(g,0,20,false)
  assert.equal(install(g),true)
  assert.equal(contract(g),null)
})
test("opening progression survives a total wipeout, a sell-off and quiet markets",()=>{
  for(const noise of [0,.5,.999]){
    const g=start()
    g.cash=0
    g.tick=40
    settle(g,5000,0)
    trade(g,0,8,true)
    for(let i=0;i<40;i++)advance(g,()=>noise)
    trade(g,0,8,false)
    settle(g,5000,0)
    assert.ok(install(g))
    for(let i=0;i<130;i++)advance(g,()=>noise)
    assert.equal(g.step,4)
    assert.deepEqual(restore(JSON.stringify(g)),g)
  }
})
