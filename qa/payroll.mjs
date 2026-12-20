import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
import {preview} from 'vite'
import {start} from '../src/market.ts'
import {key,backupKey} from '../src/storage.ts'
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,
  args:['--enable-unsafe-swiftshader','--disable-gpu','--use-angle=swiftshader-webgl']})
let server
try{
  server=await preview({preview:{host:'127.0.0.1',port:4300,strictPort:true}})
  for(const [width,height,touch] of [[1100,675,false],[568,320,true],[360,740,true]]){
    const page=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,
      deviceScaleFactor:Number(process.env.QA_SCALE||1)})
    page.setDefaultTimeout(60000)
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    const game=start()
    delete game.payroll
    Object.assign(game,{marketVersion:8,step:4,upgraded:true,employee:{id:'leo',assigned:true},
      layout:[{kind:'workstation',x:-1.5,z:1.5,turn:0}]})
    const old=JSON.stringify({version:3,revision:4,game})
    await page.addInitScript(({key,old})=>{
      if(!localStorage.getItem(key))localStorage.setItem(key,old)
      localStorage.setItem('empire-exchange:options',JSON.stringify({lite:true,sound:false}))
      const frame=requestAnimationFrame.bind(window)
      // Integer timestamps keep a three-second interval exact after clamping.
      let time=Math.floor(performance.now()),seconds=0
      window.requestAnimationFrame=cb=>frame(()=>{
        if(seconds){time+=1000;seconds--}
        else if(window.approach&&!document.querySelector('#terminal[open]'))time+=95
        cb(time)
      })
      window.advanceTicks=ticks=>{seconds=ticks*3}
    },{key,old})
    const click=s=>page.locator(s)[touch?'tap':'click']()
    const saved=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)).game,key)
    const until=async(ticks)=>{
      const tick=(await saved()).tick+ticks
      await page.evaluate(n=>window.advanceTicks(n),ticks)
      await page.waitForFunction(({key,tick})=>JSON.parse(localStorage.getItem(key)).game.tick===tick,
        {key,tick},{polling:50,timeout:45000}).catch(async error=>{
          console.error({tick,actual:(await saved()).tick,errors})
          throw error
        })
    }
    async function team(){
      if(touch){await click('#manage');await click('#team')}
      else await page.keyboard.press('t')
      await page.waitForSelector('#payroll')
      assert.ok(await page.locator('#recruit').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
    }
    await page.goto('http://127.0.0.1:4300/')
    await page.waitForSelector('#world[data-staff="working"]')
    assert.equal(await page.evaluate(k=>localStorage.getItem(k),backupKey),old)
    await click('#guideOpen')
    assert.match(await page.innerText('#example'),/\$18 net/)
    await click('#manual .close')
    assert.equal((await saved()).cash,100000)
    await team()
    assert.equal(await page.isChecked('#renew'),false)
    await click('#renew')
    await page.locator('#startShift.highlight').scrollIntoViewIfNeeded()
    if(process.env.QA_CAPTURE)await page.screenshot({path:'/tmp/wage-'+width+'.png',scale:'css'})
    await click('#startShift')
    await page.waitForSelector('#stopShift')
    assert.equal((await saved()).cash,98200)
    await until(4)
    const partial=await saved()
    assert.equal(partial.payroll.remaining,6)
    assert.equal(partial.cash,104440)
    await page.reload()
    await page.waitForSelector('#world[data-staff="working"]')
    assert.deepEqual(await saved(),partial)
    await team()
    await until(6)
    assert.equal((await saved()).payroll.shifts,2)
    assert.match(await page.innerText('#morale'),/90/)
    await click('#stopShift')
    await until(10)
    assert.equal((await saved()).payroll.shifts,2)
    assert.equal((await saved()).payroll.remaining,0)
    await until(5)
    assert.equal((await saved()).payroll.morale,100)
    await click('#recruit .close')
    await click('#done')
    await click('#assets')
    assert.match(await page.innerText('#breakdown'),/Wages paid to date.*36/s)
    await click('#holdings .close')
    await click('#guideOpen')
    assert.match(await page.innerText('#example'),/Market scanner.*140/)
    await click('#manual .close')
    await team()
    await click('#researchTab.highlight')
    const cash=(await saved()).cash
    await click('#fundResearch')
    await until(2)
    assert.equal((await saved()).cash,cash-14000+2400)
    await page.reload()
    await page.waitForSelector('#world[data-staff="working"]')
    await team()
    await click('#researchTab')
    assert.match(await page.innerText('#projectStatus'),/4 ticks/)
    await until(4)
    assert.match(await page.innerText('#scanSummary'),/Largest move/)
    await page.locator('#fundResearch').scrollIntoViewIfNeeded()
    if(process.env.QA_CAPTURE)await page.screenshot({path:'/tmp/research-'+width+'.png',scale:'css'})
    await click('#fundResearch')
    await until(10)
    assert.equal((await saved()).research.level,2)
    await click('#shiftsTab')
    await click('#renew')
    await click('#breaks')
    await click('#startShift')
    await until(30)
    assert.match(await page.innerText('#shiftState'),/Automatic break/)
    const count=(await saved()).payroll.shifts
    await click('#stopShift')
    await until(8)
    assert.equal((await saved()).payroll.shifts,count)
    await click('#recruit .close')
    await click('#done')
    await click('#assets')
    await click('#goDesk')
    await page.evaluate(()=>{window.approach=true})
    await click('#bulletin')
    const code=(await page.innerText('#scanner')).split(' · ')[1].split(' ')[0]
    const previous=await saved()
    await click('#scanner')
    const order=await page.innerText('#orderLabel')
    assert.equal(order.toUpperCase(),'ORDER · '+code)
    assert.deepEqual((await saved()).positions,previous.positions)
    console.log('PASS scanner, both projects, automatic break and cancellation',width,height)
    assert.deepEqual(errors,[])
    console.log('PASS payroll migration, lesson, repeat, stop, rest and reload',width,height)
    await page.close()
  }
}finally{
  await browser.close()
  server?.httpServer.close()
}
