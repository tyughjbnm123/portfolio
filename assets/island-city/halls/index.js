// The category buildings ("halls") round each island, rebuilt one layer at a time, one island at a time.
//   1 blockout   grey volumes: what each building is, its size, where its door is
// Later layers (real pieces, colour, night, interaction, merging) get a file each and are listed here as they come.
//
// island.html hands over its halls (ANNEX_SPOTS): the group each one stands in and the pieces it is made of
// now. From state 1 on those pieces are hidden, all but the plinth, the doorway and the door that strollers
// open, which stay where they are; setState(0) puts everything back as it was.
import * as THREE from 'three';

const LAYERS = { lab: [() => import('./lab-1-blockout.js').then(m => m.blockout)] };   // per island, in layer order
const KEEP = [0, 3, 4];               // landmark()'s pieces that stay: plinth, doorway, door

export async function createHalls({ spots, nameOf, state = 1, pick }) {
  const halls = []; let now = 0;
  for (const key in LAYERS) {
    const makers = await Promise.all(LAYERS[key].map(load => load()));
    for (const s of spots.filter(s => s.key === key)) {
      const name = nameOf(s), layers = makers.map(make => make(name)).filter(Boolean); if (!layers.length) continue;
      for (const L of layers) { L.group.visible = false; s.parent.add(L.group); if (pick) L.group.traverse(o => { if (o.isMesh) pick(o, s); }); }
      halls.push({ key, zone: s.zone, name, spot: s, layers, hidden: s.original.filter((o, i) => !KEEP.includes(i)) });
    }
  }
  function setState(k) {
    now = Math.max(0, Math.min(1, Math.round(k)));
    for (const h of halls) { for (const o of h.hidden) o.visible = now === 0; for (const L of h.layers) L.group.visible = L.shownAt(now); }
    return now;
  }
  setState(state);
  return { halls, setState, get state() { return now; }, triangles: () => halls.reduce((n, h) => n + h.layers.reduce((m, L) => m + (L.group.visible ? L.triangles : 0), 0), 0) };
}
