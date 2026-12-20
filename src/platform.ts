import type {StoragePort} from "./storage.ts"

export interface SDK {
  init(): Promise<void>
  data: StoragePort
  game: {
    settings: {muteAudio?:boolean}
    gameplayStart():void
    gameplayStop():void
    addSettingsChangeListener(fn:(s:{muteAudio?:boolean})=>void):void
  }
  user?: {isUserAccountAvailable:boolean,addAuthListener(fn:()=>void):void}
}

export class Platform {
  portal=false
  progress:StoragePort|null=null
  muted=false
  private sdk?:SDK
  private playing=false
  private stale=false

  async connect(load:()=>Promise<SDK>, changed:()=>void, ms=12000){
    this.portal=true
    this.muted=true
    let timeout:ReturnType<typeof setTimeout>|undefined
    try {
      const sdk=await Promise.race([
        load().then(async sdk=>{await sdk.init();return sdk}),
        new Promise<never>((_,reject)=>{timeout=setTimeout(()=>reject(Error("SDK timeout")),ms)})
      ])
      this.sdk=sdk
      this.muted=Boolean(sdk.game.settings.muteAudio)
      sdk.game.addSettingsChangeListener(settings=>{this.muted=!!settings.muteAudio})
      // Data handles guest transfer. Stop queued writes while the portal changes identity.
      if(sdk.user?.isUserAccountAvailable)sdk.user.addAuthListener(()=>{
        if(this.stale)return
        this.stale=true
        this.play(false)
        changed()
      })
      const data=()=>{
        if(this.stale)throw Error("Account changed")
        return sdk.data
      }
      this.progress={
        getItem:key=>data().getItem(key),
        setItem:(key,value)=>data().setItem(key,value)
      }
    }catch{
      this.progress=null
    }finally{clearTimeout(timeout)}
  }

  play(active:boolean){
    if(!this.sdk || this.playing===active || (active&&this.stale))return
    this.playing=active
    try {
      if(active)this.sdk.game.gameplayStart()
      else this.sdk.game.gameplayStop()
    }catch{ /* An event failure must not break the rendering loop. */ }
  }
}
export const platform=new Platform()
