// A synthetic Data transfer between independent Chromium profiles. No network saves.
import {createRequire} from 'node:module'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {start,trade} from '../src/market.ts'
import {key,backupKey} from '../src/storage.ts'
const {chromium}=createRequire(import.meta.url)('playwright')
const server=createServer(async(req,res)=>{
  const path=req.url
  if(path==='/'){
    res.setHeader('Content-Type','text/html')
    res.end('<meta name="viewport" content="width=device-width, initial-scale=1"><style>body{margin:0}iframe{border:none;width:100vw;height:100dvh}</style><iframe src="/play/index.html"></iframe>')
    return
  }
  if(/^\/play\/(index\.html|assets\/[\w-]+\.(css|js))$/.test(path)){
    const type={html:'text/html',css:'text/css',js:'application/javascript'}[path.split('.').at(-1)]
    try{
      const bytes=await readFile('dist-crazygames/'+path.slice(6))
      res.setHeader('Content-Type',type)
      res.end(bytes)
      return
    }catch{}
  }
  res.writeHead(404).end()
})
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,
  args:['--enable-unsafe-swiftshader','--disable-gpu','--use-angle=swiftshader-webgl']})
try{
  await new Promise(r=>server.listen(4293,'127.0.0.1',r))
  const office=start()
  trade(office,0,20,true)
  office.cash=0
  office.positions[0].history.fill(800)
  // Initial V1.0 portfolio before the market expansion.
  office.positions.length=3
  for(const name of ['guided','activity','marketVersion','dividends','realized','event'])delete office[name]
  let records={[key]:JSON.stringify({version:2,revision:8,game:office})}
  for(const touch of [false,true]){
    const viewport=touch?{width:844,height:390}:{width:800,height:450}
    const page=await browser.newPage({viewport,hasTouch:touch,isMobile:touch,deviceScaleFactor:Number(process.env.QA_SCALE||1)})
    page.setDefaultTimeout(90000)
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
    await page.route('https://sdk.crazygames.com/crazygames-sdk-v3.js',r=>r.fulfill({
      contentType:'application/javascript',
      body:`window.db=${JSON.stringify(records)}
        window.CrazyGames={SDK:{async init(){},
          data:{getItem(k){return db[k]??null},setItem(k,v){db[k]=v}},
          game:{settings:{muteAudio:true},addSettingsChangeListener(){},gameplayStart(){},gameplayStop(){}}
        }}`
    }))
    await page.addInitScript(()=>{
      localStorage.setItem('empire-exchange:options',JSON.stringify({lite:true,sound:false}))
      const schedule=requestAnimationFrame.bind(window)
      let t=performance.now(),steps=0,walking=false
      window.addEventListener("click",e=>{if(e.target.id==="goDesk")walking=true},true)
      // Hold the fixture quote steady while exercising the real route and order controls.
      window.requestAnimationFrame=cb=>schedule(()=>cb(t+=walking&&steps++<20?95:0))
    })
    await page.goto('http://127.0.0.1:4293/')
    const f=page.frames().find(frame=>frame.url().endsWith('/play/index.html'))
    const click=selector=>console.log(selector)||f.locator(selector)[touch?'tap':'click']()
    await f.waitForFunction(()=>document.querySelector('#interact').textContent)
    await click('#assets')
    await click('#goDesk')
    await f.locator('#terminal[open]').waitFor()
    assert.match(await f.innerText('#owned'),touch?/17 shares/:/20 shares/)
    if(!touch){
      await f.fill('#quantity','3')
      await click('#sell')
      await f.waitForFunction(k=>JSON.parse(db[k]).game.positions[0].qty===17,key)
      records=await f.evaluate(()=>window.db)
      const sold=JSON.parse(records[key])
      assert.equal(sold.game.realized,-10200)
      assert.equal(sold.game.positions[0].basis,71400)
      assert.equal(sold.game.positions.length,12)
      assert.equal(JSON.parse(records[backupKey]).game.positions[0].qty,20)
    }else{
      await click('.qty button:last-child')
      await click('#sell')
      await click('#upgrade')
      const bill=await f.innerText('#invoice')
      const [qty,rate]=bill.match(/[0-9.]+/g).map(Number)
      const answers=await f.locator('#answers button').allTextContents()
      await click('#answers button >> nth='+answers.findIndex(v=>Number(v.slice(1))===qty*rate))
      await click('#upgrade')
      await f.waitForFunction(k=>JSON.parse(db[k]).game.upgraded,key)
      const restored=await f.evaluate(k=>JSON.parse(db[k]).game,key)
      assert.equal(restored.realized,-68000)
      assert.equal(restored.positions[0].qty,0)
      assert.equal(restored.cash,20000)
      assert.equal(restored.step,3)
      assert.equal(restored.activity.length,2)
    }
    assert.deepEqual(errors,[])
    console.log('PASS nested handoff',viewport)
    await page.close()
  }
}finally{
  server.close()
  await browser.close()
}
