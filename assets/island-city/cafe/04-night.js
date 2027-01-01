// Layer 4, lights and atmosphere (one step, because the café is small): the café after dark, as a shop of the night
// city, and steam over the roof cup by day and by night.
//
// By day nothing changes but the steam. As night falls the café goes the way the rest of the island goes: walls, roof
// and timber turn dark and neon takes over. The name board lights up in magenta and aqua, tubes run along the roof
// edge, the awning, the counter, the shop's foot and the pergola, a ring circles the roof cup, a vertical sign grows
// out of the pergola corner, and the bulbs over the terrace turn cyan. The windows stay amber: someone is in.
// What the neon falls on is shown three ways, cheapest first:
//   - the café's own surfaces give off a faint tint (all a phone gets), and its planting dims,
//   - pools of colour lie on the apron and the deck (additive discs shaded by vertex colour, no texture),
//   - one real point light in front of the shop, when the page hands one over (desktop only; it exists from the
//     start so that turning it on never makes the page recompile its shaders).
// Earlier files are not edited: at state 4 the meshes of layer 2 get night-capable copies of layer 3's materials.
import * as THREE from 'three';
import { builder } from './build.js';

const MAG = 0xff3df0, CYAN = 0x18e6ff, AQUA = 0x2fffd8, AMBER = 0xffa640, FONT = "'Microsoft JhengHei','PingFang TC','Noto Sans TC',sans-serif";
// by slot of layer 2: [colour at night, what it gives off, how strongly]; under .1 it is only the tint of a lit surface
const NIGHT = {
  wall: [0x262c46, MAG, .07], trim: [0x171b2d, MAG, .05], roof: [0x0e111d], awningA: [0x1b2034, MAG, .06], awningB: [0x471644, MAG, .16],
  glass: [0x1c1420, AMBER, 1.2], door: [0x15171f, MAG, .05], wood: [0x1d2031, CYAN, .05], deck: [0x191c2d, CYAN, .08], metal: [0x0a0b10],
  chair: [0x12343a, CYAN, .08], cup: [0x33213d, MAG, .16], coffee: [0x2a1a14, AMBER, .9], signBody: [0x07080d], signFace: [0x23252e, 0xffffff, 2.6],
  board: [0x07080d], pot: [0x2b1922], plant: [0x14393a], paving: [0x1b1d2f, MAG, .07], lamp: [0x2a1030, MAG, 2.6], bulb: [0x0e2a30, CYAN, 2.8],
};
const texture = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };

// the day board's own lettering re-coloured as neon, pixel for pixel, so the two stay in register
function neonBoard(day) {
  const w = day.width, h = day.height, [c, x] = canvas(w, h); x.drawImage(day, 0, 0);
  const im = x.getImageData(0, 0, w, h), d = im.data;
  for (let i = 0, p = 0; i < d.length; i += 4, p++) {
    const px = p % w, py = (p / w) | 0, a = Math.min(1, Math.max(0, (Math.max(d[i], d[i + 1], d[i + 2]) - 120) / 80));
    const col = px < 26 || px > w - 26 || py < 26 || py > h - 26 ? [24, 230, 255] : py < h * .71 ? [255, 61, 240] : [47, 255, 216];
    d[i] = col[0] * a; d[i + 1] = col[1] * a; d[i + 2] = col[2] * a; d[i + 3] = 255;
  }
  x.putImageData(im, 0, 0); return texture(c);
}
function sideSign() {
  const [c, x] = canvas(160, 480); x.fillStyle = '#05060a'; x.fillRect(0, 0, 160, 480);
  x.strokeStyle = '#ff3df0'; x.lineWidth = 7; x.strokeRect(10, 10, 140, 460);
  x.fillStyle = '#2fffd8'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 112px ' + FONT;
  ['咖', '啡', '廳'].forEach((ch, i) => x.fillText(ch, 80, 94 + i * 148)); return texture(c);
}
// neon the island's way: unlit, not tone-mapped, twice as bright as its colour so the night bloom picks it up
const neon = o => { const m = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, toneMapped: false, fog: false, ...o }); m.color.multiplyScalar(2); return m; };

export function night(props, colour, { light = null, reduced = false } = {}, planting = null) {
  const group = new THREE.Group(); group.name = 'cafe / 4 night city and steam';

  /* ---- night-capable materials: each slot fades from its day colour to its night colour and starts to glow ---- */
  const mats = {}, lit = [];
  for (const slot in props.meshes) {
    const base = colour[slot] || props.clay[slot], N = NIGHT[slot];
    if (!N) { mats[slot] = base; continue; }
    const m = mats[slot] = base.clone(); m.emissive.set(N[1] || 0); m.emissiveIntensity = 0;
    if (slot === 'signFace') m.emissiveMap = neonBoard(m.map.image);
    lit.push({ m, day: base.color.clone(), dark: new THREE.Color(N[0]), k: N[2] || 0, bulb: slot === 'bulb' });
  }

  // layer 3's own pieces (hedge, bushes, flowers, door mat) wear the island's shared materials: they get dimmer copies
  const dim = []; if (planting) planting.traverse(o => { if (o.isMesh) { const m = o.material.clone(); dim.push({ o, was: o.material, m, day: m.color.clone() }); } });

  /* ---- neon tubes, and the ring round the roof cup ---- */
  const b = builder();
  b.box('cyan', 4.06, .06, .05, -1.3, 2.82, 1.33); for (const x of [-3.33, .73]) b.box('cyan', .05, .06, 3.2, x, 2.82, -.3);   // roof edge
  b.box('cyan', 3.8, .04, .04, -1.3, .18, 1.23);                               // foot of the shop front
  b.box('cyan', 2.72, .04, .04, 1.8, 2.49, 1.16);                              // pergola beam
  b.put('cyan', new THREE.TorusGeometry(.78, .028, 4, 20), -.1, 3.2, .5, Math.PI / 2);
  b.box('mag', 3.3, .04, .04, -1.3, 1.81, 2.03);                               // under the awning's front edge
  b.box('mag', 1.9, .04, .04, -.5, .86, 1.58);                                 // under the counter
  const tube = { cyan: neon({ color: CYAN }), mag: neon({ color: MAG }) }, tubes = b.flush(group, tube, 'cafe neon');
  for (const s in tubes.meshes) tubes.meshes[s].castShadow = tubes.meshes[s].receiveShadow = false;

  /* ---- the vertical sign: only at night, it grows up out of the pergola's front corner ---- */
  const sign = new THREE.Group(); sign.position.set(2.86, 2.56, 1.1); sign.visible = false; group.add(sign);
  const face = neon({ map: sideSign() }), plate = new THREE.PlaneGeometry(.56, 1.68);
  const body = new THREE.Mesh(new THREE.BoxGeometry(.64, 1.76, .1), mats.signBody); body.position.y = .88; sign.add(body);
  for (const s of [1, -1]) { const f = new THREE.Mesh(plate, face); f.position.set(0, .88, .056 * s); if (s < 0) f.rotation.y = Math.PI; sign.add(f); }

  /* ---- pools of colour on the ground: magenta before the shop, cyan under the terrace bulbs ---- */
  const pos = [], col = [];
  function pool(x, y, z, rx, rz, hex, s) {
    const g = new THREE.CircleGeometry(1, 20).toNonIndexed(), p = g.attributes.position, c = new THREE.Color(hex).multiplyScalar(s);
    g.rotateX(-Math.PI / 2); g.scale(rx, 1, rz); g.translate(x, y, z);
    for (let i = 0; i < p.count; i++) { const mid = i % 3 === 2; pos.push(p.getX(i), p.getY(i), p.getZ(i)); col.push(mid ? c.r : 0, mid ? c.g : 0, mid ? c.b : 0); }
    g.dispose();
  }
  pool(-1.3, .08, 1.7, 2.2, .8, MAG, 1); pool(1.9, .08, 1.75, 1.3, .6, CYAN, .6); pool(1.8, .14, -.1, 1.45, 1.5, CYAN, .8);
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); pg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const poolMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const pools = new THREE.Mesh(pg, poolMat); pools.name = 'cafe light pools'; pools.visible = false; group.add(pools);

  /* ---- the one real light: the sum of the neon, hung out in front of the shop and well clear of every surface, so
     nothing close to it burns out; it spills a little magenta on to the road ---- */
  if (light) { light.color.set(0xff5fd8); light.distance = 10; light.decay = 1.6; light.intensity = 0; light.castShadow = false; light.position.set(.4, 3.1, 3.3); group.add(light); }

  /* ---- steam over the roof cup: a few low-poly puffs that rise, swell and thin out ---- */
  const N = 5, steamMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: CYAN, emissiveIntensity: 0, transparent: true, opacity: .5, depthWrite: false, flatShading: true, roughness: 1 });
  const steam = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), steamMat, N); steam.name = 'cafe steam'; steam.frustumCulled = false; group.add(steam);
  const M = new THREE.Matrix4(), Pv = new THREE.Vector3(), Qv = new THREE.Quaternion(), Sv = new THREE.Vector3(), Ev = new THREE.Euler();
  const ease = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  let time = 3.1;
  function puff() {
    for (let i = 0; i < N; i++) {
      const t = ((time * .14 + i / N + Math.sin(i * 7.3) * .06) % 1 + 1) % 1, s = (.09 + .24 * t) * (.8 + .4 * Math.abs(Math.sin(i * 3.7))) * ease(0, .14, t) * (1 - ease(.5, 1, t));
      Pv.set(-.1 + Math.sin(t * 5 + i * 2.1) * .2 * t + .4 * t * t, 4 + t * 1.6, .5 + Math.cos(t * 4 + i * 1.3) * .16 * t);
      M.compose(Pv, Qv.setFromEuler(Ev.set(t * 2 + i, t * 3 + i * 2, 0)), Sv.set(s, s * 1.15, s)); steam.setMatrixAt(i, M);
    }
    steam.instanceMatrix.needsUpdate = true;
  }
  puff();

  let shown = -1;
  return {
    group, mats, triangles: tubes.triangles + 16 + 60 + N * 20, shownAt: (layer, state) => state >= 4,
    onState(state) { if (state >= 4) for (const slot in props.meshes) props.meshes[slot].material = mats[slot]; for (const e of dim) e.o.material = state >= 4 ? e.m : e.was; shown = -1; if (light && state < 4) light.intensity = 0; },
    update(dt, n, state) {
      if (state < 4) return;
      if (!reduced) { time += Math.min(dt, .1); puff(); }
      const live = n > .02 && !reduced, flick = live ? .94 + .06 * Math.sin(time * 2.1) : 1;       // the neon is never quite steady
      if (Math.abs(n - shown) < .002 && !live) return;
      shown = n; const soft = light ? .5 : 1;                                   // with a real light the painted-on tint can be fainter
      for (const { m, day, dark, k, bulb } of lit) { m.color.copy(day).lerp(dark, n); m.emissiveIntensity = k * n * (k < .1 ? soft : 1) * (bulb ? flick : 1); }
      for (const e of dim) e.m.color.copy(e.day).multiplyScalar(1 - .68 * n);
      const dark = n > .02; tube.cyan.opacity = n * flick; tube.mag.opacity = face.opacity = n;
      for (const t in tubes.meshes) tubes.meshes[t].visible = dark;
      sign.visible = dark; sign.scale.set(1, Math.max(.01, ease(.05, .9, n)), 1);
      poolMat.opacity = n * .45 * soft; pools.visible = dark;
      steamMat.emissiveIntensity = n * .45;
      if (light) light.intensity = n * 9;
    },
  };
}
