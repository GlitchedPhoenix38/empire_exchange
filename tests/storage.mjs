import test from 'node:test'
import assert from 'node:assert/strict'
import { SaveSlot,key,backupKey } from '../src/storage.ts'
import {start} from '../src/market.ts'

function fixture(){
  const original=JSON.stringify({...start(),step:3,upgraded:true,cash:110000,tick:19})
  const values=new Map([[key,original]])
  return {original,values,getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)}
}
test('legacy upgraded office migrates and survives a failed primary and explicit restore',()=>{
  const db=fixture(),a=new SaveSlot(db)
  a.write()
  assert.equal(db.getItem(backupKey),db.original)
  assert.equal(JSON.parse(db.getItem(key)).version,2)
  assert.deepEqual(new SaveSlot(db).game,JSON.parse(db.original))
  db.setItem(key,'broken')
  const b=new SaveSlot(db)
  b.write()
  assert.equal(db.getItem(key),'broken')
  assert.equal(b.status,'damaged')
  b.write(true)
  assert.deepEqual(new SaveSlot(db).game,JSON.parse(db.original))
  assert.equal(db.getItem(backupKey),db.original)
})
test('future save is protected even with a valid backup',()=>{
  const db=fixture()
  db.setItem(backupKey,db.original)
  db.setItem(key,'{"version":5}')
  const s=new SaveSlot(db)
  s.write(true)
  assert.equal(s.status,'future')
  assert.equal(s.fallback,null)
  assert.equal(db.getItem(key),'{"version":5}')
})
test('a stale second tab cannot overwrite a new trade',()=>{
  const db=fixture(),a=new SaveSlot(db),b=new SaveSlot(db)
  a.game.cash-=500
  a.write()
  b.write()
  assert.equal(b.status,'conflict')
  assert.equal(new SaveSlot(db).game.cash,109500)
})
test('quota error leaves last valid primary available',()=>{
  const db=fixture(),s=new SaveSlot(db)
  db.setItem=()=>{throw Error('quota')}
  s.write()
  assert.equal(s.status,'unavailable')
  assert.equal(db.getItem(key),db.original)
  assert.equal(new SaveSlot(null).status,'unavailable')
})
