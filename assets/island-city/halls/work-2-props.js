// "我做過什麼" island, layer 2, the real pieces: each category's building in its final shape, still in clay.
// Pieces are sorted into slots by what they are made of (wall, roof, glass ...); one mesh per slot per building.
// Layer 3 gives every slot its colour and layer 4 its night.
//
// The plinth, the doorway and the swinging door are the hall's own and stay. Nothing stands in the door's swing
// (x -.7 to .7, z 1.5 to 2.7, below 1.85) or reaches further than 3 from the middle.
import * as THREE from 'three';
import { TOP, tools } from './kit.js';

// a flat outline (x, y pairs) given thickness along +Z
function slab(points, depth) {
  const s = new THREE.Shape(); points.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false });
}
// the frame round the door that every hall keeps
const doorFrame = (B, slot = 'trim') => { [-.66, .66].forEach(x => B(slot, .12, 1.56, .1, x, TOP, 1.53)); B(slot, 1.44, .12, .1, 0, 1.86, 1.53); };
// a cardboard parcel with a strip of tape
const parcel = (B, x, y0, z, s = .4, ry = 0) => { B('card', s, s * .9, s, x, y0, z, ry); B('wood', s + .02, s * .9 + .01, s * .22, x, y0, z, ry); };
// a window on the front wall with its sill and upright
const win = (B, x, y0, w = .7, h = .7) => { B('glass', w, h, .06, x, y0, 1.5); B('trim', w + .16, .08, .14, x, y0 - .07, 1.53); B('trim', .05, h, .09, x, y0, 1.5); };

// 流程自動化: a small factory. Two chimneys, a raised bay, two gears turning each other over the door, a tank piped into the wall.
function factory({ b, V, B, C, CZ }, f) {
  B('wall', 4.2, 2.7, 3, 0, TOP, 0); B('roof', 4.24, .3, 3.04, 0, TOP, 0); B('trim', 4.4, .12, 3.2, 0, 3, 0);      // shed, a band round its foot, the roof's edge
  B('wall', 2.2, .7, 2, -.8, 3.12, -.3); B('roof', 2.4, .14, 2.2, -.8, 3.82, -.3);                                  // raised bay
  B('glass', 1.8, .32, .05, -.8, 3.32, .71); [-1.25, -.35].forEach(x => B('trim', .06, .36, .08, x, 3.3, .72));
  doorFrame(B, 'dark'); [-1.45, 1.45].forEach(x => win(B, x, 1));
  [[1.35, -.85, .36, .27, 2.1], [1.5, .2, .32, .25, 1.5]].forEach(([x, z, r, rt, h]) => { C('trim', r, h, x, 3.12, z, 10, rt); C('roof', rt + .04, .22, x, 2.7 + h, z, 10); C('dark', rt - .04, .06, x, 3.12 + h, z, 10); });   // chimneys
  f.b.blob('paper', .3, 1.4, 5.62, -.85); f.b.blob('paper', .22, 1.68, 6.05, -.8); f.b.blob('paper', .18, 1.58, 5.02, .22);   // smoke
  const gear = (s, x, y, r, teeth, turn) => { CZ(s, r, .16, x, y, 1.5, 12); CZ('metal', r * .36, .05, x, y, 1.66, 8); CZ('dark', r * .14, .03, x, y, 1.71, 6);
    for (let i = 0; i < teeth; i++) { const a = turn + i / teeth * Math.PI * 2; b.box(s, .26, .26, .16, x + Math.cos(a) * (r + .08), y + Math.sin(a) * (r + .08), 1.58, 0, 0, a); } };
  gear('roof', -.35, 2.66, .6, 8, 0); gear('popB', .78, 2.41, .38, 6, .5);                                          // the two gears
  C('metal', .5, 1.5, -2.35, TOP, .6, 12); C('roof', .52, .12, -2.35, 1.2, .6, 12); C('metal', .5, .2, -2.35, 1.8, .6, 12, .28);   // tank
  b.rod('popB', V(-2.35, 1.98, .6), V(-2.35, 2.47, .6), .14); b.rod('popB', V(-2.42, 2.4, .6), V(-2.05, 2.4, .6), .14);             // its pipe
  B('metal', .06, 1.3, 1.3, 2.1, TOP, -.3); B('trim', .1, .1, 1.5, 2.12, 1.6, -.3); [.62, .94, 1.26].forEach(y => B('dark', .07, .03, 1.3, 2.1, y, -.3));   // roller door on the side
}

// MarTech 與 CRM: the front of the building is a speech bubble. Rounded sides, a tail down to the ground, three dots
// over the door and an unread badge; a reply with someone's picture on the roof, and a funnel with leads dropping in.
function bubble({ b, V, B, C, CZ }, f) {
  B('wall', 3.2, 2.1, 1.5, 0, TOP, -.55); B('trim', 3.4, .12, 1.7, 0, 2.4, -.55); [-1.6, 1.6].forEach(x => B('glass', .06, .8, .8, x, 1, -.6));   // the house behind
  B('roof', 1.7, 2.6, 1.3, 0, TOP, .85); [-.8, .8].forEach(x => CZ('roof', 1.3, 1.3, x, 1.6, .2, 18));             // the bubble: a box between two barrels
  b.put('roof', slab([[1.2, .5], [2.05, 1.35], [2.6, .32]], 1), 0, 0, .5);                                          // its tail
  doorFrame(B); [-.75, 0, .75].forEach(x => CZ('lit', .24, .1, x, 2.38, 1.5, 12));                                  // three dots
  CZ('popC', .3, .14, 1.72, 2.72, 1.42, 12); B('lit', .08, .28, .04, 1.72, 2.58, 1.57);                             // unread badge
  b.rod('metal', V(-.9, 2.85, .8), V(-.9, 3.35, .8), .12); B('paper', 2, 1, .4, -.9, 3.3, .8);                      // the reply, on a post
  b.put('paper', slab([[-1.6, 3.35], [-1.2, 3.35], [-1.78, 2.98]], .4), 0, 0, .6);
  CZ('popA', .2, .05, -1.5, 3.95, 1, 10); B('popA', .5, .22, .05, -1.5, 3.47, 1); B('dark', .95, .12, .05, -.55, 3.92, 1); B('dark', .7, .12, .05, -.68, 3.62, 1);   // a picture and two lines
  const X = -1.6, Z = 1.95; C('popB', .1, .8, X, 1.15, Z, 10, .45); C('popB', .1, .35, X, .8, Z, 8); C('dark', .41, .02, X, 1.94, Z, 10);   // the funnel on three legs
  [1.57, 3.67, 5.76].forEach(a => b.rod('metal', V(X + Math.cos(a) * .5, TOP, Z + Math.sin(a) * .5), V(X + Math.cos(a) * .3, 1.6, Z + Math.sin(a) * .3), .07));
  f.b.blob('popC', .16, X - .1, 2.25, Z); f.b.blob('popA', .16, X + .16, 2.32, Z + .06); f.b.blob('screen', .16, X, 2.58, Z - .05);   // leads dropping in
  b.blob('popB', .14, X, .52, Z);                                                                                   // one customer out
}

// 網站建置: the front is a browser window. Title bar with its three dots and address bar, a page laid out round
// the door (which is the button), a cursor pointing at it, and </> on the roof.
function browser({ b, V, B, CZ }) {
  B('wall', 4.3, 3.1, 2.4, 0, TOP, .3); B('trim', 4.4, .1, 2.5, 0, 3.4, .3);                                        // the window
  B('roof', 4.3, .5, .12, 0, 2.9, 1.53); [['popA', -1.85], ['popB', -1.55], ['screen', -1.25]].forEach(([s, x]) => CZ(s, .1, .05, x, 3.15, 1.59, 10));   // title bar and dots
  B('paper', 2.2, .24, .05, .4, 3.03, 1.6); B('roof', 1.3, .28, .24, -1.25, 3.5, 1.38);                             // address bar, a tab
  doorFrame(B, 'roof');
  B('screen', 1.6, .75, .06, -1.15, 1.95, 1.5); CZ('popB', .13, .04, -1.62, 2.46, 1.53, 10);                        // the page: a picture with a sun and hills
  b.put('roof', slab([[-1.9, 1.97], [-1.3, 2.45], [-.95, 2.15], [-.75, 2.3], [-.4, 1.97]], .03), 0, 0, 1.53);
  B('roof', 1.5, .16, .05, 1.1, 2.52, 1.5); B('dark', 1.2, .1, .05, .95, 2.3, 1.5); B('dark', 1.4, .1, .05, 1.05, 2.06, 1.5);   // a heading and two lines
  [-1.45, 1.45].forEach(x => { B('paper', .8, .95, .06, x, .65, 1.5); B('screen', .64, .38, .04, x, 1.14, 1.52); B('dark', .5, .07, .04, x, .98, 1.52); B('popA', .34, .14, .04, x, .74, 1.52); });   // two cards
  const pts = [[0, 0], [0, -1.3], [.3, -1.02], [.52, -1.5], [.72, -1.4], [.5, -.92], [.9, -.92]], c = [.26, -.78];  // the cursor, white inside a dark edge
  b.put('dark', slab(pts, .1), .92, 1.85, 1.74); b.put('lit', slab(pts.map(([x, y]) => [c[0] + (x - c[0]) * .72, c[1] + (y - c[1]) * .72]), .05), .92, 1.85, 1.82);
  const z = .3, t = .15; [-1, 1].forEach(s => { b.rod('roof', V(s * .75, 4.55, z), V(s * 1.3, 4.1, z), t); b.rod('roof', V(s * 1.3, 4.1, z), V(s * .75, 3.65, z), t); });   // <  >
  b.rod('popA', V(-.22, 3.58, z), V(.22, 4.58, z), t);                                                              // /
}

// 品牌與活動: a stage. A truss arch with coloured lamps hanging from it, a star on top, speaker stacks on the deck
// either side of the way in, curtains and a banner, two flags behind and balloons tied to a tower.
function stage({ b, V, B, CZ }, f) {
  B('wall', 4.2, 2.3, 2.4, 0, TOP, .3); B('roof', 4.4, .14, 2.6, 0, 2.6, .3); doorFrame(B);                         // backstage
  B('roof', 2.6, .56, .06, 0, 2, 1.5); B('paper', 1.5, .12, .04, .25, 2.22, 1.52); CZ('popB', .17, .04, -.95, 2.28, 1.51, 5);   // banner
  [-.98, .98].forEach(x => B('popA', .42, 1.68, .07, x, TOP, 1.51));                                                // curtains
  [-1.35, 1.35].forEach(x => { B('wood', 1.2, .2, .6, x, TOP, 1.8); B('dark', 1.2, .14, .03, x, TOP, 2.11); });     // the deck, open in the middle
  const Z = 1.9, t = .08, zig = (n, at) => { for (let i = 0; i < n; i++) { const lo = i % 2; b.rod('metal', at(i / n, lo), at((i + 1) / n, 1 - lo), t * .8); } };
  [-1.75, 1.75].forEach(X => { [-.15, .15].forEach(d => b.rod('metal', V(X + d, .5, Z), V(X + d, 4.1, Z), t)); zig(4, (u, side) => V(X + (side ? .15 : -.15), .5 + u * 3.25, Z)); });   // towers
  [3.75, 4.1].forEach(y => b.rod('metal', V(-1.9, y, Z), V(1.9, y, Z), t)); zig(8, (u, side) => V(-1.6 + u * 3.2, side ? 4.1 : 3.75, Z));   // beam
  [['popC', -1.05], ['popB', -.35], ['screen', .35], ['popA', 1.05]].forEach(([s, x]) => { b.rod('dark', V(x, 3.72, Z), V(x, 3.58, Z), .05);   // lamps, each its own colour
    b.cyl('dark', .1, .17, .3, 8, x, 3.44, Z + .04, -.5, 0, 0); b.cyl(s, .15, .15, .04, 8, x, 3.291, Z + .1215, -.5, 0, 0); });
  const star = []; for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .22 : .52; star.push([Math.cos(a) * r, Math.sin(a) * r]); }
  b.rod('metal', V(0, 4.1, Z), V(0, 4.3, Z), .1); b.put('popB', slab(star, .14), 0, 4.72, Z - .07);                 // star
  [-1.2, 1.2].forEach(x => { B('dark', .5, .95, .45, x, .5, 1.78); CZ('metal', .16, .04, x, 1.15, 2, 10); CZ('metal', .11, .04, x, .76, 2, 10); });   // speakers
  [[-1.8, 'popC'], [1.8, 'roof']].forEach(([x, s]) => { b.rod('metal', V(x, 2.74, -.5), V(x, 4.1, -.5), .08); b.put(s, slab([[0, 0], [0, -.5], [Math.sign(-x) * .8, -.25]], .04), x, 4.1, -.52); });   // flags
  [['popC', 2, 4.85, 1.6, .26], ['popB', 1.6, 5.2, 1.75, .22]].forEach(([s, x, y, z, r]) => { f.b.blob(s, r, x, y, z, 1.2); f.b.rod('dark', V(1.75, 4.1, 1.9), V(x, y - r * 1.15, z), .025); });   // balloons
}

// 創業: a small shop just opened. Striped awning, two shop windows, a sign on the roof whose growth arrow breaks
// out of it, a hanging sign, a board on the pavement and parcels still to unpack.
function shop({ b, V, B }) {
  B('wall', 4, 2.5, 2.6, 0, TOP, .2); B('roof', 4.2, .14, 2.8, 0, 2.8, .2); doorFrame(B);                           // shop
  [-1.35, 1.35].forEach(x => { B('glass', 1.15, 1.05, .06, x, .75, 1.5); B('trim', 1.25, .45, .2, x, TOP, 1.58); B('trim', 1.27, .07, .1, x, 1.8, 1.52); B('trim', .05, 1.05, .09, x, .75, 1.5); });   // windows over their sills
  B('lit', .6, .16, .05, 0, 2.03, 1.52);                                                                            // a lit sign over the door
  b.box('wall', 3.7, .1, .86, 0, 2.17, 1.9, .44, 0, 0); [-1.48, -.74, 0, .74, 1.48].forEach(x => b.box('roof', .37, .12, .88, x, 2.18, 1.9, .44, 0, 0));   // awning and its stripes
  B('roof', 3.7, .14, .05, 0, 1.85, 2.28);                                                                          // its hanging edge
  B('paper', 3, .9, .16, 0, 2.94, 1.3); [[-.95, .25], [-.45, .4], [.05, .55]].forEach(([x, h]) => B('roof', .36, h, .05, x, 3.06, 1.39));   // roof sign: three bars going up
  b.rod('popA', V(.45, 3.3, 1.42), V(1.75, 4.15, 1.42), .12); b.cyl('popA', 0, .26, .45, 4, 1.915, 4.26, 1.42, 0, 0, -.974);   // and an arrow that leaves the sign
  b.rod('metal', V(-2, 2.3, 1.3), V(-2.5, 2.3, 1.3), .07); B('popB', .08, .5, .5, -2.32, 1.74, 1.3); B('metal', .03, .08, .03, -2.32, 2.24, 1.3);   // hanging sign
  b.box('wood', .55, .8, .05, 1.35, .68, 2.2, .22, 0, 0); b.box('wood', .55, .8, .05, 1.35, .68, 2.38, -.22, 0, 0); b.box('paper', .43, .5, .02, 1.35, .71, 2.413, -.22, 0, 0);   // pavement board
  parcel(B, -1.5, TOP, 2.15, .5); parcel(B, -1.45, .75, 2.12, .4, .3);                                              // parcels
}

const DESIGN = { '流程自動化': factory, 'MarTech 與 CRM': bubble, '網站建置': browser, '品牌與活動': stage, '創業': shop };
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
