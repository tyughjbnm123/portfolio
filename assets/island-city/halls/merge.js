// Shared by the islands' performance layer (layer 6), from the second island on; the first island's own file
// carries its copy. Nothing looks different; there is less to draw. A building that was one mesh per slot becomes:
//   - one mesh for everything that stands still, the plinth and the doorway included
//   - one for what floats, where there is any
//   - one for the neon tubes, plus the pool of light (night only)
//   - the door, which swings and stays the hall's own
// Colour is not baked in. Every vertex carries the number of its slot, and the shader looks the slot's colour and
// glow up in a small table copied each frame from layer 4's materials, so day and night carry over by themselves.
// Each island has its own table and one material for all its buildings.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const SLOTS = 20;
// geometries of the given meshes, brought into `into`'s space, each vertex tagged by fill → attribute
function gather(list, into, attr, size, fill) {
  into.updateWorldMatrix(true, false); const inv = new THREE.Matrix4().copy(into.matrixWorld).invert(), M = new THREE.Matrix4();
  return mergeGeometries(list.map(([key, m]) => { m.updateWorldMatrix(true, false);
    const src = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(), g = new THREE.BufferGeometry(); g.setAttribute('position', src.attributes.position); g.applyMatrix4(M.multiplyMatrices(inv, m.matrixWorld));
    const n = g.attributes.position.count, a = new Float32Array(n * size); fill(a, n, key, m); g.setAttribute(attr, new THREE.BufferAttribute(a, size)); return g; }), false);
}

export function perfFor() {
  const index = new Map(), uCol = [], uGlow = []; let body = null, glow = null;
  for (let i = 0; i < SLOTS; i++) { uCol.push(new THREE.Color(1, 1, 1)); uGlow.push(new THREE.Color(0, 0, 0)); }
  const slotOf = name => { if (!index.has(name)) { index.set(name, index.size); if (index.size > SLOTS) console.warn('halls: more slots than the table holds'); } return index.get(name); };
  const read = ([key, m]) => { const i = slotOf(key), mat = m.material; uCol[i].copy(mat.color); uGlow[i].copy(mat.emissive).multiplyScalar(mat.emissiveIntensity); };
  return (name, { layers, spot, pick }) => {
    if (!body) { body = new THREE.MeshStandardMaterial({ flatShading: true, roughness: .88, metalness: 0 });
      body.onBeforeCompile = s => { s.uniforms.uCol = { value: uCol }; s.uniforms.uGlow = { value: uGlow };
        s.vertexShader = `attribute float slot;uniform vec3 uCol[${SLOTS}];uniform vec3 uGlow[${SLOTS}];varying vec3 vCol;varying vec3 vGlow;\n` + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvCol=uCol[int(slot+.5)];vGlow=uGlow[int(slot+.5)];');
        s.fragmentShader = 'varying vec3 vCol;varying vec3 vGlow;\n' + s.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb*=vCol;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vGlow;'); };
      glow = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, fog: false }); }
    const [, L2, , L4] = layers, hall = spot.parent, plinth = spot.original[0], doorway = spot.original[3];
    const bySlot = (a, n, key) => a.fill(slotOf(key));
    const still = L2.meshes.filter(([, m]) => m.parent === L2.group), afloat = L2.meshes.filter(([, m]) => m.parent === L2.float);
    const parts = [...still, ['plinth', plinth], ['doorway', doorway]], tubes = L4.group.children.filter(m => m.name.indexOf('neon') > 0);
    const group = new THREE.Group(); group.name = 'hall / 6 merged / ' + name; hall.add(group);            // added now so that world matrices are right below
    // (index.js registers the mesh in this layer's own group for clicks; the two that go into other layers' groups are registered here)
    const mk = (geo, mat, parent, shadow) => { const m = new THREE.Mesh(geo, mat); m.name = 'hall merged'; m.castShadow = m.receiveShadow = shadow; m.visible = false; parent.add(m); if (parent !== group) pick(m); return m; };
    const made = [mk(gather(parts, group, 'slot', 1, bySlot), body, group, true)];
    if (afloat.length) made.push(mk(gather(afloat, L2.float, 'slot', 1, bySlot), body, L2.float, true));
    const neon = mk(gather(tubes.map(m => [0, m]), L4.group, 'color', 3, (a, n, k, m) => { for (let i = 0; i < n; i++) m.material.color.toArray(a, i * 3); }), glow, L4.group, false);
    let on = false;
    return { group, shownAt: state => state >= 6,
      onState(state) { on = state >= 6; for (const m of made) m.visible = on; neon.visible = on;
        for (const [, m] of L2.meshes) m.visible = !on; for (const m of tubes) m.visible = !on; plinth.visible = doorway.visible = !on; },
      update() { if (!on) return; parts.forEach(read); afloat.forEach(read); glow.opacity = tubes[0].material.opacity; } };       // the table: what layer 4's materials say right now
  };
}
