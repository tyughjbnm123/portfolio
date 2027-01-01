// The café on the lab island (for 咖啡廳經營模擬原型), built in layers, one file per layer. A later layer never edits
// an earlier layer's file; it adds to what is there or stands in for it. setState(k) shows the café as it was after
// layer k, so any layer can be looked at again.
//
//   1  blockout   grey volumes: where it stands, how big it is, where people walk
//   2  props      the real shapes, still clay-coloured: shopfront, awning, name board, roof cup, pergola, furniture
//   3  finish     colour (the island's own materials), the lettering on the name board, and the planting
//   4  night      the café after dark as a shop of the night city (dark body, neon sign and tubes), and steam
//   5  interact   click it to open its project; strollers, the car and whoever walks the island go round it
//   6  perf       the plain surfaces of layers 2 and 3 merged into one mesh; looks the same, far fewer draws
// Layer 1 is only fetched when someone asks for state 1: visitors never download the grey boxes.
//
// Café space: origin on the ground at the middle of the building, +Y up, +Z the front (the terrace and the ring
// road), X along the road. One unit is the island's unit: a zone hall is 3.8 wide and 2.4 high, a person about 1.2.
//
// Review cameras. Every layer is photographed from these same positions, by day and by night, so one layer can be
// compared with the next (lab island's own frame: position -> look-at):
//   front  (-20.6, 7.6, 3.2) -> (-10.4, 3.2, .2)   closer than the orbit camera may go; about what a walker sees
//   far    28 from (-10.8, 3.3, 0) towards (-23.5, 9, 4.5)   the closest the orbit camera gets
//   plan   28 straight above (-11.4, 2, 0), the café's front towards the bottom of the picture
//   wide   78 straight above the island's centre
import * as THREE from 'three';
import { props } from './02-props.js';
import { finish } from './03-finish.js';
import { night } from './04-night.js';
import { interact, BOX } from './05-interact.js';
import { perf } from './06-perf.js';

// Where it stands in the lab island's own frame: the grass between the 互動體驗 and 自動化腳本 halls, inside the ring
// road, clear of the night main building and the night annexes as well (checked by casting rays down, day and night).
export const CAFE_SITE = { key: 'lab', x: -10.6, z: 0, yaw: -Math.PI / 2 };
const GROUND = 2;   // the island's surface in its own frame

// kit: the island's material helper and colours { mat, W, CREAM, WOOD, DARK, SAND, ROCK, accent, terracotta, pink, yellow }
// and, for the night, { light, reduced }: a point light made by the page before its first frame (or none), reduced motion
// and, to be clicked, { pick }: called with each invisible hit box, the page adds it to what it can click
export function createCafe({ parent, state = 1, kit }) {
  const root = new THREE.Group(); root.name = 'cafe';
  root.position.set(CAFE_SITE.x, GROUND, CAFE_SITE.z); root.rotation.y = CAFE_SITE.yaw; parent.add(root);
  const L1 = { group: new THREE.Group(), shownAt: (layer, state) => state === 1, onState(state) { if (state === 1 && !this.asked) { this.asked = 1; import('./01-blockout.js').then(m => this.group.add(m.blockout().group)); } } };
  const L2 = props(), L3 = finish(L2, kit), L4 = night(L2, L3.colour, kit, L3.group), L5 = interact(root, kit), L6 = perf(L2, L3, L4);
  const layers = [L1, L2, L3, L4, L5, L6];          // layers[k-1] is layer k
  layers.forEach(L => root.add(L.group));
  let now = 0;
  function setState(k) { now = Math.max(1, Math.min(layers.length, k | 0)); layers.forEach((L, i) => { L.group.visible = L.shownAt(i + 1, now); }); layers.forEach(L => L.onState && L.onState(now)); return now; }
  setState(state);
  // dt: seconds since the last frame; n: 0 by day .. 1 at night
  function update(dt, n) { for (const L of layers) if (L.update) L.update(dt, n, now); }
  return { root, layers, setState, get state() { return now; }, update, box: BOX, blocks: L5.blocks, doorDistance: L5.doorDistance, get hover() { return L5.hover; }, set hover(on) { L5.hover = on; } };
}
