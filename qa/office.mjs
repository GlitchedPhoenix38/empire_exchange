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
    async function choose(kind){
      await click('#furnish')
      await click('#'+kind)
    }
    const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("empire-exchange:office")).game)
    const fits=selector=>page.locator(selector).evaluate(e=>{
      const r=e.getBoundingClientRect()
      return e.scrollWidth<=e.clientWidth+1&&r.left>=0&&r.top>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1
    })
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
    await choose('planter')
    await click("#turn")
    assert.match(await page.textContent("#cell"),/90°/)
    await click("#cancelPlan")
    const layout=async()=>(await read()).layout
    assert.deepEqual(await layout(),[])
    await choose('planter')
    await pick(x,y)
    assert.ok(await page.isDisabled("#place"))
    assert.match(await page.textContent("#cellInfo"),/reserved|needs space|needs a clear aisle|outside/)
    if(process.env.QA_CAPTURE_DIR)await page.screenshot({path:process.env.QA_CAPTURE_DIR+"/blocked-"+Number(touch)+".png",scale:"css"})
    await click("#cancelPlan")
    await choose('planter')
    await click("#turn")
    if(process.env.QA_CAPTURE)await page.screenshot({path:'/tmp/plan'+Number(touch)+'.png',scale:'css'})
    await click("#place")
    await page.waitForFunction(()=>JSON.parse(localStorage.getItem("empire-exchange:office")).game.layout.length)
    const saved=[{kind:'planter',x:1.5,z:1.5,turn:1}]
    assert.deepEqual(await layout(),saved)
    await page.reload()
    await page.waitForFunction(()=>document.querySelector('#interact').textContent)
    await openPlan()
    await click('#furnish')
    assert.match(await page.textContent('#planter'),/Move/)
    await click('#planter')
    assert.match(await page.textContent('#cell'),/F5 \/ F6 · 90°/)
    // G4 is to the right of the founder, clear in both test viewports.
    const scale=(viewport.height-(touch?130:205))/9.25
    await pick(x+2.24*scale,y+1.98*scale)
    assert.match(await page.textContent('#cell'),/G4 \/ G5 · 90°/)
    assert.ok(await page.isEnabled('#place'))
    assert.deepEqual(await layout(),saved)
    if(touch)await click('#turn')
    else await page.keyboard.press('r')
    assert.match(await page.textContent('#cell'),/G4 \/ F4 · 180°/)
    await click('#cancelPlan')
    assert.deepEqual(await layout(),saved)
    await choose('planter')
    assert.match(await page.textContent('#cell'),/F5 \/ F6 · 90°/)
    if(touch)await click('#cancelPlan')
    else await page.keyboard.press('Escape')
    console.log('PASS planter reload and move cancellation',viewport)
    if(touch){
      await page.setViewportSize({width:360,height:740})
      await page.waitForFunction(()=>innerWidth===360&&innerHeight===740)
    }
    await click('#furnish')
    assert.ok(await fits('#catalog'))
    if(process.env.QA_CAPTURE)await page.screenshot({path:'/tmp/shop'+Number(touch)+'.png',scale:'css'})
    await click('#workstation')
    assert.match(await page.textContent('#place'),/350/)
    assert.ok(await fits('#planBar'))
    if(process.env.QA_CAPTURE_DIR)await page.screenshot({path:process.env.QA_CAPTURE_DIR+"/workstation-"+Number(touch)+".png",scale:"css"})
    await click('#cancelPlan')
    assert.equal((await read()).cash,100000)
    await choose('workstation')
    if(!touch){
      await page.keyboard.press('ArrowLeft')
      assert.match(await page.textContent('#cell'),/B5/)
      await page.keyboard.press('ArrowRight')
    }
    await click('#place')
    await page.waitForFunction(()=>JSON.parse(localStorage.getItem('empire-exchange:office')).game.layout.length===2)
    assert.equal((await read()).cash,65000)
    await choose('cabinet')
    await click('#place')
    await page.waitForFunction(()=>JSON.parse(localStorage.getItem('empire-exchange:office')).game.layout.length===3)
    assert.equal((await read()).cash,56000)
    await choose('cabinet')
    await click('#turn')
    await click('#place')
    await page.waitForFunction(()=>JSON.parse(localStorage.getItem('empire-exchange:office')).game.layout.find(i=>i.kind==='cabinet').turn===1)
    assert.equal((await read()).cash,56000)
    await choose('server')
    assert.match(await page.textContent('#place'),/180/)
    await click('#place')
    await page.waitForFunction(()=>JSON.parse(localStorage.getItem('empire-exchange:office')).game.layout.length===4)
    const furnished=(await read()).layout
    assert.deepEqual(furnished.map(i=>i.kind),['planter','workstation','cabinet','server'])
    assert.deepEqual(furnished[0],saved[0])
    assert.match(await page.textContent('#income'),/1\/s/)
    await page.reload()
    await page.waitForFunction(()=>document.querySelector('#interact').textContent)
    await openPlan()
    assert.deepEqual((await read()).layout,furnished)
    if(process.env.QA_CAPTURE)await page.screenshot({path:'/tmp/equipped'+Number(touch)+'.png',scale:'css'})
    if(touch){
      for(const [width,height] of [[320,568],[360,740],[1024,768],[640,320],[568,320]]){
        await page.setViewportSize({width,height})
        assert.ok(await fits('#planBar'))
        await click('#furnish')
        assert.ok(await fits('#catalog'))
        for(const kind of ['workstation','server','cabinet','planter']){
          assert.ok(await fits('#'+kind),kind+' does not fit at '+width)
        }
        await click('#planter')
        assert.ok(await fits('#planBar'))
        assert.ok(await fits('#place'))
        for(let i=0;i<4;i++){
          await click('#turn')
          assert.ok(await fits('#planBar'))
          assert.ok(await fits('#place'))
        }
        await click('#cancelPlan')
        assert.deepEqual(await layout(),furnished)
      }
      await click('#done')
    }else await page.keyboard.press('Escape')
    assert.equal(await page.locator('#plan').isVisible(),false)
    await click('#assets')
    assert.match(await page.textContent('#breakdown'),/Workstation.*File cabinet.*Server/s)
    await click('#goDesk')
    await page.locator('#terminal[open]').waitFor()
    assert.deepEqual(await layout(),furnished)
    assert.deepEqual(errors,[])
    console.log('PASS office',viewport)
    await page.close()
  }
}finally{
  await browser.close()
  server?.httpServer.close()
}
