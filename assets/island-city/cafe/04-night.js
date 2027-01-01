// Layer 4, lights and atmosphere (one step, because the café is small): the café after dark, warm yellow against the
// island's cyan neon, and steam over the roof cup by day and by night.
//
// Every glow belongs to a fitting that layer 2 already built: the name board, the windows, the two lanterns by the
// door and the three strings of bulbs. What their light falls on is shown three ways, cheapest first:
//   - the café's own surfaces take a faint warm tint (so it also reads on a phone, which gets no real light),
//   - soft pools of light lie on the apron and the deck (additive discs shaded by vertex colour, no texture),
//   - one real point light in front of the shop, when the page hands one over (desktop only; it exists from the
//     start so that turning it on never makes the page recompile its shaders).
// Earlier files are not edited: at state 4 the meshes of layer 2 get night-capable copies of layer 3's materials.
import * as THREE from 'three';

const WARM = 0xffc76b, BULB = 0xffd27a;
// glow at full night, by slot of layer 2: [colour, strength]; fittings first, then the surfaces they light
const GLOW = {
  signFace: [0xffe0a0, 1.7], bulb: [BULB, 3], lamp: [BULB, 2.6], glass: [WARM, 1.35],
  wall: [WARM, .2], trim: [WARM, .16], awningA: [WARM, .16], awningB: [WARM, .1], deck: [WARM, .22], wood: [WARM, .14],
  paving: [WARM, .18], door: [WARM, .14], cup: [WARM, .14], chair: [WARM, .1], pot: [WARM, .08], plant: [WARM, .06],
};
const FITTING = { signFace: 1, bulb: 1, lamp: 1, glass: 1 };

export function night(props, colour, { light = null, reduced = false } = {}) {
  const group = new THREE.Group(); group.name = 'cafe / 4 lights and steam';

  /* ---- night-capable materials ---- */
  const mats = {}, lit = [];
  for (const slot in props.meshes) {
    const base = colour[slot] || props.clay[slot], g = GLOW[slot];
    if (!g) { mats[slot] = base; continue; }
    const m = mats[slot] = base.clone(); m.emissive.set(g[0]); m.emissiveIntensity = 0;
    if (slot === 'signFace') m.emissiveMap = m.map;            // only the lettering shines
    lit.push({ m, k: g[1], fitting: !!FITTING[slot], bulb: slot === 'bulb' });
  }

  /* ---- pools of light on the ground ---- */
  const poolGeos = [];
  function pool(x, y, z, rx, rz, s) {
    const g = new THREE.CircleGeometry(1, 20).toNonIndexed(), n = g.attributes.position.count, c = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const p = g.attributes.position, v = Math.hypot(p.getX(i), p.getY(i)) < .01 ? s : 0; c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = v; }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.deleteAttribute('normal'); g.deleteAttribute('uv');
    g.rotateX(-Math.PI / 2); g.scale(rx, 1, rz); g.translate(x, y, z); poolGeos.push(g);
  }
  pool(-1.3, .08, 1.7, 2.2, .8, 1);       // before the door and the counter
  pool(1.9, .08, 1.75, 1.3, .6, .7);      // before the terrace
  pool(1.8, .14, -.1, 1.45, 1.5, 1);      // on the deck, under the bulbs
  const pos = [], col = []; poolGeos.forEach(g => { pos.push(...g.attributes.position.array); col.push(...g.attributes.color.array); g.dispose(); });
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); pg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const poolMat = new THREE.MeshBasicMaterial({ color: WARM, vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const pools = new THREE.Mesh(pg, poolMat); pools.name = 'cafe light pools'; pools.visible = false; group.add(pools);

  /* ---- the one real light: the sum of the fittings, hung out in front of the shop and well clear of every surface,
     so nothing close to it burns out; it also spills a little warm light on to the road ---- */
  if (light) { light.color.set(0xffc98a); light.distance = 10; light.decay = 1.6; light.intensity = 0; light.castShadow = false; light.position.set(.4, 3.1, 3.3); group.add(light); }

  /* ---- steam over the roof cup: a few low-poly puffs that rise, swell and thin out ---- */
  const N = 5, steamMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: WARM, emissiveIntensity: 0, transparent: true, opacity: .5, depthWrite: false, flatShading: true, roughness: 1 });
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
    group, mats, triangles: N * 20 + poolGeos.length * 20, shownAt: (layer, state) => state >= 4,
    onState(state) { if (state >= 4) for (const slot in props.meshes) props.meshes[slot].material = mats[slot]; shown = -1; if (light && state < 4) light.intensity = 0; },
    update(dt, n, state) {
      if (state < 4) return;
      if (!reduced) { time += Math.min(dt, .1); puff(); }
      const breath = reduced ? 1 : .93 + .07 * Math.sin(time * 2.1);          // the bulbs breathe a little
      if (Math.abs(n - shown) > .002 || (n > .02 && !reduced)) {
        shown = n; const soft = light ? .55 : 1;                               // with a real light the painted-on light can be fainter
        for (const { m, k, fitting, bulb } of lit) m.emissiveIntensity = k * n * (fitting ? 1 : soft) * (bulb ? breath : 1);
        poolMat.opacity = n * .5 * soft; pools.visible = n > .02;
        steamMat.emissiveIntensity = n * .3;
        if (light) light.intensity = n * 8;
      }
    },
  };
}
