// "我是誰" island, layer 1, blockout: grey volumes only, one building per category. Each building's shape is the
// category itself, so it can be told apart from far away without the icon that used to sit on the roof.
//
// Every building is drawn in its hall's own space: origin at the middle of the round plinth, plinth top at y .3,
// front is +Z. Three things stay exactly where they were so that nothing else on the island has to move:
//   the plinth (radius 2.9), the doorway, and the door that strollers open (x -.55 to .55, z 1.5, 1.5 high;
//   it swings out to z 2.6, so nothing stands in front of it within x ±.75).
// Nothing reaches further than 3 from the origin.
import * as THREE from 'three';
import { TOP, tools } from './kit.js';

// a flat outline (x, y pairs) given thickness along +Z
function slab(points, depth) {
  const s = new THREE.Shape(); points.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false });
}

// 認識我: the building is a name badge. A header strip, a picture on the left, a name and lines on the right, the
// clip and the loop of its lanyard on top; a hand waves from the roof and a letterbox stands by the door.
function badge() {
  const { b, V, B, CZ } = tools();
  B('grey', 4.2, 2.8, 2.4, 0, TOP, .3); B('dark', 4.2, .5, .06, 0, 2.6, 1.5);                             // the card and its header strip, roof at 3.1
  B('dark', 1.1, 1.5, .05, -1.4, .9, 1.5); CZ('grey', .3, .05, -1.4, 1.85, 1.51, 12);                     // the picture: a head
  b.put('grey', slab([[-.45, 0], [.45, 0], [.3, .45], [-.3, .45]], .05), -1.4, .98, 1.51);                //   and shoulders
  B('dark', 1.1, .2, .05, 1.4, 2.1, 1.5); [[1.1, 1.75], [.8, 1.45], [1, 1.15]].forEach(([w, y]) => B('dark', w, .1, .05, 1.4 - (1.1 - w) / 2, y, 1.5));   // a name and three lines
  B('dark', .8, .3, .5, 0, 3.1, 1.15); const loop = new THREE.TorusGeometry(.7, .07, 5, 14); loop.scale(1, 1.4, 1); b.put('grey', loop, 0, 4.3, 1.15);   // the clip, the lanyard's loop
  const a = -.22, hx = 1.45, hy = 4.1, at = (ox, oy) => [hx + ox * Math.cos(a) - oy * Math.sin(a), hy + ox * Math.sin(a) + oy * Math.cos(a)];   // a waving hand, leaning out
  b.rod('grey', V(1.28, 3.1, .3), V(hx - .03, hy - .2, .3), .3); b.box('grey', .66, .6, .2, hx, hy, .3, 0, 0, a);          // arm and palm
  [.32, .42, .4, .3].forEach((h, i) => { const [x, y] = at(-.2475 + i * .165, .3 + h / 2); b.box('grey', .155, h, .2, x, y, .3, 0, 0, a); });   // fingers, side by side
  { const [x, y] = at(-.44, .02); b.box('grey', .17, .4, .2, x, y, .3, 0, 0, a + .9); }                                   // thumb
  [.55, .8].forEach(r => b.put('dark', new THREE.TorusGeometry(r, .05, 4, 5, .9), hx + .25, hy + .1, .3, 0, 0, -.45));      // it moves
  b.rod('grey', V(1.95, TOP, 1.9), V(1.95, 1.15, 1.9), .09); B('grey', .42, .34, .62, 1.95, 1.15, 1.9); B('dark', .05, .22, .1, 2.18, 1.3, 2.05);   // letterbox with its flag
  return b;
}

// 經歷: the building is a winners' podium. Three steps numbered 1, 2 and 3 with the door in the tallest; a cup on
// top, a rolled certificate and a pile of books on the lower steps, and a ladder up the side.
function podium() {
  const { b, V, B, C, CX } = tools();
  B('grey', 1.6, 3, 2.6, 0, TOP, .2); B('grey', 1.3, 2.2, 2.6, -1.45, TOP, .2); B('grey', 1.3, 1.6, 2.6, 1.45, TOP, .2);   // three steps: tops at 3.3, 2.5 and 1.9
  B('dark', 1.7, .12, 2.7, 0, 3.3, .2); B('dark', 1.38, .12, 2.7, -1.47, 2.5, .2); B('dark', 1.38, .12, 2.7, 1.47, 1.9, .2);   // a slab on each
  const digit = (segs, x, y, w, h, t = .14) => segs.forEach(s => s.length < 2 ? B('dark', w, t, .05, x, y + { b: 0, m: (h - t) / 2, t: h - t }[s], 1.5)   // numbers out of bars
    : B('dark', t, h / 2 + t / 2, .05, x + (s[1] === 'l' ? -1 : 1) * (w - t) / 2, y + (s[0] === 'u' ? (h - t) / 2 : 0), 1.5));
  B('dark', .16, .85, .05, .04, 2.2, 1.5); B('dark', .5, .12, .05, .04, 2.2, 1.5); b.rod('dark', V(.02, 3.02, 1.5), V(-.2, 2.8, 1.5), .13);   // 1
  digit(['t', 'ur', 'm', 'll', 'b'], -1.45, 1.1, .6, 1); digit(['t', 'ur', 'm', 'lr', 'b'], 1.45, .75, .5, .9);                 // 2 and 3
  B('dark', .8, .25, .8, 0, 3.42, .2); C('grey', .2, .45, 0, 3.67, .2, 8, .12); C('grey', .3, .9, 0, 4.12, .2, 14, .72);        // the cup: foot, stem, bowl
  [-1, 1].forEach(s => b.put('grey', new THREE.TorusGeometry(.3, .07, 5, 10), s * .8, 4.62, .2));                               //   and its handles
  CX('grey', .17, .9, -1.45, 2.79, .5, 10); CX('dark', .19, .16, -1.45, 2.79, .5, 10);                                          // a rolled certificate
  [[.8, 0, 'dark'], [.68, .25, 'grey'], [.74, -.15, 'dark']].forEach(([w, ry, s], i) => B(s, w, .16, .55, 1.45, 2.02 + i * .16, .45, ry));   // books
  [.3, .9].forEach(z => b.rod('grey', V(2.78, TOP, z), V(2.14, 2.15, z), .08)); for (let i = 1; i < 5; i++) b.rod('grey', V(2.78 - i * .128, TOP + i * .37, .3), V(2.78 - i * .128, TOP + i * .37, .9), .06);   // ladder
  return b;
}

// 能力: the building is a toolbox. A lid with two latches and a carrying handle, tools hung on a board by the
// door and three skill bars on the other side; a spanner and a hammer lean against its ends.
function toolbox() {
  const { b, V, B, CZ } = tools();
  B('grey', 4.2, 2, 2.4, 0, TOP, .3); B('grey', 4.34, .6, 2.54, 0, 2.3, .3); B('dark', 4.36, .1, 2.56, 0, 2.27, .3);   // the box, its lid (top at 2.9), the seam between
  [-1.3, 1.3].forEach(x => { B('dark', .5, .5, .08, x, 2.02, 1.57); B('grey', .3, .16, .06, x, 2.1, 1.62); });    // latches
  [-1, 1].forEach(x => b.rod('dark', V(x, 2.9, .3), V(x, 3.6, .3), .2)); b.rod('dark', V(-1.12, 3.6, .3), V(1.12, 3.6, .3), .28);   // handle
  B('dark', 1.1, 1.25, .05, -1.45, .6, 1.5);                                                                     // a board with tools hung on it:
  b.rod('grey', V(-1.7, .75, 1.54), V(-1.7, 1.45, 1.54), .09); b.put('grey', new THREE.TorusGeometry(.14, .05, 4, 8, 4.6), -1.7, 1.58, 1.54, 0, 0, 2.4);   //   a spanner
  b.rod('grey', V(-1.22, .75, 1.54), V(-1.22, 1.55, 1.54), .08); B('grey', .36, .18, .1, -1.22, 1.5, 1.54);       //   a hammer
  [[1.6, 1], [1.25, .65], [.9, .85]].forEach(([y, w]) => { B('dark', 1.2, .18, .05, 1.45, y, 1.5); B('grey', w, .12, .05, 1.45 - (1.2 - w) / 2 + .03, y + .03, 1.52); });   // three skill bars
  b.rod('grey', V(2.78, TOP, .2), V(2.32, 2.55, .2), .2); b.put('grey', new THREE.TorusGeometry(.3, .1, 4, 8, 4.4), 2.26, 2.85, .2, 0, 0, 2.5);   // a big spanner leaning on one end
  b.rod('grey', V(-2.78, TOP, .5), V(-2.36, 2.3, .5), .16); b.box('dark', .8, .34, .34, -2.33, 2.45, .5, 0, 0, .18);   // a hammer on the other
  return b;
}

const DESIGN = { '認識我': badge, '經歷': podium, '能力': toolbox };
let clay = null;
// the grey building for one category, or null when this island has none by that name
export function blockout(name) {
  if (!DESIGN[name]) return null;
  clay ||= { grey: new THREE.MeshStandardMaterial({ color: 0xa9adb2, roughness: .9 }), dark: new THREE.MeshStandardMaterial({ color: 0x5f656c, roughness: .9 }) };
  const group = new THREE.Group(); group.name = 'hall / 1 blockout / ' + name;
  const { triangles } = DESIGN[name]().flush(group, clay, group.name);
  return { group, triangles, shownAt: state => state === 1 };
}
