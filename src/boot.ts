/// <reference types="vite/client" />
import {platform, type SDK} from "./platform"

function loadSDK(){
  return new Promise<SDK>((resolve,reject)=>{
    const tag=document.createElement("script")
    tag.src="https://sdk.crazygames.com/crazygames-sdk-v3.js"
    tag.onload=()=>{
      const sdk=(window as Window & {CrazyGames?:{SDK:SDK}}).CrazyGames?.SDK
      if(sdk)resolve(sdk)
      else reject(Error("SDK missing"))
    }
    tag.onerror=()=>reject(Error("SDK unreachable"))
    document.head.append(tag)
  })
}

async function boot(){
  const loading=document.getElementById("boot")!
  if(import.meta.env.MODE==="crazygames"){
    loading.textContent="Opening CrazyGames progress…"
    await platform.connect(loadSDK,()=>location.reload())
  }else{
    try {platform.progress=window.localStorage}catch{ /* Offer session play. */ }
  }
  try{
    await import("./main")
    loading.remove()
  }catch{
    loading.textContent="Office files could not load. Check your connection and reload."
  }
}
void boot()
