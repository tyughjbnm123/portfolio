// Layer 5, interaction: the café can be clicked to open its project, and nothing walks or drives through it.
//
// This file only describes the café: where its solid parts are, where someone stands to be "at the café", and the
// invisible boxes to click on. The island does the rest with what it already has (island.html, search "CAFE"):
//   - the boxes go into the island's list of clickable things, tagged with the project's item,
//   - the strollers' walking grid is rebuilt once the café stands, so they path around its real geometry,
//   - the car and whoever walks the island ask blocks(); the physics world gets one static box for loose props,
//   - walking up to the door offers the project, the same way walking up to a pin does.
import * as THREE from 'three';

// in café space, [x0, x1, z0, z1, height]: the shop under its awning and roof cup, and the terrace with its planter
const PART = [[-3.3, .7, -1.9, 2.05, 4.05], [.5, 3.25, -1.65, 1.75, 2.8]];
const FRONT = 1.25;                                    // the shop itself ends here; the apron under the awning stays free
const DOOR = [-1.3, 1.95];                             // on the apron, between the door and the counter
export const BOX = { half: [3.3, 2.4, 1.85], at: [0, 2.4, -.08] };   // everything, as one box (physics)

export function interact(root, { pick = null, reduced = false } = {}) {
  const group = new THREE.Group(); group.name = 'cafe / 5 interaction';
  const unseen = new THREE.MeshBasicMaterial({ visible: false });
  for (const [x0, x1, z0, z1, h] of PART) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, h, z1 - z0), unseen); m.name = 'cafe hit area';
    m.position.set((x0 + x1) / 2, h / 2, (z0 + z1) / 2); group.add(m); if (pick) pick(m);
  }
  const v = new THREE.Vector3(); let on = false, pop = 0;
  const local = (x, z) => root.worldToLocal(v.set(x, 0, z));
  return {
    group, hover: false, shownAt: (layer, state) => state >= 5,
    onState(state) { on = state >= 5; if (!on) { pop = 0; root.scale.setScalar(1); } },
    // world x, z: is that inside the café? pad leaves room for a body
    blocks(x, z, pad = .3) {
      if (!on) return false; local(x, z);
      return PART.some(([x0, x1, z0, z1], i) => v.x > x0 - pad && v.x < x1 + pad && v.z > z0 - pad && v.z < (i ? z1 : FRONT) + pad);
    },
    // world x, z: how far that is from the spot in front of the door
    doorDistance(x, z) { if (!on) return Infinity; local(x, z); return Math.hypot(v.x - DOOR[0], v.z - DOOR[1]); },
    // pointing at the café makes it swell a little
    update(dt) {
      const to = on && this.hover && !reduced ? 1 : 0; if (pop === to) return;
      pop += (to - pop) * Math.min(1, dt * 12); if (Math.abs(to - pop) < .01) pop = to; root.scale.setScalar(1 + .03 * pop);
    },
  };
}
