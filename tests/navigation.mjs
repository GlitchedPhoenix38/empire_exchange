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
