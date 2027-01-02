// "我正在探索" island, layer 5, interaction. The walls already stop strollers (their grid is read off the real
// shapes), the car and the walker (the island keeps them off every hall's plinth), and a click already opens
// the category. This layer adds what a hall that stays after dark still lacked:
//   - its door works at night too: strollers go in and come out as they do by day (island.html reads door.stays),
//     and cones and crates knocked at it bounce off at night as well (island.html reads stays() for that)
//   - on foot, standing before the door offers to open the category, as the pins and the café do
//   - under the pointer the building swells a little
import * as THREE from 'three';

const P = new THREE.Vector3();
export function interact(name, { kit, spot, live }) {
  const hall = spot.parent, door = (kit.doors || []).find(d => d.L === hall), id = spot.key + ':' + spot.zone;
  let on = false, swell = 0;
  return {
    onState(state) { on = state >= 5; if (door) door.stays = on; if (!on) { swell = 0; hall.scale.x = hall.scale.z = 1; } },
    // is this point of the world (x, z) in front of the door, close enough to knock?
    near(x, z) { if (!on) return false; hall.worldToLocal(P.set(x, hall.position.y, z)); return P.z > 1.4 && Math.abs(P.x) < 1.5 && Math.hypot(P.x, P.z - 1.6) < 2.4; },
    update(dt) {
      if (!on) return;
      swell += ((live.hover === id ? 1 : 0) - swell) * Math.min(1, dt * (kit.reduced ? 60 : 9));
      const s = 1 + .03 * swell; hall.scale.x = hall.scale.z = s; if (!live.swap(spot)) hall.scale.y = s;     // the height is the night swap's when there is one
    } };
}
