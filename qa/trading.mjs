// Run with Node 24 after building. Use a fixed clock so a shock can't expire during assertions.
import assert from "node:assert/strict"
import {createRequire} from "node:module"
import {preview} from "vite"
import {start} from "../src/market.ts"
import {key} from "../src/storage.ts"
const {chromium}=createRequire(import.meta.url)("playwright")
const portal=Boolean(process.env.QA_PORTAL)
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,
  args:['--enable-unsafe-swiftshader','--disable-gpu','--use-angle=swiftshader-webgl']})
let server
try {
  server=await preview({build:{outDir:portal?'dist-crazygames':'dist'},preview:{host:'127.0.0.1',port:4289,strictPort:true}})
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
    if(portal)await page.route('https://sdk.crazygames.com/crazygames-sdk-v3.js',route=>route.fulfill({
      contentType:'application/javascript',
      body:`const map=new Map([[${JSON.stringify(key)},${JSON.stringify(JSON.stringify(game))}]])
        let ready=false
        window.events=[]
        window.CrazyGames={SDK:{
          async init(){await new Promise(r=>setTimeout(r,50));ready=true},
          data:{getItem(k){if(!ready)throw Error('Early read');return map.get(k)??null},setItem(k,v){map.set(k,v)}},
          game:{settings:{muteAudio:true},addSettingsChangeListener(){},
            gameplayStart(){events.push('start')},gameplayStop(){events.push('stop')}}
        }}`
    }))
    await page.addInitScript(({key,game,portal})=>{
      if(portal)localStorage.setItem(key,'standalone progress')
      if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(game))
      localStorage.setItem('empire-exchange:options',JSON.stringify({lite:true,sound:false}))
      const frame=requestAnimationFrame.bind(window)
      let clock=performance.now()
      window.requestAnimationFrame=cb=>frame(()=>cb(clock+=document.querySelector("#terminal[open]")?0:90))
    },{key,game,portal})
    const click=id=>console.log(Date.now(),id)||page.locator(id)[touch?'tap':'click']()
    const read=id=>page.locator(id).innerText()
    const check=async id=>{
      assert.ok(await page.locator(id).evaluate(e=>e.scrollWidth<=e.clientWidth+1),id+' overflow')
    }
    await page.goto('http://127.0.0.1:4289/')
    await page.waitForFunction(()=>document.querySelector('#interact').textContent)
    if(portal){
      await click('#pause')
      await click('#menu .green')
      await page.waitForFunction(()=>window.events.length>=3)
      assert.deepEqual(await page.evaluate(()=>window.events),['start','stop','start'])
    }else if(!process.env.QA_RECOVERY){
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
    assert.match(await read('#buyPreviewTotal'),/1 share/)
    assert.match(await read('#buyPreviewDetail'),/Cash after.*reward/)
    assert.equal(await read('#sellPreviewTotal'),'Unavailable')
    assert.equal(await page.locator('#sell').isDisabled(),true)
    const qty=page.locator('#quantity')
    await qty.fill('abc')
    assert.equal(await qty.getAttribute('aria-invalid'),'true')
    assert.equal(await page.locator('#buy').isDisabled(),true)
    await qty.fill('1000000000')
    assert.equal(await read('#buyPreviewTotal'),'Unavailable')
    await page.locator('.qty button').last()[touch?'tap':'click']()
    assert.match(await read('#buyPreviewTotal'),/shares/)
    await qty.fill('1')
    await check('.order-preview')
    await click('#bulletin')
    assert.match(await read('#story'),/Chip deliveries stall/)
    await check('#report')
    assert.equal(await page.locator('#affected button:visible').count(),3)
    await click('#affected button:visible >> nth=0')
    assert.match(await read('#ticker'),/Nova Robotics/i)
    await click('#buy')
    await page.locator('#sell.highlight').waitFor()
    assert.match(await read('#sellPreviewTotal'),/1 share/)
    assert.match(await read('#sellPreviewDetail'),/P\/L.*Cash after/)
    assert.equal(await page.locator('#sell').isEnabled(),true)
    if(!touch){
      await qty.focus()
      await page.keyboard.press('Tab')
      assert.equal(await page.evaluate(()=>document.activeElement?.id),'buy')
    }

    await click('#bulletin')
    assert.match(await read('#exposure'),/Technology holdings · \$[1-9]/)
    await click('#report .close')
    await check('#terminal')
    if(touch){
      for(const [width,height] of [[360,740],[1024,768],[800,450]]){
        await page.setViewportSize({width,height})
        await check('#terminal')
        await check('.order-preview')
        if(process.env.QA_CAPTURE){
          await page.locator('#buy').scrollIntoViewIfNeeded()
          await page.screenshot({path:process.env.QA_CAPTURE+'/order-ticket-'+width+'.png',scale:'css'})
        }
      }
    }
    if(process.env.QA_CAPTURE)await page.screenshot({path:process.env.QA_CAPTURE+'/order-ticket-'+Number(touch)+'.png',scale:'css'})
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
    await page.waitForFunction(({key,portal})=>JSON.parse((portal?window.CrazyGames.SDK.data:localStorage).getItem(key)).game.upgraded,{key,portal})
    if(portal){
      assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),'standalone progress')
      assert.match(await read('#saving'),/CrazyGames/)
    }
    assert.deepEqual(errors,[])
    console.log('PASS trading',viewport)
    await page.close()
  }
}finally{
  await browser.close()
  server?.httpServer.close()
}
