// "我的工具房" island, layer 2, the real pieces: each category's building in its final shape, still in clay.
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
// a band in the island's colour round the foot of a building w wide and d deep centred on z, left open at the door
const band = (B, w, d, z) => { B('roof', w + .04, .3, d, 0, TOP, z - .02); [-1, 1].forEach(s => B('roof', w / 2 - .58, .3, .04, s * (w / 4 + .31), TOP, z + d / 2)); };
// a window in a side wall
const sideWin = (B, x, z) => { B('glass', .06, .7, .9, x, 1.1, z); B('trim', .1, .08, 1.06, x, 1.03, z); };

// 影像與影片: the building is a clapperboard. The slate is the whole block, chalked fields on its front; the striped
// sticks lie on top with the upper one swung open. Film reels on the roof, a strip of film down each side, and a
// film camera on its tripod by the door.
function clapper({ b, V, B, CZ }) {
  B('dark', 4.2, 2.5, 2.6, 0, TOP, .2); band(B, 4.2, 2.6, .2); doorFrame(B);                               // the slate, roof at 2.8
  B('paper', 3.9, .05, .05, 0, 2.3, 1.5); [-.75, .75].forEach(x => B('paper', .05, .5, .05, x, 2.3, 1.5));   // fields: a line across, two uprights
  [[-1.4, 2.48, .7], [0, 2.48, .8], [1.4, 2.48, .6], [-1.45, 1.55, .9], [-1.55, 1.2, .6], [1.45, 1.55, .8], [1.5, 1.2, .55]].forEach(([x, y, w], i) => B(i < 3 ? 'lit' : 'paper', w, .14, .05, x, y, 1.5));   // what is chalked in: the top row brightest
  const stripes = (y, rz) => { for (let i = 0; i < 5; i++) { const u = .25 + i * .8; b.put('paper', slab([[u, -.01], [u + .32, -.01], [u + .54, .41], [u + .22, .41]], .62), -2.1, y, .89, 0, 0, rz); } };
  const a = .38; B('dark', 4.2, .4, .6, 0, 2.8, 1.2); stripes(2.8, 0);                                    // lower stick
  b.box('dark', 4.2, .4, .6, -2.1 + 2.1 * Math.cos(a) - .2 * Math.sin(a), 3.2 + 2.1 * Math.sin(a) + .2 * Math.cos(a), 1.2, 0, 0, a); stripes(3.2, a);   // upper stick, open
  CZ('roof', .28, .72, -2.1, 3.2, .84, 10);                                                               // hinge
  [[1, 3.55, -.3, .75], [-.55, 3.35, -.55, .55]].forEach(([x, y, z, r]) => { CZ('roof', r, .16, x, y, z, 14); CZ('metal', r * .18, .05, x, y, z + .16, 6);   // two film reels on the roof
    for (let i = 0; i < 4; i++) { const t = i / 4 * Math.PI * 2 + .6; CZ('dark', r * .24, .03, x + Math.cos(t) * r * .56, y + Math.sin(t) * r * .56, z + .16, 6); } });
  [-2.1, 2.1].forEach(x => { B('paper', .05, .9, 2.2, x, .95, .2); [-.5, .2, .9].forEach(z => B('glass', .08, .56, .5, x, 1.12, z)); });   // film down each side: three frames
  [.5, 2.6, 4.7].forEach(t => b.rod('wood', V(1.8, 1.3, 1.95), V(1.8 + Math.cos(t) * .42, TOP, 1.95 + Math.sin(t) * .42), .06));        // a film camera on its tripod
  B('metal', .34, .4, .6, 1.8, 1.3, 1.95); CZ('lens', .13, .2, 1.8, 1.5, 2.25, 8); [1.78, 2.1].forEach(z => b.cyl('dark', .19, .19, .1, 10, 1.8, 1.86, z, 0, 0, Math.PI / 2));
}

// 音樂與聲音: the building is a boombox. A speaker either side of the door, the deck with its level bars above it,
// knobs, a carrying handle and an aerial on top, and notes floating out of it.
function boombox({ b, V, B, CZ }, f) {
  B('wall', 4.4, 2.5, 2.4, 0, TOP, .3); band(B, 4.4, 2.4, .3); B('roof', 4.5, .14, 2.5, 0, 2.8, .3); doorFrame(B);   // cabinet and lid, top at 2.94
  [-1.45, 1.45].forEach((x, i) => { CZ('metal', .74, .05, x, 1.36, 1.5, 16); CZ('dark', .64, .09, x, 1.36, 1.5, 16); CZ(i ? 'popC' : 'popA', .26, .08, x, 1.36, 1.59, 10); });   // speakers: rim, cone, cap
  B('dark', 2.3, .56, .06, 0, 2.1, 1.5); [.14, .3, .22, .38, .26, .16, .3].forEach((h, i) => B(['popA', 'popB', 'popC'][i % 3], .16, h, .04, -.9 + i * .3, 2.2, 1.53));   // the deck and its level bars
  [-1.9, -1.45, 1.45, 1.9].forEach(x => CZ('roof', .13, .08, x, 2.45, 1.5, 8));                           // knobs
  [-1.5, 1.5].forEach(x => b.rod('metal', V(x, 2.9, .3), V(x, 3.6, .3), .14)); b.rod('dark', V(-1.58, 3.6, .3), V(1.58, 3.6, .3), .2);   // handle
  b.rod('metal', V(1.9, 2.9, -.5), V(2.4, 4.7, -.5), .06); b.blob('popC', .12, 2.4, 4.74, -.5);            // aerial
  [-2.2, 2.2].forEach(x => sideWin(B, x, .3));
  const note = (s, x, y, h) => { f.b.blob(s, .24, x, y, .3, .75); f.b.rod(s, f.V(x + .2, y, .3), f.V(x + .2, y + h, .3), .07); };
  note('popC', -.75, 4.25, .9); f.b.rod('popC', f.V(-.55, 5.15, .3), f.V(-.2, 4.85, .3), .09);             // one note alone
  note('popB', .5, 4.15, .85); note('popB', 1.15, 4.3, .85); f.b.rod('popB', f.V(.67, 5, .3), f.V(1.38, 5.15, .3), .14);   // two joined
}

// 行銷與活動: a booth with a megaphone on its roof, seen from the side with its sound going out. Bunting along the
// eaves, a poster either side of the door, and a target with an arrow in the middle.
function megaphone({ b, V, B, CZ }, f) {
  B('wall', 3.8, 2.2, 2.8, 0, TOP, .1); band(B, 3.8, 2.8, .1); B('roof', 4, .16, 3, 0, 2.5, .1); doorFrame(B);      // the booth and its roof, top at 2.66
  const tilt = .3, rz = tilt - Math.PI / 2, dx = Math.cos(tilt), dy = Math.sin(tilt), cx = -.1, cy = 3.75, z = .1;   // the horn points right and a little up
  const on = (s, rt, rb, h, t, seg = 14) => b.cyl(s, rt, rb, h, seg, cx + dx * t, cy + dy * t, z, 0, 0, rz);        // a piece t along its axis
  on('popA', 1.05, .3, 2.4, 0); on('paper', 1.09, 1.03, .18, 1.12); on('dark', .92, .92, .04, 1.215); on('paper', .36, .36, .4, -1.4, 10);   // horn, rim, the inside of its mouth, mouthpiece
  b.rod('dark', V(-.55, 3.4, z), V(-.7, 2.66, z), .24);                                                  // grip, which holds it up
  [1.3, 1.6, 1.9].forEach(r => f.b.put('popB', new THREE.TorusGeometry(r, .07, 4, 6, 1), cx + dx * 1.2, cy + dy * 1.2, z, 0, 0, tilt - .5));   // sound
  for (let i = 0; i < 7; i++) b.put(['popA', 'popB', 'popC'][i % 3], slab([[-.2, 0], [.2, 0], [0, -.34]], .04), -1.71 + i * .57, 2.5, 1.62);   // bunting
  [-1.3, 1.3].forEach((x, i) => { B('paper', .9, 1.2, .06, x, .75, 1.5); B(i ? 'popC' : 'popA', .7, .5, .04, x, 1.35, 1.52); B('dark', .7, .1, .04, x, 1.15, 1.52); B('metal', .5, .08, .04, x - .1, .95, 1.52); });   // posters
  const tx = -2.25, tz = 1.6; b.rod('wood', V(tx, TOP, tz), V(tx, 1.3, tz), .08);                         // target on a post beside the booth
  CZ('popC', .5, .08, tx, 1.75, tz - .04, 14); CZ('paper', .34, .03, tx, 1.75, tz + .04, 12); CZ('popC', .17, .03, tx, 1.75, tz + .07, 8);
  b.rod('dark', V(tx, 1.75, tz + .08), V(tx + .25, 2.1, tz + .55), .06); b.blob('popA', .09, tx + .25, 2.1, tz + .55);   // arrow
  [-1.9, 1.9].forEach(x => sideWin(B, x, -.2));
}

// 工作與簡報: the front is a projection screen on its stand. A slide is on it (a title, a pie, bars), the roller
// case runs along the top, a lectern with a microphone stands before it, a briefcase waits, and an idea floats over the roof.
function slides({ b, V, B, CZ, CX }, f) {
  B('wall', 4.3, 3, 2.16, 0, TOP, .38); B('roof', 4.4, .12, 2.3, 0, 3.3, .3); B('paper', 4.1, 2.9, .04, 0, .36, 1.48); doorFrame(B, 'dark');   // the box, its roof, the screen
  [-2.1, 2.1].forEach(x => B('dark', .1, 3, .06, x, TOP, 1.49)); CX('roof', .22, 4.6, 0, 3.42, 1.38, 10); [-2.32, 2.32].forEach(x => CX('dark', .27, .12, x, 3.42, 1.38, 10));   // frame, roller case
  [-1, 1].forEach(s => b.rod('metal', V(s * 2.2, 3.2, 1.42), V(s * 2.72, TOP, 1), .1));                   // the stand's legs
  B('dark', 2.4, .16, .05, -.75, 2.82, 1.5); [[1.5, -1.2, 2.58], [1.1, -1.4, 2.2], [.8, -1.55, 2.02]].forEach(([w, x, y]) => B('metal', w, .08, .05, x, y, 1.5));   // title and lines
  CZ('popB', .45, .05, -1.4, 1.3, 1.5, 16); b.put('popA', slab([[0, 0], [.45, 0], [.32, .32]], .05), -1.4, 1.3, 1.53);   // pie with one slice picked out
  B('dark', 1.3, .05, .05, 1.4, 1.75, 1.5); [[1, .5, 'popA'], [1.4, .95, 'popB'], [1.8, .7, 'popC']].forEach(([x, h, s]) => B(s, .26, h, .05, x, 1.8, 1.5));   // bars, clear of the lectern
  B('wood', .7, .85, .5, 1.5, TOP, 2); b.box('dark', .8, .06, .6, 1.5, 1.2, 2, .3, 0, 0);                 // lectern
  b.rod('dark', V(1.5, 1.2, 1.95), V(1.5, 1.55, 2.1), .04); b.blob('metal', .08, 1.5, 1.58, 2.12);        // its microphone
  B('card', .7, .5, .22, -1.55, TOP, 2.05); [-1.7, -1.4].forEach(x => b.rod('dark', V(x, .8, 2.05), V(x, .93, 2.05), .05)); b.rod('dark', V(-1.72, .93, 2.05), V(-1.38, .93, 2.05), .05);   // briefcase
  [-2.15, 2.15].forEach(x => sideWin(B, x, .2));
  f.C('metal', .2, .28, 0, 3.75, .3, 8); f.b.blob('popB', .5, 0, 4.5, .3, 1.1);                           // a light bulb, lit
  [.6, 1.57, 2.54].forEach(a => f.b.rod('popA', f.V(Math.cos(a) * .78, 4.55 + Math.sin(a) * .78, .3), f.V(Math.cos(a) * 1.1, 4.55 + Math.sin(a) * 1.1, .3), .07));
}

const DESIGN = { '影像與影片': clapper, '音樂與聲音': boombox, '行銷與活動': megaphone, '工作與簡報': slides };
const TONE = { dark: 0x5f656c, lens: 0x4f565e, glass: 0x8f979e, roof: 0x989da3, wood: 0xa3a7ab, metal: 0x9ea3a8, lit: 0xd2d5d8, paper: 0xcfd2d5 };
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
