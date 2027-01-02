// "我是誰" island, layer 2, the real pieces: each category's building in its final shape, still in clay.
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
const doorFrame = B => { [-.66, .66].forEach(x => B('trim', .12, 1.56, .1, x, TOP, 1.53)); B('trim', 1.44, .12, .1, 0, 1.86, 1.53); };
// a window in a side wall
const sideWin = (B, x, z) => { B('glass', .06, .7, .9, x, 1.1, z); B('trim', .1, .08, 1.06, x, 1.03, z); };

// 認識我: the building is a name badge. Its header strip runs round the top and is the roof; a picture on the left,
// a name, lines and a bar code on the right; the clip and the loop of its lanyard on top. A hand waves from the
// roof and a letterbox stands by the door.
function badge({ b, V, B, CZ }, f) {
  B('wall', 4.2, 2.8, 2.4, 0, TOP, .3); B('roof', 4.26, .5, 2.46, 0, 2.62, .3); doorFrame(B);               // the card and its header, top at 3.12
  B('trim', 1.24, 1.64, .05, -1.4, .83, 1.5); B('screen', 1.1, 1.5, .05, -1.4, .9, 1.51);                 // the picture: its frame and ground,
  CZ('dark', .3, .05, -1.4, 1.85, 1.53, 12); b.put('dark', slab([[-.45, 0], [.45, 0], [.3, .45], [-.3, .45]], .05), -1.4, .95, 1.53);   //   a head and shoulders
  B('dark', 1.1, .2, .05, 1.4, 2.1, 1.5); [[1.1, 1.75], [.8, 1.45], [1, 1.15]].forEach(([w, y]) => B('metal', w, .1, .05, 1.4 - (1.1 - w) / 2, y, 1.5));   // a name and three lines
  [.05, .12, .05, .08, .05, .12, .08, .05].forEach((w, i) => B('dark', w, .28, .05, .9 + i * .145, .7, 1.5));   // a bar code
  B('metal', .8, .3, .5, 0, 3.12, 1.15); const loop = new THREE.TorusGeometry(.7, .07, 5, 14); loop.scale(1, 1.4, 1); b.put('popC', loop, 0, 4.32, 1.15);   // the clip, the lanyard's loop
  const a = -.22, hx = 1.45, hy = 4.1, at = (ox, oy) => [hx + ox * Math.cos(a) - oy * Math.sin(a), hy + ox * Math.sin(a) + oy * Math.cos(a)];   // a waving hand, leaning out
  f.b.rod('popB', f.V(1.25, 2.95, .3), f.V(hx - .03, hy - .2, .3), .3); f.b.box('popB', .66, .6, .2, hx, hy, .3, 0, 0, a);   // arm and palm
  [.32, .42, .4, .3].forEach((h, i) => { const [x, y] = at(-.2475 + i * .165, .3 + h / 2); f.b.box('popB', .155, h, .2, x, y, .3, 0, 0, a); });   // fingers, side by side
  { const [x, y] = at(-.44, .02); f.b.box('popB', .17, .4, .2, x, y, .3, 0, 0, a + .9); }                 // thumb
  [.55, .8].forEach(r => f.b.put('popC', new THREE.TorusGeometry(r, .05, 4, 5, .9), hx + .25, hy + .1, .3, 0, 0, -.45));   // it moves
  b.rod('wood', V(1.95, TOP, 1.9), V(1.95, 1.15, 1.9), .09); B('popC', .42, .34, .62, 1.95, 1.15, 1.9);   // letterbox,
  B('paper', .3, .2, .03, 1.95, 1.32, 2.22); B('popB', .05, .22, .1, 2.18, 1.3, 2.05);                    //   a letter in it, its flag up
  [-2.1, 2.1].forEach(x => sideWin(B, x, .3));
}

// 經歷: the building is a winners' podium. Three steps numbered 1, 2 and 3 with the door in the tallest and a
// carpet on each; a cup on top with confetti over it, a rolled certificate and a pile of books on the lower
// steps, and a ladder up the side.
function podium({ b, V, B, C, CX }, f) {
  B('wall', 1.6, 3, 2.6, 0, TOP, .2); B('wall', 1.3, 2.2, 2.6, -1.45, TOP, .2); B('wall', 1.3, 1.6, 2.6, 1.45, TOP, .2);   // three steps: tops at 3.3, 2.5 and 1.9
  B('roof', 1.7, .12, 2.7, 0, 3.3, .2); B('roof', 1.38, .12, 2.7, -1.47, 2.5, .2); B('roof', 1.38, .12, 2.7, 1.47, 1.9, .2); doorFrame(B);   // a carpet on each
  const digit = (segs, x, y, w, h, t = .14) => segs.forEach(s => s.length < 2 ? B('dark', w, t, .05, x, y + { b: 0, m: (h - t) / 2, t: h - t }[s], 1.5)   // numbers out of bars
    : B('dark', t, h / 2 + t / 2, .05, x + (s[1] === 'l' ? -1 : 1) * (w - t) / 2, y + (s[0] === 'u' ? (h - t) / 2 : 0), 1.5));
  B('dark', .16, .85, .05, .04, 2.2, 1.5); B('dark', .5, .12, .05, .04, 2.2, 1.5); b.rod('dark', V(.02, 3.02, 1.5), V(-.2, 2.8, 1.5), .13);   // 1
  digit(['t', 'ur', 'm', 'll', 'b'], -1.45, 1.1, .6, 1); digit(['t', 'ur', 'm', 'lr', 'b'], 1.45, .75, .5, .9);                 // 2 and 3
  B('dark', .8, .25, .8, 0, 3.42, .2); C('popB', .2, .45, 0, 3.67, .2, 8, .12); C('popB', .3, .9, 0, 4.12, .2, 14, .72);        // the cup: foot, stem, bowl
  [-1, 1].forEach(s => b.put('popB', new THREE.TorusGeometry(.3, .07, 5, 10), s * .8, 4.62, .2));                               //   and its handles
  f.b.blob('popC', .13, -.5, 5.3, .2); f.b.blob('screen', .11, .45, 5.45, .2); f.b.blob('popA', .12, .05, 5.7, .2);             // confetti
  CX('paper', .17, .9, -1.45, 2.79, .5, 10); CX('popC', .19, .16, -1.45, 2.79, .5, 10);                                         // a rolled certificate and its ribbon
  [[.8, 0, 'popC'], [.68, .25, 'paper'], [.74, -.15, 'lens']].forEach(([w, ry, s], i) => B(s, w, .16, .55, 1.45, 2.02 + i * .16, .45, ry));   // books
  [.3, .9].forEach(z => b.rod('wood', V(2.78, TOP, z), V(2.14, 2.15, z), .08)); for (let i = 1; i < 5; i++) b.rod('wood', V(2.78 - i * .128, TOP + i * .37, .3), V(2.78 - i * .128, TOP + i * .37, .9), .06);   // ladder
  sideWin(B, -2.1, .2); sideWin(B, 2.1, -.55);
}

// 能力: the building is a toolbox in the island's colour. A lid with two latches and a carrying handle, tools on
// a shadow board by the door and three skill bars on the other side; a spanner and a hammer lean against its
// ends, a spirit level lies on the lid and three stars float over it.
function toolbox({ b, V, B }, f) {
  B('roof', 4.2, 2, 2.4, 0, TOP, .3); B('roof', 4.34, .6, 2.54, 0, 2.3, .3); B('dark', 4.36, .1, 2.56, 0, 2.27, .3); doorFrame(B);   // the box, its lid (top at 2.9), the seam between
  [-1.3, 1.3].forEach(x => { B('metal', .5, .5, .08, x, 2.02, 1.57); B('dark', .3, .16, .06, x, 2.1, 1.62); });   // latches
  [-1, 1].forEach(x => b.rod('metal', V(x, 2.9, .3), V(x, 3.6, .3), .2)); b.rod('dark', V(-1.12, 3.6, .3), V(1.12, 3.6, .3), .28);   // handle
  B('dark', 1.1, 1.25, .05, -1.45, .6, 1.5);                                                                     // a shadow board with tools on it:
  b.rod('lit', V(-1.7, .75, 1.54), V(-1.7, 1.45, 1.54), .09); b.put('lit', new THREE.TorusGeometry(.14, .05, 4, 8, 4.6), -1.7, 1.58, 1.54, 0, 0, 2.4);   //   a spanner
  b.rod('lit', V(-1.22, .75, 1.54), V(-1.22, 1.55, 1.54), .08); B('lit', .36, .18, .1, -1.22, 1.5, 1.54);         //   a hammer
  [[1.6, 1, 'popB'], [1.25, .65, 'popC'], [.9, .85, 'screen']].forEach(([y, w, s]) => { B('dark', 1.2, .18, .05, 1.45, y, 1.5); B(s, w, .12, .05, 1.45 - (1.2 - w) / 2 + .03, y + .03, 1.52); });   // three skill bars
  b.rod('metal', V(2.78, TOP, .2), V(2.32, 2.55, .2), .2); b.put('metal', new THREE.TorusGeometry(.3, .1, 4, 8, 4.4), 2.26, 2.85, .2, 0, 0, 2.5);   // a big spanner leaning on one end
  b.rod('wood', V(-2.78, TOP, .5), V(-2.36, 2.3, .5), .16); b.box('metal', .8, .34, .34, -2.33, 2.45, .5, 0, 0, .18);   // a hammer on the other
  B('popB', 1.3, .14, .24, 1.2, 2.9, -.45, .25); B('screen', .3, .15, .25, 1.2, 2.9, -.45, .25);                  // a spirit level on the lid
  [-2.1, 2.1].forEach(x => sideWin(B, x, -.45));
  const star = []; for (let i = 0; i < 10; i++) { const t = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .13 : .32; star.push([Math.cos(t) * r, Math.sin(t) * r]); }
  [-.8, 0, .8].forEach((x, i) => f.b.put('popB', slab(star, .1), x, 4.35 + (i === 1 ? .15 : 0), .25));            // three stars
}

const DESIGN = { '認識我': badge, '經歷': podium, '能力': toolbox };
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
