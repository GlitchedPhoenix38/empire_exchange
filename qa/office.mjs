import {createRequire} from 'node:module'
import {preview} from 'vite'
import assert from 'node:assert/strict'
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,
  args:['--enable-unsafe-swiftshader','--disable-gpu','--use-angle=swiftshader-webgl']})
let server
try{
  server=await preview({preview:{host:'127.0.0.1',port:4294,strictPort:true}})
  for(const touch of [false,true]){
    const viewport=touch?{width:667,height:375}:{width:1100,height:675}
    const page=await browser.newPage({viewport,hasTouch:touch,isMobile:touch,deviceScaleFactor:Number(process.env.QA_SCALE||1)})
    page.setDefaultTimeout(90000)
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.addInitScript(()=>{
      localStorage.setItem('empire-exchange:options',JSON.stringify({lite:true,sound:false}))
    })
    const click=selector=>page.locator(selector)[touch?'tap':'click']()
    await page.goto('http://127.0.0.1:4294/')
    await page.waitForFunction(()=>document.querySelector('#interact').textContent)
    console.log('Office loaded',viewport)
    async function openPlan(){
      if(touch)await click('#manage')
      else await page.keyboard.press('b')
      await page.locator('#planBar').waitFor()
      // Let the elevated camera settle, even at low frame rates.
      await page.evaluate(()=>new Promise(resolve=>{
        let elapsed=0,previous
        function step(time){
          if(previous!==undefined)elapsed+=Math.min(time-previous,100)
          previous=time
          if(elapsed>=850)resolve()
          else requestAnimationFrame(step)
        }
        requestAnimationFrame(step)
      }))
    }
    const pick=(x,y)=>touch?page.touchscreen.tap(x,y):page.mouse.click(x,y)
    const x=viewport.width/2,y=viewport.height/2
    await openPlan()
    await pick(x,y)
    assert.match(await page.textContent('#cell'),/Tile [A-H][1-6]/)
    assert.equal(await page.locator('#interact').isVisible(),false)
    await click("#planter")
    await click("#turn")
    assert.match(await page.textContent("#cell"),/90°/)
    await click("#cancelPlan")
    const layout=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("empire-exchange:office")).game.layout)
    assert.deepEqual(await layout(),[])
    await click("#planter")
    await pick(x,y)
    assert.ok(await page.isDisabled("#place"))
    await click("#cancelPlan")
    await click("#planter")
    await click("#turn")
    if(process.env.QA_CAPTURE)await page.screenshot({path:'/tmp/plan'+Number(touch)+'.png',scale:'css'})
    await click("#place")
    await page.waitForFunction(()=>JSON.parse(localStorage.getItem("empire-exchange:office")).game.layout.length)
    const saved=[{kind:'planter',x:1.5,z:1.5,turn:1}]
    assert.deepEqual(await layout(),saved)
    await page.reload()
    await page.waitForFunction(()=>document.querySelector('#interact').textContent)
    await openPlan()
    assert.match(await page.textContent('#planter'),/Move planter/i)
    await click('#planter')
    assert.match(await page.textContent('#cell'),/F5 · 90°/)
    // G4 is to the right of the founder, clear in both test viewports.
    const scale=(viewport.height-(touch?130:205))/9.25
    await pick(x+2.24*scale,y+1.98*scale)
    assert.match(await page.textContent('#cell'),/G4 · 90°/)
    assert.ok(await page.isEnabled('#place'))
    assert.deepEqual(await layout(),saved)
    if(touch)await click('#turn')
    else await page.keyboard.press('r')
    assert.match(await page.textContent('#cell'),/G4 · 180°/)
    await click('#cancelPlan')
    assert.deepEqual(await layout(),saved)
    await click('#planter')
    assert.match(await page.textContent('#cell'),/F5 · 90°/)
    if(touch)await click('#cancelPlan')
    else await page.keyboard.press('Escape')
    if(touch){
      for(const [width,height] of [[360,740],[1024,768],[640,320]]){
        await page.setViewportSize({width,height})
        assert.ok(await page.locator('#planBar').evaluate(e=>e.scrollWidth<=e.clientWidth+1))
      }
      await click('#done')
    }else await page.keyboard.press('Escape')
    assert.equal(await page.locator('#plan').isVisible(),false)
    await click('#assets')
    await click('#goDesk')
    await page.locator('#terminal[open]').waitFor()
    assert.deepEqual(await layout(),saved)
    assert.deepEqual(errors,[])
    console.log('PASS office',viewport)
    await page.close()
  }
}finally{
  await browser.close()
  server?.httpServer.close()
}
