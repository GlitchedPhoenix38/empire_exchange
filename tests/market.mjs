import { test } from "node:test";
import assert from "node:assert/strict";
import {
  candles, quantity, start,
  restore,
  trade, previewTrade,
  worth,
  advance,
  install,
} from "../src/market.ts";

test("bad orders leave the balance and inventory intact", () => {
  const g = start();
  for (const q of [-1, 0, 1.3, Infinity, 1000])
    assert.equal(trade(g, 0, q, true), null);
  assert.equal(trade(g, 0, 1, false), null);
  assert.deepEqual(g, start());
});
test("partial sale, reload, remaining basis, and one-time desk reward", () => {
  const g = start();
  trade(g, 0, 3, true);
  g.positions[0].history[24] = 4301;
  trade(g, 0, 1, true);
  assert.equal(trade(g, 0, 1, false).profit, 76);
  const h = restore(JSON.stringify(g));
  trade(h, 0, 3, false);
  assert.equal(h.positions[0].basis, 0);
  assert.equal(h.cash, 125303);
  assert.ok(install(h));
  assert.equal(install(h), false);
  assert.equal(worth(h), 145303);
  advance(h);
  assert.equal(worth(h), 146503);
});
test("unsupported or damaged saves are rejected", () => {
  assert.throws(() => restore('{"version":2}'));
  const g = start();
  g.positions[0].qty = -1;
  assert.throws(() => restore(JSON.stringify(g)));
});

test('sector news affects related firms, leaves unrelated firms flat at neutral noise',()=>{
  const g=start()
  advance(g,()=>.5)
  const rising=g.positions.map((p,i)=>p.history.at(-1)>start().positions[i].history.at(-1)?i:-1).filter(i=>i>=0)
  assert.deepEqual(rising,[0,8,10])
  g.positions.pop()
  assert.throws(()=>restore(JSON.stringify(g)))
})

test('custom order sizes cannot fall through to Max',()=>{
  for(const text of ['','0','-2','1e2','0.7','abc','1234567890123'])assert.equal(quantity(text),null)
  assert.equal(quantity('007'),7)
})

test('rolling candles derive actual extrema and reuse the previous closing quote',()=>{
  assert.deepEqual(candles([10,6,14,12,8,5,9],3),[
    {open:10,high:14,low:6,close:12},{open:12,high:12,low:5,close:9}
  ])
  assert.equal(candles(start().positions[0].history,6).length,4)
  assert.throws(()=>candles([1,2],0))
})

import {outlook} from "../src/market.ts"
test('announced supply pressure survives save and changes only six sector moves',()=>{
  const g=start()
  for(let n=0;n<7;n++) advance(g,()=>0)
  assert.equal(outlook(g).shock.sector,'Technology')
  const saved=restore(JSON.stringify(g))
  const control=structuredClone(g)
  control.event=null
  for(let left=6;left;left--){
    assert.equal(outlook(saved).remaining,left)
    advance(saved,()=>.5)
    advance(control,()=>.5)
    for(const [i,p] of saved.positions.entries())
      assert.equal(p.history[24]<control.positions[i].history[24],[1,6,11].includes(i))
  }
  assert.equal(outlook(saved).shock,null)
  assert.throws(()=>restore(JSON.stringify({...saved,event:0})))
  assert.throws(()=>restore(JSON.stringify({...g,event:8})))
  const old={...g,marketVersion:2}
  delete old.event
  assert.deepEqual(restore(JSON.stringify(old)),{...g,event:null})
})
test('cycle phases repeat and sell-offs move unrelated quotes under neutral noise',()=>{
  const g=start()
  const names=[]
  for(let i=0;i<=80;i++){
    if(i%20===0)names.push(outlook(g).cycle.name)
    const before=g.positions[0].history.at(-1)
    advance(g,()=>.5)
    if(i===40)assert.ok(g.positions[0].history.at(-1)<before)
  }
  assert.deepEqual(names,['Steady','Expansion','Sell-off','Recovery','Steady'])
})

test('realized gains and exact remaining basis survive history rollover',()=>{
  const g=start()
  trade(g,0,3,true)
  g.positions[0].history[24]=4301
  trade(g,0,1,true)
  trade(g,0,1,false)
  assert.equal(g.realized,76)
  trade(g,0,3,false)
  assert.equal(g.realized,303)
  assert.equal(g.positions[0].basis,0)
  for(let i=0;i<30;i++){
    trade(g,0,1,true)
    trade(g,0,1,false)
  }
  assert.equal(g.activity.length,40)
  assert.equal(g.realized,303)
  assert.deepEqual(restore(JSON.stringify(g)),g)
  g.activity[0].qty=-1
  assert.throws(()=>restore(JSON.stringify(g)))
})
test('daily dividend removes equal value from the quote and cannot repeat on reload',()=>{
  const g=start()
  g.tick=39
  trade(g,0,3,true)
  const before=g.cash
  const control=structuredClone(g)
  control.tick=38
  advance(control,()=>.5)
  advance(g,()=>.5)
  const payout=g.cash-before
  assert.ok(payout>0)
  assert.equal(g.dividends,payout)
  assert.equal(g.activity.at(-1).kind,'dividend')
  assert.equal(worth(g),worth(control))
  const loaded=restore(JSON.stringify(g))
  advance(loaded,()=>.5)
  assert.equal(loaded.cash,g.cash)
  assert.equal(loaded.dividends,payout)
})
test('older portfolios start fresh realized totals without changing open losses',()=>{
  const g=start()
  trade(g,1,2,true)
  const old={...g,marketVersion:3}
  for(const field of ['activity','realized','dividends'])delete old[field]
  const loaded=restore(JSON.stringify(old))
  assert.deepEqual(loaded.positions,g.positions)
  loaded.positions[1].history[24]-=330
  trade(loaded,1,1,false)
  assert.equal(loaded.realized,-330)
  assert.equal(loaded.activity.length,1)
  assert.equal(loaded.dividends,0)
})
test('skipping guidance never skips objectives or changes existing trades',()=>{
  const g=start()
  g.guided=false
  const loaded=restore(JSON.stringify(g))
  assert.deepEqual(loaded,g)
  assert.equal(trade(loaded,0,1,true).bonus,10000)
  delete loaded.guided
  loaded.marketVersion=4
  const migrated=restore(JSON.stringify(loaded))
  assert.equal(migrated.guided,false)
  assert.equal(migrated.step,1)
  assert.equal(migrated.positions[0].qty,1)
})

test("order preview is read-only and agrees with executed buy and sell including reward",()=>{
  const g=start();
  for(const [q,buy] of [[3,true],[1,false],[2,false]]){
    const before=structuredClone(g),p=previewTrade(g,0,q,buy);
    assert.ok(p);
    assert.deepEqual(g,before);
    const actual=trade(g,0,q,buy);
    assert.deepEqual(actual,{cost:p.cost,profit:p.profit,bonus:p.bonus});
    assert.equal(g.cash,p.cashAfter);
    assert.equal(g.positions[0].qty,p.quantityAfter);
  }
});
test("preview rejects invalid or unaffordable orders without state mutation",()=>{
  const g=start(),before=structuredClone(g);
  for(const [i,q,buy] of [[0,0,true],[0,-1,true],[0,1,false],[0,1e12,true],[99,1,true],[0,1.5,true]])
    assert.equal(previewTrade(g,i,q,buy),null);
  assert.deepEqual(g,before);
});
