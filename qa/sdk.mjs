// Exercise the official SDK in its local environment only. No upload or account required.
import {createRequire} from "node:module"
import {preview} from "vite"
import assert from "node:assert/strict"
import {key} from "../src/storage.ts"
const {chromium}=createRequire(import.meta.url)("playwright")
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,
  args:['--enable-unsafe-swiftshader','--disable-gpu','--use-angle=swiftshader-webgl']})
let server
try{
  server=await preview({build:{outDir:'dist-crazygames'},preview:{host:'127.0.0.1',port:4291,strictPort:true}})
  const page=await browser.newPage({viewport:{width:800,height:450},deviceScaleFactor:Number(process.env.QA_SCALE||1)})
  const url='https://sdk.crazygames.com/crazygames-sdk-v3.js'
  if(process.env.SDK_PATH)await page.route(url,r=>r.fulfill({path:process.env.SDK_PATH,contentType:'application/javascript'}))
  page.setDefaultTimeout(90000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(()=>localStorage.setItem("empire-exchange:options",JSON.stringify({lite:true})))
  await page.goto("http://127.0.0.1:4291/?muteAudio=true")
  await page.waitForFunction(()=>document.querySelector("#interact").textContent||document.querySelector("#recovery").open)
  const state=await page.evaluate(()=>({
    saving:document.querySelector('#saving').textContent,
    recovery:document.querySelector('#problem').textContent,
    environment:window.CrazyGames?.SDK?.environment,
    muted:window.CrazyGames?.SDK?.game?.settings?.muteAudio
  }))
  console.log(state)
  assert.equal(state.environment,'local')
  assert.equal(state.muted,true)
  assert.equal(state.recovery,'')
  await page.click('#interact')
  await page.click('#buy')
  const check=k=>JSON.parse(window.CrazyGames.SDK.data.getItem(k))?.game.positions[0].qty===1
  await page.waitForFunction(check,key)
  await page.waitForTimeout(1500)
  await page.reload()
  await page.waitForFunction(()=>document.querySelector("#interact").textContent)
  assert.ok(await page.evaluate(check,key))
  console.log('PASS official SDK local save and reload')
  await page.route(url,r=>r.abort())
  await page.reload()
  await page.locator('#recovery[open]').waitFor()
  assert.match(await page.innerText('#problem'),/CrazyGames progress is unavailable/)
  await page.click('#session')
  await page.waitForFunction(()=>document.querySelector("#interact").textContent)
  assert.match(await page.innerText('#saving'),/Session only/)
  assert.deepEqual(errors,[])
  console.log('PASS failed script, recovery and session play')
}finally{
  await browser.close()
  server?.httpServer.close()
}
