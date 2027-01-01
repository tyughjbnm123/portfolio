// Layer 3, colour and planting. Two things, merged into one step because the café is small:
//   materials  each slot of layer 2 gets its colour. The colours are the island's own (white walls and cream trim like
//              the zone halls, the lab island's teal for roof and awning stripes, the island's wood, its foliage
//              greens) and the materials come from the island's own mat() helper, so they are the same instances.
//              The only new colour is the coffee in the cup. The name board is lettered on a canvas, as the island's
//              other signs are; no image file is used.
//   planting   flowers, bushes, a low hedge along the front, a young tree, a window box.
// Layer 2's file is not edited: onState() swaps the materials of its meshes, and swaps the clay back below state 3.
import * as THREE from 'three';
import { builder } from './build.js';

const NAVY = 0x26324a, GLASS = 0x9fb0c4, COFFEE = 0x5a3a28, BULB = 0xf6eed8;   // all but COFFEE are in use on the island
const LEAF = [0x7fa65a, 0x8db567, 0x6f9850];                                     // the island's tree greens

// "CAFÉ" over "咖啡廳", cream on navy
function nameBoard() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 276; const x = c.getContext('2d');
  x.fillStyle = '#26324a'; x.fillRect(0, 0, 1024, 276);
  x.strokeStyle = '#e9e1cc'; x.lineWidth = 5; x.strokeRect(16, 16, 992, 244);
  x.fillStyle = '#f3efe5'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = "700 168px Georgia,'Times New Roman',serif"; try { x.letterSpacing = '14px'; } catch { }
  x.fillText('CAFÉ', 519, 118);
  x.font = "700 50px 'Microsoft JhengHei','PingFang TC','Noto Sans TC',sans-serif"; try { x.letterSpacing = '22px'; } catch { }
  x.fillStyle = '#e9e1cc'; x.fillText('咖啡廳', 523, 224);
  x.fillRect(300, 222, 96, 4); x.fillRect(628, 222, 96, 4);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return new THREE.MeshStandardMaterial({ map: t, roughness: .75 });
}

export function finish(props, kit) {
  const { mat, W, CREAM, WOOD, DARK, SAND, ROCK, accent, terracotta, pink, yellow } = kit;
  const group = new THREE.Group(); group.name = 'cafe / 3 colour and planting';

  /* ---- materials for the slots of layer 2 ---- */
  const colour = {
    wall: mat(W), trim: mat(CREAM), roof: mat(accent), awningA: mat(W), awningB: mat(accent),
    glass: mat(GLASS, { roughness: .4 }), door: mat(WOOD), wood: mat(WOOD), deck: mat(ROCK), metal: mat(DARK), chair: mat(accent),
    cup: mat(W), coffee: mat(COFFEE), signBody: mat(NAVY), signFace: nameBoard(), board: mat(NAVY),
    pot: mat(terracotta), plant: mat(LEAF[0]), paving: mat(SAND), lamp: mat(BULB), bulb: mat(BULB),
  };

  /* ---- planting and small finishing touches (café space, see 01-blockout.js for the plan) ---- */
  const b = builder();
  const FLOWER = ['pink', 'yellow', 'white'];
  // flowers on the three bushes of the deck planter
  [1.82, 2.3, 2.78].forEach((x, i) => { for (let k = 0; k < 4; k++) { const a = k * 1.7 + i; b.blob(FLOWER[(i + k) % 3], .055, x + Math.cos(a) * .15, .66 + (k % 2) * .04, 1.5 + Math.sin(a) * .13); } });
  // a window box under the side window
  b.box('pot', .2, .16, .9, -3.24, 1.1, -.3);
  [-.6, -.3, 0].forEach((z, i) => { b.blob('leafB', .12, -3.24, 1.23, z, .8); b.blob(FLOWER[i], .05, -3.27, 1.33, z + .05); });
  // a door mat on the step
  b.box('mat', .8, .02, .26, -2.2, .17, 1.33);
  // chalk lines on the menu board (front panel of the A-frame, which leans back by .24)
  b.within(1.15, .06, 1.95, .3, () => {
    const c = Math.cos(-.24), s = Math.sin(-.24);
    const line = (w, h, dx, dy) => b.box('chalk', w, h, .012, dx, .4 + dy * c - .026 * s, .11 + dy * s + .026 * c, -.24);
    line(.3, .06, 0, .27); line(.36, .03, 0, .13); line(.3, .03, -.03, .03); line(.36, .03, 0, -.07); line(.22, .03, -.07, -.17);
  });
  // a low hedge along the front of the apron, from the stepping stones to the terrace
  b.box('leafC', 2.9, .26, .26, -.02, .13, 2.48);
  // bushes at the corners
  b.blob('leafA', .3, -3.45, .2, .9, .8); b.blob('leafB', .24, -3.55, .16, .36, .8);
  b.blob('leafA', .3, 3.42, .2, -1.2, .8); b.blob('leafB', .26, 3.46, .18, -.55, .8);
  b.blob('leafA', .3, -.2, .2, -2.02, .8);
  // a young tree behind the crates
  b.cyl('trunk', .11, .15, 1.1, 5, -4.15, .55, -1.3); b.blob('leafB', .68, -4.15, 1.7, -1.3, 1.12);
  // flowers in the grass beside the stepping stones
  [[-2.95, 2.95], [-1.5, 2.85], [-2.88, 3.42], [-1.42, 3.3], [-1.58, 3.5], [-3.02, 2.6]].forEach(([x, z], i) => b.blob(FLOWER[i % 3], .05, x, .06, z));

  const planting = b.flush(group, {
    pink: mat(pink), yellow: mat(yellow), white: mat(W), pot: colour.pot, leafA: mat(LEAF[0]), leafB: mat(LEAF[1]), leafC: mat(LEAF[2]),
    mat: mat(accent), chalk: mat(CREAM), trunk: mat(WOOD),
  }, 'cafe planting');

  return {
    group, colour, triangles: planting.triangles, shownAt: (layer, state) => state >= 3,
    onState(state) { for (const slot in props.meshes) props.meshes[slot].material = (state >= 3 && colour[slot]) || props.clay[slot]; },
  };
}
