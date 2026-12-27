import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {mkdir, writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {preview} from 'vite'
import {start, income, worth} from '../src/market.ts'
import {key, backupKey} from '../src/storage.ts'
import {company} from './company.mjs'

const {chromium}=createRequire(import.meta.url)('playwright')
const scale=Number(process.env.QA_SCALE||0.45)
const sampleMs=Number(process.env.QA_SAMPLE_MS||2000)
const output=resolve(process.env.QA_OUTPUT||'.qa-output')
const port=Number(process.env.QA_PORT||4302)
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,
  args:['--enable-unsafe-swiftshader','--disable-gpu','--use-angle=swiftshader-webgl']})
const samples=[]
let server

// A fresh profile and fixture per viewport; never read the owner's browser data.
// No controlled clock: observe real wall-time animation frames and actual
// WebGL2 draw calls, with software WebGL on a reduced pixel scale.
async function prepare(page, game) {
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text()+' '+m.location().url)})
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
  await page.route('**/*',route=>new URL(route.request().url()).hostname==='127.0.0.1'
    ?route.continue():route.abort())
  await page.addInitScript(({key,game})=>{
    if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(game))
    localStorage.setItem('empire-exchange:options',JSON.stringify({lite:true,sound:false}))
    const probe={calls:0,active:false,renderer:'unconfirmed'}
    window.__companyRender=probe
    for(const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']) {
      const proto=WebGL2RenderingContext.prototype,original=proto[name]
      proto[name]=function(...args){
        if(probe.renderer==='unconfirmed') {
          const ext=this.getExtension('WEBGL_debug_renderer_info')
          const label=ext?this.getParameter(ext.UNMASKED_RENDERER_WEBGL):this.getParameter(this.RENDERER)
          probe.renderer=/swiftshader/i.test(String(label))?'SwiftShader':'other/unconfirmed'
        }
        if(probe.active)probe.calls++
        return original.apply(this,args)
      }
    }
  },{key,game})
  page.setDefaultTimeout(60000)
  await page.goto('http://127.0.0.1:'+port+'/')
  await page.waitForFunction(()=>document.querySelector('#interact').textContent &&
    window.__companyRender.renderer!=='unconfirmed')
  assert.equal(await page.isVisible('#recovery'),false)
  return errors
}

async function measure(page,label) {
  const result=await page.evaluate(async sampleMs=>{
    const p=window.__companyRender
    p.calls=0;p.active=true
    const intervals=[]
    await new Promise(resolve=>{
      let start,previous
      function sample(now){
        if(start===undefined)start=now
        if(previous!==undefined)intervals.push(now-previous)
        previous=now
        if(now-start>=sampleMs)resolve()
        else requestAnimationFrame(sample)
      }
      requestAnimationFrame(sample)
    })
    p.active=false
    const elapsed=intervals.reduce((total,n)=>total+n,0)
    const sorted=[...intervals].sort((a,b)=>a-b)
    const percentile=n=>Math.round(sorted[Math.min(sorted.length-1,Math.floor((sorted.length-1)*n))]*10)/10
    const canvas=document.getElementById('world')
    return {frames:intervals.length,elapsedMs:Math.round(elapsed),
      fps:Math.round(intervals.length*10000/elapsed)/10,
      p50ms:percentile(.5),p95ms:percentile(.95),drawCalls:p.calls,
      renderer:p.renderer,canvas:[canvas.width,canvas.height]}
  },sampleMs)
  assert.ok(result.frames>=3&&result.drawCalls>0,'No rendered frames for '+label)
  samples.push({label,...result})
  console.log('RENDER',label,JSON.stringify(result))
}

function assetSnapshot(game) {
  return {employee:game.employee,layout:game.layout,extensions:game.extensions,
    hq:game.hq,research:game.research,upgraded:game.upgraded,step:game.step}
}

try {
  await mkdir(output,{recursive:true})
  server=await preview({preview:{host:'127.0.0.1',port,strictPort:true}})
  const plain=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:scale})
  const plainErrors=await prepare(plain,start())
  await measure(plain,'starter 1280x720')
  assert.deepEqual(plainErrors,[])
  await plain.close()

  const {g,marks}=company('sara',.5)
  assert.equal(g.hq.tier,10)
  assert.equal(marks.tier10,512)
  assert.equal(income(g),30600)
  assert.equal(g.extensions.length,2)
  for(const [width,height,touch] of [[1280,720,false],[360,740,true],[667,375,true]]) {
    const label=width+'x'+height
    const page=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,deviceScaleFactor:scale})
    const errors=await prepare(page,g)
    const click=s=>page.locator(s)[touch?'tap':'click']()
    const saved=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)).game,key)
    const capture=async name=>{if(process.env.QA_CAPTURE)await page.screenshot({path:resolve(output,label+'-'+name+'.png'),scale:'css'})}
    const fits=async selector=>assert.ok(await page.locator(selector).evaluate(el=>{
      const r=el.getBoundingClientRect()
      return r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1&&el.scrollWidth<=el.clientWidth+1
    }),'Overflow: '+selector+' '+label)
    const openRooms=async()=>{
      if(await page.isHidden('#plan'))await click('#manage')
      await click('#rooms')
      await fits('#directory')
    }
    const enter=async room=>{
      await openRooms()
      await click('#room'+room)
      await page.waitForSelector('#world[data-room="'+room+'"]')
      await page.waitForFunction(({key,room})=>JSON.parse(localStorage.getItem(key)).game.room===room,{key,room})
      await click('#done')
    }
    const decorate=async finish=>{
      await openRooms()
      await click('#hqTab')
      assert.match(await page.innerText('#hqTier'),/Tier 10 \/ 10/i)
      assert.ok(await page.isHidden('#hqUpgrade'))
      await click('#finish'+finish)
      await click('#directory .close')
      await click('#done')
      await page.waitForSelector('#world[data-finish="'+finish+'"]')
    }
    await page.waitForSelector('#world[data-tier="10"][data-room="0"][data-staff="working"]')
    assert.deepEqual(assetSnapshot(await saved()),assetSnapshot(g))
    assert.equal(await page.locator('#world').getAttribute('data-finish'),'9')
    await measure(page,'fully furnished starter '+label)
    await capture('starter')
    await click('#assets')
    const breakdown=await page.innerText('#breakdown')
    for(const name of ['Headquarters licenses','Operations annex','Sky studio','Staff sales to date','Wages paid to date'])
      assert.ok(breakdown.includes(name),'Missing asset '+name)
    await fits('#holdings')
    await click('#holdings .close')

    // Actual free travel and finish choices on a self-funded company.
    await enter(1)
    await decorate(2)
    assert.equal(await page.locator('#world').getAttribute('data-staff'),null)
    await measure(page,'fully furnished annex '+label)
    await capture('annex')
    await enter(2)
    await decorate(8)
    await measure(page,'fully furnished studio '+label)
    await capture('studio')
    const before=await saved()
    assert.deepEqual(before.hq,{tier:10,finishes:[9,2,8]})
    assert.deepEqual(before.layout,g.layout)
    assert.deepEqual(before.extensions,g.extensions)
    assert.deepEqual(before.employee,g.employee)
    await page.reload()
    await page.waitForSelector('#world[data-room="2"][data-tier="10"][data-finish="8"]')
    await page.waitForFunction(()=>document.querySelector('#interact').textContent)
    assert.deepEqual(assetSnapshot(await saved()),assetSnapshot(before))
    assert.equal(await page.locator('#world').getAttribute('data-staff'),null)

    // Trading from a fully furnished room must remain reachable after reload.
    await click('#assets')
    await click('#goDesk')
    await page.waitForSelector('#terminal[open]')
    await fits('#terminal')
    const preTrade=await saved()
    await click('#buy')
    await page.waitForFunction(({key,qty})=>JSON.parse(localStorage.getItem(key)).game.positions[0].qty===qty+1,
      {key,qty:preTrade.positions[0].qty})
    await click('#sell')
    await page.waitForFunction(({key,qty})=>JSON.parse(localStorage.getItem(key)).game.positions[0].qty===qty,
      {key,qty:preTrade.positions[0].qty})
    await click('#terminal .close')
    await enter(0)
    await page.waitForSelector('#world[data-room="0"][data-staff="working"][data-finish="9"]')
    const after=await saved()
    assert.deepEqual(assetSnapshot(after),assetSnapshot(before))
    assert.equal(income(after),30600)
    assert.ok(Number.isSafeInteger(worth(after))&&after.cash>=0)
    const backup=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),backupKey)
    assert.equal(backup.version,3)
    assert.deepEqual(backup.game.employee,g.employee)
    assert.deepEqual(backup.game.layout,g.layout)

    // The same rendered starter desk can restart payroll after the company
    // has maxed its licenses. Reading and visiting do not start another shift.
    await click('#manage')
    await click('#team')
    const priorShifts=(await saved()).payroll.shifts
    await click('#startShift')
    await page.waitForFunction(({key,priorShifts})=>JSON.parse(localStorage.getItem(key)).game.payroll.shifts===priorShifts+1,
      {key,priorShifts})
    await click('#recruit .close')
    await click('#done')
    await page.reload()
    await page.waitForSelector('#world[data-room="0"][data-staff="working"]')
    assert.equal((await saved()).payroll.shifts,priorShifts+1)
    assert.equal((await saved()).research.level,2)
    assert.deepEqual(errors,[])
    console.log('PASS self-funded tier 10 rooms, free finishes, restore, trades, payroll and backup',label,touch?'touch':'keyboard/mouse')
    await page.close()
  }
  await writeFile(resolve(output,'company-render-results.json'),JSON.stringify({scale,sampleMs,marks,samples},null,2)+'\n')
}finally{
  await browser.close()
  server?.httpServer.close()
}
