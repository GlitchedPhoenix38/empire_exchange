import {chairApproach,clear,footprint,route,type Point,type Placement} from './navigation.ts'
import {workstation,type Employee} from './staff.ts'
import type {Game} from './market.ts'

export type Reaction='gain'|'loss'|'event'
export function marketReaction(game:Game,selected:number):Reaction|undefined{
  if(game.event!==null&&game.tick%20===7)return 'event'
  const series=game.positions[selected].history
  const previous=series.at(-2)!,delta=series.at(-1)!-previous
  if(Math.abs(delta)>=previous*.012)return delta>0?'gain':'loss'
}

export function ease(value:number){
  const t=Math.max(0,Math.min(value,1))
  return t*t*(3-2*t)
}
const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z)
const margin=.31
const entries=[{x:3.35,z:2.55},{x:-2.48,z:2.55},{x:0,z:2.55},
  {x:3.35,z:.28},{x:.94,z:-1.4},{x:-1.28,z:.12}]

// Prefer the open front edge. A legacy floor plan may have a very narrow aisle.
// In that case start on the reachable side, never walk through an obstacle.
function journey(layout:Placement[],end:Point,founder:Point,origin?:Point){
  for(const avoid of [founder,undefined]){
    const space={margin,avoid}
    const starts=origin?[origin,...entries]:entries
    for(const from of starts){
      if(!clear(from.x,from.z,layout,space)||(!origin&&distance(from,end)<1.2))continue
      const path=route(from,end,layout,space)
      if(path.length)return {from,path}
    }
  }
  for(let r=1.2;r>.1;r-=.2)for(let i=0;i<8;i++){
    const from={x:end.x+r*Math.sin(i*Math.PI/4),z:end.z+r*Math.cos(i*Math.PI/4)}
    if(!clear(from.x,from.z,layout,{margin}))continue
    const path=route(from,end,layout,{margin})
    if(path.length)return {from,path}
  }
  return {from:end,path:[end]}
}

const dockingTime=1.95
const seatYaw=(station:Placement)=>-station.turn*Math.PI/2
// Presentation only. The saved hire is authoritative, including on a mid-walk reload.
export class StaffMotion {
  readonly id:Employee['id']
  station:Placement
  pos:Point
  yaw:number
  phase:'waiting'|'walking'|'sitting'|'working'|'standing'='waiting'
  path:Point[]=[]
  stride=0
  clock=0
  dock=0
  workTime=0
  reaction?:Reaction
  reactionTime=0
  private layout:Placement[]
  private assigned=false

  constructor(person:Employee,layout:Placement[],founder:Point){
    this.id=person.id
    this.layout=layout
    this.station=workstation(layout)!
    this.yaw=seatYaw(this.station)
    this.assigned=person.assigned
    if(this.assigned){
      this.phase='working'
      this.dock=1
      this.pos=chairApproach(this.station)
      this.align()
    }else{
      const {from,path}=journey(layout,chairApproach(this.station),founder)
      this.pos={...from}
      this.path=path
      this.face(path[0],1)
    }
  }

  sync(person:Employee,layout:Placement[],founder:Point){
    if(this.layout===layout&&this.assigned===person.assigned)return
    const next=workstation(layout)!
    const moved=next.x!==this.station.x||next.z!==this.station.z||next.turn!==this.station.turn
    this.layout=layout
    this.station=next
    this.assigned=person.assigned
    if(!moved&&this.phase!=='walking'&&this.phase!=='waiting')return
    const {from,path}=journey(layout,chairApproach(next),founder,this.pos)
    this.pos={...from}
    this.path=path
    this.phase=this.assigned?'walking':'waiting'
    this.dock=this.workTime=this.reactionTime=0
    this.reaction=undefined
  }

  react(signal?:Reaction){
    if(!signal||this.phase!=='working')return
    this.reaction=signal
    this.reactionTime=1.45
  }

  private face(to:Point,blend:number){
    const angle=Math.atan2(this.pos.x-to.x,this.pos.z-to.z)-this.yaw
    this.yaw+=Math.atan2(Math.sin(angle),Math.cos(angle))*blend
  }

  get seated(){return ease((this.dock-.53)/.28)}
  get roll(){return ease((this.dock-.81)/.19)}
  private align(){
    const center=footprint(this.station),end=chairApproach(this.station)
    const offset=1-.42*ease(this.dock/.36)+.19*this.seated-.46*this.roll
    this.pos.x=center.x+(end.x-center.x)*offset
    this.pos.z=center.z+(end.z-center.z)*offset
  }

  step(dt:number){
    this.clock+=dt
    while(dt>1e-9){
      if(this.phase==='waiting')return
      if(this.phase==='walking'){
        const goal=this.path[0],length=distance(this.pos,goal)
        const seconds=Math.min(dt,length/1.8)
        if(length>0){
          this.face(goal,1-Math.exp(-13*seconds))
          const fraction=seconds*1.8/length
          this.pos.x+=(goal.x-this.pos.x)*fraction
          this.pos.z+=(goal.z-this.pos.z)*fraction
          this.stride+=seconds*1.8*5.4
        }
        dt-=seconds
        if(length-1.8*seconds<1e-8){
          this.path.shift()
          if(!this.path.length)this.phase='sitting'
        }
      }else if(this.phase==='working'){
        const seconds=Math.min(dt,32-this.workTime)
        this.workTime+=seconds
        this.reactionTime=Math.max(0,this.reactionTime-seconds)
        if(!this.reactionTime)this.reaction=undefined
        dt-=seconds
        if(this.workTime>=32){
          this.workTime=this.reactionTime=0
          this.reaction=undefined
          this.phase='standing'
        }
      }else{
        const sit=this.phase==='sitting'
        const seconds=Math.min(dt,(sit?1-this.dock:this.dock)*dockingTime)
        this.dock=Math.max(0,Math.min(1,this.dock+(sit?1:-1)*seconds/dockingTime))
        const turn=seatYaw(this.station)-this.yaw
        this.yaw+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-12*seconds))
        this.align()
        dt-=seconds
        if(sit&&this.dock>1-1e-8){this.dock=1;this.phase='working'}
        if(!sit&&this.dock<1e-8){this.dock=0;this.phase='sitting'}
      }
    }
  }
}
