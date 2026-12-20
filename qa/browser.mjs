// Run after npm run build. See TESTING.md for the optional Playwright setup.
import assert from "node:assert/strict"
import {createRequire} from "node:module"
const {chromium}=createRequire(import.meta.url)("playwright")
import {preview} from "vite"
const browser=await chromium.launch(process.env.CHROME_PATH?{
  executablePath:process.env.CHROME_PATH,args:['--enable-unsafe-swiftshader']
}:{})
let server
try{
  server=await preview({preview:{host:'127.0.0.1',port:4288,strictPort:true}})
  for(const [width,height,touch] of [[1280,720,false],[800,450,false],[667,375,true],[360,740,true],[1024,768,true]]){
    const page=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,
      deviceScaleFactor:Number(process.env.QA_SCALE||1)})
    page.setDefaultTimeout(90000)
    if(process.env.QA_LITE)await page.addInitScript(()=>{
      localStorage.setItem('empire-exchange:options',JSON.stringify({lite:true,sound:false}))
    })
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    const click=id=>page.locator(id)[touch?'tap':'click']()
    await page.goto('http://127.0.0.1:4288/')
    await page.waitForFunction(()=>document.querySelector('#interact').textContent)
    if(width===360){
      await page.setViewportSize({width:height,height:width})
      await page.waitForFunction(()=>innerWidth>innerHeight)
      await page.setViewportSize({width,height})
      await page.waitForFunction(()=>innerWidth<innerHeight)
    }
    await click('#assets')
    await click('#goDesk')
    await click('#buy')
    assert.ok(await page.evaluate(()=>{
      const panel=document.getElementById('terminal')
      return panel.scrollWidth<=panel.clientWidth+1
    }),'Horizontal overflow at '+width)
    await click('#sell')
    await click('#upgrade')
    await page.waitForFunction(()=>JSON.parse(localStorage.getItem('empire-exchange:office')).game.upgraded)
    await page.evaluate(()=>{
      const key='empire-exchange:office',save=JSON.parse(localStorage.getItem(key))
      save.game.cash=123456789012
      localStorage.setItem(key,JSON.stringify(save))
    })
    await page.reload()
    await page.waitForFunction(()=>document.getElementById('cash').textContent.includes('B'))
    assert.ok(await page.evaluate(()=>[...document.querySelectorAll('.stats div')].every(e=>e.scrollWidth<=e.clientWidth+1)),'HUD overflow at '+width)
    await click('#pause')
    await click('#menu .green')
    assert.deepEqual(errors,[])
    console.log("PASS",width,height,touch?'touch':'mouse')
    await page.close()
  }
}finally{
  await browser.close()
  server?.httpServer.close()
}
