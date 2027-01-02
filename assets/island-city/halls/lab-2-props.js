// "我正在探索" island, layer 2, the real pieces: each category's building in its final shape, still in clay.
// Pieces are sorted into slots by what they are made of (wall, roof, glass ...); one mesh per slot per building.
// Layer 3 gives every slot its colour and layer 4 its night.
//
// The plinth, the doorway and the swinging door are the hall's own and stay. Nothing stands in the door's swing
// (x -.7 to .7, z 1.5 to 2.7, below 1.85) or reaches further than 3 from the middle.
import * as THREE from 'three';
import { TOP, wedge, tools } from './kit.js';

// the frame round the door that every hall keeps
const doorFrame = (B, slot = 'trim') => { [-.66, .66].forEach(x => B(slot, .12, 1.56, .1, x, TOP, 1.53)); B(slot, 1.44, .12, .1, 0, 1.86, 1.53); };
// a cardboard parcel with a strip of tape
const parcel = (B, x, y0, z, s = .4) => { B('card', s, s * .9, s, x, y0, z); B('wood', s + .02, s * .9 + .01, s * .22, x, y0, z); };

// AI 影像: a painter's studio. Saw-tooth skylights, and a giant easel standing over the door with the canvas above it.
function atelier({ b, V, B, C, CZ }) {
  B('wall', 4.2, 2.3, 3, 0, TOP, 0); B('trim', 4.4, .12, 3.2, 0, 2.6, 0);
  [.75, -.75].forEach(z => { b.put('roof', wedge(4.2, .9, 1.5), 0, 3.17, z); B('glass', 3.7, .55, .05, 0, 2.9, z - .77); [-.93, 0, .93].forEach(x => B('trim', .06, .6, .08, x, 2.87, z - .78)); });
  doorFrame(B);
  // one window on the front, a tall studio window on the left wall, a small one on the right
  B('glass', .75, .85, .06, -1.4, 1.15, 1.5); B('trim', .95, .08, .16, -1.4, 1.07, 1.53); B('trim', .05, .85, .09, -1.4, 1.15, 1.5);
  B('glass', .06, 1.15, 1.7, -2.1, 1, -.1); B('trim', .1, .08, 1.9, -2.12, .92, -.1); B('trim', .09, 1.15, .05, -2.11, 1, -.1);
  B('glass', .06, .8, .9, 2.1, 1.2, -.5); B('trim', .1, .08, 1.1, 2.12, 1.12, -.5);
  // a palette for a shop sign
  CZ('wood', .6, .08, 1.4, 1.55, 1.5, 12); CZ('dark', .1, .03, 1.16, 1.36, 1.58, 8);
  [['popA', 1.12, 1.76], ['popB', 1.42, 1.9], ['roof', 1.72, 1.74], ['popC', 1.78, 1.44]].forEach(([s, x, y]) => CZ(s, .12, .04, x, y, 1.58, 8));
  // the easel: two front legs either side of the door, a back leg to the roof, a tray, and the canvas with its painting
  [-1.5, 1.5].forEach(x => b.rod('wood', V(x, TOP, 1.95), V(x * .82, 4.75, 1.62), .15));
  b.rod('wood', V(0, 4.6, 1.6), V(0, 3.5, -.1), .13); B('wood', 3.2, .13, .34, 0, 2.5, 1.86);
  b.box('paper', 2.9, 1.95, .1, 0, 3.66, 1.74, -.07, 0, 0);
  [['popA', -.8, 3.95, .8, .75], ['popB', .25, 3.3, .95, .6], ['roof', .85, 4.1, .6, .55]].forEach(([s, x, y, w, h]) => b.box(s, w, h, .05, x, y, 1.815 - (y - 3.66) * .07, -.07, 0, 0));
  // a brush as tall as the wall, and two open paint pots
  b.rod('wood', V(2.38, TOP, .95), V(2.29, 2.9, 1.09), .13); b.rod('metal', V(2.29, 2.9, 1.09), V(2.28, 3.2, 1.1), .19); b.rod('roof', V(2.28, 3.2, 1.1), V(2.26, 3.75, 1.13), .25);
  C('metal', .3, .5, -1.85, TOP, 2.02); C('popB', .26, .03, -1.85, .8, 2.02); C('metal', .22, .38, -1.32, TOP, 2.3); C('popC', .19, .03, -1.32, .68, 2.3);
}

// 互動體驗: a pavilion wearing a VR headset. The visor hangs over the door; things from the virtual world float over the roof.
function headset({ b, B, C, CZ, CX, ring }, f) {
  B('wall', 4, 2.2, 3, 0, TOP, 0); B('roof', 4.2, .18, 3.2, 0, 2.5, 0); doorFrame(B);
  B('dark', 4.5, 1.3, 1.15, 0, 1.95, 1.25); B('lens', 4.1, .92, .05, 0, 2.14, 1.83);                       // visor and its face plate
  [-1.02, 1.02].forEach(x => { ring('roof', .44, .07, x, 2.62, 1.9); CZ('screen', .38, .05, x, 2.62, 1.86); });   // lenses
  B('wall', .5, .3, .14, 0, 1.95, 1.8);                                                                   // nose bridge
  [-2.08, 2.08].forEach(x => { B('roof', .14, .5, 2.3, x, 2.3, -.45); CX('screen', .4, .06, x * .97, 1.35, -.3, 14); });   // side straps, portholes
  B('roof', .6, .14, 2.3, 0, 2.68, -.5); B('dark', 1.7, .75, .2, 0, 1.95, -1.6);                          // top strap, back pad
  C('metal', .2, .85, 1.95, TOP, 1.95); b.put('wall', new THREE.TorusGeometry(.36, .09, 6, 14), 1.95, 1.6, 1.95, 0, .5, 0); C('dark', .09, .5, 1.95, 1.05, 1.95);   // a hand controller on a stand
  // what floats (its own group, so it can bob)
  [['popB', 1.25, 3.75, -.55, .52], ['popC', .5, 4.45, -.95, .38], ['roof', 1.6, 4.65, -.15, .3], ['popA', -1.3, 4.05, -.7, .42]].forEach(([s, x, y, z, k], i) => f.b.box(s, k, k, k, x, y, z, .6, .6 + i, .3));
}

// 自動化腳本: a robot's head that is also a workshop. Round eyes, the door for a mouth, an aerial, and an arm at work beside it.
function robot({ b, V, B, C, CZ, CX }) {
  B('wall', 3.8, 2.8, 3, 0, TOP, 0); B('roof', 4, .16, 3.2, 0, 3.1, 0); B('dark', 3.84, .06, 3.04, 0, 1.78, 0);   // head, top plate, jaw line
  [-1, 1].forEach(x => { CZ('dark', .46, .12, x, 2.52, 1.5); CZ('screen', .3, .05, x, 2.52, 1.62); CZ('lit', .12, .04, x, 2.52, 1.67, 10); });   // eyes
  [-.4, -.13, .13, .4].forEach(x => B('lit', .16, .2, .06, x, 1.86, 1.5));                                        // teeth
  doorFrame(B, 'dark');
  [-1, 1].forEach(k => { CX('roof', .42, .44, 2.1 * k, 1.95, 0); CX('metal', .2, .12, 2.36 * k, 1.95, 0); });    // ear bolts
  C('dark', .2, .12, 0, 3.26, -.3); C('metal', .07, 1.05, 0, 3.38, -.3, 6); b.blob('popA', .24, 0, 4.55, -.3);    // aerial
  [-1.2, 1.2].forEach(x => B('metal', .7, .14, .5, x, 3.26, -.8));                                                // vents
  // the arm: base, two lengths, and a parcel in its grip
  C('dark', .36, .3, 2.5, TOP, .7); C('popB', .28, .2, 2.5, .6, .7); b.rod('popB', V(2.5, .8, .7), V(2.72, 2.05, .85), .24); b.blob('dark', .22, 2.72, 2.05, .85);
  b.rod('popB', V(2.72, 2.05, .85), V(2.3, 2.95, 1.55), .2); b.blob('dark', .17, 2.3, 2.95, 1.55);
  B('metal', .5, .1, .5, 2.2, 2.78, 1.72); [-.23, .23].forEach(x => B('metal', .07, .3, .4, 2.2 + x, 2.5, 1.72)); parcel(B, 2.2, 2.4, 1.72, .36);
  // a short conveyor on the other side, two parcels riding on it
  B('dark', .62, .1, 2, -2.48, .7, .1); [-.8, 1].forEach(z => { CX('metal', .09, .66, -2.48, .72, z, 8); [-.27, .27].forEach(x => B('metal', .07, .42, .07, -2.48 + x, TOP, z)); });
  [-.33, .33].forEach(x => B('roof', .05, .12, 2, -2.48 + x, .74, .1)); parcel(B, -2.48, .8, -.4); parcel(B, -2.48, .8, .55, .34);
}

// 影音與攝影: a studio shaped like a camera. The lens looks out over the door; a softbox light stands beside it.
function camera({ b, V, B, C, CZ }) {
  B('wall', 4.3, 3.4, 2.6, 0, TOP, .2); B('metal', 4.34, .08, 2.64, 0, 2.75, .2); doorFrame(B);            // body, and the line under its top plate
  B('roof', .93, 2.3, .06, -1.085, .45, 1.5); B('roof', 1.53, 2.3, .06, 1.385, .45, 1.5); B('roof', .06, 2.3, 2.62, 2.16, .45, .2); B('roof', 4.3, 2.3, .06, 0, .45, -1.11);   // the leather round it
  B('roof', .75, 3, 3, -1.95, TOP, .25);                                                                    // hand grip
  CZ('metal', .88, .5, 0, 2.72, 1.5, 20); CZ('dark', .74, .36, 0, 2.72, 2, 20); CZ('lens', .58, .05, 0, 2.72, 2.34, 20); CZ('lit', .11, .03, -.22, 2.94, 2.38, 8);   // lens
  B('wall', 1.5, .55, 1.7, 0, 3.7, .2); B('dark', .5, .3, .1, 0, 3.8, -.68); B('metal', .5, .06, .5, 0, 4.25, .2);   // viewfinder hump, eyepiece, hot shoe
  C('popA', .2, .14, -1.95, 3.3, .9); C('metal', .4, .24, 1.45, 3.7, .2); C('dark', .3, .05, 1.45, 3.94, .2);       // shutter button, dial
  B('paper', .75, .4, .06, 1.42, 3.05, 1.5); B('screen', .5, .32, .06, -1, 3.1, 1.5);                       // flash, viewfinder window
  // a softbox light on a stand
  b.rod('metal', V(2.5, TOP, 1.65), V(2.5, 2.9, 1.65), .09); [0, 2.1, 4.2].forEach(a => b.rod('metal', V(2.5, .5, 1.65), V(2.5 + Math.cos(a) * .36, TOP, 1.65 + Math.sin(a) * .36), .06));
  b.box('dark', .95, .95, .34, 2.42, 3.1, 1.72, .25, -.5, 0); b.box('lit', .82, .82, .04, 2.34, 3.06, 1.89, .25, -.5, 0);
}

const DESIGN = { 'AI 影像': atelier, '互動體驗': headset, '自動化腳本': robot, '影音與攝影': camera };
const TONE = { dark: 0x5f656c, lens: 0x4f565e, glass: 0x8f979e, screen: 0x8f979e, roof: 0x989da3, wood: 0xa3a7ab, metal: 0x9ea3a8, lit: 0xd2d5d8, paper: 0xcfd2d5 };
const clay = {};
// the building for one category, in clay, or null when this island has none by that name
export function props(name) {
  if (!DESIGN[name]) return null;
  const t = tools(), f = tools(); DESIGN[name](t, f);
  const slots = new Proxy(clay, { get: (o, s) => o[s] ||= new THREE.MeshStandardMaterial({ color: TONE[s] || 0xb6babe, roughness: .9, flatShading: true }) });
  const group = new THREE.Group(); group.name = 'hall / 2 props / ' + name;
  const float = new THREE.Group(); float.name = 'floating'; group.add(float);
  const a = t.b.flush(group, slots, group.name), c = f.b.flush(float, slots, 'floating');
  return { group, float, meshes: [...Object.entries(a.meshes), ...Object.entries(c.meshes)], clay: slots, triangles: a.triangles + c.triangles, shownAt: state => state >= 2 };
}
