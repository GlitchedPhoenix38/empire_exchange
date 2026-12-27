import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {mkdir, writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {preview} from 'vite'
import {start} from '../src/market.ts'
import {company} from './company.mjs'
import {key} from '../src/storage.ts'
const {chromium}=createRequire(import.meta.url)('playwright')
const scale=Number(process.env.QA_SCALE||.45)
const output=resolve(process.env.QA_OUTPUT||'.qa-output/founder')
const port=Number(process.env.QA_PORT||4303)
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,
  args:['--enable-unsafe-swiftshader','--disable-gpu','--use-angle=swiftshader-webgl']})
const results=[]
let server
try{
  await mkdir(output,{recursive:true})
  server=await preview({preview:{host:'127.0.0.1',port,strictPort:true}})
  for(const [label,game,lite] of [['fresh',start(),true],['company',company('sara',.5).g,true],['company-standard',company('sara',.5).g,false]]){
    const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:scale})
    page.setDefaultTimeout(60000)
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text()+' '+m.location().url)})
    await page.route('**/*',route=>new URL(route.request().url()).hostname==='127.0.0.1'?route.continue():route.abort())
    await page.addInitScript(({key,game,lite})=>{
      localStorage.setItem(key,JSON.stringify(game))
      localStorage.setItem('empire-exchange:options',JSON.stringify({lite,sound:false}))
      let time=Math.floor(performance.now())
      const frame=requestAnimationFrame.bind(window)
      const p={frames:0,remaining:0,delta:1000/60,calls:0,triangles:0,lastCalls:0,lastTriangles:0,bufferBytes:0,bufferCount:0,renderer:'unconfirmed'}
      window.__founderProbe=p
      // This is a visual correctness test, NOT elapsed-time performance.
      // Advance the game's timestamps only when explicitly requested.
      window.requestAnimationFrame=cb=>frame(()=>{
        if(p.remaining>0){time+=p.delta;p.remaining--}
        p.calls=0;p.triangles=0
        cb(time)
        if(p.calls){p.frames++;p.lastCalls=p.calls;p.lastTriangles=p.triangles}
      })
      Math.random=()=>.5
      const RealDate=Date
      globalThis.Date=class extends RealDate{
        constructor(...args){super(...(args.length?args:['2026-12-28T09:15:30Z']))}
        static now(){return new RealDate('2026-12-28T09:15:30Z').getTime()}
      }
      const proto=WebGL2RenderingContext.prototype
      // Count live WebGL ARRAY_BUFFER / ELEMENT_ARRAY_BUFFER allocation
      // requests, not JavaScript heap or the driver's actual VRAM usage.
      const allocated=new Map(),bindings=new WeakMap()
      const originalBind=proto.bindBuffer,originalData=proto.bufferData,originalDelete=proto.deleteBuffer
      proto.bindBuffer=function(target,buffer){
        let current=bindings.get(this)
        if(!current){current=new Map();bindings.set(this,current)}
        current.set(target,buffer)
        return originalBind.call(this,target,buffer)
      }
      proto.bufferData=function(target,data,usage,...extra){
        const result=originalData.call(this,target,data,usage,...extra)
        if(target===this.ARRAY_BUFFER||target===this.ELEMENT_ARRAY_BUFFER){
          const buffer=bindings.get(this)?.get(target)
          if(buffer){
            const elementBytes=data?.BYTES_PER_ELEMENT||1
            const bytes=typeof data==='number'?data:extra[1]>0?extra[1]*elementBytes:(data?.byteLength||0)-(extra[0]||0)*elementBytes
            p.bufferBytes+=bytes-(allocated.get(buffer)||0)
            allocated.set(buffer,bytes)
            p.bufferCount=allocated.size
          }
        }
        return result
      }
      proto.deleteBuffer=function(buffer){
        p.bufferBytes-=allocated.get(buffer)||0
        allocated.delete(buffer)
        p.bufferCount=allocated.size
        return originalDelete.call(this,buffer)
      }
      for(const method of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
        const original=proto[method]
        proto[method]=function(...args){
          if(p.renderer==='unconfirmed'){
            const ext=this.getExtension('WEBGL_debug_renderer_info')
            const label=ext?this.getParameter(ext.UNMASKED_RENDERER_WEBGL):this.getParameter(this.RENDERER)
            p.renderer=/swiftshader/i.test(String(label))?'SwiftShader':'other/unconfirmed'
          }
          p.calls++
          if(args[0]===this.TRIANGLES){
            const elements=method.startsWith('drawArrays')?args[2]:args[1]
            const instances=method==='drawArraysInstanced'?args[3]:method==='drawElementsInstanced'?args[4]:1
            p.triangles+=elements/3*instances
          }
          return original.apply(this,args)
        }
      }
    },{key,game,lite})
    await page.goto('http://127.0.0.1:'+port+'/')
    await page.waitForFunction(()=>window.__founderProbe?.frames>=3&&document.querySelector('#interact').textContent,null,{polling:50})
    async function advance(frames,delta=1000/60){
      const target=await page.evaluate(({frames,delta})=>{
        const p=window.__founderProbe
        p.delta=delta;p.remaining=frames;return p.frames+frames
      },{frames,delta})
      await page.waitForFunction(target=>window.__founderProbe.remaining===0&&window.__founderProbe.frames>=target,target,{polling:50})
    }
    async function snapshot(name){
      const stats=await page.evaluate(()=>{
        const p=window.__founderProbe,canvas=document.querySelector('#world')
        return {drawCalls:p.lastCalls,triangles:p.lastTriangles,bufferBytes:p.bufferBytes,bufferCount:p.bufferCount,renderer:p.renderer,canvas:[canvas.width,canvas.height]}
      })
      assert.ok(stats.drawCalls>0&&stats.triangles>0)
      if(process.env.QA_MAX_DRAWS)assert.ok(stats.drawCalls<=Number(process.env.QA_MAX_DRAWS),'Draw-call budget regressed')
      const image=await page.screenshot({path:resolve(output,label+'-'+name+'.png'),scale:'device'})
      assert.ok(image.byteLength>1000)
      results.push({fixture:label,pose:name,...stats})
      console.log('RIGID',label,name,JSON.stringify(stats))
    }
    await snapshot('idle')
    await page.keyboard.down('d')
    await advance(24)
    await page.keyboard.up('d')
    await snapshot('walk')
    if(lite){
      // Advance to the blink window. The capped step is .1 s, preserving
      // the game's exact animation calculation; market noise is deterministic.
      await advance(30,100)
      await snapshot('blink')
      await page.keyboard.press('c')
      await advance(30,100)
      await snapshot('camera')
    }
    assert.deepEqual(errors,[])
    await page.close()
  }
  await writeFile(resolve(output,'results.json'),JSON.stringify({scale,results},null,2)+'\n')
}finally{
  await browser.close()
  server?.httpServer.close()
}
