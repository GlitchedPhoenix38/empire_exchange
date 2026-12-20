import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
import {preview} from 'vite'
import {start,placeItem} from '../src/market.ts'
import {startShift} from '../src/payroll.ts'
import {key} from '../src/storage.ts'
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,
  args:['--enable-unsafe-swiftshader','--disable-gpu','--use-angle=swiftshader-webgl']})
let server
try{
  server=await preview({preview:{host:'127.0.0.1',port:4301,strictPort:true}})
  for(const [width,height,touch] of [[1280,720,false],[320,568,true],[568,320,true]]){
    const page=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,
      deviceScaleFactor:Number(process.env.QA_SCALE||1)})
    page.setDefaultTimeout(60000)
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    const g=start()
    placeItem(g,{kind:'workstation',x:-1.5,z:1.5,turn:0})
    Object.assign(g,{employee:{id:'sara',assigned:true},step:4,upgraded:true,cash:350000})
    startShift(g)
    g.research.level=2
    await page.addInitScript(({key,g})=>{
      if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(g))
      localStorage.setItem('empire-exchange:options',JSON.stringify({lite:true,sound:false}))
    },{key,g})
    const click=s=>page.locator(s)[touch?'tap':'click']()
    const saved=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)).game,key)
    const capture=async label=>{
      if(process.env.QA_CAPTURE)await page.screenshot({path:'/tmp/floor-'+width+'-'+label+'.png',scale:'css'})
    }
    const fits=async s=>assert.ok(await page.locator(s).evaluate(e=>{
      const r=e.getBoundingClientRect()
      return r.left>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&e.scrollWidth<=e.clientWidth+1
    }),s+' overflow')
    const enter=async i=>{
      await click('#room'+i)
      await page.waitForSelector('#world[data-room="'+i+'"]')
      await page.waitForFunction(({key,i})=>JSON.parse(localStorage.getItem(key)).game.room===i,{key,i})
    }
    await page.goto('http://127.0.0.1:4301/')
    await page.waitForSelector('#world[data-staff="working"]')
    await click('#guideOpen')
    assert.match(await page.innerText('#example'),/annex.*600/)
    await click('#manual .close')
    if(touch){await click('#manage');await click('#rooms')}
    else await page.keyboard.press('f')
    await fits('#directory')
    await capture('directory')
    assert.ok(await page.isDisabled('#room2'))
    await click('#directory .close')
    assert.equal((await saved()).extensions.length,0)
    for(const i of [1,2]){
      await click('#rooms')
      await click('#room'+i)
      assert.equal(await page.innerText('#room'+i),'Enter')
      await enter(i)
      assert.equal(await page.getAttribute('#world','data-staff'),null)
      await fits('#planBar')
      await click('#furnish')
      assert.ok(await page.isHidden('#workstation'))
      await click('#server')
      await click('#cancelPlan')
      assert.equal((await saved()).extensions[i-1].length,0)
      await click('#furnish')
      await click('#server')
      await click('#place')
      await page.waitForFunction(({key,i})=>JSON.parse(localStorage.getItem(key)).game.extensions[i-1].length===1,{key,i})
      await click('#done')
      await page.reload()
      await page.waitForSelector('#world[data-room="'+i+'"]')
      await page.waitForFunction(()=>document.querySelector('#interact').textContent)
      await capture(i)
      await click('#assets')
      assert.match(await page.innerText('#breakdown'),/Operations annex/)
      await click('#goDesk')
      await page.waitForSelector('#terminal[open]')
      await click('#terminal .close')
      await click('#manage')
    }
    await click('#rooms')
    await enter(0)
    await page.waitForSelector('#world[data-staff="working"]')
    const end=await saved()
    assert.deepEqual(end.employee,g.employee)
    assert.deepEqual(end.layout,g.layout)
    assert.deepEqual(errors,[])
    console.log('PASS purchase, layout isolation, reload, trading and return',width,height)
    await page.close()
  }
}finally{
  await browser.close()
  server?.httpServer.close()
}
