// "我正在探索" island, layer 4, night: after dark each hall stays where it is and turns into a piece of the night
// city, as the café does. Walls go dark, and what makes the building what it is lights up: the painting, the
// visor's lenses, the robot's eyes, the camera's lens. Neon tubes draw the outline; a pool of colour lies on the
// plinth before the door. No real lights. By day nothing of this shows but the floating cubes bobbing.
//
// One set of materials for all four buildings (copies of layer 3's, so the shared ones are never changed),
// lerped between day and night once a frame.
import * as THREE from 'three';
import { tools } from './kit.js';

const MAG = 0xff3df0, CYAN = 0x18e6ff, AQUA = 0x2fffd8, AMBER = 0xffa640, WHITE = 0xffffff;
// slot: night colour, what it glows, how strongly (more than 1 blooms)
const NIGHT = { wall: [0x262c46, MAG, .06], trim: [0x39405e], roof: [0x14403f, AQUA, .16], dark: [0x0e111d], wood: [0x2a2233], metal: [0x2b3148], card: [0x3a3140],
  glass: [0x3a2c1c, AMBER, 1.2], screen: [0x0c2a3a, CYAN, 1.7], lens: [0x0a1030, CYAN, .22], paper: [0x555a78, WHITE, .3], lit: [0x8a8fa8, WHITE, 1.5],
  popA: [0x5a2a22, 0xff8a5c, .8], popB: [0x5a4a14, 0xffd23f, .8], popC: [0x5a1c34, 0xff4f8b, .8], plinth: [0x1c2036] };
// neon the island's way: unlit, not tone-mapped, twice as bright as its colour so the night bloom picks it up
const neon = hex => { const m = new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, fog: false }); m.color.multiplyScalar(2); return m; };

// where the tubes run on each building, and the colour of the pool before its door
const TUBES = {
  'AI 影像': ({ b, V }) => { const c = (x, y) => V(x, y, 1.82 - (y - 3.66) * .07), T = .07;      // round the canvas, along the two roof ridges
    b.rod('cyan', c(-1.5, 4.68), c(1.5, 4.68), T); b.rod('cyan', c(-1.5, 2.64), c(1.5, 2.64), T); [-1.5, 1.5].forEach(x => b.rod('cyan', c(x, 2.64), c(x, 4.68), T));
    [0, -1.5].forEach(z => b.rod('mag', V(-2.1, 3.66, z), V(2.1, 3.66, z), T)); return CYAN; },
  '互動體驗': ({ b, V, ring }) => { [-1.02, 1.02].forEach(x => ring('cyan', .47, .05, x, 2.62, 1.95));   // the lenses, and the visor's outline
    [1.93, 3.27].forEach(y => b.rod('mag', V(-2.27, y, 1.84), V(2.27, y, 1.84), .07)); [-2.27, 2.27].forEach(x => b.rod('mag', V(x, 1.93, 1.84), V(x, 3.27, 1.84), .07)); return MAG; },
  '自動化腳本': ({ b, V, ring }) => { [-1, 1].forEach(x => ring('cyan', .48, .05, x, 2.52, 1.66));       // the eyes, and the edge of the top plate
    b.rod('mag', V(-2.02, 3.19, 1.62), V(2.02, 3.19, 1.62), .07); [-2.02, 2.02].forEach(x => b.rod('mag', V(x, 3.19, 1.62), V(x, 3.19, -1.62), .07)); return CYAN; },
  '影音與攝影': ({ b, V, ring }) => { ring('mag', .9, .06, 0, 2.72, 2.03, 24); ring('cyan', .62, .04, 0, 2.72, 2.4, 20);   // the lens, twice, and the line under the top plate
    b.rod('cyan', V(-1.55, 2.8, 1.54), V(2.17, 2.8, 1.54), .06); b.rod('cyan', V(2.17, 2.8, 1.54), V(2.17, 2.8, -1.1), .06); return MAG; } };

let mats = null, tube = null, poolMat = null, lead = null, time = 0;
const A = new THREE.Color(), B = new THREE.Color();
export function night(name, { kit, layers, spot }) {
  const L2 = layers[1], day = layers[2].colour, plinth = spot.original[0];
  if (!mats) { mats = {}; for (const s in NIGHT) mats[s] = (day[s] || plinth.material).clone(); tube = { cyan: neon(CYAN), mag: neon(MAG) };
    poolMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); }
  const group = new THREE.Group(); group.name = 'hall / 4 night / ' + name; group.visible = false;
  const t = tools(), hue = new THREE.Color(TUBES[name](t)); t.b.flush(group, tube, 'hall neon');
  group.traverse(o => { o.castShadow = o.receiveShadow = false; });
  // the pool: a fan of triangles, the building's colour in the middle and nothing at the rim
  { const pos = [], col = [], N = 18, rx = 1.9, rz = .95; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, c = (i + 1) / N * Math.PI * 2;
      pos.push(0, 0, 0, Math.cos(c) * rx, 0, Math.sin(c) * rz, Math.cos(a) * rx, 0, Math.sin(a) * rz); col.push(hue.r, hue.g, hue.b, 0, 0, 0, 0, 0, 0); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const pool = new THREE.Mesh(g, poolMat); pool.position.set(0, .33, 1.75); pool.name = 'hall light pool'; group.add(pool); }
  const me = { group, shownAt: state => state >= 4,
    onState(state) { const on = state >= 4; if (on) for (const [slot, m] of L2.meshes) m.material = mats[slot]; plinth.material = on ? mats.plinth : mats.plinth.userData.day || plinth.material; if (!on) L2.float.position.y = 0; },
    update(dt, n, state) {
      if (state < 4) return;
      if (!lead || lead === me) { lead = me; time += dt;                                  // the shared materials, once a frame
        for (const s in NIGHT) { const m = mats[s], [dark, glow, k = 0] = NIGHT[s]; m.color.copy(m.userData.from ||= m.color.clone()).lerp(A.setHex(dark), n);
          if (glow !== undefined) { m.emissive.setHex(glow); m.emissiveIntensity = k * n; } }
        const flick = n > .02 && !kit.reduced ? .94 + .06 * Math.sin(time * 2.1) : 1; tube.cyan.opacity = tube.mag.opacity = n * flick; poolMat.opacity = n * .4; }
      group.visible = n > .02;
      if (L2.float.children.length) L2.float.position.y = kit.reduced ? 0 : Math.sin(time * 1.3 + spot.zone) * .1;
    } };
  mats.plinth.userData.day ||= plinth.material;
  return me;
}
