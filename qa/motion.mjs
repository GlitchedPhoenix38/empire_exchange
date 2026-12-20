// Control only animation timestamps and market noise. Use real assignment controls.
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
import {preview} from 'vite'
import {start} from '../src/market.ts'
import {key} from '../src/storage.ts'
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,
  args:['--enable-unsafe-swiftshader','--disable-gpu','--use-angle=swiftshader-webgl']})
let server
try{
  server=await preview({preview:{host:'127.0.0.1',port:4299,strictPort:true}})
  for(const [width,height,touch] of [[1366,768,false],[844,390,true],[320,568,true]]){
    const page=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,
      deviceScaleFactor:Number(process.env.QA_SCALE||1)})
    page.setDefaultTimeout(60000)
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    const game=start()
    Object.assign(game,{step:3,upgraded:true,employee:{id:'dev',assigned:false},
      layout:[{kind:'workstation',x:-1.5,z:1.5,turn:0},{kind:'server',x:1.5,z:2.5,turn:0}]})
    await page.addInitScript(({key,game,touch})=>{
      if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({version:3,revision:1,game}))
      localStorage.setItem('empire-exchange:options',JSON.stringify({lite:touch,sound:false}))
      const frame=requestAnimationFrame.bind(window)
      let time=performance.now(),pending=0
      window.requestAnimationFrame=cb=>frame(()=>{
        time+=Math.min(500,pending)
        pending=Math.max(0,pending-500)
        cb(time)
      })
      window.runFor=(ms,noise)=>new Promise(resolve=>{
        Math.random=()=>noise
        pending=ms
        function check(){frame(()=>pending?check():frame(()=>resolve()))}
        check()
      })
    },{key,game,touch})
    const run=(ms,noise=.99)=>page.evaluate(([ms,n])=>window.runFor(ms,n),[ms,noise])
    const click=s=>page.locator(s)[touch?'tap':'click']()
    const staff=()=>page.getAttribute('#world','data-staff')
    const cue=()=>page.getAttribute('#world','data-reaction')
    const capture=async label=>{
      if(process.env.QA_CAPTURE)await page.screenshot({path:'/tmp/staff-'+width+'-'+label+'.png'})
    }
    await page.goto('http://127.0.0.1:4299/')
    await page.waitForSelector('#world[data-staff="waiting"]')
    await click('#manage')
    await click('#team')
    await click('#assign')
    await click('#recruit .close')
    await click('#done')
    await run(1000)
    assert.equal(await staff(),'walking')
    await capture('walk')
    await click('#pause')
    await run(5000)
    assert.equal(await staff(),'walking')
    await click('#menu .green')
    await run(2000)
    assert.equal(await staff(),'sitting')
    await capture('sit')
    await run(2500)
    assert.equal(await staff(),'working')
    await capture('work')
    await run(500)
    assert.equal(await cue(),'gain')
    await run(3000,.01)
    assert.equal(await cue(),'loss')
    await run(12000)
    assert.equal(await cue(),'event')
    await run(16500)
    assert.equal(await staff(),'standing')
    await capture('stand')
    await run(4000)
    assert.equal(await staff(),'working')
    await click('#manage')
    await click('#furnish')
    await click('#workstation')
    await click('#turn')
    await click('#place')
    await run(250)
    assert.equal(await staff(),'walking')
    await run(8000)
    assert.equal(await staff(),'working')
    await page.reload()
    await page.waitForSelector('#world[data-staff="working"]')
    assert.deepEqual(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).game.employee,key),
      {id:'dev',assigned:true})
    assert.deepEqual(errors,[])
    console.log('PASS employee motion, pause, signals, rotation and reload',width,height)
    await page.close()
  }
}finally{
  await browser.close()
  server?.httpServer.close()
}
