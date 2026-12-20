import test from 'node:test'
import assert from 'node:assert/strict'
import {clear,desk,route,visible} from '../src/navigation.ts'

test('every sampled free tile can reach the desk around furniture',()=>{
  for(let x=-3.5;x<3.6;x+=.25)for(let z=-2.5;z<2.6;z+=.25){
    if(!clear(x,z))continue
    let prev={x,z}
    const path=route(prev,desk)
    assert.deepEqual(path.at(-1),desk,'tile '+x+','+z)
    for(const p of path){assert.ok(visible(prev,p));prev=p}
  }
})
test('avoid desk, chair and storage',()=>{
  for(const p of [{x:-1,z:-2},{x:-2.45,z:-.6},{x:3,z:-1}])
    assert.deepEqual(route(desk,p),[])
})

import {inspectTile} from '../src/navigation.ts'
test('management tiles snap to unique centers and respect the office boundary',()=>{
  const cells=new Set()
  for(let x=-4;x<4;x++)for(let z=-3;z<3;z++){
    const tile=inspectTile({x,z})
    cells.add(tile.name)
    assert.deepEqual(inspectTile(tile),tile)
  }
  assert.equal(cells.size,48)
  assert.equal(inspectTile({x:4,z:0}),null)
  assert.equal(inspectTile({x:0,z:3}),null)
  assert.equal(inspectTile({x:-1.14,z:-.74}).free,false)
  assert.equal(inspectTile({x:1.42,z:1.2}).free,true)
})
