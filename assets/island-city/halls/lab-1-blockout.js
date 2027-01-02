// "我正在探索" island, layer 1, blockout: grey volumes only, one building per category. Each building's shape
// is the category itself, so it can be told apart from far away without the icon that used to sit on the roof.
//
// Every building is drawn in its hall's own space: origin at the middle of the round plinth, plinth top at y .3,
// front is +Z. Three things stay exactly where they were so that nothing else on the island has to move:
//   the plinth (radius 2.9), the doorway, and the door that strollers open (x -.55 to .55, z 1.5, 1.5 high).
// Nothing reaches further than 3 from the origin.
import * as THREE from 'three';
import { builder } from '../cafe/build.js';

const TOP = .3;                       // plinth top
// a box with its top-front edge pressed down: a roof that slopes down towards +Z with an upright face at the back
function wedge(w, h, d) {
  const g = new THREE.BoxGeometry(w, h, d), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 0 && p.getZ(i) > 0) p.setY(i, -h / 2);
  g.computeVertexNormals(); return g;
}
function tools() {
  const b = builder(), V = (x, y, z) => new THREE.Vector3(x, y, z);
  return { b, V,
    B: (s, w, h, d, x, y0, z, ry = 0) => b.box(s, w, h, d, x, y0 + h / 2, z, 0, ry, 0),            // box standing on y0
    C: (s, r, h, x, y0, z, seg = 12, rTop = r) => b.cyl(s, rTop, r, h, seg, x, y0 + h / 2, z),      // upright cylinder on y0
    CZ: (s, r, len, x, y, z0, seg = 16, rFront = r) => b.cyl(s, rFront, r, len, seg, x, y, z0 + len / 2, Math.PI / 2, 0, 0),   // cylinder pointing at +Z from z0
    CX: (s, r, len, x, y, z, seg = 12) => b.cyl(s, r, r, len, seg, x, y, z, 0, 0, Math.PI / 2) };
}

// AI 影像: a painter's studio. A saw-tooth skylight roof, and a giant easel standing over the door with the canvas above it.
function atelier() {
  const { b, V, B, C } = tools();
  B('grey', 4.2, 2.3, 3, 0, TOP, 0);                                                  // studio
  [.75, -.75].forEach(z => b.put('grey', wedge(4.2, .9, 1.5), 0, 2.6 + .45, z));      // saw-tooth roof, two teeth
  [.75, -.75].forEach(z => B('dark', 3.7, .55, .05, 0, 2.78, z - .76));               // skylight glass on each tooth's upright face
  [-1.4, 1.4].forEach(x => B('dark', .75, .85, .06, x, 1.15, 1.5));                   // windows
  // the easel: two front legs either side of the door, one back leg to the roof, a tray, and the canvas
  [-1.5, 1.5].forEach(x => b.rod('grey', V(x, TOP, 1.95), V(x * .82, 4.75, 1.62), .16));
  b.rod('grey', V(0, 4.6, 1.6), V(0, 3.4, -.1), .14);
  B('grey', 3.2, .14, .34, 0, 2.5, 1.86);
  b.box('grey', 2.9, 1.95, .14, 0, 3.66, 1.74, -.07, 0, 0);                            // canvas
  [[-.8, 3.95, .8, .75], [.25, 3.3, .95, .6], [.85, 4.1, .6, .55]].forEach(([x, y, w, h]) => b.box('dark', w, h, .05, x, y, 1.83 - (y - 3.66) * .07, -.07, 0, 0));   // what is painted on it
  // a paintbrush as tall as the wall, and two paint pots by the door
  b.rod('grey', V(2.38, TOP, .95), V(2.28, 3.1, 1.1), .16); b.rod('dark', V(2.28, 3.1, 1.1), V(2.25, 3.75, 1.14), .3);
  C('grey', .3, .5, -1.85, TOP, 2.02); C('grey', .22, .38, -1.32, TOP, 2.3);
  return b;
}

// 互動體驗: a pavilion wearing a VR headset. The visor hangs over the door; things from the virtual world float above the roof.
function headset() {
  const { b, B, C, CZ } = tools();
  B('grey', 4, 2.2, 3, 0, TOP, 0);                                                    // pavilion
  B('grey', 4.2, .18, 3.2, 0, 2.5, 0);                                                // roof
  B('dark', 4.5, 1.3, 1.15, 0, 1.95, 1.25);                                           // visor, over the door like a canopy
  [-1.02, 1.02].forEach(x => CZ('grey', .44, .1, x, 2.62, 1.82));                     // lenses
  B('grey', .5, .3, .1, 0, 1.95, 1.84);                                               // nose bridge
  [-2.08, 2.08].forEach(x => B('dark', .14, .5, 2.3, x, 2.3, -.45));                  // side straps
  B('dark', .6, .14, 2.3, 0, 2.68, -.5); B('dark', 1.7, .75, .2, 0, 1.95, -1.6);      // top strap and back pad
  [[1.25, 3.75, -.55, .52], [.5, 4.45, -.95, .38], [1.6, 4.65, -.15, .3], [-1.3, 4.05, -.7, .42]].forEach(([x, y, z, s], i) => b.box('grey', s, s, s, x, y, z, .6, .6 + i, .3));   // floating cubes
  C('grey', .24, .85, 1.95, TOP, 1.95); b.put('grey', new THREE.TorusGeometry(.36, .09, 6, 14), 1.95, 1.6, 1.95, 0, .5, 0); C('grey', .09, .5, 1.95, 1.05, 1.95);   // a hand controller on a stand
  return b;
}

// 自動化腳本: a robot's head that is also a workshop. Two round eyes, the door for a mouth, an aerial, and an arm at work beside it.
function robot() {
  const { b, V, B, C, CZ, CX } = tools();
  B('grey', 3.8, 2.8, 3, 0, TOP, 0);                                                  // head
  [-1, 1].forEach(x => { CZ('dark', .46, .14, x, 2.52, 1.5); CZ('grey', .18, .06, x, 2.52, 1.64); });   // eyes
  [-2.1, 2.1].forEach(x => CX('grey', .42, .5, x, 1.95, 0));                          // ear bolts
  C('grey', .08, 1.1, 0, 3.1, -.3); b.blob('grey', .24, 0, 4.35, -.3);                // aerial
  [-.4, -.13, .13, .4].forEach(x => B('dark', .14, .2, .06, x, 1.84, 1.5));           // teeth over the mouth, which is the door
  // the arm: base, two lengths, and a parcel in its grip
  C('grey', .34, .42, 2.5, TOP, .7); b.rod('grey', V(2.5, .7, .7), V(2.72, 2.05, .85), .24); b.rod('grey', V(2.72, 2.05, .85), V(2.3, 2.95, 1.55), .2);
  b.blob('grey', .2, 2.72, 2.05, .85); B('grey', .5, .12, .5, 2.2, 2.78, 1.72); B('dark', .42, .4, .42, 2.2, 2.38, 1.72);
  // a short conveyor on the other side, two parcels riding on it
  B('dark', .7, .5, 2, -2.48, TOP, .1); [-.45, .55].forEach(z => B('grey', .42, .38, .42, -2.48, .8, z));
  return b;
}

// 影音與攝影: a studio shaped like a camera. The lens looks out over the door; a softbox light stands beside it.
function camera() {
  const { b, V, B, C, CZ } = tools();
  B('grey', 4.3, 3.4, 2.6, 0, TOP, .2);                                               // camera body
  B('grey', .75, 3.4, 3, -1.95, TOP, .25);                                            // the hand grip
  CZ('grey', .88, .5, 0, 2.72, 1.5); CZ('grey', .74, .36, 0, 2.72, 2); CZ('dark', .56, .04, 0, 2.72, 2.36);   // lens: two rings and the glass
  B('grey', 1.5, .55, 1.7, 0, 3.7, .2);                                               // viewfinder hump
  C('grey', .22, .2, -1.95, 3.7, .75); C('grey', .4, .26, 1.45, 3.7, .2);             // shutter button, dial
  B('dark', .75, .42, .06, 1.42, 3.05, 1.5);                                          // flash
  B('dark', .5, .34, .06, -1.1, 3.1, 1.5);                                            // viewfinder window
  // softbox light on a stand
  b.rod('grey', V(2.5, TOP, 1.65), V(2.5, 2.9, 1.65), .1); b.box('grey', .95, .95, .34, 2.42, 3.1, 1.72, .25, -.5, 0); b.box('dark', .8, .8, .04, 2.34, 3.06, 1.88, .25, -.5, 0);
  return b;
}

const DESIGN = { 'AI 影像': atelier, '互動體驗': headset, '自動化腳本': robot, '影音與攝影': camera };
let clay = null;
// the grey building for one category, or null when this island has none by that name
export function blockout(name) {
  if (!DESIGN[name]) return null;
  clay ||= { grey: new THREE.MeshStandardMaterial({ color: 0xa9adb2, roughness: .9 }), dark: new THREE.MeshStandardMaterial({ color: 0x5f656c, roughness: .9 }) };
  const group = new THREE.Group(); group.name = 'hall / 1 blockout / ' + name;
  const { triangles } = DESIGN[name]().flush(group, clay, group.name);
  return { group, triangles, shownAt: state => state === 1 };
}
