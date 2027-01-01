// Shared by the café's layers from layer 3 on: pieces are collected by slot, then all the pieces of a slot are merged
// into one mesh. (Layer 2 carries its own copy of this; its file is not edited by later layers.)
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function builder() {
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
  function rod(slot, a, b, t) { const d = new THREE.Vector3().subVectors(b, a), len = d.length(); putM(slot, new THREE.BoxGeometry(t, t, len), new THREE.Matrix4().compose(P.addVectors(a, b).multiplyScalar(.5), Q.setFromUnitVectors(Z, d.normalize()), ONE)); }
  // one mesh per slot, added to group; materials[slot] is its material
  function flush(group, materials, name) {
    const meshes = {}; let triangles = 0;
    for (const [slot, geos] of bins) {
      const geo = mergeGeometries(geos, false); geos.forEach(g => g.dispose());
      const m = new THREE.Mesh(geo, materials[slot]); m.name = name + ' ' + slot; m.castShadow = m.receiveShadow = true; group.add(m); meshes[slot] = m;
      triangles += geo.attributes.position.count / 3;
    }
    bins.clear(); return { meshes, triangles };
  }
  return { put, putM, within, box, cyl, blob, rod, flush };
}
