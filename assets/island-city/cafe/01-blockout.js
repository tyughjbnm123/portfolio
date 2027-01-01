// Layer 1, blockout: grey volumes only. It fixes the footprint, the heights, the terrace and the way in from the
// road, and nothing else. From layer 2 on the real pieces stand in for these, so this group is shown at state 1 only.
//
// Plan (café space, front is +Z, the ring road lies 3.7 in front of the origin):
//
//        x -3.1                .5                 3.1
//   z -1.7 +-------------------+
//          |                   +------------------+ -1.5
//          |       shop        |  terrace under   |
//          |  3.6 x 2.8 x 2.6  |  a pergola       |
//          |  door    window   |  2.6 x 2.8       |
//    1.1   +--[  ]--[======]---+                  |
//          |      paved apron  +------------------+  1.3
//    2.2   +----+    +----------------------------+
//               |path|   grass verge
//    3.7  ======+====+=========== ring road ======
import * as THREE from 'three';

export function blockout() {
  const group = new THREE.Group(); group.name = 'cafe / 1 blockout';
  const grey = new THREE.MeshStandardMaterial({ color: 0xa9adb2, roughness: .9 });       // volumes
  const dark = new THREE.MeshStandardMaterial({ color: 0x5f656c, roughness: .9 });       // openings: door, window
  const floor = new THREE.MeshStandardMaterial({ color: 0xc9ccce, roughness: .95 });     // ground people walk on
  const add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; group.add(o); return o; };
  const box = (w, h, d, m, x, y, z) => add(new THREE.BoxGeometry(w, h, d), m, x, y, z);
  const cyl = (r, h, m, x, y, z, seg = 12) => add(new THREE.CylinderGeometry(r, r, h, seg), m, x, y, z);

  // the shop, with a flat roof that overhangs a little
  box(3.6, 2.6, 2.8, grey, -1.3, 1.3, -.3);
  box(3.9, .25, 3.1, grey, -1.3, 2.72, -.3);
  box(.5, .6, .5, grey, -2.4, 3.15, -1.1);                        // roof vent
  box(2.6, .8, .25, grey, -1.3, 3.3, 1.05);                       // signboard on the front edge of the roof
  box(.9, 1.7, .06, dark, -2.2, .85, 1.13);                       // door
  box(1.7, 1.1, .06, dark, -.55, 1.45, 1.13);                     // serving window
  box(3.4, .1, .8, grey, -1.3, 2.1, 1.5).rotation.x = .3;         // awning over door and window

  // the terrace beside the shop: a low deck under a pergola, two tables with two seats each
  box(2.6, .12, 2.8, floor, 1.8, .06, -.1);
  for (const x of [.75, 2.85]) for (const z of [-1.25, 1.05]) box(.14, 2.3, .14, grey, x, 1.27, z);
  for (const z of [-1.25, 1.05]) box(2.5, .12, .14, grey, 1.8, 2.48, z);
  for (const x of [.75, 1.45, 2.15, 2.85]) box(.1, .1, 2.7, grey, x, 2.59, -.1);
  for (const z of [-.8, .55]) {
    cyl(.4, .62, grey, 1.8, .43, z);
    for (const dx of [-.66, .66]) box(.34, .45, .34, grey, 1.8 + dx, .345, z);
  }

  // the ground in front: a paved apron along the shopfront and a path across the grass verge to the ring road
  box(6.2, .06, 1.1, floor, 0, .03, 1.65);
  box(1.1, .04, 1.5, floor, -2.2, .02, 2.95);
  box(.5, .8, .1, grey, -.2, .43, 1.75).rotation.x = -.2;         // menu board on the apron
  for (const x of [-2.9, -1.45]) box(.4, .45, .4, grey, x, .285, 1.38);   // planters either side of the door
  cyl(.18, 1.2, dark, -2.2, .66, 2.3, 8);                         // a person, for scale (1.2 tall)

  return { group, shownAt: (layer, state) => state === 1 };
}
