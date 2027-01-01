// Island extras: the 快速認識我 tour and the 島民護照 (a stamp passport).
// island.html loads this file only while the switch is on (see the loader at the end of its script), so with the
// switch off the island is exactly what it was. Everything here reaches the island through `api` and listens to the
// 'yk-island' events the island sends when something happens (an item opens, a ride starts, night falls …).

const KEY = 'yk-island-passport';     // everything the passport remembers, in this visitor's own browser
const TOUR_MS = 9000;                 // one stop, when the tour plays by itself

// The six stops of 快速認識我. `id` is an item id from island.html's D; a stop whose id no longer exists is skipped.
// Each line only restates that item's own subtitle.
const STOPS = [
  { id: 'about-me', say: '先認識我：專案管理、MarTech 和 AI 實作。' },
  { id: 'about-career', say: '我的路線：技術實作、整合行銷，再到軟體系統交付。' },
  { id: 'kb-copilot', say: '最近在做的：知識移轉、編修規範和教育訓練教材。' },
  { id: 'n8n-attendance', say: '用 n8n 做的內部打卡系統，重點在流程設計。' },
  { id: 'alain-crm', say: 'LINE CRM 的來源追蹤和標籤規則怎麼設計。' },
  { id: 'about-skills', say: '最後一站：能力、學歷、證照與培訓。' },
];
// Things to do on the island, one stamp each.
const EXP = [
  { k: 'metro', t: '搭電車' }, { k: 'ride', t: '坐遊樂設施' }, { k: 'drive', t: '開車' },
  { k: 'night', t: '看夜景' }, { k: 'game', t: '玩遊戲' },
];
const STAMP_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M9 16.5h6"/></svg>';

export function init(api) {
  const { THREE, D, islands } = api;
  const $ = s => document.querySelector(s);
  const app = $('#app'), detail = $('#detail');
  const link = document.createElement('link'); link.rel = 'stylesheet';
  link.href = new URL('./island-extras.css?v=20270101-1', import.meta.url).href; document.head.appendChild(link);

  /* ---------- what has been visited ---------- */
  const items = []; D.forEach(d => d.items.forEach((it, i) => items.push({ key: d.key, i, id: it.id, d })));
  const byId = Object.fromEntries(items.map(x => [x.id, x]));
  const TOTAL = items.length + 1;                                   // every item, plus the companion's own island
  const blank = () => ({ seen: {}, exp: {}, comp: 0, isl: {}, done: 0 });
  let S = blank();
  try { const j = JSON.parse(localStorage.getItem(KEY) || '{}'); S = { seen: j.seen || {}, exp: j.exp || {}, comp: j.comp || 0, isl: j.isl || {}, done: j.done || 0 }; } catch { }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ v: 1, ...S })); } catch { } };
  const cnt = key => D.find(d => d.key === key).items.filter(it => S.seen[it.id]).length;
  const content = () => items.filter(x => S.seen[x.id]).length + (S.comp ? 1 : 0);
  const expN = () => EXP.filter(e => S.exp[e.k]).length;
  const allDone = () => content() === TOTAL && expN() === EXP.length;

  /* ---------- interface ---------- */
  app.insertAdjacentHTML('beforeend', `
  <button class="panel pp-chip" id="pp-chip" type="button" aria-haspopup="dialog" aria-expanded="false" aria-controls="pp-panel">
    <span class="pp-mark">${STAMP_ICON}</span><span><b>島民護照</b><small id="pp-chip-n"></small></span>
  </button>
  <div class="pp-wrap" id="pp-wrap" hidden>
    <section class="panel pp-panel" id="pp-panel" role="dialog" aria-modal="true" aria-labelledby="pp-title" tabindex="-1">
      <header class="pp-head">
        <div><div class="eyebrow">Island passport</div><h2 id="pp-title">島民護照</h2></div>
        <div class="pp-n" id="pp-n"></div>
        <button class="close" id="pp-close" type="button" aria-label="關閉護照">×</button>
      </header>
      <div class="pp-body">
        <div class="pp-cert" id="pp-cert" hidden></div>
        <div class="pp-rows" id="pp-rows"></div>
        <div class="pp-exp"><h3>島上體驗</h3><div><div class="pp-badges" id="pp-badges"></div><p class="pp-how">按「逛島」下來走走，就能搭電車、坐遊樂設施和開車。</p></div></div>
        <p class="pp-next" id="pp-next"></p>
      </div>
      <footer class="pp-foot"><button type="button" id="pp-tour">快速認識我</button><span class="pp-reset"><button type="button" id="pp-reset">清除紀錄</button><button type="button" id="pp-reset-no" hidden>取消</button></span></footer>
    </section>
  </div>
  <div class="pp-toast" id="pp-toast" role="status" aria-live="polite"></div>
  <div class="panel qt-bar" id="qt-bar" hidden>
    <div class="qt-seg" id="qt-seg" aria-hidden="true"></div>
    <div class="qt-text" aria-live="polite"><small id="qt-step"></small><b id="qt-name"></b><span id="qt-line"></span></div>
    <div class="qt-btns">
      <button type="button" id="qt-prev" aria-label="上一站">‹</button>
      <button type="button" class="qt-open" id="qt-open">打開看看</button>
      <button type="button" id="qt-next">下一站</button>
      <button type="button" id="qt-end" aria-label="結束導覽">✕</button>
    </div>
  </div>`);
  const chip = $('#pp-chip'), wrap = $('#pp-wrap'), toastEl = $('#pp-toast'), bar = $('#qt-bar');

  // the chip sits just right of the toolbar on a wide screen
  const toolbar = $('.toolbar'), placeChip = () => chip.style.setProperty('--pp-tb', (toolbar.offsetWidth / 2 + 8) + 'px');
  placeChip(); new ResizeObserver(placeChip).observe(toolbar);

  function refreshDetail() {                                        // ticks in the open island's list
    const d = D.find(x => x.key === detail.dataset.island); if (!d) return;
    document.querySelectorAll('#d-items .item[data-i]').forEach(b => {
      const on = !!S.seen[d.items[+b.dataset.i]?.id]; b.classList.toggle('pp-seen', on); on ? b.title = '已逛過' : b.removeAttribute('title');
    });
  }
  function refresh() {
    const n = content();
    $('#pp-chip-n').textContent = `${n} / ${TOTAL}`;
    $('#pp-n').innerHTML = `${n} / ${TOTAL}<small>個去處</small>`;
    $('#pp-rows').innerHTML = D.map(d => `
      <button class="pp-row" type="button" data-key="${d.key}" style="--c:var(--c-${d.key})">
        <span class="pp-nm"><i>${d.no}</i>${d.name}</span>
        <span class="pp-stamps" aria-hidden="true">${d.items.map(it => `<i${S.seen[it.id] ? ' class="on"' : ''}></i>`).join('')}</span>
        <span class="pp-ct">${cnt(d.key)}/${d.items.length}</span>
      </button>`).join('') + `
      <button class="pp-row" type="button" data-key="comp" style="--c:var(--c-comp)">
        <span class="pp-nm"><i>✦</i>小精靈的小島</span>
        <span class="pp-stamps" aria-hidden="true"><i${S.comp ? ' class="on"' : ''}></i></span>
        <span class="pp-ct">${S.comp ? 1 : 0}/1</span>
      </button>`;
    $('#pp-badges').innerHTML = EXP.map(e => `<span${S.exp[e.k] ? ' class="on"' : ''}>${e.t}</span>`).join('');
    // the nearest thing still to earn
    const open = D.map(d => ({ d, left: d.items.length - cnt(d.key) })).filter(x => x.left > 0).sort((a, b) => a.left - b.left)[0];
    const next = $('#pp-next');
    if (open) next.innerHTML = `<b>下一個獎勵</b>再逛 ${open.left} 個，「${open.d.name}」這座島就完成，會放煙火。`;
    else if (!S.comp) next.innerHTML = '<b>下一個獎勵</b>五座島都逛完了。還差小精靈的小島。';
    else if (expN() < EXP.length) next.innerHTML = `<b>下一個獎勵</b>還差 ${EXP.length - expN()} 個島上體驗，就全部集滿。`;
    next.hidden = allDone();
    const cert = $('#pp-cert'); cert.hidden = !S.done;
    if (S.done) { const t = new Date(S.done), p = v => String(v).padStart(2, '0');
      cert.innerHTML = `<div class="eyebrow">Island resident</div><b>島民證</b><p>${TOTAL + EXP.length} 個章全部集滿 · ${t.getFullYear()}.${p(t.getMonth() + 1)}.${p(t.getDate())}</p>`; }
    // the index shows how many of each island have been visited, and ticks the ones that have
    document.querySelectorAll('#index-list .district[data-key]').forEach(el => {
      const d = D.find(x => x.key === el.dataset.key); if (!d) return;
      el.querySelector('.d-count').textContent = `${cnt(d.key)}/${d.items.length}`;
      el.querySelectorAll('[data-open]').forEach(b => b.classList.toggle('pp-seen', !!S.seen[d.items[+b.dataset.open.split(':')[1]]?.id]));
    });
    refreshDetail();
  }

  let toastT = 0;
  function toast(html, color, ms = 4200) {
    toastEl.innerHTML = html; toastEl.style.setProperty('--c', color || 'var(--accent)');
    toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), ms);
  }
  const bump = () => { chip.classList.remove('bump'); void chip.offsetWidth; chip.classList.add('bump'); };

  /* ---------- fireworks ---------- */
  const FW = { list: [], raf: 0, last: 0, tex: null };
  function sparkTex() {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.4, 'rgba(255,255,255,.85)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
  }
  function burst(p, color, n, power) {
    const pos = new Float32Array(n * 3), vel = new Float32Array(n * 3);
    for (let k = 0; k < n; k++) {
      const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u), sp = power * (.55 + .45 * Math.random());
      vel[k * 3] = s * Math.cos(a) * sp; vel[k * 3 + 1] = u * sp; vel[k * 3 + 2] = s * Math.sin(a) * sp;
      pos[k * 3] = p.x; pos[k * 3 + 1] = p.y; pos[k * 3 + 2] = p.z;
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const night = api.state.nightT > .5;
    const mat = new THREE.PointsMaterial({ color, size: night ? .95 : .85, map: FW.tex || (FW.tex = sparkTex()), transparent: true, depthWrite: false, fog: false, blending: night ? THREE.AdditiveBlending : THREE.NormalBlending });
    const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.renderOrder = 5; api.scene.add(pts);
    FW.list.push({ pts, pos, vel, t: 0, life: 2 });
    if (!FW.raf) { FW.last = performance.now(); FW.raf = requestAnimationFrame(stepFW); }
  }
  function stepFW(now) {
    const dt = Math.min(.1, (now - FW.last) / 1000); FW.last = now;
    for (const b of FW.list) {
      b.t += dt; const drag = Math.exp(-1.7 * dt);
      for (let k = 0; k < b.pos.length; k += 3) {
        b.vel[k] *= drag; b.vel[k + 1] = b.vel[k + 1] * drag - 4.5 * dt; b.vel[k + 2] *= drag;
        b.pos[k] += b.vel[k] * dt; b.pos[k + 1] += b.vel[k + 1] * dt; b.pos[k + 2] += b.vel[k + 2] * dt;
      }
      b.pts.geometry.attributes.position.needsUpdate = true; b.pts.material.opacity = Math.max(0, 1 - Math.pow(b.t / b.life, 2));
    }
    FW.list = FW.list.filter(b => { if (b.t < b.life) return true; api.scene.remove(b.pts); b.pts.geometry.dispose(); b.pts.material.dispose(); return false; });
    FW.raf = FW.list.length ? requestAnimationFrame(stepFW) : 0;
  }
  // A phone gets fewer, smaller bursts. With reduced motion there are none: the toast alone says it.
  function fireworks(center, color, rounds) {
    if (api.reduced) return;
    const n = api.mobile ? Math.min(3, rounds) : rounds, per = api.mobile ? 40 : 90, cols = [color, 0xffd76a, 0xfff1d0];
    for (let k = 0; k < n; k++) setTimeout(() => {
      const p = center.clone(); p.x += (Math.random() - .5) * 24; p.z += (Math.random() - .5) * 24; p.y += 26 + Math.random() * 12;
      burst(p, cols[k % cols.length], per, api.mobile ? 10 : 13);
    }, k * 360 + Math.random() * 140);
  }

  /* ---------- the lighthouse turns to colour once every stamp is in ---------- */
  // The tower is built in harbor.js. Here its glowing parts, its lamp and its two night beams are tinted, and a
  // soft halo is added at the lantern so the change also shows by day. Everything is put back by lighthouse(false).
  const LH = { on: false, timer: 0, undo: [] };
  function lighthouse(on) {
    if (on === LH.on) return;
    if (!on) { clearInterval(LH.timer); LH.undo.forEach(f => f()); LH.undo = []; LH.on = false; return; }
    const hub = api.hub, cols = [];
    hub.getObjectByName('harbour lighthouse')?.traverse(o => { const m = o.material; if (o.isMesh && m?.emissive && m.emissive.getHex() !== 0) cols.push(m.emissive, m.color); });
    const lamp = hub.children.filter(o => o.isPointLight).sort((a, b) => b.position.y - a.position.y)[0];   // the one up in the lantern
    if (lamp) cols.push(lamp.color); if (!cols.length) return;
    cols.forEach(c => { const hex = c.getHex(); LH.undo.push(() => c.setHex(hex)); });
    const sweep = hub.children.find(o => o.isGroup && o.children[0]?.material?.isShaderMaterial && o.children[0].material.uniforms?.n);
    if (sweep) {
      const old = sweep.children[0].material, m = old.clone();
      m.uniforms.n = old.uniforms.n; m.uniforms.c = { value: new THREE.Color() };
      m.fragmentShader = old.fragmentShader.replace('uniform float n;', 'uniform float n; uniform vec3 c;').replace('vec4(.55,.84,1.,', 'vec4(c,');
      if (m.fragmentShader.includes('vec4(c,')) { sweep.children.forEach(b => b.material = m); cols.push(m.uniforms.c.value); LH.undo.push(() => { sweep.children.forEach(b => b.material = old); m.dispose(); }); }
    }
    if (lamp) {
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: FW.tex || (FW.tex = sparkTex()), transparent: true, opacity: .55, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
      halo.position.copy(lamp.position); halo.scale.setScalar(11); halo.renderOrder = 4; hub.add(halo); cols.push(halo.material.color);
      LH.undo.push(() => { hub.remove(halo); halo.material.dispose(); });
    }
    LH.on = true;
    const paint = h => cols.forEach(c => c.setHSL(h, .85, .62));
    let h = .92; paint(h); if (!api.reduced) LH.timer = setInterval(() => { h = (h + .004) % 1; paint(h); }, 120);
  }

  /* ---------- earning stamps ---------- */
  const queue = [];                                                 // celebrations wait until nothing covers the island
  function flush() {
    if (api.isReading() || !wrap.hidden) return;
    while (queue.length) {
      const q = queue.shift();
      if (q.type === 'island') { const o = islands[q.key], d = o.data;
        toast(`<i>${d.no}</i><b>${d.name}</b><span>${d.items.length} / ${d.items.length}</span>這座島逛完了`, `var(--c-${d.key})`, 5200);
        fireworks(o.pos, api.C3[d.key], 6); }
      else if (q.type === 'all') { const n = TOTAL + EXP.length;
        toast(`<i>✦</i><b>島民護照</b><span>${n} / ${n}</span>全部集滿了`, 'var(--accent)', 6500);
        D.forEach((d, k) => setTimeout(() => fireworks(islands[d.key].pos, api.C3[d.key], 3), k * 500)); bump(); }
      else if (q.type === 'exp') toast(`<i>＋1</i><b>島上體驗</b>${q.t}`, 'var(--accent)', 3200);
    }
  }
  function checkAll() { if (S.done || !allDone()) return; S.done = Date.now(); save(); queue.push({ type: 'all' }); lighthouse(true); }
  function afterStamp() { checkAll(); save(); refresh(); bump(); flush(); }
  function stampItem(id) {
    const x = byId[id]; if (!x || S.seen[id]) return; S.seen[id] = Date.now();
    if (cnt(x.key) === x.d.items.length && !S.isl[x.key]) { S.isl[x.key] = Date.now(); queue.push({ type: 'island', key: x.key }); }
    afterStamp();
  }
  function stampExp(k, quiet) {
    const e = EXP.find(v => v.k === k); if (!e || S.exp[k]) return; S.exp[k] = Date.now();
    if (!quiet) queue.push({ type: 'exp', t: e.t }); afterStamp();
  }

  /* ---------- the passport panel ---------- */
  let resetArmed = false;
  const disarm = () => { resetArmed = false; $('#pp-reset').textContent = '清除紀錄'; $('#pp-reset-no').hidden = true; };
  function openPass() { refresh(); disarm(); wrap.hidden = false; chip.setAttribute('aria-expanded', 'true'); $('#pp-panel').focus({ preventScroll: true }); }
  function closePass(refocus = true) { if (wrap.hidden) return; wrap.hidden = true; chip.setAttribute('aria-expanded', 'false'); if (refocus) chip.focus({ preventScroll: true }); flush(); }
  chip.addEventListener('click', () => wrap.hidden ? openPass() : closePass());
  $('#pp-close').addEventListener('click', () => closePass());
  wrap.addEventListener('pointerdown', e => { if (e.target === wrap) closePass(); });
  $('#pp-rows').addEventListener('click', e => { const b = e.target.closest('[data-key]'); if (!b) return; closePass(false); b.dataset.key === 'comp' ? api.focusComp() : api.focus(b.dataset.key); });
  $('#pp-tour').addEventListener('click', () => { closePass(false); startTour(); });
  $('#pp-reset').addEventListener('click', () => {
    if (!resetArmed) { resetArmed = true; $('#pp-reset').textContent = '確定清除'; $('#pp-reset-no').hidden = false; return; }
    S = blank(); save(); queue.length = 0; lighthouse(false); disarm(); if (api.state.night) stampExp('night', true); refresh();
  });
  $('#pp-reset-no').addEventListener('click', disarm);

  /* ---------- 快速認識我 ---------- */
  const stops = STOPS.map(s => byId[s.id] && { ...byId[s.id], say: s.say }).filter(Boolean);
  const tour = { on: false, i: 0, auto: true, timer: 0 };
  function markStop() {                                             // the list shows which item is being presented
    const s = stops[tour.i]; if (!tour.on || detail.dataset.island !== s.key) return;
    document.querySelectorAll('#d-items .item').forEach(b => b.classList.toggle('qt-now', +b.dataset.i === s.i));
    const row = $('#d-items .item.qt-now'), box = $('#d-items');
    if (row) box.scrollTop += row.getBoundingClientRect().top - box.getBoundingClientRect().top - Math.max(8, (box.clientHeight - row.offsetHeight) / 2);
  }
  function tourShow() {
    const s = stops[tour.i], it = s.d.items[s.i], last = tour.i === stops.length - 1;
    bar.style.setProperty('--c', `var(--c-${s.key})`);
    $('#qt-step').textContent = `快速認識我 · 第 ${tour.i + 1} 站 / 共 ${stops.length} 站`;
    $('#qt-name').textContent = it.t; $('#qt-line').textContent = s.say;
    $('#qt-prev').disabled = tour.i === 0; $('#qt-next').textContent = last ? '逛完了' : '下一站';
    $('#qt-seg').innerHTML = stops.map((_, k) => `<i class="${k < tour.i ? 'done' : k === tour.i ? 'now' : ''}"></i>`).join('');
    api.focus(s.key); api.zoneState.sticky = { key: s.key, zi: islands[s.key].zoneOf[s.i] }; api.pulsePin(s.key, s.i); markStop();
    clearTimeout(tour.timer); bar.classList.toggle('run', tour.auto); bar.style.setProperty('--dur', TOUR_MS + 'ms');
    if (tour.auto) tour.timer = setTimeout(tourNext, TOUR_MS);
  }
  function tourHold() { if (!tour.on || !tour.auto) return; tour.auto = false; clearTimeout(tour.timer); bar.classList.remove('run'); }
  function tourNext() { if (tour.i < stops.length - 1) { tour.i++; tourShow(); } else endTour(true); }
  function startTour() {
    if (!stops.length) return;
    $('#tour-welcome').hidden = true; closePass(false); if (api.isDriving()) api.stopDrive(); if (api.isReading()) api.closeReader();
    tour.on = true; tour.i = 0; tour.auto = true; bar.hidden = false; document.body.classList.add('touring');
    tourShow(); $('#qt-next').focus({ preventScroll: true });
  }
  function endTour(done) {
    if (!tour.on) return; tour.on = false; clearTimeout(tour.timer); bar.hidden = true; bar.classList.remove('run'); document.body.classList.remove('touring');
    document.querySelectorAll('#d-items .item.qt-now').forEach(b => b.classList.remove('qt-now'));
    if (api.state.focus) api.unfocus();
    if (done) toast('<i>✓</i>逛完了，想看哪座島，點它就好。', 'var(--accent)', 4200);
  }
  $('#qt-next').addEventListener('click', tourNext);
  $('#qt-prev').addEventListener('click', () => { if (tour.i > 0) { tour.i--; tourShow(); } });
  $('#qt-end').addEventListener('click', () => endTour(false));
  $('#qt-open').addEventListener('click', () => { const s = stops[tour.i]; tourHold(); api.openItem(s.key, s.i); });
  // the visitor takes over: touching the scene or the list stops the tour from moving on by itself
  for (const el of [$('#scene'), detail]) el.addEventListener('pointerdown', tourHold);

  // the welcome card: a title and two buttons
  $('#tour-welcome .tour-card').outerHTML = `<div class="tour-card panel qt-card">
    <h2 id="tour-title">歡迎來到我的作品島</h2>
    <button type="button" class="qt-go" id="tour-go">快速認識我 <small>約 1 分鐘</small></button>
    <button type="button" class="qt-skip" id="tour-skip">我自己逛</button>
  </div>`;
  $('#tour-go').addEventListener('click', startTour);
  $('#tour-skip').addEventListener('click', () => { $('#tour-welcome').hidden = true; });

  /* ---------- what the island tells us ---------- */
  document.addEventListener('yk-island', e => {
    const d = e.detail;
    if (d.type === 'open') stampItem(d.id);
    else if (d.type === 'comp') { if (!S.comp) { S.comp = Date.now(); afterStamp(); } }
    else if (d.type === 'detail') { refreshDetail(); markStop(); }
    else if (d.type === 'close') flush();
    else if (d.type === 'app') { if (d.key === 'games') stampExp('game'); }
    else if (d.type === 'metro') stampExp('metro');
    else if (d.type === 'ride') stampExp('ride');
    else if (d.type === 'drive') { if (tour.on) endTour(false); stampExp('drive'); }
    else if (d.type === 'walk') { if (tour.on) endTour(false); }
    else if (d.type === 'night') { if (d.on) stampExp('night'); }
  });
  // Escape closes the passport or ends the tour before the island's own Escape handling sees it
  addEventListener('keydown', e => {
    if (e.key !== 'Escape' || api.isReading() || !$('#lightbox').hidden) return;
    if (!wrap.hidden) { closePass(); e.stopImmediatePropagation(); }
    else if (tour.on) { endTour(false); e.stopImmediatePropagation(); }
  }, true);

  if (api.state.night) stampExp('night', true);                     // already dark on arrival: no need to announce it
  if (S.done) lighthouse(true);
  refresh();
  // island.html#tour starts the tour straight away, once the island is on screen
  if (location.hash === '#tour') { const go = () => $('#loading').classList.contains('done') ? setTimeout(startTour, 700) : setTimeout(go, 200); go(); }

  return { startTour };
}
