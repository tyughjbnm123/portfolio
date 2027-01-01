// Layer 2, props: the real shapes stand in for the grey boxes of layer 1, on the same footprint. Everything is still
// clay-coloured; colour comes with layer 3, which swaps the material of each slot without touching this file.
//
// Every piece goes into a named slot (wall, trim, glass, awningA ...). All the pieces of one slot are merged into a
// single mesh, so the whole café is about twenty meshes however many pieces it has. Shapes are low-poly and
// flat-shaded like the rest of the island. Coplanar faces are kept at least .02 apart so nothing flickers from afar.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// clay tones for this layer, by slot
const TONE = { light: 0xdedbd4, mid: 0xbab7af, leaf: 0xa2a69b, dark: 0x8b8a85, deep: 0x52575d };
const CLAY = {
  wall: 'light', cup: 'light', awningA: 'light', signFace: 'light', paving: 'light', lamp: 'light', bulb: 'light',
  trim: 'mid', roof: 'mid', awningB: 'mid', deck: 'mid', pot: 'mid', wood: 'mid', plant: 'leaf',
  metal: 'dark', door: 'dark', board: 'dark', signBody: 'dark', chair: 'dark', glass: 'deep', coffee: 'deep',
};

export function props() {
  const group = new THREE.Group(); group.name = 'cafe / 2 props';
  const bins = new Map(), stack = [new THREE.Matrix4()];
  const P = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), ONE = new THREE.Vector3(1, 1, 1), Z = new THREE.Vector3(0, 0, 1);
  const xf = (x, y, z, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), ONE);
  const top = () => stack[stack.length - 1];
  function putM(slot, geo, m) {
    const g = geo.index ? geo.toNonIndexed() : geo; if (g !== geo) geo.dispose();
    g.applyMatrix4(top().clone().multiply(m));
    if (!bins.has(slot)) bins.set(slot, []); bins.get(slot).push(g);
  }
  const put = (slot, geo, x, y, z, rx, ry, rz) => putM(slot, geo, xf(x, y, z, rx, ry, rz));
  const within = (x, y, z, ry, fn) => { stack.push(top().clone().multiply(xf(x, y, z, 0, ry, 0))); fn(); stack.pop(); };
  const box = (slot, w, h, d, x, y, z, rx, ry, rz) => put(slot, new THREE.BoxGeometry(w, h, d), x, y, z, rx, ry, rz);
  const cyl = (slot, rt, rb, h, seg, x, y, z, rx, ry, rz) => put(slot, new THREE.CylinderGeometry(rt, rb, h, seg), x, y, z, rx, ry, rz);
  const blob = (slot, r, x, y, z, sy = 1) => { const g = new THREE.IcosahedronGeometry(r, 0); g.scale(1, sy, 1); put(slot, g, x, y, z, 0, x * 2.1 + z); };
  // a thin square rod from a to b
  function rod(slot, a, b, t) { const d = new THREE.Vector3().subVectors(b, a), len = d.length(); putM(slot, new THREE.BoxGeometry(t, t, len), new THREE.Matrix4().compose(P.addVectors(a, b).multiplyScalar(.5), Q.setFromUnitVectors(Z, d.normalize()), ONE)); }

  /* ---- the shop: x -3.1 .. .5, z -1.7 .. 1.1, eaves at 2.6 ---- */
  box('trim', 3.8, .16, 3, -1.3, .08, -.3);                        // plinth
  box('wall', 3.6, 2.44, 2.8, -1.3, 1.38, -.3);
  box('trim', 3.84, .14, 3.04, -1.3, 2.67, -.3);                   // cornice
  box('roof', 4, .16, 3.2, -1.3, 2.82, -.3);
  box('roof', 3.6, .1, 2.8, -1.3, 2.95, -.3);                      // roof top is at y 3
  cyl('metal', .15, .15, .6, 8, -2.6, 3.3, -1.3); put('metal', new THREE.ConeGeometry(.27, .18, 8), -2.6, 3.69, -1.3);   // flue
  cyl('metal', .05, .05, 2.5, 6, -3.17, 1.4, -1.6);                // drainpipe
  box('trim', .08, .84, 1.04, -3.12, 1.62, -.3); box('glass', .06, .7, .9, -3.15, 1.62, -.3);      // window in the left wall
  box('trim', .08, 1.04, 1.34, .52, 1.5, -.3); box('glass', .06, .9, 1.2, .55, 1.5, -.3);          // window on to the terrace
  box('trim', .04, .9, .05, .59, 1.5, -.3); box('trim', .04, .05, 1.2, .59, 1.5, -.3);
  box('door', .8, 1.6, .1, -2.1, .96, -1.72); box('trim', .96, .09, .14, -2.1, 1.8, -1.72);       // staff door at the back
  box('metal', .7, .45, .28, -.5, 1.9, -1.84);                     // air-conditioning unit on the back wall
  box('wood', .5, .5, .5, -3.5, .25, -1); box('wood', .46, .46, .46, -3.52, .23, -.42, 0, .35); box('wood', .4, .4, .4, -3.5, .7, -.95, 0, .2);   // crates by the side wall

  /* ---- shopfront (the wall face is at z 1.1) ---- */
  // door, 0.9 wide, on a step
  for (const x of [-2.695, -1.705]) box('trim', .09, 1.84, .2, x, 1.08, 1.1);
  box('trim', 1.08, .09, .2, -2.2, 2.045, 1.1);
  box('door', .9, 1.84, .08, -2.2, 1.08, 1.1);
  box('glass', .56, .8, .06, -2.2, 1.42, 1.13);
  box('metal', .05, .24, .05, -1.86, .98, 1.17);
  box('trim', 1.1, .1, .3, -2.2, .11, 1.33);
  // serving window, 1.6 wide, with a counter shelf
  for (const x of [-1.345, .345]) box('trim', .09, 1.23, .2, x, 1.475, 1.1);
  box('trim', 1.78, .09, .2, -.5, 2.045, 1.1);
  box('glass', 1.6, 1.05, .1, -.5, 1.475, 1.1);
  box('trim', .05, 1.05, .16, -.5, 1.475, 1.1);
  box('trim', 1.78, .72, .12, -.5, .52, 1.1);
  box('wood', 1.9, .08, .46, -.5, .91, 1.33);
  for (const x of [-1.25, .25]) box('wood', .06, .26, .3, x, .74, 1.31);
  cyl('cup', .07, .055, .11, 8, -1.05, 1.005, 1.38); cyl('cup', .07, .055, .11, 8, -.86, 1.005, 1.45);
  cyl('cup', .17, .17, .03, 10, -.05, .965, 1.38); put('glass', new THREE.SphereGeometry(.15, 8, 3, 0, Math.PI * 2, 0, Math.PI / 2), -.05, .98, 1.38);   // cake under a dome
  // a lantern either side of the door
  for (const x of [-2.92, -1.525]) { box('metal', .04, .04, .14, x, 1.85, 1.17); box('lamp', .13, .2, .13, x, 1.74, 1.25); box('metal', .16, .03, .16, x, 1.855, 1.25); }
  // striped awning over door and window, 3.3 wide, dropping from 2.32 at the wall to 2 at its front edge
  box('metal', 3.3, .05, .06, -1.3, 2.34, 1.13);
  for (let i = 0; i < 8; i++) { const w = 3.3 / 8, x = -2.95 + w * (i + .5), s = i % 2 ? 'awningB' : 'awningA'; box(s, w, .05, .96, x, 2.16, 1.55, .34); box(s, w, .17, .04, x, 1.915, 2); }
  for (const x of [-2.93, .33]) box('metal', .035, .035, .93, x, 2.105, 1.55, .34);

  /* ---- on the roof: the name board along the front edge, and a big cup at the corner ---- */
  box('signBody', 2.3, .72, .1, -1.85, 3.48, 1);
  for (const y of [3.12, 3.84]) box('trim', 2.38, .07, .14, -1.85, y, 1);
  for (const x of [-3.005, -.695]) box('trim', .07, .79, .14, x, 3.48, 1);
  put('signFace', new THREE.PlaneGeometry(2.16, .58), -1.85, 3.48, 1.075);                     // lettering goes here in layer 3
  put('signFace', new THREE.PlaneGeometry(2.16, .58), -1.85, 3.48, .925, 0, Math.PI);
  for (const x of [-2.7, -1]) { box('metal', .08, .12, .08, x, 3.04, 1); box('metal', .05, .78, .05, x, 3.3, .7, .69); }
  cyl('metal', .3, .34, .12, 10, -.1, 3.06, .5);
  cyl('cup', .72, .5, .1, 12, -.1, 3.17, .5);                      // saucer
  cyl('cup', .5, .36, .72, 12, -.1, 3.58, .5);                     // cup
  put('cup', new THREE.TorusGeometry(.49, .04, 5, 12), -.1, 3.94, .5, Math.PI / 2);
  cyl('coffee', .45, .45, .06, 12, -.1, 3.94, .5);
  put('cup', new THREE.TorusGeometry(.22, .06, 5, 8, Math.PI), .31, 3.58, .5, 0, 0, -Math.PI / 2);   // handle, towards the terrace
  // a round blade sign on the street corner of the shop
  box('metal', .55, .04, .04, -3.35, 2.3, 1); box('metal', .02, .1, .02, -3.42, 2.26, 1);
  cyl('signBody', .26, .26, .06, 12, -3.42, 1.98, 1, Math.PI / 2);

  /* ---- the terrace beside the shop: x .5 .. 3.1, z -1.5 .. 1.3, a plank deck under a pergola ---- */
  for (let k = 0; k < 7; k++) box('deck', 2.6, .12, .38, 1.8, .06, -1.3 + k * .4);
  for (const x of [.72, 2.88]) for (const z of [-1.28, 1.08]) { box('wood', .14, 2.32, .14, x, 1.28, z); box('trim', .22, .1, .22, x, .17, z); }
  for (const z of [-1.28, 1.08]) {
    box('wood', 2.72, .14, .12, 1.8, 2.49, z);
    box('wood', .06, .46, .06, .92, 2.25, z, 0, 0, -Math.PI / 4); box('wood', .06, .46, .06, 2.68, 2.25, z, 0, 0, Math.PI / 4);   // knee braces
  }
  for (const x of [.72, 1.26, 1.8, 2.34, 2.88]) box('wood', .09, .1, 2.9, x, 2.61, -.1);
  for (const z of [-1.2, -.76, -.32, .12, .56, 1]) box('wood', 2.5, .03, .08, 1.8, 2.675, z);
  // strings of bulbs: one along the front beam, two crossing under the rafters
  function lights(ax, ay, az, bx, by, bz, sag, n) {
    const a = new THREE.Vector3(ax, ay, az), b = new THREE.Vector3(bx, by, bz), pts = [];
    for (let i = 0; i <= n + 1; i++) { const t = i / (n + 1), p = a.clone().lerp(b, t); p.y -= sag * 4 * t * (1 - t); pts.push(p); }
    for (let i = 0; i <= n; i++) rod('metal', pts[i], pts[i + 1], .018);
    for (let i = 1; i <= n; i++) put('bulb', new THREE.IcosahedronGeometry(.065, 0), pts[i].x, pts[i].y - .06, pts[i].z);
  }
  lights(.72, 2.36, 1.17, 2.88, 2.36, 1.17, .2, 6);
  lights(.72, 2.4, -1.2, 2.88, 2.4, 1, .28, 6);
  lights(2.88, 2.4, -1.2, .72, 2.4, 1, .28, 6);
  // two tables, two chairs each, a cup at every place
  for (const tz of [-.75, .5]) {
    cyl('wood', .4, .4, .05, 10, 1.8, .745, tz); cyl('metal', .045, .045, .6, 6, 1.8, .42, tz); cyl('metal', .22, .24, .04, 8, 1.8, .14, tz);
    for (const s of [-1, 1]) {
      cyl('cup', .1, .1, .016, 8, 1.8 + s * .18, .778, tz + s * .05); cyl('cup', .06, .045, .09, 8, 1.8 + s * .18, .83, tz + s * .05);
      within(1.8 + s * .68, .12, tz, -s * Math.PI / 2, () => {
        box('chair', .34, .05, .34, 0, .4, 0); box('chair', .34, .36, .04, 0, .64, -.15);
        for (const lx of [-.14, .14]) for (const lz of [-.14, .14]) box('metal', .04, .4, .04, lx, .2, lz);
      });
    }
  }
  // a low rail along the outer side and the back
  for (const z of [-1.44, -.6, .24]) box('wood', .07, .62, .07, 3.04, .43, z);
  for (const x of [1.25, 2.15]) box('wood', .07, .62, .07, x, .43, -1.44);
  for (const y of [.45, .72]) { box('wood', .05, .05, 2.5, 3.04, y, -.18); box('wood', 2.5, .05, .05, 1.8, y, -1.44); }
  // a planter along the front of the deck
  box('pot', 1.5, .3, .32, 2.3, .21, 1.5);
  for (const x of [1.82, 2.3, 2.78]) blob('plant', .24, x, .5, 1.5, .85);

  /* ---- the ground in front: a paved apron along the shopfront and stepping stones to the ring road ---- */
  box('paving', 6.2, .06, 1.1, 0, .03, 1.65); box('trim', 6.2, .08, .08, 0, .04, 2.24);
  for (const z of [2.5, 2.98, 3.46]) box('paving', 1, .05, .4, -2.2, .025, z);
  for (const [x, z] of [[-2.92, 1.45], [.62, 1.62]]) { cyl('pot', .2, .15, .3, 8, x, .21, z); put('plant', new THREE.ConeGeometry(.2, .62, 6), x, .67, z); }   // clipped trees in pots
  within(1.15, .06, 1.95, .3, () => {                              // the menu board, an A-frame
    box('board', .5, .82, .04, 0, .4, .11, -.24); box('board', .5, .82, .04, 0, .4, -.11, .24); box('wood', .54, .05, .1, 0, .81, 0);
  });

  // one mesh per slot
  const clay = {}, meshes = {}; let triangles = 0;
  for (const [slot, geos] of bins) {
    const geo = mergeGeometries(geos, false); geos.forEach(g => g.dispose());
    const tone = CLAY[slot] || 'mid';
    clay[slot] = clay[tone] ||= new THREE.MeshStandardMaterial({ color: TONE[tone], roughness: .88, flatShading: true });
    const m = new THREE.Mesh(geo, clay[slot]); m.name = 'cafe ' + slot; m.castShadow = m.receiveShadow = true; group.add(m); meshes[slot] = m;
    triangles += geo.attributes.position.count / 3;
  }
  return { group, meshes, clay, triangles, shownAt: (layer, state) => state >= 2 };
}
