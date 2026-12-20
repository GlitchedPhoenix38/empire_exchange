export type Point={x:number,z:number}
export const desk={x:-1.14,z:-.74}
export const spans={planter:2,workstation:2,server:1,cabinet:1} as const
export type Kind=keyof typeof spans
export type Placement=Point & {kind:Kind,turn:number}
export function footprint(item:Placement){
  const extra=spans[item.kind]-1
  const dx=extra*[1,0,-1,0][item.turn],dz=extra*[0,1,0,-1][item.turn]
  return {x:item.x+dx*.5,z:item.z+dz*.5,w:1+Math.abs(dx),d:1+Math.abs(dz)}
}
type Clearance={margin:number,avoid?:Point}
export function clear(x:number,z:number,items:Placement[]=[],space?:Clearance){
  const margin=space?.margin??.15
  if(space?.avoid&&Math.hypot(space.avoid.x-x,space.avoid.z-z)<.75)return false
  for(const item of items){
    const b=footprint(item)
    if(Math.abs(x-b.x)<b.w/2+margin && Math.abs(z-b.z)<b.d/2+margin)return false
  }
  return Math.abs(x)<3.63&&Math.abs(z)<2.69&&!(x<.41&&z< -1.08)&&
    !(x< -2.9&&z>.34)&&!(x< -2.7&&z<=.34)&&
    !(x>1.96&&z<-.65)&&Math.hypot(x+2.45,z+.6)>.82
}
export function visible(a:Point,b:Point,items:Placement[]=[],space?:Clearance){
  const steps=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.035))
  for(let i=1;i<=steps;i++){
    if(!clear(a.x+(b.x-a.x)*i/steps,a.z+(b.z-a.z)*i/steps,items,space))return false
  }
  return true
}
// The room is small enough for a visibility graph of aisle corners.
const aisle=[desk,{x:.55,z:-.93},{x:1.82,z:-.52},{x:-1.43,z:.44},{x:-2.56,z:.52},{x:0,z:0}]
export function route(from:Point,to:Point,items:Placement[]=[],space?:Clearance):Point[]{
  if(!clear(to.x,to.z,items,space))return []
  if(visible(from,to,items,space))return [to]
  const corners:Point[]=[]
  const pad=space?space.margin+.04:.2
  if(space?.avoid)for(let i=0;i<8;i++){
    const a=i*Math.PI/4
    corners.push({x:space.avoid.x+.84*Math.cos(a),z:space.avoid.z+.84*Math.sin(a)})
  }
  for(const item of items){
    const box=footprint(item)
    for(const dx of [-1,1])for(const dz of [-1,1])
      corners.push({x:box.x+dx*(box.w/2+pad),z:box.z+dz*(box.d/2+pad)})
  }
  const passable=[...aisle,...corners].filter(p=>clear(p.x,p.z,items,space))
  const nodes=[from,...passable,to], last=nodes.length-1
  const distance=nodes.map(()=>Infinity), parent:number[]=[],seen=new Set<number>()
  distance[0]=0
  while(true){
    let i=-1,best=Infinity
    distance.forEach((d,j)=>{if(!seen.has(j)&&d<best){i=j;best=d}})
    if(i<0)return []
    if(i===last)break
    seen.add(i)
    nodes.forEach((b,j)=>{
      const a=nodes[i], next=best+Math.hypot(a.x-b.x,a.z-b.z)
      if(!seen.has(j)&&next<distance[j]&&visible(a,b,items,space)){
        distance[j]=next;parent[j]=i
      }
    })
  }
  const path:Point[]=[]
  for(let i=last;i>0;i=parent[i])path.unshift(nodes[i])
  return path
}

export function inspectTile(p:Point){
  const col=Math.floor(p.x+4),row=Math.floor(p.z+3)
  if(!(col>=0&&col<8&&row>=0&&row<6))return null
  const x=col-3.5,z=row-2.5
  const free=clear(x,z)&&Math.hypot(x-desk.x,z-desk.z)>1
  return {x,z,free,name:String.fromCharCode(65+col)+(row+1)}
}

export const spawn={x:.7,z:.5}
// The chair faces the monitor. Keep its approach accessible after every purchase or move.
export function chairApproach(item:Placement){
  const b=footprint(item)
  return {x:b.x+[0,-1,0,1][item.turn],z:b.z+[1,0,-1,0][item.turn]}
}

export function validPlan(items:Placement[],player:Point=spawn){
  if(!Array.isArray(items)||items.length>Object.keys(spans).length)return false
  const occupied=new Set<string>(),kinds=new Set<Kind>()
  const sources=player===spawn?[spawn]:[spawn,player]
  for(const item of items){
    if(typeof item?.kind!=="string"||!Object.hasOwn(spans,item.kind)||kinds.has(item.kind))return false
    if(!Number.isInteger(item.turn)||item.turn<0||item.turn>3)return false
    const anchor=inspectTile(item)
    if(!anchor?.free||anchor.x!==item.x||anchor.z!==item.z)return false
    const b=footprint(item)
    const end=inspectTile({x:2*b.x-item.x,z:2*b.z-item.z})
    if(!end?.free||occupied.has(anchor.name)||occupied.has(end.name))return false
    occupied.add(anchor.name)
    occupied.add(end.name)
    kinds.add(item.kind)
    if(item.kind==='workstation')sources.push(chairApproach(item))
  }
  for(const source of sources){
    if(!clear(source.x,source.z,items)||!route(source,desk,items).length)return false
  }
  return true
}
