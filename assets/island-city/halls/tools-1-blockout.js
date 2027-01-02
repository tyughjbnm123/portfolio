// "我的工具房" island, layer 1, blockout: grey volumes only, one building per category. Each building's shape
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

// 影像與影片: the building is a clapperboard. The slate is the front wall with its chalked fields, the striped
// sticks sit on top with the upper one swung open; film reels behind, a film camera on a tripod by the door.
function clapper() {
  const { b, V, B, CZ } = tools();
  B('grey', 4.2, 2.5, 2.6, 0, TOP, .2);                                                                 // the slate, roof at 2.8
  B('dark', 3.9, .06, .05, 0, 2.3, 1.5); [-.75, .75].forEach(x => B('dark', .06, .5, .05, x, 2.3, 1.5));   // fields: a line across, two uprights
  [[-1.4, 2.48, .7], [0, 2.48, .8], [1.4, 2.48, .6], [-1.45, 1.55, .9], [-1.55, 1.2, .6], [1.45, 1.55, .8], [1.5, 1.2, .55]].forEach(([x, y, w]) => B('dark', w, .16, .05, x, y, 1.5));   // what is chalked in
  const stripes = at => { for (let i = 0; i < 5; i++) { const u = .25 + i * .8; at(slab([[u, 0], [u + .32, 0], [u + .54, .4], [u + .22, .4]], .62)); } };
  B('dark', 4.2, .4, .6, 0, 2.8, 1.2); stripes(g => b.put('grey', g, -2.1, 2.8, .89));                   // lower stick
  const a = .38; b.box('dark', 4.2, .4, .6, -2.1 + 2.1 * Math.cos(a) - .2 * Math.sin(a), 3.2 + 2.1 * Math.sin(a) + .2 * Math.cos(a), 1.2, 0, 0, a);   // upper stick, open
  stripes(g => b.put('grey', g, -2.1, 3.2, .89, 0, 0, a)); CZ('grey', .28, .72, -2.1, 3.2, .84, 10);      // its stripes, the hinge
  [[1, 3.55, -.3, .75], [-.55, 3.35, -.55, .55]].forEach(([x, y, z, r]) => { CZ('grey', r, .16, x, y, z, 16); CZ('dark', r * .16, .04, x, y, z + .16, 8);      // two film reels on the roof
    for (let i = 0; i < 5; i++) { const t = i / 5 * Math.PI * 2 + .3; CZ('dark', r * .22, .03, x + Math.cos(t) * r * .56, y + Math.sin(t) * r * .56, z + .16, 8); } });
  [.5, 2.6, 4.7].forEach(t => b.rod('grey', V(1.8, 1.3, 1.95), V(1.8 + Math.cos(t) * .42, TOP, 1.95 + Math.sin(t) * .42), .06));     // a film camera on its tripod
  B('dark', .34, .4, .6, 1.8, 1.3, 1.95); CZ('grey', .13, .2, 1.8, 1.5, 2.25, 8); [1.78, 2.1].forEach(z => b.cyl('dark', .19, .19, .1, 10, 1.8, 1.86, z, 0, 0, Math.PI / 2));
  return b;
}

// 音樂與聲音: the building is a boombox. A speaker either side of the door, the deck with its level bars above
// it, knobs, a carrying handle and an aerial on top, and notes coming out of it.
function boombox() {
  const { b, V, B, CZ } = tools();
  B('grey', 4.4, 2.5, 2.4, 0, TOP, .3);                                                                 // the cabinet, roof at 2.8
  [-1.45, 1.45].forEach(x => { CZ('dark', .68, .1, x, 1.25, 1.5, 18); CZ('grey', .3, .08, x, 1.25, 1.6, 12); });   // speakers
  B('dark', 2.2, .5, .06, 0, 2.12, 1.5); [.14, .3, .22, .38, .26, .16, .3].forEach((h, i) => B('grey', .16, h, .04, -.9 + i * .3, 2.17, 1.53));   // the deck and its level bars
  [-1.9, -1.45, 1.45, 1.9].forEach(x => CZ('grey', .13, .08, x, 2.42, 1.5, 10));                         // knobs
  [-1.5, 1.5].forEach(x => b.rod('grey', V(x, 2.8, .3), V(x, 3.5, .3), .16)); b.rod('grey', V(-1.58, 3.5, .3), V(1.58, 3.5, .3), .18);   // handle
  b.rod('grey', V(1.9, 2.8, -.5), V(2.4, 4.6, -.5), .06); b.blob('grey', .1, 2.4, 4.62, -.5);             // aerial
  const head = (x, y) => b.blob('dark', .24, x, y, .3, .75);                                             // notes: one alone, two joined
  head(-.75, 4.15); b.rod('dark', V(-.55, 4.15, .3), V(-.55, 5.05, .3), .07); b.rod('dark', V(-.55, 5.05, .3), V(-.2, 4.75, .3), .09);
  head(.5, 4.05); head(1.15, 4.2); b.rod('dark', V(.7, 4.05, .3), V(.7, 4.9, .3), .07); b.rod('dark', V(1.35, 4.2, .3), V(1.35, 5.05, .3), .07); b.rod('dark', V(.67, 4.9, .3), V(1.38, 5.05, .3), .14);
  return b;
}

// 行銷與活動: a booth with a megaphone on its roof, seen from the side with its sound going out; bunting along
// the eaves, posters by the door, and a target with an arrow in the middle.
function megaphone() {
  const { b, V, B, CZ } = tools();
  B('grey', 3.8, 2.2, 2.8, 0, TOP, .1); B('grey', 4, .16, 3, 0, 2.5, .1);                                // the booth and its roof, top at 2.66
  const tilt = .3, rz = tilt - Math.PI / 2, dx = Math.cos(tilt), dy = Math.sin(tilt), cx = -.1, cy = 3.75, z = .1;   // the horn points right and a little up
  b.cyl('grey', 1.05, .3, 2.4, 14, cx, cy, z, 0, 0, rz); b.cyl('dark', .9, .9, .04, 14, cx + dx * 1.2, cy + dy * 1.2, z, 0, 0, rz);   // horn, and the dark inside its mouth
  b.cyl('grey', .36, .36, .4, 10, cx - dx * 1.4, cy - dy * 1.4, z, 0, 0, rz);                            // mouthpiece
  b.rod('grey', V(-.55, 3.4, z), V(-.7, 2.66, z), .24);                                                  // grip, which holds it up
  [1.3, 1.6, 1.9].forEach(r => b.put('dark', new THREE.TorusGeometry(r, .07, 5, 8, 1), cx + dx * 1.2, cy + dy * 1.2, z, 0, 0, tilt - .5));   // sound
  for (let i = 0; i < 7; i++) { const x = -1.71 + i * .57; b.put(i % 2 ? 'dark' : 'grey', slab([[-.2, 0], [.2, 0], [0, -.34]], .04), x, 2.5, 1.62); }   // bunting
  [-1.3, 1.3].forEach(x => B('dark', .9, 1.2, .06, x, .7, 1.5));                                          // posters
  b.rod('grey', V(-1.7, TOP, 1.85), V(-1.7, 1.3, 1.85), .08); CZ('dark', .5, .08, -1.7, 1.75, 1.81, 14); CZ('grey', .34, .03, -1.7, 1.75, 1.89, 12); CZ('dark', .17, .03, -1.7, 1.75, 1.92, 10);   // target
  b.rod('grey', V(-1.7, 1.75, 1.93), V(-1.45, 2.1, 2.4), .06);                                            // arrow
  return b;
}

// 工作與簡報: the front is a projection screen on its stand. A slide is on it (a title, a pie, bars), the roller
// case runs along the top, a lectern with a microphone stands before it, a briefcase waits, and a light bulb on the roof.
function slides() {
  const { b, V, B, C, CZ, CX } = tools();
  B('grey', 4.3, 3, 2.2, 0, TOP, .4);                                                                   // the screen's box, roof at 3.3
  [-2.1, 2.1].forEach(x => B('dark', .1, 3, .06, x, TOP, 1.5)); CX('grey', .22, 4.6, 0, 3.42, 1.38, 10); [-2.32, 2.32].forEach(x => CX('dark', .27, .12, x, 3.42, 1.38, 10));   // frame, roller case
  [-1, 1].forEach(s => b.rod('grey', V(s * 2.2, 3.2, 1.42), V(s * 2.72, TOP, 1), .1));                    // the stand's legs
  B('dark', 2.4, .16, .05, -.75, 2.82, 1.5); B('dark', 1.5, .1, .05, -1.2, 2.58, 1.5); B('dark', 1.1, .08, .05, -1.4, 2.2, 1.5); B('dark', .8, .08, .05, -1.55, 2.02, 1.5);   // title and lines
  CZ('dark', .45, .05, -1.4, 1.3, 1.5, 16); b.put('grey', slab([[0, 0], [.45, 0], [.32, .32]], .05), -1.4, 1.3, 1.53);   // pie with one slice picked out
  B('dark', 1.3, .05, .05, 1.4, 1.75, 1.5); [[1, .5], [1.4, .95], [1.8, .7]].forEach(([x, h]) => B('dark', .26, h, .05, x, 1.8, 1.5));   // bars, clear of the lectern
  B('grey', .7, .85, .5, 1.5, TOP, 2); b.box('dark', .8, .06, .6, 1.5, 1.2, 2, .3, 0, 0);                 // lectern
  b.rod('dark', V(1.5, 1.2, 1.95), V(1.5, 1.55, 2.1), .04); b.blob('dark', .08, 1.5, 1.58, 2.12);         // its microphone
  B('dark', .7, .5, .22, -1.55, TOP, 2.05); [-1.7, -1.4].forEach(x => b.rod('grey', V(x, .8, 2.05), V(x, .93, 2.05), .05)); b.rod('grey', V(-1.72, .93, 2.05), V(-1.38, .93, 2.05), .05);   // briefcase
  C('dark', .24, .3, 0, 3.3, .3, 10); C('grey', .3, .3, 0, 3.6, .3, 10, .42); b.blob('grey', .55, 0, 4.35, .3, 1.1);   // light bulb
  return b;
}

const DESIGN = { '影像與影片': clapper, '音樂與聲音': boombox, '行銷與活動': megaphone, '工作與簡報': slides };
let clay = null;
// the grey building for one category, or null when this island has none by that name
export function blockout(name) {
  if (!DESIGN[name]) return null;
  clay ||= { grey: new THREE.MeshStandardMaterial({ color: 0xa9adb2, roughness: .9 }), dark: new THREE.MeshStandardMaterial({ color: 0x5f656c, roughness: .9 }) };
  const group = new THREE.Group(); group.name = 'hall / 1 blockout / ' + name;
  const { triangles } = DESIGN[name]().flush(group, clay, group.name);
  return { group, triangles, shownAt: state => state === 1 };
}
