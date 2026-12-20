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
