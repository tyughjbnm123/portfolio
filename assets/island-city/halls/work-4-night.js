// "我做過什麼" island, layer 4, night: after dark each hall stays where it is and turns into a piece of the night
// city, as the first island's do. What lights up: the gears and chimney rings, the bubble's dots and outline, the
// browser's frame and </>, the stage's lamps, star and truss, the shop's sign and awning. No real lights.
import * as THREE from 'three';
import { nightFor, MAG, CYAN, AMBER } from './skin.js';

const hoop = (b, slot, r, t, x, y, z, seg, flat) => b.put(slot, new THREE.TorusGeometry(r, t, 4, seg), x, y, z, flat ? Math.PI / 2 : 0, 0, 0);   // a thin ring, upright or lying flat
// where the tubes run on each building, and the colour of the pool before its door
const TUBES = {
  '流程自動化': ({ b, V }) => { hoop(b, 'cyan', .8, .06, -.35, 2.66, 1.74, 16); hoop(b, 'mag', .56, .055, .78, 2.41, 1.74, 12);       // round the gears and the chimneys, along the roof's edge
    hoop(b, 'cyan', .37, .05, 1.35, 4.93, -.85, 10, true); hoop(b, 'cyan', .34, .05, 1.5, 4.32, .2, 10, true);
    [-2.22, 2.22].forEach(x => b.rod('mag', V(x, 3.14, 1.62), V(x, 3.14, -1.62), .06)); b.rod('mag', V(-2.22, 3.14, 1.62), V(-1.2, 3.14, 1.62), .06); b.rod('mag', V(1.3, 3.14, 1.62), V(2.22, 3.14, 1.62), .06); return CYAN; },
  'MarTech 與 CRM': ({ b, V }) => { [[.8, -1], [-.8, 1]].forEach(([x, s]) => b.put('mag', new THREE.TorusGeometry(1.32, .05, 6, 14, Math.PI), x, 1.6, 1.53, 0, 0, s * Math.PI / 2));   // the bubble's outline
    b.rod('mag', V(-.8, 2.92, 1.53), V(.8, 2.92, 1.53), .07);
    [3.3, 4.3].forEach(y => b.rod('cyan', V(-1.92, y, 1.03), V(.12, y, 1.03), .06)); [-1.92, .12].forEach(x => b.rod('cyan', V(x, 3.3, 1.03), V(x, 4.3, 1.03), .06)); return MAG; },   // round the reply
  '網站建置': ({ b, V }) => { [-2.17, 2.17].forEach(x => b.rod('cyan', V(x, .4, 1.6), V(x, 3.45, 1.6), .06)); [2.88, 3.45].forEach(y => b.rod('cyan', V(-2.17, y, 1.6), V(2.17, y, 1.6), .06));   // the window's frame
    const z = .43, t = .06; [-1, 1].forEach(s => { b.rod('mag', V(s * .75, 4.55, z), V(s * 1.3, 4.1, z), t); b.rod('mag', V(s * 1.3, 4.1, z), V(s * .75, 3.65, z), t); }); b.rod('cyan', V(-.22, 3.58, z), V(.22, 4.58, z), t); return CYAN; },   // </>
  '品牌與活動': ({ b, V }) => { b.rod('mag', V(-1.93, 4.17, 1.98), V(1.93, 4.17, 1.98), .06); [-1.93, 1.93].forEach(x => b.rod('mag', V(x, .5, 1.98), V(x, 4.17, 1.98), .06));   // the arch, and the star's outline
    const p = i => { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .27 : .6; return V(Math.cos(a) * r, 4.72 + Math.sin(a) * r, 2.0); }; for (let i = 0; i < 10; i++) b.rod('cyan', p(i), p(i + 1), .05); return MAG; },
  '創業': ({ b, V }) => { [2.96, 3.86].forEach(y => b.rod('cyan', V(-1.53, y, 1.4), V(1.53, y, 1.4), .06)); [-1.53, 1.53].forEach(x => b.rod('cyan', V(x, 2.96, 1.4), V(x, 3.86, 1.4), .06));   // round the sign, along the awning
    b.rod('mag', V(-1.85, 1.84, 2.32), V(1.85, 1.84, 2.32), .06); return AMBER; } };

export const night = nightFor({ roof: [0x16284c, 0x3f8bff, .2], TUBES });
