// The category buildings ("halls") round each island, rebuilt so that the building itself is the category.
// One island at a time, one layer a file, and later layers never edit earlier files:
//   1 blockout   grey volumes: what each building is, its size, where its door is   (fetched only when asked for)
//   2 props      the real pieces, in clay
//   3 finish     the island's colours
//   4 night      its own night-city look; the hall stays after dark instead of giving way to a night annex
//   5 interact   the door works after dark too, it is offered to someone on foot, the building swells under the pointer
//   6 perf       one mesh per building instead of one per material
//
// island.html hands over its halls (ANNEX_SPOTS): the group each one stands in and the pieces it is made of
// now. From state 1 on those pieces are hidden, all but the plinth, the doorway and the door that strollers
// open, which stay where they are; setState(0) puts everything back as it was.
const ISLANDS = { lab: {
  blockout: () => import('./lab-1-blockout.js').then(m => m.blockout),
  layers: () => Promise.all([import('./lab-2-props.js'), import('./lab-3-finish.js'), import('./lab-4-night.js'), import('./lab-5-interact.js'), import('./lab-6-perf.js')])
    .then(([a, b, c, d, e]) => [a.props, b.finish, c.night, d.interact, e.perf]) } };
const KEEP = [0, 3, 4], MAX = 6, OWN_NIGHT = 4, ALIVE = 5;      // landmark()'s pieces that stay: plinth, doorway, door
const smooth = (x, a, b) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export async function createHalls({ spots, nameOf, state = MAX, pick, kit, annexOf = () => null }) {
  const halls = [], first = Math.max(0, Math.min(MAX, Math.round(state))); let now = 0;
  const live = { hover: null, swap: s => !!annexOf(s) };      // what the layers may ask: which hall is under the pointer, whether a night annex was fetched for a hall
  const add = (h, L) => { L.group.visible = false; h.spot.parent.add(L.group); if (pick) L.group.traverse(o => { if (o.isMesh) pick(o, h.spot); }); };
  for (const key in ISLANDS) {
    const makers = await ISLANDS[key].layers();
    for (const s of spots.filter(s => s.key === key)) {
      const h = { key, zone: s.zone, name: nameOf(s), spot: s, layers: [null], hidden: s.original.filter((o, i) => !KEEP.includes(i)) };   // layers[0] is the blockout
      for (const make of makers) { const L = make(h.name, { kit, layers: h.layers, spot: s, live, pick: o => pick && pick(o, s) }); if (!L) break; h.layers.push(L); if (L.group) add(h, L); }
      if (h.layers.length > 1) halls.push(h);
    }
  }
  function show() {
    for (const h of halls) { for (const o of h.hidden) o.visible = now === 0;
      for (const L of h.layers) if (L && L.group) L.group.visible = now > 0 && L.shownAt(now);
      for (const L of h.layers) if (L && L.onState) L.onState(now); }
  }
  function setState(k) {
    now = Math.max(0, Math.min(MAX, Math.round(k)));
    if (now === 1 && halls.some(h => !h.layers[0])) Promise.all([...new Set(halls.map(h => h.key))].map(key => ISLANDS[key].blockout().then(make => {
      for (const h of halls) if (h.key === key && !h.layers[0]) { const L = make(h.name); if (L) { h.layers[0] = L; add(h, L); } } }))).then(show);
    show(); return now;
  }
  setState(first);
  return { halls, setState, get state() { return now; },
    // a hall that has its own night is never swapped for a night annex, so island.html need not fetch one for it
    ownNight: s => first >= OWN_NIGHT && halls.some(h => h.spot === s),
    // from layer 5 on: this hall is there after dark, door and all
    stays: (key, zone) => now >= ALIVE && halls.some(h => h.key === key && h.zone === zone),
    set hover(id) { live.hover = id; }, get hover() { return live.hover; },
    // the hall whose door someone on foot at (x, z) stands before, if any
    doorNear(key, x, z) { for (const h of halls) if (h.key === key && h.layers[4] && h.layers[4].near(x, z)) return h.spot; return null; },
    update(dt, n) {
      for (const h of halls) {
        for (const L of h.layers) if (L && L.update) L.update(dt, n, now);
        const hall = h.spot.parent, annex = annexOf(h.spot); if (!annex) continue;      // an annex was fetched for this hall (the page started below state 4)
        const mix = now >= OWN_NIGHT ? 0 : smooth(n, .05, .92);
        annex.visible = mix > 0 && n > .08; annex.scale.y = Math.max(.001, mix); hall.visible = mix < .98; hall.scale.y = Math.max(.001, 1 - mix);
      }
    },
    triangles: () => halls.reduce((t, h) => t + h.layers.reduce((m, L) => m + (L && L.group && L.group.visible ? L.triangles || 0 : 0), 0), 0) };
}
