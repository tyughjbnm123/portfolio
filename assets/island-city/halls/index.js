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
//
// Islands are at different stages. Asked for a state a hall does not have yet, it shows the highest it has, unless
// all it has is the grey draft: that is for looking at with ?halls=1, and otherwise the hall stays as it was.
const ISLANDS = { lab: {
  blockout: () => import('./lab-1-blockout.js').then(m => m.blockout),
  layers: () => Promise.all([import('./lab-2-props.js'), import('./lab-3-finish.js'), import('./lab-4-night.js'), import('./lab-5-interact.js'), import('./lab-6-perf.js')])
    .then(([a, b, c, d, e]) => [a.props, b.finish, c.night, d.interact, e.perf]) },
  work: {
    blockout: () => import('./work-1-blockout.js').then(m => m.blockout),
    layers: () => Promise.all([import('./work-2-props.js'), import('./work-3-finish.js'), import('./work-4-night.js'), import('./work-5-interact.js'), import('./work-6-perf.js')])
      .then(([a, b, c, d, e]) => [a.props, b.finish, c.night, d.interact, e.perf]) },
  tools: { blockout: () => import('./tools-1-blockout.js').then(m => m.blockout),
    layers: () => Promise.all([import('./tools-2-props.js'), import('./tools-3-finish.js'), import('./tools-4-night.js'), import('./tools-5-interact.js'), import('./tools-6-perf.js')])
      .then(([a, b, c, d, e]) => [a.props, b.finish, c.night, d.interact, e.perf]) } };
const KEEP = [0, 3, 4], MAX = 6, OWN_NIGHT = 4, ALIVE = 5;      // landmark()'s pieces that stay: plinth, doorway, door
const smooth = (x, a, b) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export async function createHalls({ spots, nameOf, state = MAX, pick, kit, annexOf = () => null }) {
  const halls = [], first = Math.max(0, Math.min(MAX, Math.round(state))); let now = 0;
  const live = { hover: null, swap: s => !!annexOf(s) };      // what the layers may ask: which hall is under the pointer, whether a night annex was fetched for a hall
  const add = (h, L) => { L.group.visible = false; h.spot.parent.add(L.group); if (pick) L.group.traverse(o => { if (o.isMesh) pick(o, h.spot); }); };
  for (const key in ISLANDS) {
    const makers = ISLANDS[key].layers ? await ISLANDS[key].layers() : [];
    for (const s of spots.filter(s => s.key === key)) {
      const h = { key, zone: s.zone, name: nameOf(s), spot: s, layers: [null], hidden: s.original.filter((o, i) => !KEEP.includes(i)) };   // layers[0] is the blockout
      for (const make of makers) { const L = make(h.name, { kit, layers: h.layers, spot: s, live, pick: o => pick && pick(o, s) }); if (!L) break; h.layers.push(L); if (L.group) add(h, L); }
      for (const i of KEEP) s.original[i].traverse(o => { if (o.isMesh) o.userData.hall = 1; });      // the pieces that stay are the hall too, for the pointer
      h.top = h.layers.length; halls.push(h);      // the highest layer this hall has (layers[i] is layer i + 1; the draft counts even before it is fetched)
    }
  }
  const eff = (h, k) => k <= h.top ? k : h.top > 1 ? h.top : 0, at = h => eff(h, now);
  function show() {
    for (const h of halls) { const s = at(h), waiting = s === 1 && !h.layers[0];      // the draft is still on its way: keep the old pieces meanwhile
      for (const o of h.hidden) o.visible = s === 0 || waiting;
      for (const L of h.layers) if (L && L.group) L.group.visible = s > 0 && L.shownAt(s);
      for (const L of h.layers) if (L && L.onState) L.onState(s); }
  }
  function setState(k) {
    now = Math.max(0, Math.min(MAX, Math.round(k)));
    const want = halls.filter(h => at(h) === 1 && h.layers[0] === null);
    if (want.length) Promise.all([...new Set(want.map(h => h.key))].map(key => ISLANDS[key].blockout().then(make => {
      for (const h of halls) if (h.key === key && h.layers[0] === null) { const L = make(h.name); h.layers[0] = L || false; if (L) add(h, L); else if (h.top === 1) h.top = 0; } }))).then(show);
    show(); return now;
  }
  setState(first);
  return { halls, setState, get state() { return now; },
    // a hall that has its own night is never swapped for a night annex, so island.html need not fetch one for it
    ownNight: s => halls.some(h => h.spot === s && eff(h, first) >= OWN_NIGHT),
    // from layer 5 on: this hall is there after dark, door and all
    stays: (key, zone) => halls.some(h => h.key === key && h.zone === zone && at(h) >= ALIVE),
    set hover(id) { live.hover = id; }, get hover() { return live.hover; },
    // the hall whose door someone on foot at (x, z) stands before, if any
    doorNear(key, x, z) { for (const h of halls) if (h.key === key && h.layers[4] && h.layers[4].near(x, z)) return h.spot; return null; },
    update(dt, n) {
      for (const h of halls) {
        const s = at(h); for (const L of h.layers) if (L && L.update) L.update(dt, n, s);
        const hall = h.spot.parent, annex = annexOf(h.spot); if (!annex) continue;      // an annex was fetched for this hall (the page started below state 4)
        const mix = s >= OWN_NIGHT ? 0 : smooth(n, .05, .92);
        annex.visible = mix > 0 && n > .08; annex.scale.y = Math.max(.001, mix); hall.visible = mix < .98; hall.scale.y = Math.max(.001, 1 - mix);
      }
    },
    triangles: () => halls.reduce((t, h) => t + h.layers.reduce((m, L) => m + (L && L.group && L.group.visible ? L.triangles || 0 : 0), 0), 0) };
}
