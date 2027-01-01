// Layer 6, performance: the same café in far fewer draws.
//
// Layers 2 and 3 made one mesh per colour: 31 meshes, each drawn once more into the shadow map by day. Here every
// plain surface of theirs becomes part of one mesh. Each vertex carries three colours: its colour by day, its colour
// at night and what it gives off at night. All three are read off the materials layer 4 made, so the merged café
// cannot drift from the layered one; a single number (night, 0..1) blends them in the shader.
// Three pieces stay as they were, because they are more than a flat colour: the name board (a picture), the glass
// (shinier) and the bulbs (they flicker). Below state 6 the merged mesh is hidden and everything is drawn the old way.
import * as THREE from 'three';

const KEEP = { signFace: 1, glass: 1, bulb: 1 };

export function perf(L2, L3, L4) {
  const group = new THREE.Group(); group.name = 'cafe / 6 merged';
  const uN = { value: 0 }, kept = [], list = [];
  for (const slot in L2.meshes) (KEEP[slot] ? kept : list).push(L2.meshes[slot]);
  L3.group.traverse(o => { if (o.isMesh) list.push(o); });
  let mesh = null;
  function build() {
    // ask layer 4 for full night, then for full day, and note what each piece looks like
    const read = () => list.map(m => [m.material.color.clone(), m.material.emissive.clone().multiplyScalar(m.material.emissiveIntensity)]);
    L4.update(0, 1, 6); const dark = read(); L4.update(0, 0, 6); const day = read();
    let n = 0; for (const m of list) n += m.geometry.attributes.position.count;
    const P = new Float32Array(n * 3), A = { color: new Float32Array(n * 3), dark: new Float32Array(n * 3), glow: new Float32Array(n * 3) };
    let o = 0;
    list.forEach((m, i) => {
      const p = m.geometry.attributes.position; P.set(p.array, o * 3);
      for (let k = 0; k < p.count; k++, o++) { day[i][0].toArray(A.color, o * 3); dark[i][0].toArray(A.dark, o * 3); dark[i][1].toArray(A.glow, o * 3); }
    });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3));
    for (const k in A) g.setAttribute(k, new THREE.BufferAttribute(A[k], 3));
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .88, metalness: 0 });
    mat.onBeforeCompile = s => {
      s.uniforms.uN = uN;
      s.vertexShader = 'attribute vec3 dark;attribute vec3 glow;uniform float uN;varying vec3 vGlow;\n' + s.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\nvColor=mix(vColor,dark,uN);vGlow=glow*uN;');
      s.fragmentShader = 'varying vec3 vGlow;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vGlow;');
    };
    mesh = new THREE.Mesh(g, mat); mesh.name = 'cafe merged'; mesh.castShadow = mesh.receiveShadow = true; group.add(mesh);
  }
  return {
    group, shownAt: (layer, state) => state >= 6,
    onState(state) { const on = state >= 6; if (on && !mesh) build(); for (const m of list) m.visible = !on; for (const m of kept) m.castShadow = !on; },
    update(dt, n) { uN.value = n; },
  };
}
