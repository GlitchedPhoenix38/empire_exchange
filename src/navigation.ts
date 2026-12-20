export type Point={x:number,z:number}
export const desk={x:-1.14,z:-.74}
export function clear(x:number,z:number){
  return Math.abs(x)<3.63&&Math.abs(z)<2.69&&!(x<.41&&z< -1.08)&&
    !(x< -2.9&&z>.34)&&!(x< -2.7&&z<=.34)&&
    !(x>1.96&&z<-.65)&&Math.hypot(x+2.45,z+.6)>.82
}
export function visible(a:Point,b:Point){
  const steps=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.035))
  for(let i=1;i<=steps;i++){
    if(!clear(a.x+(b.x-a.x)*i/steps,a.z+(b.z-a.z)*i/steps))return false
  }
  return true
}
// The room is small enough for a visibility graph of aisle corners.
const aisle=[desk,{x:.55,z:-.93},{x:1.82,z:-.52},{x:-1.43,z:.44},{x:-2.56,z:.52},{x:0,z:0}]
export function route(from:Point,to:Point):Point[]{
  if(!clear(to.x,to.z))return []
  const nodes=[from,...aisle,to], last=nodes.length-1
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
      if(!seen.has(j)&&next<distance[j]&&visible(a,b)){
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
