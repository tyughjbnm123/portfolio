// Shared by the islands' colour and night layers (layers 3 and 4), from the second island on. The first island's
// own layer files carry their copy of this and are not edited.
import * as THREE from 'three';
import { tools } from './kit.js';

export const MAG = 0xff3df0, CYAN = 0x18e6ff, AMBER = 0xffa640, WHITE = 0xffffff;

// Layer 3 for an island: every slot of layer 2 takes one of the island's own materials (shared instances from
// island.html's mat(), never changed here). Roofs, and whatever else is in the roof slot, keep the island's colour.
export function finishFor() {
  let colour = null;
  return (name, { kit, layers, spot }) => { const { mat, W, CREAM, WOOD, C3 } = kit, L2 = layers[1];
    const c = colour ||= { wall: mat(W), trim: mat(CREAM), roof: mat(C3[spot.key]), dark: mat(0x2c3238), wood: mat(WOOD), metal: mat(0x9aa3ab, { roughness: .6 }),
      glass: mat(0xcfdade, { roughness: .4 }), screen: mat(0xa9d3dc, { roughness: .35 }), lens: mat(0x24364f, { roughness: .3 }),
      paper: mat(0xfbf8f0), card: mat(0xcfa877), lit: mat(0xffffff), popA: mat(C3.about), popB: mat(C3.tools), popC: mat(C3.games) };
    return { colour: c, onState(state) { for (const [slot, m] of L2.meshes) m.material = state >= 3 ? c[slot] : L2.clay[slot]; } }; };
}

// slot: night colour, what it glows, how strongly (more than 1 blooms). The roof is each island's own.
const NIGHT = { wall: [0x262c46, MAG, .06], trim: [0x39405e], dark: [0x0e111d], wood: [0x2a2233], metal: [0x2b3148], card: [0x3a3140],
  glass: [0x3a2c1c, AMBER, 1.2], screen: [0x0c2a3a, CYAN, 1.7], lens: [0x0a1030, CYAN, .22], paper: [0x555a78, WHITE, .3], lit: [0x8a8fa8, WHITE, 1.5],
  popA: [0x5a2a22, 0xff8a5c, .8], popB: [0x5a4a14, 0xffd23f, .8], popC: [0x5a1c34, 0xff4f8b, .8], plinth: [0x1c2036] };
// neon the island's way: unlit, not tone-mapped, twice as bright as its colour so the night bloom picks it up
const neon = hex => { const m = new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, fog: false }); m.color.multiplyScalar(2); return m; };

// Layer 4 for an island: after dark each hall stays where it is and turns into a piece of the night city. Walls go
// dark, what makes the building what it is lights up, neon tubes draw its outline (TUBES[name] places them and
// returns the colour of the pool of light before the door). No real lights. One set of materials for the whole
// island (copies of layer 3's, so the shared ones are never changed), lerped between day and night once a frame.
export function nightFor({ roof, TUBES }) {
  const table = { ...NIGHT, roof }, A = new THREE.Color(); let mats = null, tube = null, poolMat = null, lead = null, time = 0;
  return (name, { kit, layers, spot }) => {
    const L2 = layers[1], day = layers[2].colour, plinth = spot.original[0];
    if (!mats) { mats = {}; for (const s in table) mats[s] = (day[s] || plinth.material).clone(); tube = { cyan: neon(CYAN), mag: neon(MAG) };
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
          for (const s in table) { const m = mats[s], [dark, glow, k = 0] = table[s]; m.color.copy(m.userData.from ||= m.color.clone()).lerp(A.setHex(dark), n);
            if (glow !== undefined) { m.emissive.setHex(glow); m.emissiveIntensity = k * n; } }
          const flick = n > .02 && !kit.reduced ? .94 + .06 * Math.sin(time * 2.1) : 1; tube.cyan.opacity = tube.mag.opacity = n * flick; poolMat.opacity = n * .4; }
        group.visible = n > .02;
        if (L2.float.children.length) L2.float.position.y = kit.reduced ? 0 : Math.sin(time * 1.3 + spot.zone) * .1;
      } };
    mats.plinth.userData.day ||= plinth.material;
    return me;
  };
}
