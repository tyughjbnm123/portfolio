// "我是誰" island, layer 4, night: after dark each hall stays where it is and turns into a piece of the night
// city, as the other islands' do. What lights up: the badge's picture, lanyard and waving hand, the podium's
// numbers (in neon), cup and confetti, the toolbox's shadow board, skill bars and stars. No real lights.
import { nightFor, MAG, CYAN, AMBER } from './skin.js';

// a number out of tubes, over the one made of bars by day
const digit = ({ b, V }, slot, segs, x, y, w, h) => { const X = { l: x - w / 2 + .07, r: x + w / 2 - .07 }, Y = { b: y + .07, m: y + h / 2, t: y + h - .07 }, z = 1.56;
  for (const s of segs) s.length < 2 ? b.rod(slot, V(X.l - .07, Y[s], z), V(X.r + .07, Y[s], z), .06) : b.rod(slot, V(X[s[1]], s[0] === 'u' ? Y.m : Y.b, z), V(X[s[1]], s[0] === 'u' ? Y.t : Y.m, z), .06); };
// where the tubes run on each building, and the colour of the pool before its door
const TUBES = {
  '認識我': ({ b, V }) => { [.81, 2.49].forEach(y => b.rod('cyan', V(-2.04, y, 1.56), V(-.76, y, 1.56), .06)); [-2.04, -.76].forEach(x => b.rod('cyan', V(x, .81, 1.56), V(x, 2.49, 1.56), .06));   // round the picture, under the header, under the name
    b.rod('mag', V(-2.14, 2.6, 1.55), V(2.14, 2.6, 1.55), .06); b.rod('mag', V(.85, 2.02, 1.55), V(1.95, 2.02, 1.55), .05); return CYAN; },
  '經歷': t => { const { b, V } = t; b.rod('cyan', V(.04, 2.26, 1.56), V(.04, 3.05, 1.56), .06); b.rod('cyan', V(-.21, 2.26, 1.56), V(.29, 2.26, 1.56), .06); b.rod('cyan', V(.03, 3.03, 1.56), V(-.2, 2.8, 1.56), .06);   // 1, 2 and 3
    digit(t, 'mag', ['t', 'ur', 'm', 'll', 'b'], -1.45, 1.1, .6, 1); digit(t, 'mag', ['t', 'ur', 'm', 'lr', 'b'], 1.45, .75, .5, .9); return AMBER; },
  '能力': ({ b, V }) => { b.rod('cyan', V(-2.2, 2.32, 1.6), V(2.2, 2.32, 1.6), .06); [-2.2, 2.2].forEach(x => b.rod('cyan', V(x, 2.32, 1.6), V(x, 2.32, -1), .06));   // along the lid's seam and the handle
    b.rod('mag', V(-1.12, 3.77, .3), V(1.12, 3.77, .3), .06); return MAG; } };

export const night = nightFor({ roof: [0x2e160e, 0xff7a4a, .15], TUBES });
