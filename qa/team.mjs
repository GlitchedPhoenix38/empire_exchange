// Follow the tutorial in a new office without bypassing any transaction.
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
import {preview} from 'vite'
import {key} from '../src/storage.ts'
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,
  args:['--enable-unsafe-swiftshader','--disable-gpu','--use-angle=swiftshader-webgl']})
let server
try{
  server=await preview({preview:{host:'127.0.0.1',port:4298,strictPort:true}})
  for(const touch of [false,true]){
    const viewport=touch?{width:360,height:740}:{width:1100,height:675}
    const page=await browser.newPage({viewport,isMobile:touch,hasTouch:touch,
      deviceScaleFactor:Number(process.env.QA_SCALE||1)})
    page.setDefaultTimeout(90000)
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    const click=s=>page.locator(s)[touch?'tap':'click']()
    const read=s=>page.locator(s).innerText()
    const saved=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)).game,key)
    const ready=()=>page.waitForFunction(()=>document.querySelector('#interact').textContent)
    const capture=async name=>{
      if(process.env.QA_CAPTURE)await page.screenshot({path:process.env.QA_CAPTURE+'/'+name+Number(touch)+'.png',scale:'css'})
    }
    const fits=async s=>assert.ok(await page.locator(s).evaluate(e=>{
      const r=e.getBoundingClientRect()
      return e.scrollWidth<=e.clientWidth+1&&r.left>=0&&r.top>=0&&r.bottom<=innerHeight+1&&r.right<=innerWidth+1
    }),s+' overflow')
    await page.addInitScript(()=>{
      localStorage.setItem('empire-exchange:options',JSON.stringify({lite:true,sound:false}))
      // Control the market clock while using actual pointer input and movement.
      const frame=requestAnimationFrame.bind(window)
      let time=performance.now()
      window.requestAnimationFrame=cb=>frame(()=>cb(time+=document.querySelector('#manual[open]')?1000:95))
    })
    await page.goto('http://127.0.0.1:4298/')
    await ready()
    await fits('#intro')
    await capture('welcome')
    await click('#guideOpen')
    await fits('#manual')
    const before=await saved()
    await click('#nextLesson')
    assert.match(await read('#lessonTitle'),/Buy a share/)
    assert.match(await read('#example'),/SOL/)
    await capture('guide')
    await click('#previous')
    await click('#currentLesson')
    assert.match(await read('#lessonTitle'),/Find the desk/)
    assert.deepEqual(await saved(),before)
    await click('#manual .close')
    await click('#interact')
    await page.locator('#buy.highlight').waitFor()
    await fits('#terminal')
    await page.fill('#quantity','0')
    assert.match(await read('#lesson'),/whole number/)
    await click('#hintAction')
    assert.match(await read('#lesson'),/1 SOL.*before the \$100/)
    await click('#deskHelp')
    assert.match(await read('#lessonTitle'),/Buy a share/)
    await click('#manual .close')
    await click('#buy')
    assert.match(await read('#lesson'),/realize.*P\/L/)
    await click('#sell')
    assert.match(await read('#lesson'),/Second monitor/)
    await click('#upgrade')
    await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).game.upgraded,key)
    assert.match(await read('#guideOpen'),/5\/12/)
    console.log('PASS hands-on tutorial',viewport)
    await click('#manage')
    await click('#team')
    await fits('#recruit')
    assert.match(await read('#candidateCash'),/Unavailable/)
    assert.match(await read('#candidateBudget'),/requires hire and assignment/)
    await click('#addDesk')
    await click('#place')
    await click('#team')
    const preselect=await saved()
    if(touch)await click('#roster button:nth-child(2)')
    else {
      await page.locator('#roster button:nth-child(2)').focus()
      await page.keyboard.press('Enter')
    }
    assert.match(await read('#candidateWage'),/\$24/)
    assert.match(await read('#candidateNet'),/\+\$22/)
    assert.notEqual(await read('#candidateCash'),'Unavailable')
    assert.match(await read('#candidateBudget'),/After hire and first wage/)
    assert.deepEqual((await saved()).employee,preselect.employee)
    assert.equal((await saved()).cash,preselect.cash)
    assert.match(await read('#hire'),/Sara.*180/)
    await capture('staff')
    for(const [width,height] of (touch?[[320,568],[568,320],[667,375]]:[[800,450]])){
      await page.setViewportSize({width,height})
      await fits('#recruit')
      await fits('#hire')
      await fits('#candidateQuote')
      await capture('candidate-'+width+'x'+height+'-')
    }
    await click('#hire')
    await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).game.employee?.id==='sara',key)
    assert.equal((await saved()).employee.assigned,false)
    assert.ok(await page.isHidden('#candidateQuote'))
    await page.reload()
    await ready()
    assert.match(await read('#guideOpen'),/7\/12/)
    if(touch){
      await click('#manage')
      await click('#team')
    }else await page.keyboard.press('t')
    assert.match(await read('#assign'),/C5/)
    await click('#assign')
    await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).game.employee.assigned,key)
    assert.match(await read('#reportText'),/No open holdings/)
    assert.ok(await page.isHidden('#hire'))
    await click('#recruit .close')
    await click('#furnish')
    await click('#workstation')
    if(touch)await click('#turn')
    else await page.keyboard.press('ArrowRight')
    await click('#place')
    await page.waitForFunction(k=>{
      const seat=JSON.parse(localStorage.getItem(k)).game.layout[0]
      return seat.turn===1||seat.x===-.5
    },key)
    await page.reload()
    await ready()
    await click('#manage')
    await click('#team')
    assert.match(await read('#hireInfo'),touch?/Assigned to C5/:/Assigned to D5/)
    await click('#recruit .close')
    await capture('seated')
    await click('#done')
    await click('#assets')
    await click('#goDesk')
    await page.locator('#terminal[open]').waitFor()
    assert.deepEqual(errors,[])
    console.log('PASS hire, pending reload, assignment, moved desk and trading',viewport)
    await page.close()
  }
}finally{
  await browser.close()
  server?.httpServer.close()
}
