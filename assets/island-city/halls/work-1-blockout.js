// "我做過什麼" island, layer 1, blockout: grey volumes only, one building per category. Each building's shape
// is the category itself, so it can be told apart from far away without the icon that used to sit on the roof.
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

// 流程自動化: a small factory. Two chimneys, a raised bay, two gears turning each other over the door, a tank piped into the wall.
function factory() {
  const { b, V, B, C, CZ } = tools();
  B('grey', 4.2, 2.7, 3, 0, TOP, 0);                                                  // shed, roof at 3.0
  B('grey', 2.2, .7, 2, -.8, 3, -.3); B('dark', 1.8, .32, .05, -.8, 3.2, .71);        // raised bay with a strip of windows
  C('grey', .36, 2.1, 1.35, 3, -.85, 10, .27); C('dark', .3, .16, 1.35, 4.7, -.85, 10);   // tall chimney and its band
  C('grey', .32, 1.5, 1.5, 3, .2, 10, .25); C('dark', .28, .14, 1.5, 4.15, .2, 10);       // short chimney
  b.blob('grey', .3, 1.4, 5.5, -.85); b.blob('grey', .22, 1.68, 5.95, -.8);           // smoke
  const gear = (x, y, r, teeth, turn) => { CZ('dark', r, .16, x, y, 1.5, 12); CZ('grey', r * .36, .05, x, y, 1.66, 8);
    for (let i = 0; i < teeth; i++) { const a = turn + i / teeth * Math.PI * 2; b.box('dark', .26, .26, .16, x + Math.cos(a) * (r + .08), y + Math.sin(a) * (r + .08), 1.58, 0, 0, a); } };
  gear(-.35, 2.66, .6, 8, 0); gear(.78, 2.41, .38, 6, .5);                            // the two gears, clear of the door's swing
  [-1.45, 1.45].forEach(x => B('dark', .7, .7, .06, x, 1, 1.5));                      // windows
  C('grey', .5, 1.5, -2.35, TOP, .6, 12); C('dark', .52, .12, -2.35, 1.2, .6, 12);    // tank
  b.rod('dark', V(-2.35, 1.8, .6), V(-2.35, 2.45, .6), .14); b.rod('dark', V(-2.42, 2.4, .6), V(-2, 2.4, .6), .14);   // its pipe, up and into the wall
  return b;
}

// MarTech 與 CRM: the front of the building is a speech bubble. Rounded sides, a tail down to the ground, three dots
// over the door; a reply with someone's picture on the roof, and a funnel with leads dropping in.
function bubble() {
  const { b, V, B, C, CZ } = tools();
  B('grey', 3.2, 2.1, 1.5, 0, TOP, -.55);                                                            // the house behind
  B('grey', 1.7, 2.6, 1.3, 0, TOP, .85); [-.8, .8].forEach(x => CZ('grey', 1.3, 1.3, x, 1.6, .2));   // the bubble: a box between two barrels
  b.put('grey', slab([[1.2, .5], [2.05, 1.35], [2.6, .32]], 1), 0, 0, .5);                           // its tail
  [-.75, 0, .75].forEach(x => CZ('dark', .24, .1, x, 2.38, 1.5));                                    // three dots
  b.rod('grey', V(-.9, 2.85, .8), V(-.9, 3.35, .8), .14); B('grey', 2, 1, .5, -.9, 3.3, .8);          // the reply, on a post
  b.put('grey', slab([[-1.6, 3.35], [-1.2, 3.35], [-1.78, 2.98]], .5), 0, 0, .55);
  CZ('dark', .2, .05, -1.5, 3.95, 1.05, 10); B('dark', .5, .22, .05, -1.5, 3.47, 1.05);               // someone's picture
  B('dark', .95, .12, .05, -.55, 3.92, 1.05); B('dark', .7, .12, .05, -.68, 3.62, 1.05);              // two lines of text
  // the funnel on three legs
  const X = -1.6, Z = 1.95; C('grey', .1, .8, X, 1.15, Z, 10, .45); C('grey', .1, .35, X, .8, Z, 8);
  [1.57, 3.67, 5.76].forEach(a => b.rod('grey', V(X + Math.cos(a) * .5, TOP, Z + Math.sin(a) * .5), V(X + Math.cos(a) * .3, 1.6, Z + Math.sin(a) * .3), .07));
  [[-.1, 2.25, 0], [.16, 2.32, .06], [0, 2.58, -.05]].forEach(([x, y, z]) => b.blob('dark', .16, X + x, y, Z + z)); b.blob('dark', .14, X, .52, Z);   // leads in, one customer out
  return b;
}

// 網站建置: the front is a browser window. Title bar with its three dots and address bar, a page laid out round
// the door (which is the button), a cursor pointing at it, and </> on the roof.
function browser() {
  const { b, V, B, CZ } = tools();
  B('grey', 4.3, 3.1, 2.4, 0, TOP, .3);                                               // the window, roof at 3.4
  B('dark', 4.3, .5, .12, 0, 2.9, 1.53); [-1.85, -1.55, -1.25].forEach(x => CZ('grey', .1, .05, x, 3.15, 1.59));   // title bar and dots
  B('grey', 2.2, .24, .05, .4, 3.03, 1.6);                                            // address bar
  B('grey', 1.2, .3, .3, -1.2, 3.4, 1.35);                                            // a tab
  B('dark', 1.6, .75, .06, -1.15, 1.95, 1.5);                                         // the page: a picture
  [[1.5, 1.1, 2.55], [1.2, .95, 2.3], [1.4, 1.05, 2.05]].forEach(([w, x, y]) => B('dark', w, .12, .05, x, y, 1.5));   // three lines of text
  [-1.45, 1.45].forEach(x => B('dark', .8, .95, .06, x, .65, 1.5));                   // two cards
  b.put('dark', slab([[0, 0], [0, -1.3], [.3, -1.02], [.52, -1.5], [.72, -1.4], [.5, -.92], [.9, -.92]], .14), .92, 1.85, 1.75);   // the cursor
  const z = .3, t = .14; [-1, 1].forEach(s => { b.rod('grey', V(s * .75, 4.4, z), V(s * 1.3, 3.95, z), t); b.rod('grey', V(s * 1.3, 3.95, z), V(s * .75, 3.5, z), t); });   // <  >
  b.rod('grey', V(-.22, 3.45, z), V(.22, 4.45, z), t);                                // /
  return b;
}

// 品牌與活動: a stage. A truss arch with lamps hanging from it, a star on top, speaker stacks on the deck either
// side of the way in, a banner over the door, two flags behind.
function stage() {
  const { b, V, B, C, CZ } = tools();
  B('grey', 4.2, 2.3, 2.4, 0, TOP, .3);                                               // backstage, roof at 2.6
  B('dark', 2.6, .62, .06, 0, 1.92, 1.5);                                             // banner
  [-1.35, 1.35].forEach(x => B('grey', 1.2, .2, .6, x, TOP, 1.8));                    // the deck, open in the middle
  const Z = 1.9, t = .08, zig = (a, b2, n, at) => { for (let i = 0; i < n; i++) { const u = i / n, v = (i + 1) / n, lo = i % 2; b.rod('grey', at(u, lo), at(v, 1 - lo), t * .8); } };
  [-1.75, 1.75].forEach(X => { [-.15, .15].forEach(d => b.rod('grey', V(X + d, .5, Z), V(X + d, 4.1, Z), t));       // towers
    zig(0, 0, 4, (u, side) => V(X + (side ? .15 : -.15), .5 + u * 3.25, Z)); });
  [3.75, 4.1].forEach(y => b.rod('grey', V(-1.9, y, Z), V(1.9, y, Z), t)); zig(0, 0, 8, (u, side) => V(-1.6 + u * 3.2, side ? 4.1 : 3.75, Z));   // beam
  [-1.05, -.35, .35, 1.05].forEach((x, i) => { b.rod('dark', V(x, 3.72, Z), V(x, 3.58, Z), .05); b.cyl('dark', .1, .17, .3, 8, x, 3.44, Z + .04, .5, 0, (i - 1.5) * -.16); });   // lamps
  const star = []; for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .22 : .52; star.push([Math.cos(a) * r, Math.sin(a) * r]); }
  b.rod('grey', V(0, 4.1, Z), V(0, 4.3, Z), .1); b.put('grey', slab(star, .14), 0, 4.72, Z - .07);   // star
  [-1.2, 1.2].forEach(x => { B('dark', .5, .95, .45, x, .5, 1.78); CZ('grey', .16, .04, x, 1.15, 2); CZ('grey', .11, .04, x, .76, 2); });   // speakers
  [-1.8, 1.8].forEach(x => { b.rod('grey', V(x, 2.6, -.5), V(x, 4, -.5), .08); b.put('dark', slab([[0, 0], [0, -.5], [Math.sign(-x) * .8, -.25]], .04), x, 4, -.52); });   // flags
  return b;
}

// 創業: a small shop just opened. Striped awning, two shop windows, a sign on the roof whose growth arrow breaks
// out of it, a hanging sign, a board on the pavement and crates still to unpack.
function shop() {
  const { b, V, B } = tools();
  B('grey', 4, 2.5, 2.6, 0, TOP, .2);                                                 // shop, roof at 2.8
  [-1.35, 1.35].forEach(x => { B('dark', 1.15, 1.05, .06, x, .75, 1.5); B('grey', 1.25, .45, .2, x, TOP, 1.58); });   // windows over their sills
  b.box('grey', 3.7, .1, .86, 0, 2.17, 1.9, .44, 0, 0); [-1.48, -.74, 0, .74, 1.48].forEach(x => b.box('dark', .37, .12, .88, x, 2.18, 1.9, .44, 0, 0));   // awning and its stripes
  B('grey', 3.7, .14, .05, 0, 1.85, 2.28);                                            // its hanging edge
  B('grey', 3, .9, .16, 0, 2.8, 1.3); [[-.95, .25], [-.45, .4], [.05, .55]].forEach(([x, h]) => B('dark', .36, h, .05, x, 2.92, 1.39));   // roof sign: three bars going up
  b.rod('dark', V(.45, 3.2, 1.42), V(1.75, 4.05, 1.42), .12); b.cyl('dark', 0, .26, .45, 4, 1.915, 4.16, 1.42, 0, 0, -.974);   // and an arrow that leaves the sign
  b.rod('grey', V(-2, 2.3, 1.3), V(-2.45, 2.3, 1.3), .08); B('dark', .08, .5, .5, -2.3, 1.72, 1.3);   // hanging sign
  b.box('grey', .55, .8, .05, 1.35, .68, 2.2, -.22, 0, 0); b.box('grey', .55, .8, .05, 1.35, .68, 2.38, .22, 0, 0);   // pavement board
  B('grey', .5, .4, .5, -1.5, TOP, 2.15); B('grey', .42, .36, .42, -1.45, .7, 2.12, .3);   // crates
  return b;
}

const DESIGN = { '流程自動化': factory, 'MarTech 與 CRM': bubble, '網站建置': browser, '品牌與活動': stage, '創業': shop };
let clay = null;
// the grey building for one category, or null when this island has none by that name
export function blockout(name) {
  if (!DESIGN[name]) return null;
  clay ||= { grey: new THREE.MeshStandardMaterial({ color: 0xa9adb2, roughness: .9 }), dark: new THREE.MeshStandardMaterial({ color: 0x5f656c, roughness: .9 }) };
  const group = new THREE.Group(); group.name = 'hall / 1 blockout / ' + name;
  const { triangles } = DESIGN[name]().flush(group, clay, group.name);
  return { group, triangles, shownAt: state => state === 1 };
}
