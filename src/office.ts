import {StaffMotion,ease,type Reaction} from './staffMotion'
import {tiers} from './headquarters'
import {candidates,type Employee} from './staff'
import { clear,visible,type Point,footprint,type Placement,chairApproach } from "./navigation";
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

type Parent = T.Object3D;
const mats = new Map<number, T.MeshStandardMaterial>();
function group(parent: Parent, x = 0, y = 0, z = 0) {
  const obj = new T.Group();
  obj.position.set(x, y, z);
  parent.add(obj);
  return obj;
}
function mesh(
  parent: Parent,
  g: T.BufferGeometry,
  c: number,
  x: number,
  y: number,
  z: number,
) {
  if (!mats.has(c))
    mats.set(c, new T.MeshStandardMaterial({ color: c, roughness: 0.76 }));
  const m = new T.Mesh(g, mats.get(c));
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}
function box(
  p: Parent,
  c: number,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  r = 0,
) {
  return mesh(
    p,
    r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d),
    c,
    x,
    y,
    z,
  );
}
function oval(
  p: Parent,
  c: number,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
) {
  const m = mesh(p, new T.SphereGeometry(1, 16, 12), c, x, y, z);
  m.scale.set(w, h, d);
  return m;
}
function cyl(
  p: Parent,
  c: number,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  b = r,
) {
  return mesh(p, new T.CylinderGeometry(r, b, h, 24), c, x, y, z);
}
// Batch fixed furnishings into one vertex-colored mesh while movable objects stay independent.
function batch(root: T.Group) {
  root.updateMatrixWorld();
  const parts: T.BufferGeometry[] = [];
  root.traverse((obj) => {
    if (!(obj instanceof T.Mesh)) return;
    const g = obj.geometry.index
      ? obj.geometry.toNonIndexed()
      : obj.geometry.clone();
    g.applyMatrix4(obj.matrixWorld);
    const a = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < a.length; i += 3) obj.material.color.toArray(a, i);
    g.setAttribute("color", new T.BufferAttribute(a, 3));
    parts.push(g);
    obj.geometry.dispose();
  });
  root.clear();
  const m = new T.Mesh(
    mergeGeometries(parts),
    new T.MeshStandardMaterial({ vertexColors: true }),
  );
  m.castShadow = m.receiveShadow = true;
  root.add(m);
  parts.forEach((g) => g.dispose());
}
// Unlike room batching, a moving joint needs geometry in its own local space.
// Preserve indexed vertices and the source material's lighting parameters.
// Only use on mesh() primitives whose materials differ solely by color.
// Use recursive=false on a joint whose child joints animate independently.
function batchRigid(root:T.Group,recursive=true){
  const meshes:T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>[]=[]
  const visit=(obj:T.Object3D)=>{
    if(obj instanceof T.Mesh&&obj.material instanceof T.MeshStandardMaterial)meshes.push(obj)
  }
  if(recursive)root.traverse(visit)
  else root.children.forEach(visit)
  if(meshes.length<2)return
  root.updateWorldMatrix(true,true)
  const inverse=root.matrixWorld.clone().invert(),local=new T.Matrix4()
  const parts=meshes.map(obj=>{
    const geometry=obj.geometry.clone()
    geometry.applyMatrix4(local.multiplyMatrices(inverse,obj.matrixWorld))
    const count=geometry.attributes.position.count
    if(!geometry.index){
      const index=count>65535?new Uint32Array(count):new Uint16Array(count)
      for(let i=0;i<count;i++)index[i]=i
      geometry.setIndex(new T.BufferAttribute(index,1))
    }
    const colors=new Float32Array(count*3)
    for(let i=0;i<colors.length;i+=3)obj.material.color.toArray(colors,i)
    geometry.setAttribute('color',new T.BufferAttribute(colors,3))
    return geometry
  })
  const geometry=mergeGeometries(parts)
  parts.forEach(part=>part.dispose())
  if(!geometry)return
  const material=meshes[0].material.clone()
  material.color.setHex(0xffffff)
  material.vertexColors=true
  const combined=new T.Mesh(geometry,material)
  combined.castShadow=combined.receiveShadow=true
  for(const obj of meshes){
    obj.removeFromParent()
    obj.geometry.dispose()
  }
  root.add(combined)
}
const navy = 0x243954,
  wood = 0xae6339,
  oak = 0xe1a35e,
  ink = 0x182235,
  cream = 0xffedca,
  gold = 0xd89a40;
function plant(p: Parent, x: number, y: number, z: number, s: number) {
  const pot = group(p, x, y, z);
  pot.scale.setScalar(s);
  cyl(pot, 0xcf6342, 0, 0.21, 0, 0.26, 0.42, 0.19);
  cyl(pot, 0xe68e55, 0, 0.4, 0, 0.285, 0.09);
  cyl(pot, 0x503220, 0, 0.45, 0, 0.245, 0.015);
  for (let i = 0; i < 11; i++) {
    const leaf = group(pot, 0, 0.43, 0);
    leaf.rotation.y = i * 2.4;
    oval(
      leaf,
      [0x28664a, 0x5e983b, 0x86b947][i % 3],
      0.15,
      0.29,
      0,
      0.105,
      0.26 + (i % 4) * 0.085,
      0.077,
    ).rotation.z = -0.3 - (i % 4) * 0.22;
  }
}
function character(scene: T.Scene) {
  const hero=group(scene,.7,0,.5),body=group(hero),torso=group(body,0,.9)
  const skin=0xc88354,hair=0x361f1c,denim=0x272f41,white=0xfffaf4
  const legs:T.Group[]=[],knees:T.Group[]=[],arms:T.Group[]=[],eyes:T.Group[]=[]
  for(const side of [-1,1]){
    const thigh=group(body,.14*side,.91), calf=group(thigh,0,-.405)
    legs.push(thigh);knees.push(calf)
    box(thigh,denim,0,-.2,0,.24,.52,.27,.095)
    box(calf,denim,0,-.168,0,.225,.49,.24,.083)
    box(calf,0x404b5e,0,-.323,0,.232,.064,.25,.02)
    box(calf,white,0,-.41,.06,.246,.164,.41,.074)
    box(calf,0xc6cfde,0,-.48,.06,.255,.05,.42,.024)
    for(let j=0;j<3;j++)box(calf,0xcbd6da,0,-.341,.07+j*.039,.16,.018,.014)
    const arm=group(torso,.325*side,.538)
    arms.push(arm)
    arm.rotation.z=side*.146
    box(arm,navy,0,-.122,0,.195,.436,.256,.09)
    const elbow=group(arm,0,-.28)
    elbow.rotation.x=-.24
    box(elbow,navy,0,-.11,0,.18,.355,.211,.082)
    cyl(elbow,0x42577a,0,-.241,0,.102,.079)
    oval(elbow,skin,0,-.365,0,.08,.119,.092)
    oval(elbow,skin,-side*.05,-.345,.064,.042,.07,.046)
    box(torso,navy,side*.173,.313,0,.279,.72,.366,.086)
    box(torso,0x435677,side*.102,.575,.165,.093,.24,.04,.02).rotation.z=-.43*side
    box(torso,0x617898,side*.209,.12,.185,.105,.018,.012).rotation.z=.32*side
  }
  box(torso,white,0,.298,0,.347,.696,.383,.07)
  cyl(torso,skin,0,.697,0,.132,.19)
  const head=group(torso,0,.734),face=group(head)
  box(face,skin,0,.287,0,.692,.694,.642,.234)
  oval(face,hair,0,.578,-.072,.39,.231,.407)
  oval(face,hair,0,.403,-.197,.371,.32,.198)
  for(const side of [-1,1]){
    oval(face,skin,side*.344,.259,.01,.078,.105,.077)
    oval(face,hair,side*.315,.465,-.013,.067,.193,.163)
    const eye=group(head,side*.148,.30,.307)
    eyes.push(eye)
    oval(eye,white,0,0,0,.075,.083,.022)
    oval(eye,0x40241d,0,0,.015,.054,.070,.018)
    oval(eye,ink,0,0,.025,.036,.049,.014)
    oval(eye,white,-.012,.023,.039,.013,.013,.006)
    box(face,hair,side*.151,.417,.299,.156,.044,.036,.017).rotation.z=-side*.08
  }
  // Swept locks across the brow, with a shorter tapered side part.
  for(let i=0;i<4;i++){
    const lock=oval(face,i%2?0x4a2a21:0x543228,-.05,.588+i*.05,.252-i*.077,.342-i*.015,.097,.147)
    lock.rotation.z=.28;lock.rotation.y=.16
  }
  oval(face,hair,.277,.551,.154,.113,.11,.177).rotation.z=-.58
  oval(face,0xd89364,0,.206,.321,.047,.046,.042)
  mesh(face,new T.TorusGeometry(.096,.01,5,14,1.85),0x67372a,0,.203,.304).rotation.z=3.79
  // The founder's face, eyelids, boots and sleeves are rigid inside their
  // respective animated pivots. Keep calves, arms, eye scales, head and torso
  // independent, rather than drawing each button, lock and shoe detail.
  batchRigid(face)
  eyes.forEach(eye=>batchRigid(eye))
  knees.forEach(knee=>batchRigid(knee))
  arms.forEach(arm=>batchRigid(arm))
  batchRigid(torso,false)
  hero.rotation.y=.14
  let stride=0,phase=0,weight=0
  function animate(dt:number,dx:number,dz:number){
    const travel=Math.hypot(dx,dz)
    phase+=dt
    if(travel>0){
      const diff=Math.atan2(dx,dz)-hero.rotation.y
      hero.rotation.y+=Math.atan2(Math.sin(diff),Math.cos(diff))*(1-Math.exp(-16*dt))
      stride+=travel*4.45
    }
    weight=T.MathUtils.damp(weight,travel>0?1:0,12,dt)
    const swing=Math.sin(stride)*weight,idle=(1-weight)*Math.sin(phase*2.5)
    for(let i=0;i<2;i++){
      const sign=i===0?1:-1
      const bend=.70*weight*Math.max(0,Math.cos(stride)*sign)
      legs[i].rotation.x=sign*swing*.48-bend*.46
      knees[i].rotation.x=bend
      arms[i].rotation.x=-sign*swing*.43+.032*idle
      eyes[i].scale.y=1-.96*Math.max(0,1-Math.abs(phase%3.6-3.42)*11)
    }
    body.position.y=.054*Math.abs(swing)
    torso.position.y=.90+.012*idle
    torso.rotation.y=.1*swing
    head.rotation.y=-.095*swing+.105*Math.sin(phase*1.4)*(1-weight)
    head.rotation.x=-.105+.027*idle
  }
  return {hero,animate}
}

// Batch the head and jacket in local space. Animate just the joint transforms.
function colleague(scene:T.Scene,id:Employee['id']){
  const {coat,hair,skin}=candidates.find(c=>c.id===id)!
  const model=group(scene),hips=group(model)
  const torso=new T.Group()
  box(torso,coat,0,.28,0,.47,.58,.29,.09)
  box(torso,cream,0,.38,-.146,.13,.28,.018)
  cyl(torso,skin,0,.58,0,.09,.12)
  const head=new T.Group()
  box(head,skin,0,0,0,.49,.47,.45,.16)
  oval(head,hair,0,.17,.035,.27,.17,.25)
  oval(head,hair,0,.09,.15,.26,.2,.118)
  if(id==='sara')oval(head,hair,0,.19,.22,.13,.15,.135)
  if(id==='leo')oval(head,hair,.03,.23,-.125,.24,.12,.155).rotation.z=.25
  if(id==='dev')box(head,hair,0,-.16,-.095,.39,.15,.26,.06)
  for(const side of [-1,1]){
    const x=side*.108
    oval(head,skin,side*.238,0,0,.048,.07,.055)
    oval(head,cream,x,.01,-.22,.05,.055,.012)
    oval(head,ink,x,.01,-.23,.029,.039,.01)
    if(id==='sara')mesh(head,new T.TorusGeometry(.077,.011,6,16),ink,x,.01,-.242)
    box(head,hair,x,.092,-.216,.093,.018,.016,.006).rotation.z=-side*.1
    box(torso,gold,side*.105,.395,-.155,.026,.028,.012)
  }
  box(head,0x83493e,0,-.102,-.222,.096,.014,.016,.006)
  batch(head)
  batch(torso)
  hips.add(torso)
  torso.add(head)
  head.position.set(0,.81,-.025)
  const limbs=[-1,1].map(side=>{
    const thigh=group(hips,side*.106),knee=group(thigh,0,-.34)
    box(thigh,ink,0,-.17,0,.18,.445,.17,.055)
    box(knee,ink,0,-.2,0,.162,.48,.158,.047)
    box(knee,0x394356,0,-.455,-.045,.18,.13,.26,.035)
    const arm=group(torso,side*.264,.458),elbow=group(arm,0,-.222)
    box(arm,coat,0,-.102,0,.139,.322,.163,.063)
    box(elbow,coat,0,-.083,0,.126,.272,.147,.045)
    box(elbow,cream,0,-.197,0,.13,.039,.142,.013)
    oval(elbow,skin,0,-.265,0,.069,.085,.06)
    return {thigh,knee,arm,elbow,side}
  })
  function pose(m:StaffMotion){
    const t=m.clock,work=m.workTime,seat=m.seated,reach=ease((m.dock-.48)/.24)
    const walk=m.phase==='walking'?1:1-ease(m.dock/.19)
    const motion=m.phase==='waiting'?0:walk*Math.sin(m.stride)
    const breathe=Math.sin(t*2.6)
    const pulse=Math.sin(Math.PI*m.reactionTime/1.45)**2
    const loss=m.reaction==='loss'?pulse:0,gain=m.reaction==='gain'?pulse:0
    const alert=m.reaction==='event'?pulse:0
    const cycle=work%8
    const read=ease((cycle-3.8)/.6)*ease((7.8-cycle)/.7)
    const rest=read*ease((cycle-5.5)/.55)
    model.position.set(m.pos.x,.06,m.pos.z)
    model.rotation.y=m.yaw
    hips.position.y=.86-.28*seat+.034*Math.abs(motion)
    torso.position.y=.008*breathe
    torso.rotation.x=-.11*seat+.07*rest-.16*loss+.075*gain-.08*alert-.18*Math.sin(seat*Math.PI)
    torso.rotation.y=.085*motion
    head.rotation.x=.025*breathe-.09*seat-.29*loss+.13*gain+.10*read
    head.rotation.y=.12*Math.sin(t*1.45)*(1-seat)+read*.16*Math.sin(t*3)+.32*alert
    head.rotation.z=.13*loss+.075*gain
    for(const {thigh,knee,arm,elbow,side} of limbs){
      const bend=.64*Math.max(0,side*Math.cos(m.stride))*Math.abs(motion)
      thigh.rotation.x=1.48*seat+side*.45*motion+.48*bend
      knee.rotation.x=-1.48*seat-bend
      const tap=Math.max(0,Math.sin(16*t+side*1.7))*(1-read)*(1-pulse)
      const hand=side===1
      // Lift hands before rolling in. Alternate keys, then track across the chart.
      arm.rotation.z=side*(.08-.23*reach+(hand?.32*read:0))
      arm.rotation.x=-side*.37*motion+.16*reach+.04*tap*seat+(hand?.25*alert:0)
      elbow.rotation.x=.16+reach*(1.63-.105*tap+.16*rest+.35*loss+(hand?1.13*gain+.29*alert:0))
    }
  }
  return {model,pose}
}

export function office(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
  });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera();
  const room = group(scene);
  scene.add(new T.HemisphereLight(0xfff5eb, 0xe7bad2, 1.82));
  const sun = new T.DirectionalLight(0xffe1aa, 2.38);
  sun.position.set(5, 8, 3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, {
    left: -7,
    right: 7,
    top: 7,
    bottom: -7,
    near: 0.1,
    far: 25,
  });
  sun.shadow.normalBias = 0.022;
  scene.add(sun);
  const fill = new T.DirectionalLight(0xa8dfff, 1.05);
  fill.position.set(-1, 4, -4);
  scene.add(fill);
  // Cutaway office, parquet boards, panel molding, brass trim.
  box(room, ink, 0, -0.235, 0, 8.3, 0.4, 6.34, 0.11);
  box(room, gold, 0, -0.087, 0, 8.29, 0.044, 6.31);
  for (let i = 0; i < 15; i++) {
    const split = -2.3 + ((i * 1.41) % 4.6);
    for (const [a, b] of [
      [-4, split],
      [split, 4],
    ])
      box(
        room,
        [0xd99b63, 0xe0a368, 0xcf8d58, 0xd7995c][i % 4],
        (a + b) / 2,
        -0.035,
        -2.8 + i * 0.4,
        b - a - 0.013,
        0.07,
        0.392,
        0.012,
      );
  }
  box(room, 0xffdeb0, 0, 1.85, -3.07, 8.22, 3.8, 0.18, 0.04);
  box(room, 0xeacda7, -4.065, 1.85, 0, 0.18, 3.8, 6.09, 0.04);
  for (const [y, h] of [
    [0.13, 0.23],
    [3.71, 0.105],
  ]) {
    box(room, wood, 0, y, -2.96, 8.17, h, 0.12, 0.02);
    box(room, wood, -3.95, y, 0, 0.12, h, 6.04, 0.02);
  }
  box(room, 0x224659, 0.02, 0.015, 0.34, 4.6, 0.026, 3.69, 0.012);
  box(room, 0xe2bc72, 0.02, 0.034, 0.34, 4.44, 0.015, 3.54);
  box(room, 0x326171, 0.02, 0.046, 0.34, 4.37, 0.012, 3.47);
  // Coastal skyline inset behind the window mullions.
  box(room, 0x85d8f1, 2, 2.21, -2.932, 3.27, 2.24, 0.045);
  box(room, 0x5fbac9, 2, 1.34, -2.89, 3.24, 0.38, 0.05);
  for (let i = 0; i < 10; i++) {
    const x = 0.54 + i * 0.32,
      h = 0.38 + ((i * 7) % 11) * 0.092;
    box(
      room,
      [0x6297b6, 0x91b3ce, 0xf3c69c][i % 3],
      x,
      1.44 + h / 2,
      -2.84,
      0.31,
      h,
      0.08,
    );
    for (let j = 0.12; j < h; j += 0.16)
      box(room, 0xc2e2ed, x, 1.44 + j, -2.79, 0.26, 0.054, 0.028);
  }
  for (const x of [0.35, 1.45, 2.55, 3.65])
    box(room, cream, x, 2.21, -2.75, 0.082, 2.33, 0.14);
  for (const y of [1.09, 2.68, 3.33])
    box(room, cream, 2, y, -2.75, 3.4, 0.082, 0.14);
  box(room, oak, 2, 1.06, -2.69, 3.57, 0.11, 0.46, 0.025);
  plant(room, 3.15, 1.12, -2.59, 0.54);
  // Clock
  for (const [r, z, c] of [
    [0.416, -2.866, wood],
    [0.37, -2.8, cream],
  ])
    cyl(room, c, -1.76, 2.965, z, r, 0.084).rotation.x = Math.PI / 2;
  for (let i = 0; i < 12; i++)
    box(
      room,
      ink,
      -1.76 + Math.sin((i * Math.PI) / 6) * 0.31,
      2.965 + Math.cos((i * Math.PI) / 6) * 0.31,
      -2.747,
      0.027,
      0.052,
      0.02,
    ).rotation.z = (-i * Math.PI) / 6;
  const hands = [.18,.27,.3].map((length,i)=>{
    const pivot=group(scene,-1.76,2.965,-2.73+i*.02)
    box(pivot,i===2?0xdc593a:ink,0,length/2,0,i===2?.015:.034,length,.015)
    return pivot
  })
  // Brass reading lamp and notes tucked beside the mouse.
  cyl(room,ink,-.15,1.074,-2.51,.164,.05)
  cyl(room,gold,-.15,1.347,-2.51,.025,.54)
  box(room,gold,-.29,1.702,-2.51,.36,.045,.045).rotation.z=-.55
  cyl(room,0x27605d,-.45,1.707,-2.57,.09,.208,.207)
  const bulb=oval(scene,0xffedbc,-.45,1.596,-2.57,.12,.066,.12)
  bulb.material=bulb.material.clone()
  bulb.material.emissive.setHex(0xffd990)
  const bulbLight=new T.PointLight(0xffce77,1.1,2)
  bulbLight.position.set(-.45,1.524,-2.46)
  scene.add(bulbLight)
  const paper=group(room,-.47,1.06,-1.65)
  paper.rotation.y=.26
  box(paper,cream,0,0,0,.39,.024,.41)
  for(let i=0;i<4;i++)box(paper,0x728691,-.027,.016,i*.056-.12,.22,.007,.012)
  box(paper,0xbb5532,.128,.028,0,.024,.022,.32).rotation.y=-.12;
  box(room, oak, -1.72, 0.97, -2.03, 3.75, 0.148, 1.33, 0.043);
  for (const x of [-3.25, -0.25]) {
    box(room, wood, x, 0.44, -2.04, 0.56, 0.93, 1.14, 0.034);
    for (let i = 0; i < 3; i++) {
      box(
        room,
        0xc08451,
        x,
        0.18 + i * 0.285,
        -1.465,
        0.51,
        0.266,
        0.053,
        0.014,
      );
      box(room, gold, x, 0.22 + i * 0.285, -1.424, 0.19, 0.035, 0.04);
    }
  }
  const extra = group(scene);
  function screen(p: Parent, x: number, z: number, s: number) {
    const m = group(p, x, 1.05, z);
    m.scale.setScalar(s);
    box(m, ink, 0, 0.02, 0, 0.48, 0.036, 0.31);
    box(m, ink, 0, 0.17, 0, 0.081, 0.34, 0.094);
    box(m, ink, 0, 0.63, 0, 1.46, 0.872, 0.115, 0.034);
    box(m, 0x102c44, 0, 0.625, 0.06, 1.36, 0.769, 0.014);
    const panel=new T.Mesh(new T.PlaneGeometry(1.35,.75),new T.MeshBasicMaterial({map:live}))
    panel.position.set(0,.626,.071)
    m.add(panel)
    return m;
  }
  const feed=document.createElement('canvas')
  feed.width=256;feed.height=144
  const ctx=feed.getContext('2d')!
  const live=new T.CanvasTexture(feed)
  live.colorSpace=T.SRGBColorSpace
  let planDirty=true
  function updateFeed(values:number[],code:string){
    ctx.fillStyle='#092036';ctx.fillRect(0,0,256,144)
    ctx.font='bold 23px sans-serif';ctx.fillStyle='#b7fbe9'
    ctx.fillText(code+'   $'+(values.at(-1)!/100).toFixed(2),9,26)
    for(let y=37;y<=140;y+=24){ctx.fillStyle='#22455b';ctx.fillRect(0,y,256,2)}
    const min=Math.min(...values),range=Math.max(1,Math.max(...values)-min)
    const y=(n:number)=>126-(n-min)*79/range
    values.slice(1).forEach((v,i)=>{
      const a=y(values[i]),b=y(v)
      ctx.fillStyle=a>=b?'#42edb5':'#ff7578'
      ctx.fillRect(i*10+11,Math.min(a,b)-6,2,Math.abs(a-b)+12)
      ctx.fillRect(i*10+9,Math.min(a,b),6,Math.max(2,Math.abs(a-b)))
    })
    planDirty=true
    live.needsUpdate=true
  }
  const primary=screen(scene, -1.83, -2.3, 1);
  screen(extra, -0.62, -2.18, 0.682).rotation.y = -0.39;
  box(room, ink, -1.77, 1.072, -1.63, 0.91, 0.054, 0.3, 0.02);
  for (let i = 0; i < 11; i++)
    for (let j = 0; j < 3; j++)
      box(
        room,
        0x657789,
        -2.155 + i * 0.077,
        1.104,
        -1.72 + j * 0.085,
        0.066,
        0.017,
        0.067,
      );
  oval(room, navy, -1.06, 1.073, -1.63, 0.085, 0.049, 0.128);
  box(room, navy, -3.12, 1.442, -2.08, 0.456, 0.79, 0.77, 0.043);
  for (let i = 0; i < 6; i++)
    box(room, ink, -3.12, 1.24 + i * 0.05, -1.685, 0.32, 0.018, 0.024);
  box(room, 0x57fbb0, -3.12, 1.72, -1.68, 0.24, 0.032, 0.022);
  plant(room, -3.12, 1.842, -2.08, 0.42);
  // Swivel chair set to the side to keep the computer accessible
  const chair = group(room, -2.45, 0, -0.6);
  chair.rotation.y = -0.51;
  cyl(chair, ink, 0, 0.32, 0, 0.083, 0.52);
  for (let i = 0; i < 5; i++) {
    const spoke = group(chair);
    spoke.rotation.y = i * 1.257;
    box(spoke, ink, 0.21, 0.17, 0, 0.45, 0.064, 0.069);
    oval(spoke, ink, 0.4, 0.11, 0, 0.058, 0.085, 0.058);
  }
  box(chair, navy, 0, 0.642, 0, 0.86, 0.19, 0.836, 0.078);
  box(chair, navy, 0, 1.111, 0.365, 0.82, 0.96, 0.19, 0.087).rotation.x = 0.1;
  box(chair, 0x4a6375, 0, 1.241, 0.47, 0.67, 0.51, 0.038, 0.016);
  // Storage shelf, books, moving boxes
  const shelf = group(room, -3.58, 0, 1.65);
  for (const z of [-0.95, 0.95])
    box(shelf, wood, 0, 0.955, z, 0.72, 1.91, 0.089);
  for (const y of [0.12, 0.716, 1.31, 1.91])
    box(shelf, oak, 0, y, 0, 0.74, 0.092, 2);
  for (let i = 0; i < 21; i++) {
    const h = 0.31 + (i % 4) * 0.051;
    box(
      shelf,
      [0x246877, 0xda643c, cream, navy, 0xe3a642][i % 5],
      0,
      0.765 + Math.floor(i / 11) * 0.59 + h / 2,
      -0.78 + (i % 11) * 0.15,
      0.5,
      h,
      0.125,
      0.01,
    );
  }
  plant(shelf, 0, 1.96, 0.42, 0.72);
  for (const [x, z, s] of [
    [2.85, -2.14, 1.24],
    [3.36, -1.26, 0.77],
    [-3.31, -0.65, 0.64],
  ]) {
    box(room, 0xba8758, x, s / 2, z, s * 0.91, s, s * 0.91, 0.035);
    box(room, 0xefd099, x, s + 0.006, z, s * 0.23, 0.017, s * 0.906);
    box(room, 0xffe9c2, x, s * 0.56, z + s * 0.46, s * 0.46, s * 0.24, 0.01);
  }
  plant(room, 2.85, 1.25, -2.14, 1.07);
  // Framed mountain print on the left wall
  for (const [w, x, c] of [
    [1.84, -3.924, wood],
    [1.68, -3.87, cream],
    [1.5, -3.81, 0x78b9c2],
  ])
    box(room, c, x, 2.23, -1.26, 0.06, (1.28 * w) / 1.84, w);
  cyl(room, 0xffce6e, -3.77, 2.41, -1.61, 0.165, 0.041).rotation.z =
    Math.PI / 2;
  for (let i = 0; i < 2; i++)
    mesh(
      room,
      new T.ConeGeometry(0.47, 0.56 + i * 0.13, 4),
      i ? 0x235b60 : 0x458586,
      -3.73,
      2.01,
      -1.53 + i * 0.49,
    ).scale.x = 0.08;
  batch(room);
  // One reusable set of furnishings per unlocked finish, shared across floors.
  const textiles=new Map<number,T.Group>()
  const honors=group(scene,-1.78,2.12,-2.77)
  box(honors,ink,0,0,0,1.25,.28,.048,.024)
  const pins=tiers.slice(1).map((_,i)=>box(honors,gold,(i-4)*.125,0,.038,.076,.15,.04,.012))
  function decorate(index:number,tier:number){
    if(canvas.dataset.finish===String(index)&&canvas.dataset.tier===String(tier))return
    canvas.dataset.finish=String(index)
    canvas.dataset.tier=String(tier)
    honors.visible=tier>1
    pins.forEach((pin,i)=>pin.visible=i+1<tier)
    for(const pieces of textiles.values())pieces.visible=false
    if(!index)return
    const cached=textiles.get(index)
    if(cached){cached.visible=true;return}
    const {rug,trim}=tiers[index]
    const pieces=group(scene)
    box(pieces,rug,.02,.061,.34,4.39,.002,3.49)
    for(const side of [-1,1]){
      box(pieces,trim,.02,.063,.34+side*1.57,4.06,.001,.034)
      box(pieces,trim,.02+side*2.01,.063,.34,.034,.001,3.16)
      // Matching fabric valances and cuffed curtains clear the desk and window.
      for(let j=0;j<3;j++){
        const x=2+side*(1.42+.10*j)
        box(pieces,rug,x,2.48,-2.45,.14,1.83-j*.09,.15,.045)
        box(pieces,trim,x,1.94,-2.36,.11,.095,.035,.012)
      }
      for(const end of [-1,1]){
        const motif=group(pieces,.02+side*1.77,.064,.34+end*1.36)
        motif.rotation.y=Math.PI/4
        box(motif,trim,0,0,0,.21,.001,.21)
        box(motif,rug,0,.001,0,.105,.001,.105)
      }
    }
    box(pieces,trim,2,3.43,-2.45,3.56,.08,.13,.035)
    if(index>=4){
      for(let i=-3;i<=3;i++)
        box(pieces,trim,i*.36,.064,.34,.19,.001,.19).rotation.y=Math.PI/4
    }
    if(index>=7){
      for(const y of [.2,3.54]){
        box(pieces,trim,0,y,-2.932,8,.052,.045)
        box(pieces,trim,-3.94,y,0,.045,.052,6)
      }
    }
    batch(pieces)
    textiles.set(index,pieces)
  }
  // Keep one navigable shell. Build the selected room's trim only on first entry.
  const finishes=new Map<number,T.Group>()
  function roomStyle(index:number){
    if(canvas.dataset.room===String(index))return
    canvas.dataset.room=String(index)
    for(const finish of finishes.values())finish.visible=false
    if(index===0)return
    const cached=finishes.get(index)
    if(cached){cached.visible=true;return}
    const decor=group(scene),sky=index===2
    const accent=sky?0x34778b:0xa35c42
    box(decor,sky?0x263d5c:0x5e403c,.02,.055,.34,4.37,.004,3.47)
    for(const side of [-1,1]){
      box(decor,accent,side*2.07,.058,.34,.08,.003,3.4)
      box(decor,gold,.02,.058,.34+side*1.57,4.2,.003,.024)
    }
    if(sky){
      // Sunset and sails beyond brass-framed glazing.
      box(decor,0xffb17c,2,2.21,-2.685,3.19,2.16,.03)
      cyl(decor,0xffedb3,2.27,2.48,-2.64,.36,.025).rotation.x=Math.PI/2
      box(decor,0x408da2,2,1.65,-2.64,3.19,.98,.03)
      for(let j=0;j<14;j++)
        box(decor,j%2?0x97dfd9:0xffcd87,.63+(j*.79)%2.65,1.32+j*.055,-2.614,.24,.021,.012)
      for(const x of [1.08,2.84]){
        box(decor,navy,x,1.86,-2.59,.46,.077,.025,.02)
        box(decor,wood,x,2.1,-2.59,.02,.48,.02)
        mesh(decor,new T.ConeGeometry(.13,.37,3),cream,x+.085,2.1,-2.59)
      }
      for(const x of [.4,1.46,2.52,3.58])box(decor,gold,x,2.22,-2.55,.055,2.25,.055)
      for(const y of [1.12,3.32])box(decor,oak,2,y,-2.55,3.35,.09,.1)
    }else{
      // Slatted timber and a three-bay network cabinet above the storage shelf.
      for(let j=0;j<15;j++)box(decor,wood,-3.88,2.89,.42+.16*j,.065,1.42,.12,.018)
      for(let j=0;j<3;j++){
        const z=1.18+j*.52
        box(decor,ink,-3.77,2.85,z,.22,1.15,.49,.035)
        for(let k=0;k<5;k++){
          box(decor,navy,-3.64,2.48+.18*k,z,.044,.13,.41,.012)
          box(decor,k===4?gold:0x60f1b4,-3.61,2.48+.18*k,z+.12,.012,.05,.06)
        }
      }
    }
    batch(decor)
    finishes.set(index,decor)
  }
  const { hero, animate } = character(scene);
  const plan=group(scene)
  const lines:number[]=[]
  for(let x=-4;x<=4;x++)lines.push(x,.067,-3,x,.067,3)
  for(let z=-3;z<=3;z++)lines.push(-4,.067,z,4,.067,z)
  const grid=new T.BufferGeometry()
  grid.setAttribute("position",new T.Float32BufferAttribute(lines,3))
  plan.add(new T.LineSegments(grid,new T.LineBasicMaterial({color:0xffffdc,opacity:.56,transparent:true})))
  const tile=new T.Mesh(new T.PlaneGeometry(.94,.94),
    new T.MeshBasicMaterial({color:0x52efab,opacity:.7,transparent:true,depthWrite:false}))
  tile.rotation.x=-Math.PI/2
  plan.add(tile)
  plan.visible=false
  function manage(enabled:boolean){
    planDirty=true
    plan.visible=enabled
    tile.visible=false
  }
  function inspect(point:Point|null,free:boolean){
    planDirty=true
    tile.visible=!!point
    if(point)tile.position.set(point.x,.076,point.z)
    tile.material.color.setHex(free?0x43ffc1:0xff645e)
  }
  // Batch the decorative pieces once, then move the whole object with its footprint.
  const planter=group(scene)
  box(planter,navy,0,.16,0,1.76,.26,.68,.065)
  box(planter,gold,0,.29,0,1.78,.04,.7,.016)
  box(planter,oak,0,.35,0,1.8,.1,.72,.04)
  for(const x of [-.57,0,.57])plant(planter,x,.39,0,x===0?.72:.58)
  batch(planter)
  planter.visible=false
  const workstation=group(scene)
  box(workstation,oak,0,.79,-.17,1.88,.10,.62,.04)
  for(const x of [-.82,.82])box(workstation,navy,x,.37,-.17,.10,.75,.56,.018)
  box(workstation,wood,0,.6,-.41,1.68,.32,.06)
  box(workstation,ink,0,.98,-.36,.09,.3,.08)
  box(workstation,ink,0,1.26,-.34,.96,.54,.07,.025)
  box(workstation,navy,0,.86,.01,.56,.035,.17,.01)
  for(const x of [-.67,.67])box(workstation,gold,x,.87,-.22,.22,.055,.23,.012)
  for(let i=-4;i<=4;i++)for(let row=0;row<3;row++)
    box(workstation,0x748495,i*.057,.883,.055-row*.047,.049,.013,.036)
  oval(workstation,ink,.36,.868,.018,.057,.032,.08)
  batch(workstation)
  const swivel=group(workstation)
  cyl(swivel,ink,0,.22,0,.065,.4)
  cyl(swivel,ink,0,.055,0,.18,.06)
  box(swivel,navy,0,.46,0,.55,.1,.38,.05)
  box(swivel,0x236371,0,.71,.19,.54,.51,.09,.04)
  batch(swivel)
  // Reuse the founder's live stock texture without creating another chart or timer.
  const display=new T.Mesh(new T.PlaneGeometry(.89,.47),new T.MeshBasicMaterial({map:live}))
  display.position.set(0,1.26,-.302)
  workstation.add(display)

  const server=group(scene)
  box(server,ink,0,.60,0,.78,1.2,.76,.044)
  box(server,navy,0,1.22,0,.8,.06,.77,.022)
  for(let j=0;j<5;j++){
    const y=.18+j*.21
    box(server,navy,0,y,.39,.68,.17,.035,.012)
    box(server,ink,-.075,y,.413,.42,.055,.012)
    box(server,j===4?gold:0x52eab7,.23,y,.413,.07,.04,.014)
  }
  batch(server)

  const cabinet=group(scene)
  box(cabinet,wood,0,.50,0,.87,1,.74,.03)
  box(cabinet,oak,0,1.02,0,.93,.08,.82,.02)
  for(const y of [.21,.51,.81]){
    box(cabinet,navy,0,y,.38,.78,.265,.05,.015)
    box(cabinet,gold,0,y,.42,.24,.045,.05,.012)
  }
  for(let i=0;i<3;i++)box(cabinet,[navy,cream,0x367870][i],-.1+i*.04,1.10+i*.08,0,.48,.075,.36,.008)
  batch(cabinet)
  const furniture={planter,workstation,server,cabinet}
  const approach=new T.Mesh(new T.RingGeometry(.17,.23,24),
    new T.MeshBasicMaterial({color:0xffdc94,side:T.DoubleSide}))
  approach.rotation.x=-Math.PI/2
  plan.add(approach)
  const outline=new T.Mesh(new T.PlaneGeometry(1,1),
    new T.MeshBasicMaterial({transparent:true,opacity:.52,depthWrite:false}))
  outline.rotation.x=-Math.PI/2
  outline.visible=false
  plan.add(outline)
  let actor:ReturnType<typeof colleague>|undefined,motion:StaffMotion|undefined
  let previewing=false
  function react(signal?:Reaction){motion?.react(signal)}
  function furnish(layout:Placement[],preview?:Placement,valid=true,person:Employee|null=null){
    previewing=!!preview
    if(actor&&motion?.id!==person?.id){
      scene.remove(actor.model)
      actor.model.traverse(obj=>{
        if(obj instanceof T.Mesh){
          obj.geometry.dispose()
          if(obj.material.vertexColors)obj.material.dispose()
        }
      })
      actor=motion=undefined
      delete canvas.dataset.staff
      delete canvas.dataset.reaction
    }
    if(person){
      actor??=colleague(scene,person.id)
      motion??=new StaffMotion(person,layout,hero.position)
      motion.sync(person,layout,hero.position)
      actor.model.visible=!previewing
    }
    planDirty=true
    for(const model of Object.values(furniture))model.visible=false
    outline.visible=!!preview
    approach.visible=false
    for(const item of preview?[...layout,preview]:layout){
      const model=furniture[item.kind],b=footprint(item)
      model.visible=true
      model.position.set(b.x,item===preview ? .2 : .06,b.z)
      model.rotation.y=-Math.PI/2*item.turn
      if(item.kind==="workstation"){
        const point=chairApproach(item)
        approach.position.set(point.x,.087,point.z)
        approach.visible=true
      }
      if(item===preview){
        outline.position.set(b.x,.083,b.z)
        outline.scale.set(b.w-.04,b.d-.04,1)
        outline.material.color.setHex(valid?0x36f6a7:0xff5759)
      }
    }
  }
  const target = new T.Vector3(0, 1.84, 0);
  let low=false
  function quality(lite:boolean){
    low=lite
    renderer.shadowMap.enabled=!lite
    sun.castShadow=!lite
    bulbLight.visible=!lite
    resize()
  }
  function resize() {
    planDirty=true
    const w = innerWidth,
      h = innerHeight,
      aspect = w / h;
    renderer.setPixelRatio(Math.min(devicePixelRatio, low?1:1.65));
    renderer.setSize(w, h, false);
    const v = Math.max(h < 540 ? 9.72 : 9.37, 12.8 / aspect);
    Object.assign(camera, {
      left: (-v * aspect) / 2,
      right: (v * aspect) / 2,
      top: v / 2,
      bottom: -v / 2,
      near: 0.1,
      far: 65,
    });
    camera.position.set(7, 10.25, 14).add(target);
    camera.lookAt(target);
    camera.updateProjectionMatrix();
  }
  resize();
  addEventListener("resize", resize);
  const pos = hero.position;
  let follow=false, yaw=Math.atan(.5),zoom=1
  const aim=target.clone()
  const overhead=new T.Vector3(0,1.68,0)
  const planCamera=new T.Vector3(3.1,14,10)
  let lift=0
  function cameraStep(dt:number){
    const center=follow?new T.Vector3(pos.x,1.15,pos.z):target
    lift=T.MathUtils.damp(lift,plan.visible?1:0,8,dt)
    aim.lerp(plan.visible?overhead:center,1-Math.exp(-7*dt))
    const bars=innerHeight<=540||innerWidth<=760?130:205
    const available=Math.max(.46,1-bars/innerHeight)
    const planZoom=Math.min((camera.top-camera.bottom)*available/9.25,(camera.right-camera.left)/10.6)
    camera.zoom=plan.visible&&lift>.999?planZoom:
      T.MathUtils.damp(camera.zoom,plan.visible?planZoom:follow?1.72:zoom,8,dt)
    camera.position.set(Math.sin(yaw)*15.65,follow?7.1:10.25,Math.cos(yaw)*15.65)
    camera.position.lerp(planCamera,lift).add(aim)
    camera.lookAt(aim)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  function toggle(){follow=!follow;yaw=Math.atan(.5);zoom=1;return follow}
  function orbit(delta:number){yaw=T.MathUtils.clamp(yaw+delta,.13,1.32)}
  canvas.onwheel=e=>{e.preventDefault();if(!follow&&!plan.visible)zoom=T.MathUtils.clamp(zoom-e.deltaY*.001,.85,1.35)}
  const ray = new T.Raycaster(),
    plane = new T.Plane(new T.Vector3(0, 1, 0), 0);
  function ground(x: number, y: number) {
    ray.setFromCamera(
      new T.Vector2((2 * x) / innerWidth - 1, 1 - (2 * y) / innerHeight),
      camera,
    );
    return ray.ray.intersectPlane(plane, new T.Vector3());
  }
  const nearDesk=()=>Math.hypot(pos.x+1.45,pos.z+1.4)<1.66
  function frame(dt: number, dx: number, dz: number, upgraded: boolean,pace:number,items:Placement[],staffSeconds:number) {
    if(motion&&actor&&!previewing){
      motion.step(staffSeconds)
      actor.pose(motion)
      const d=motion.dock
      swivel.position.set(.6*(1-ease((d-.36)/.17)),0,.31+.59*ease((d-.18)/.18)-.13*motion.seated-.46*motion.roll)
      if(canvas.dataset.staff!==motion.phase)canvas.dataset.staff=motion.phase
      const reaction=motion.reaction??''
      if(canvas.dataset.reaction!==reaction)canvas.dataset.reaction=reaction
      if(staffSeconds>0)planDirty=true
    }else swivel.position.set(0,0,.31)
    // Low graphics can reuse the settled plan until a tile, feed or camera changes.
    if(low&&plan.visible&&lift>.999&&!planDirty)return nearDesk()
    planDirty=false
    const speed = (pace * dt) / Math.max(1, Math.hypot(dx, dz));
    const x = pos.x + speed * dx,
      z = pos.z + speed * dz;
    const ox = pos.x,
      oz = pos.z;
    if(visible(pos,{x,z},items)){pos.x=x;pos.z=z}
    else if(clear(x,pos.z,items))pos.x=x
    else if(clear(pos.x,z,items))pos.z=z
    const now=new Date()
    hands[0].rotation.z=-(now.getHours()+now.getMinutes()/60)*Math.PI/6
    hands[1].rotation.z=-now.getMinutes()*Math.PI/30
    hands[2].rotation.z=-now.getSeconds()*Math.PI/30
    cameraStep(dt)
    animate(dt,pos.x-ox,pos.z-oz)
    extra.visible = upgraded;
    renderer.render(scene, camera);
    return nearDesk()
  }
  function computer(x:number,y:number){
    ray.setFromCamera(new T.Vector2(2*x/innerWidth-1,1-2*y/innerHeight),camera)
    return ray.intersectObject(primary).length>0||(extra.visible&&ray.intersectObject(extra).length>0)
  }
  return { decorate,roomStyle,react,furnish,manage,inspect,quality,updateFeed,computer,pos, frame, ground, orbit, toggle, angle:()=>yaw };
}
