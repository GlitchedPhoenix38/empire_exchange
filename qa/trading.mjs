// Run with Node 24 after building. Use a fixed clock so a shock can't expire during assertions.
import assert from "node:assert/strict"
import {createRequire} from "node:module"
import {preview} from "vite"
import {start} from "../src/market.ts"
import {key} from "../src/storage.ts"
const {chromium}=createRequire(import.meta.url)("playwright")
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,
  args:['--enable-unsafe-swiftshader','--disable-gpu','--use-angle=swiftshader-webgl']})
let server
try {
  server=await preview({preview:{host:'127.0.0.1',port:4289,strictPort:true}})
  for(const touch of [false,true]){
    const viewport=touch?{width:667,height:375}:{width:1100,height:675}
    const page=await browser.newPage({viewport,hasTouch:touch,isMobile:touch,
      deviceScaleFactor:Number(process.env.QA_SCALE||1)})
    page.setDefaultTimeout(90000)
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    const game=start()
    Object.assign(game,{tick:7,event:0})
    if(process.env.QA_RECOVERY)game.cash=0
    await page.addInitScript(({key,game})=>{
      if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(game))
      localStorage.setItem('empire-exchange:options',JSON.stringify({lite:true,sound:false}))
      const frame=requestAnimationFrame.bind(window)
      let clock=performance.now()
      window.requestAnimationFrame=cb=>frame(()=>cb(clock+=document.querySelector("#terminal[open]")?0:90))
    },{key,game})
    const click=id=>console.log(Date.now(),id)||page.locator(id)[touch?'tap':'click']()
    const read=id=>page.locator(id).innerText()
    const check=async id=>{
      assert.ok(await page.locator(id).evaluate(e=>e.scrollWidth<=e.clientWidth+1),id+' overflow')
    }
    await page.goto('http://127.0.0.1:4289/')
    await page.waitForFunction(()=>document.querySelector('#interact').textContent)
    if(!process.env.QA_RECOVERY){
      await click('#skipOffice')
      await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).game.guided===false,key)
      await click('#pause')
      await click('#resumeGuide')
    }
    await click('#interact')
    if(process.env.QA_RECOVERY){
      await click('#upgrade')
      await check('#job')
      const [qty,rate]=(await read('#invoice')).match(/[0-9.]+/g).map(Number)
      const options=await page.locator('#answers button').allTextContents()
      const correct=options.findIndex(v=>Number(v.slice(1))===qty*rate)
      assert.ok(correct>=0)
      await click('#answers button >> nth='+((correct+1)%3))
      assert.match(await read('#jobStatus'),/Try again/)
      await click('#answers button >> nth='+correct)
      assert.match(await read('#receipt'),/Invoice checked/)
      assert.equal(await page.locator('#upgrade').isVisible(),false)
    }
    await page.locator('#buy.highlight').waitFor()
    await click('#bulletin')
    assert.match(await read('#story'),/Chip deliveries stall/)
    await check('#report')
    assert.equal(await page.locator('#affected button:visible').count(),3)
    await click('#affected button:visible >> nth=0')
    assert.match(await read('#ticker'),/Nova Robotics/i)
    await click('#buy')
    await page.locator('#sell.highlight').waitFor()
    await click('#bulletin')
    assert.match(await read('#exposure'),/Technology holdings · \$[1-9]/)
    await click('#report .close')
    await check('#terminal')
    if(touch){
      for(const [width,height] of [[360,740],[1024,768],[800,450]]){
        await page.setViewportSize({width,height})
        await check('#terminal')
      }
    }
    if(process.env.QA_CAPTURE)await page.screenshot({path:'/tmp/desk'+Number(touch)+'.png',scale:'css'})
    await click('#sell')
    await page.locator('#upgrade.highlight').waitFor()
    await click('#skipDesk')
    assert.equal(await page.locator('#coach').isVisible(),false)
    await click('#history')
    assert.match(await read('#entries'),/SELL NOVA/)
    assert.match(await read('#entries'),/BUY NOVA/)
    assert.match(await read('#returns'),/Realized/)
    await check('#holdings')
    await click('#holdings .close')
    await click('#upgrade')
    await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).game.upgraded,key)
    assert.deepEqual(errors,[])
    console.log('PASS trading',viewport)
    await page.close()
  }
}finally{
  await browser.close()
  server?.httpServer.close()
}
