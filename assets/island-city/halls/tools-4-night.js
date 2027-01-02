// "我的工具房" island, layer 4, night: after dark each hall stays where it is and turns into a piece of the night
// city, as the other islands' do. What lights up: the clapperboard's chalk, film frames and reels, the boombox's
// speakers and level bars, the megaphone and its sound, the slide's charts and the light bulb. No real lights.
import * as THREE from 'three';
import { nightFor, MAG, CYAN, AMBER } from './skin.js';

const hoop = (b, slot, r, x, y, z, seg = 14) => b.put(slot, new THREE.TorusGeometry(r, .05, 4, seg), x, y, z);   // a thin ring facing the front
// where the tubes run on each building, and the colour of the pool before its door
const TUBES = {
  '影像與影片': ({ b, V }) => { const a = .38, x = -2.1 - .43 * Math.sin(a), y = 3.2 + .43 * Math.cos(a);                       // down the slate's sides, along the open stick, round the reels
    [-2.14, 2.14].forEach(x => b.rod('cyan', V(x, .66, 1.54), V(x, 2.78, 1.54), .06)); b.rod('mag', V(x, y, 1.53), V(x + 4.2 * Math.cos(a), y + 4.2 * Math.sin(a), 1.53), .06);
    hoop(b, 'cyan', .8, 1, 3.55, -.1); hoop(b, 'mag', .6, -.55, 3.35, -.35, 12); return CYAN; },
  '音樂與聲音': ({ b, V }) => { hoop(b, 'mag', .8, -1.45, 1.36, 1.6, 16); hoop(b, 'cyan', .8, 1.45, 1.36, 1.6, 16);            // round the speakers, along the lid and the handle
    b.rod('cyan', V(-2.25, 2.87, 1.57), V(2.25, 2.87, 1.57), .06); b.rod('mag', V(-1.58, 3.74, .3), V(1.58, 3.74, .3), .06); return MAG; },
  '行銷與活動': ({ b, V }) => { const g = new THREE.TorusGeometry(1.13, .05, 4, 16); g.rotateY(Math.PI / 2);                   // round the horn's mouth, along the eaves
    b.put('mag', g, -.1 + Math.cos(.3) * 1.22, 3.75 + Math.sin(.3) * 1.22, .1, 0, 0, .3);
    b.rod('cyan', V(-2.03, 2.58, 1.63), V(2.03, 2.58, 1.63), .06); [-2.03, 2.03].forEach(x => b.rod('cyan', V(x, 2.58, 1.63), V(x, 2.58, -1.43), .06)); return AMBER; },
  '工作與簡報': ({ b, V }) => { [.42, 3.16].forEach(y => b.rod('cyan', V(-2.19, y, 1.56), V(2.19, y, 1.56), .06)); [-2.19, 2.19].forEach(x => b.rod('cyan', V(x, .42, 1.56), V(x, 3.16, 1.56), .06));   // the screen's frame, a line under the title
    b.rod('mag', V(-1.95, 2.74, 1.54), V(.45, 2.74, 1.54), .05); return CYAN; } };

export const night = nightFor({ roof: [0x3a2c0c, 0xffc233, .2], TUBES });
