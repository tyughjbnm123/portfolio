// "我正在探索" island, layer 3, colour: every slot of layer 2 takes one of the island's own materials (shared
// instances from island.html's mat(), never changed here). The roofs keep the island's teal, as the old halls' did.
// No planting: a hall's plinth is small and the pieces already fill it.
let colour = null;
function palette({ mat, W, CREAM, WOOD, C3 }, key) {
  return colour ||= {
    wall: mat(W), trim: mat(CREAM), roof: mat(C3[key]), dark: mat(0x2c3238), wood: mat(WOOD), metal: mat(0x9aa3ab, { roughness: .6 }),
    glass: mat(0xcfdade, { roughness: .4 }), screen: mat(0xa9d3dc, { roughness: .35 }), lens: mat(0x24364f, { roughness: .3 }),
    paper: mat(0xfbf8f0), card: mat(0xcfa877), lit: mat(0xffffff), popA: mat(C3.about), popB: mat(C3.tools), popC: mat(C3.games) };
}
export function finish(name, { kit, layers, spot }) {
  const L2 = layers[1], c = palette(kit, spot.key);
  return { colour: c, onState(state) { for (const [slot, m] of L2.meshes) m.material = state >= 3 ? c[slot] : L2.clay[slot]; } };
}
