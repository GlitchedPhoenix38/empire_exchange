// Local SDK double. Check the current non-musical click and both mute controls.
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
import {preview} from 'vite'
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,
  args:['--enable-unsafe-swiftshader','--disable-gpu','--use-angle=swiftshader-webgl']})
let server
try{
  server=await preview({build:{outDir:'dist-crazygames'},preview:{host:'127.0.0.1',port:4296,strictPort:true}})
  const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,
    deviceScaleFactor:Number(process.env.QA_SCALE||1)})
  page.setDefaultTimeout(90000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('https://sdk.crazygames.com/crazygames-sdk-v3.js',r=>r.fulfill({
    contentType:'application/javascript',
    body:`window.CrazyGames={SDK:{async init(){},data:sessionStorage,
      game:{settings:{muteAudio:true},gameplayStart(){},gameplayStop(){},
        addSettingsChangeListener(fn){window.changeMute=fn}}}}`
  }))
  await page.addInitScript(()=>{
    localStorage.setItem('empire-exchange:options',JSON.stringify({lite:true,sound:true}))
    window.sounds=[]
    const start=AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start=function(...args){
      window.sounds.push({duration:this.buffer.duration,loop:this.loop})
      return start.apply(this,args)
    }
  })
  await page.goto('http://127.0.0.1:4296/')
  await page.waitForFunction(()=>document.querySelector('#interact').textContent)
  await page.tap('#pause')
  assert.deepEqual(await page.evaluate(()=>window.sounds),[])
  await page.evaluate(()=>window.changeMute({muteAudio:false}))
  await page.tap('#menu .close')
  const clicks=await page.evaluate(()=>window.sounds)
  assert.equal(clicks.length,1)
  assert.equal(clicks[0].loop,false)
  assert.ok(Math.abs(clicks[0].duration-.045)<.001)
  await page.tap('#pause')
  await page.tap('#effects')
  const count=await page.evaluate(()=>window.sounds.length)
  await page.tap('#menu .close')
  assert.equal(await page.evaluate(()=>window.sounds.length),count)
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('empire-exchange:options')).sound),false)
  assert.deepEqual(errors,[])
  console.log('PASS platform mute, one-shot click, touch sound toggle and stored preference')
}finally{
  await browser.close()
  server?.httpServer.close()
}
