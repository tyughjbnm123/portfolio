// Shared by the halls' layers from layer 2 on (layer 1 carries its own copy; its file is not edited by later layers).
// Every hall is drawn in its own space: origin at the middle of its round plinth, plinth top at y .3, front is +Z.
import * as THREE from 'three';
import { builder } from '../cafe/build.js';

export const TOP = .3;
// a box with its top-front edge pressed down: a roof that slopes down towards +Z with an upright face at the back
export function wedge(w, h, d) {
  const g = new THREE.BoxGeometry(w, h, d), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 0 && p.getZ(i) > 0) p.setY(i, -h / 2);
  g.computeVertexNormals(); return g;
}
// the builder, plus shorthands that stand things on a height instead of centring them
export function tools() {
  const b = builder();
  return { b, V: (x, y, z) => new THREE.Vector3(x, y, z),
    B: (s, w, h, d, x, y0, z, ry = 0) => b.box(s, w, h, d, x, y0 + h / 2, z, 0, ry, 0),                                   // box standing on y0
    C: (s, r, h, x, y0, z, seg = 12, rTop = r) => b.cyl(s, rTop, r, h, seg, x, y0 + h / 2, z),                             // upright cylinder on y0
    CZ: (s, r, len, x, y, z0, seg = 16) => b.cyl(s, r, r, len, seg, x, y, z0 + len / 2, Math.PI / 2, 0, 0),                // disc or barrel pointing at +Z, from z0
    CX: (s, r, len, x, y, z, seg = 12) => b.cyl(s, r, r, len, seg, x, y, z, 0, 0, Math.PI / 2),                            // barrel along X, centred
    ring: (s, r, t, x, y, z, seg = 18) => b.put(s, new THREE.TorusGeometry(r, t, 6, seg), x, y, z) };                      // a ring facing +Z
}
