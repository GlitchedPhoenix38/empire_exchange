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
  const hero = group(scene, 0.7, 0, 0.5);
  const body = group(hero),
    skin = 0xbf7146,
    hair = 0x38201d;
  const legs = [],
    arms = [];
  for (const i of [-1, 1]) {
    const leg = group(body, i * 0.146, 0.85, 0);
    legs.push(leg);
    box(leg, 0x292d40, 0, -0.35, 0, 0.244, 0.75, 0.28, 0.08);
    box(leg, 0xfff7e7, 0, -0.736, 0.062, 0.26, 0.19, 0.418, 0.075);
    box(leg, 0xbac4cc, 0, -0.81, 0.06, 0.265, 0.057, 0.425, 0.023);
    const arm = group(body, i * 0.352, 1.36, 0);
    arms.push(arm);
    arm.rotation.z = i * 0.14;
    box(arm, navy, 0, -0.234, 0, 0.19, 0.59, 0.24, 0.087);
    oval(arm, skin, 0, -0.557, 0.02, 0.091, 0.134, 0.099);
    oval(body, skin, i * 0.377, 1.81, 0, 0.076, 0.119, 0.084);
  }
  box(body, navy, 0, 1.126, 0, 0.638, 0.68, 0.38, 0.109);
  box(body, cream, 0, 1.134, 0.193, 0.18, 0.617, 0.023, 0.01);
  cyl(body, skin, 0, 1.488, 0, 0.129, 0.2);
  box(body, skin, 0, 1.844, 0, 0.738, 0.736, 0.662, 0.212);
  oval(body, hair, 0, 2.096, -0.075, 0.439, 0.275, 0.4);
  oval(body, hair, 0, 1.94, -0.216, 0.384, 0.302, 0.211);
  for (let i = 0; i < 5; i++)
    oval(
      body,
      i % 2 ? 0x4c2921 : hair,
      -0.27 + i * 0.124,
      2.14 + i * 0.023,
      0.161,
      0.154,
      0.123,
      0.254,
    ).rotation.z = -0.54;
  for (const i of [-1, 1]) {
    oval(body, 0xfff5e5, i * 0.155, 1.852, 0.325, 0.076, 0.091, 0.022);
    oval(body, 0x291d21, i * 0.155, 1.85, 0.344, 0.052, 0.069, 0.016);
    oval(body, 0xffffff, i * 0.155 - 0.013, 1.88, 0.361, 0.014, 0.014, 0.007);
    box(
      body,
      hair,
      i * 0.158,
      1.982,
      0.321,
      0.161,
      0.042,
      0.032,
      0.014,
    ).rotation.z = i * 0.09;
  }
  oval(body, 0xcf8058, 0, 1.761, 0.339, 0.046, 0.045, 0.043);
  const smile = mesh(
    body,
    new T.TorusGeometry(0.085, 0.01, 5, 14, 1.85),
    0x633321,
    0,
    1.72,
    0.329,
  );
  smile.rotation.z = 3.79;
  hero.rotation.y = 0.36;
  return { hero, body, legs, arms };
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
  for (const a of [-1, 0.72])
    box(
      room,
      ink,
      -1.76 + 0.117 * Math.sin(a),
      2.965 + 0.117 * Math.cos(a),
      -2.73,
      0.028,
      0.245,
      0.028,
    ).rotation.z = -a;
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
    for (let i = 0; i < 5; i++)
      box(m, 0x335269, 0, 0.35 + i * 0.136, 0.071, 1.31, 0.008, 0.006);
    for (let i = 0; i < 18; i++) {
      const c = i % 4 === 2 ? 0xf96b65 : 0x39e6a2,
        y = 0.37 + i * 0.028 + Math.sin(i * 1.3) * 0.07;
      box(m, c, -0.602 + i * 0.07, y, 0.08, 0.044, 0.085, 0.007);
      box(m, c, -0.602 + i * 0.07, y, 0.08, 0.009, 0.19, 0.007);
    }
    return m;
  }
  screen(room, -1.83, -2.3, 1);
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
  const { hero, body, legs, arms } = character(scene);
  const target = new T.Vector3(0, 1.84, 0);
  function resize() {
    const w = innerWidth,
      h = innerHeight,
      aspect = w / h;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65));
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
  let stride = 0;
  const pos = hero.position;
  function clear(x: number, z: number) {
    return (
      Math.abs(x) < 3.63 &&
      Math.abs(z) < 2.69 &&
      !(x < 0.41 && z < -1.08) &&
      !(x < -2.9 && z > 0.34) &&
      !(x < -2.7 && z < 0.03) &&
      !(x > 1.96 && z < -0.65) &&
      Math.hypot(x + 2.45, z + 0.6) > 0.79
    );
  }
  const ray = new T.Raycaster(),
    plane = new T.Plane(new T.Vector3(0, 1, 0), 0);
  function ground(x: number, y: number) {
    ray.setFromCamera(
      new T.Vector2((2 * x) / innerWidth - 1, 1 - (2 * y) / innerHeight),
      camera,
    );
    return ray.ray.intersectPlane(plane, new T.Vector3());
  }
  function frame(dt: number, dx: number, dz: number, upgraded: boolean) {
    const speed = (3.4 * dt) / Math.max(1, Math.hypot(dx, dz));
    const x = pos.x + speed * dx,
      z = pos.z + speed * dz;
    const ox = pos.x,
      oz = pos.z;
    if (clear(x, pos.z)) pos.x = x;
    if (clear(pos.x, z)) pos.z = z;
    const travel = Math.hypot(pos.x - ox, pos.z - oz);
    if (travel > 0) {
      const diff = Math.atan2(dx, dz) - hero.rotation.y;
      hero.rotation.y +=
        Math.atan2(Math.sin(diff), Math.cos(diff)) * Math.min(dt * 16, 1);
      stride += travel * 4.4;
    }
    const swing = travel > 0 ? Math.sin(stride) * 0.51 : 0;
    for (let i = 0; i < 2; i++) {
      legs[i].rotation.x = swing * (i === 0 ? 1 : -1);
      arms[i].rotation.x = -legs[i].rotation.x * 0.8;
    }
    body.position.y = 0.045 + Math.abs(swing) * 0.12;
    extra.visible = upgraded;
    renderer.render(scene, camera);
    return Math.hypot(pos.x + 1.45, pos.z + 1.4) < 1.66;
  }
  return { pos, frame, ground };
}
