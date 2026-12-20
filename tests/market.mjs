import { test } from "node:test";
import assert from "node:assert/strict";
import {
  candles, quantity, start,
  restore,
  trade,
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
