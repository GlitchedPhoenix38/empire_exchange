import { restore, start, type Game } from './market.ts'

export const key='empire-exchange:office'
export const backupKey=key+':previous'
export type StoragePort = Pick<Storage,'getItem'|'setItem'>
export type Status='ready'|'saved'|'conflict'|'future'|'damaged'|'unavailable'|'session'
type Snapshot={game:Game, revision:number}
function read(raw:string): Snapshot {
  const data=JSON.parse(raw)
  if(data?.version===1)return {game:restore(raw),revision:0}
  if(data?.version>3)throw new RangeError('Newer save')
  if(![2,3].includes(data?.version)||!Number.isSafeInteger(data.revision)||data.revision<1||!data.game)
    throw Error('Bad snapshot')
  return {game:restore(JSON.stringify(data.game)),revision:data.revision}
}

export class SaveSlot {
  status:Status='ready'
  game=start()
  private original:string|null=null
  private revision=0
  private previous:string|null=null
  constructor(privateStorage:StoragePort|null){
    this.store=privateStorage
    if(!this.store){this.status='unavailable';return}
    try{
      this.original=this.store.getItem(key)
      this.previous=this.store.getItem(backupKey)
    }catch{this.status='unavailable';return}
    if(this.original===null&&!this.previous)return
    if(this.previous){
      try {read(this.previous)}
      catch(e){
        if(e instanceof RangeError){this.status='future';return}
        // An invalid backup alone should not hide a working primary.
      }
    }
    try{
      if(!this.original)throw Error('Missing primary')
      const state=read(this.original)
      this.game=state.game
      this.revision=state.revision
    }catch(e){this.status=e instanceof RangeError?'future':'damaged'}
  }
  private store:StoragePort|null
  get fallback(){
    if(this.status!=='damaged'||!this.previous)return null
    try{return read(this.previous)}catch{return null}
  }
  check(){
    if(this.status==='session'||!this.store)return
    try{
      if(this.store.getItem(key)!==this.original)this.status='conflict'
    }catch{this.status='unavailable'}
  }
  write(recover=false){
    this.check()
    const backup=recover?this.fallback:null
    if(!this.store||(!backup&&this.status!=='ready'&&this.status!=='saved'))return
    try{
      if(this.store.getItem(backupKey)!==this.previous){this.status='conflict';return}
      const game=backup?.game??this.game
      // A page reload or visibility change must not rotate away the last distinct save.
      if(!backup && this.original===JSON.stringify({version:3,revision:this.revision,game})){
        this.status='saved'
        return
      }
      const revision=(backup?.revision??this.revision)+1
      const raw=JSON.stringify({version:3,revision,game})
      read(raw)
      if(this.original&&!backup){
        this.store.setItem(backupKey,this.original)
        this.previous=this.original
      }
      this.store.setItem(key,raw)
      this.original=raw
      this.revision=revision
      this.game=game
      this.status='saved'
    }catch{this.status='unavailable'}
  }
}
