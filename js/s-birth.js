// 3단계 자연분만: 집에서 진통이 시작되고, 진통실에서 호흡으로 버티며 내진을 받고, 다 열리면 분만실에서 민다
const CANAL = (() => {                                   // 산도 가운데 길(눕힌 좌표)과 한 점마다의 방향
  const k = [[206, 22], [226, 42], [246, 62], [264, 80], [279, 93], [292, 101], [305, 101], [317, 95], [331, 84], [347, 69], [364, 52], [384, 32], [404, 12]], p = [];
  for (let i = 0; i < k.length - 1; i++) { const a = k[Math.max(0, i - 1)], b = k[i], c = k[i + 1], d = k[Math.min(k.length - 1, i + 2)]; for (let t = 0; t < 1; t += .02) p.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); }
  const o = [p[0]]; let need = 1; for (let i = 1; i < p.length; i++) { let a = p[i - 1], l = Math.hypot(p[i][0] - a[0], p[i][1] - a[1]); while (l >= need) { const u = need / l; a = [lerp(a[0], p[i][0], u), lerp(a[1], p[i][1], u)]; o.push(a); l -= need; need = 1; } need -= l; } return o;
})();
const canalAt = s => { const n = CANAL.length - 1, i = clamp(Math.floor(s), 0, n - 1), a = CANAL[i], b = CANAL[i + 1], u = s - i, m = CANAL[Math.max(0, i - 3)], q = CANAL[Math.min(n, i + 4)], l = Math.hypot(q[0] - m[0], q[1] - m[1]); return { x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u), tx: (q[0] - m[0]) / l, ty: (q[1] - m[1]) / l }; };
const nearS = (x, y) => { let b = 1e9, s = 0; CANAL.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - y); if (d < b) { b = d; s = i; } }); return s; };
const S_IN = nearS(268, 84), S_CX = nearS(288, 100), S_OUT = nearS(322, 91);
const STEPS = ['집', '진통실', '분만실', '탄생'];
const AID = [{ k: 'walk', n: '걷기', s: '빨리 열림' }, { k: 'rub', n: '허리 마사지', s: '고통 줄어듦' }, { k: 'epi', n: '무통주사', s: '한 번만' }];
const CRY = ['으윽!', '아아악!', '흐읍!', '아악!'];
const glove = softRamp(['#3c6f8f', '#5c9ab8', '#8cc3d8', '#bfe3ee', '#e6f7fb']), scrub = softRamp(['#1f4b4a', '#2f6b67', '#468c84', '#6fb0a4']);
let lieReady;
function loadLie() {
  return lieReady ||= Promise.all(LIE.map(l => new Promise(r => { const i = new Image(); i.onerror = r; i.onload = () => { l.im = i; try { const c = document.createElement('canvas'); c.width = LIE_W; c.height = LIE_H; const q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(i, 0, 0); l.px = new Uint32Array(q.getImageData(0, 0, LIE_W, LIE_H).data.buffer); } catch (e) { } r(); }; i.src = l.u; })));
}
const inCav = v => (v & 255) < 150 && ((v >> 8) & 255) < 30 && ((v >> 16) & 255) < 32 && (v & 255) > 80;

const Birth = {
  minH: 325,
  async enter() {
    const P = G.P, B = P.birth; P.stage = 'birth'; P.clock = DUE; if (B.start) [P.hp, P.stress] = B.start; else B.start = [P.hp, P.stress]; P.immuneB = 0; P.maxHp = 100; B.type = 'natural'; play('womb'); document.body.classList.add('inside'); const h = $('hud'); h.hidden = false; h.dataset.s = 'birth'; $('hint').hidden = true;
    buildStats(['hp', 'stress', 'immune']); $('st-hp').querySelector('span').textContent = '아기 체력'; $('route').innerHTML = STEPS.map(n => `<li><i><s></s></i>${n}</li>`).join('');
    $('mom').innerHTML = [['m', '엄마 체력', '#ff9d5c'], ['w', '엄마 정신력', '#8fd0ff'], ['a', '진통', '#ff5a4a'], ['b', '참는 통증', '#e58ad8']].map(([k, n, c]) => `<div class="st" id="g-${k}" style="--c:${c}"><div><span>${n}</span><span></span></div><u><s></s></u></div>`).join('');
    Object.assign(this, { where: 'home', mode: 'open', t: 0, ph: .12, per: 5, c: 0, hold: 0, after: null, veil: null, jd: {}, nc: 0, mins: 0, pushMins: 0, dil: 0, d0: rand(2.4, 3.6), known: 0, exam: 0, broke: false, early: Math.random() < .12, ready: 0, A: 0, B: 0, spike: 0, pu: 0, bu: 0, mst: 100, will: rand(80, 98), spent: 0, zero: 0, ex: null, pan: 0, wetT: 0, askN: 0, mutter: 6, last: 0, sore: 0, epi: 0, cared: -1, told: {}, lock: 0, p: 0, pk: 0, turned: 0, inset: 0, insetOn: 0, n: 0, end: 0, drops: [], words: [], face: 0, hp0: P.hp, st0: P.stress, hard: B.comp === 'none' ? 1 : 1.3, dirty: 1, paint: 0, fr: -1, cut: 0, cry: 0, rooms: {}, asked: 0, wet: 0 });
    this.S1 = this.S = 77 * (B.comp === 'macro' ? 1.13 : 1); this.breech = B.comp === 'breech'; this.sEnd = S_OUT + this.S * (this.breech ? .84 : .82); this.s0 = nearS(this.breech ? 258 : 260, this.breech ? 74 : 76) + (this.breech ? 6 : 4); this.pc = (S_OUT + this.S * (this.breech ? .47 : .08) - this.s0) / (this.sEnd - this.s0);
    this.baby = document.createElement('canvas'); this.baby.width = this.baby.height = 216; this.out = document.createElement('canvas'); this.out.width = LIE_W + 8; this.out.height = LIE_H; this.wide = new Float32Array(CANAL.length);
    save(); this.pads(); await loadLie(); this.field(); say('진통이 오면 기록기의 점이 가운데 줄에 닿을 때 호흡하세요', 5);
  },
  exit() { document.body.classList.remove('inside'); $('hud').hidden = true; $('stats').innerHTML = ''; $('mom').innerHTML = ''; $('route').innerHTML = ''; pad(); say(''); },
  pads() {                                               // 장소마다 단추가 다르다
    const W = this.where, big = (id, n) => `<button id="${id}"><span>${n}</span><small></small></button>`, on = (id, f) => { const b = $(id); b.addEventListener('pointerdown', e => { e.preventDefault(); audioOn(); f(); }); b.onclick = e => { if (e.detail === 0) f(); }; };
    if (W === 'room') { pad('one', big('push', '')); on('push', () => this.tap()); }
    else {
      pad('labor', '<div class="two">' + big('breath', '호흡하기') + (W === 'home' ? big('leave', '병원 가기') : W === 'ward' ? big('early', '힘주기') : '') + '</div>' + (W === 'ward' ? '<div class="care">' + AID.map(a => `<button id="c-${a.k}">${a.n}<small></small></button>`).join('') + '</div>' : '')); on('breath', () => this.tap());
      if (W === 'home') $('leave').onclick = () => { audioOn(); this.leave(); }; if (W === 'ward') { on('early', () => this.strain()); for (const a of AID) $('c-' + a.k).onclick = () => { audioOn(); this.aid(a.k); }; }
    } this.label();
  },
  // ---- 진통의 물결: ph가 1 늘면 진통 한 번
  span() { return this.where === 'room' ? [.3, .94] : [.36, .92]; },
  shape(ph) { const u = ph - Math.floor(ph), [a, b] = this.span(); return u < a || u > b ? 0 : Math.sin((u - a) / (b - a) * Math.PI) ** .8; },
  str() { return this.where === 'home' ? .34 + this.nc * .06 : this.where === 'ward' ? lerp(.45, 1, clamp((this.dil - 2) / 7, 0, 1)) : 1; },
  beatAt(n, k) { const [a, b] = this.span(); return n + a + (b - a) * [.26, .5, .74][k]; },
  busy() { return this.hold > 0 || !!this.veil; },
  wait(s, f) { this.hold = s; this.after = f; },
  cutTo(text, f, d = 1.7) { this.veil = { t: 0, d, text, f }; this.hold = d; this.after = null; },
  label() {
    const set = (id, n, s, cls, off) => { const b = $(id); if (!b) return; const a = b.querySelector('span'), q = b.querySelector('small'); if (a && n && a.textContent !== n) a.textContent = n; if (q && q.textContent !== s) q.textContent = s; const k = cls ? 'go' : ''; if (b.className !== k) b.className = k; if (b.disabled !== !!off) b.disabled = !!off; };
    const con = this.c > .2, W = this.where, M = this.mode, z = this.busy();
    if (W === 'room') { M === 'push' ? set('push', this.lock ? '힘이 풀렸습니다' : z ? '잠깐 힘 빼기' : con ? '밀어내기' : '숨 고르기', this.lock ? '이번 진통이 지나가야 합니다' : z ? '어깨를 돌리는 중입니다' : con ? (this.spent ? '정신력이 바닥나 힘이 약합니다' : '게이지가 가득 차기 전에 멈추세요') : '지금은 쉬어야 고통이 내려갑니다', con && !this.lock && !z, this.lock || z) : M === 'out' ? set('push', '탯줄 자르기', '아기가 나왔습니다', 1) : set('push', '잠시만요', '아기가 첫 숨을 쉽니다', 0, 1); return; }
    if (this.ex) set('breath', '', '내쉬면 덜 아픕니다', this.ex.t > 1.2 && this.ex.t < 5 && this.ex.br < 3, this.ex.t > 5); else set('breath', '', this.lock ? '호흡을 놓쳤습니다' : con ? '점이 가운데 올 때' : '진통을 기다립니다', con && !this.lock && !z, this.lock || z);
    if (W === 'home') set('leave', '', this.ready ? '지금 가야 합니다' : '아직 이릅니다', this.ready, !this.ready || z);
    if (W === 'ward') { set('early', '', this.B > 40 ? '참기 힘듭니다' : '아직 다 안 열림', 0, z || this.lock); for (const a of AID) { const no = this.aidNo(a.k), b = $('c-' + a.k), off = !!no || con || z || this.cared === Math.floor(this.ph + .1); b.disabled = off; const s = no || a.s; if (b.lastChild.textContent !== s) b.lastChild.textContent = s; } }
  },
  aidNo(k) { return k === 'walk' ? (this.epi ? '주사 뒤 불가' : this.broke ? '파수 뒤 불가' : '') : k === 'epi' ? (this.epi ? '맞았습니다' : !this.known || this.known < 3 ? '3cm부터' : this.known >= 8 ? '너무 늦음' : '') : ''; },
  // ---- 조작
  tap() {
    if (G.modal || !this.F) return; if (this.where === 'room') return this.push(); if (this.ex) { const x = this.ex; if (x.t > 1.2 && x.t < 5 && x.br < 3 && x.t - x.last > .55) { x.last = x.t; x.br++; this.heart(1); sfx('breath'); this.words.push({ w: '후우', t: 0, x: 0, c: '#dff6ff' }); } return; } if (this.busy() || this.lock) return;
    const n = Math.floor(this.ph); let best = -1, bd = 9; for (let k = 0; k < 3; k++) { const d = (this.ph - this.beatAt(n, k)) * this.per; if (!this.jd[n * 3 + k] && Math.abs(d) < Math.abs(bd)) { bd = d; best = k; } }
    if (best < 0 || this.c <= .02 && Math.abs(bd) > .3) return; if (Math.abs(bd) < .27) { this.jd[n * 3 + best] = 1; this.hit(); } else if (bd < 0 && bd > -.62) { this.jd[n * 3 + best] = -1; this.miss('너무 빨랐습니다'); }
  },
  hit() { this.spike = Math.max(-22, this.spike - 11); this.B = Math.max(0, this.B - 7); this.heart(1.2); if (this.where === 'ward') this.dil = Math.min(10, this.dil + .15 * this.eff()); this.mst = Math.min(100, this.mst + .8); sfx('breath'); this.words.push({ w: '후우', t: 0, x: rand(-6, 6), c: '#dff6ff' }); this.dirty = 1; },
  heart(v) { this.will = clamp(this.will + v, 0, 100); if (this.will <= 0) this.zero = 1; else if (this.will > 22) this.zero = this.spent = 0; },
  eff() { return this.spent ? .65 : 1; },                 // 정신력이 바닥나면 열리는 것도 미는 것도 더디다
  miss(w) { this.heart(this.where === 'home' ? -.8 : -2); this.spike = Math.min(38, this.spike + (this.where === 'home' ? 5 : 11)); if (w) this.words.push({ w, t: 0, x: 0, c: '#ffc2a8' }); },
  strain() {                                             // 다 열리기 전에 힘을 주면 체력만 빠진다
    if (G.modal || this.busy() || this.lock || this.where !== 'ward') return; this.mst = Math.max(0, this.mst - 9); this.heart(-2); this.B = Math.max(0, this.B - 34); this.face = Math.max(this.face, .5); sfx('push'); if (!calmMotion) G.shake = 1.4; $('g-m').classList.remove('up'); void $('g-m').offsetWidth; $('g-m').classList.add('up'); say('아직 다 열리지 않아 엄마 체력만 빠집니다', 2.4);
  },
  aid(k) {
    if (G.modal || this.busy() || this.c > .2 || this.aidNo(k) || this.where !== 'ward' || this.cared === Math.floor(this.ph + .1)) return; this.cared = Math.floor(this.ph + .1); sfx('good');
    if (k === 'walk') { this.dil = Math.min(this.broke ? 10 : 7, this.dil + .6); this.mst = Math.max(0, this.mst - 10); this.mins += 25; this.heart(2); this.cutTo('복도를 천천히 걸었습니다', () => sfx('step')); this.dirty = 1; }
    else if (k === 'rub') { this.spike = Math.max(-22, this.spike - 20); this.B = Math.max(0, this.B - 14); this.mst = Math.min(100, this.mst + 6); this.heart(5); this.words.push({ w: '쓱쓱', t: 0, x: 60, c: '#ffe9a8' }, { w: '쓱쓱', t: -.5, x: 70, c: '#ffe9a8' }); say('허리를 문질러 주니 한결 낫습니다', 2.2); }
    else { this.epi = 1; this.heart(18); this.mins += 20; this.spike = 0; this.cutTo('무통주사: 고통은 줄고 미는 힘은 약해집니다', () => { this.A *= .4; }); }
  },
  leave() { if (!this.ready || this.busy() || this.where !== 'home') return; sfx('good'); this.mins += 30; this.cutTo('병원으로 갑니다', () => { this.where = 'ward'; this.dil = this.d0; this.ph = Math.floor(this.ph) + 1.02; this.spike = 0; this.lock = 0; this.inset = 0; this.pads(); say(this.broke ? '진통실에 누웠습니다. 양수가 터져 걸을 수는 없습니다' : '진통실에 누웠습니다. 먼저 내진을 받습니다', 3); }, 2); },
  zone() {                                               // 어디가 느리고 어디가 빠른지
    const p = this.p, c = this.pc; return this.breech ? (p > c - .2 && p < c + .03 ? .5 : p > c ? 2.2 : 1.05) : (p > c - .16 && p < c + .03 ? .55 : p > c ? 2 : 1.05);
  },
  push() {
    if (this.mode === 'out') { if (this.end > .7) { this.mode = 'cut'; this.end = 0; sfx('click'); this.label(); } return; } if (this.mode !== 'push' || this.busy()) return; if (this.lock) { sfx('bad'); return; }
    const con = this.c > .2, tired = this.mst < 30 ? 1.35 : 1, e = this.epi ? .6 : 1; sfx('push'); if (!calmMotion) G.shake = 1.3; this.mst = Math.max(0, this.mst - .28);
    if (con) { this.p += .0044 * this.zone() * this.eff() * (this.epi ? .76 : 1) / Math.sqrt(this.hard); this.pu += 2.05 * this.hard * tired * e; this.bu += 1.5 * e; } else { this.pu = Math.min(Math.max(this.pu, 12), this.pu + 4); this.bu = Math.min(Math.max(this.bu, 6), this.bu + 2); if (!this.told.rest) { this.told.rest = 1; say('진통이 없을 때 밀면 고통만 쌓입니다. 쉬었다가 진통이 올 때 미세요', 3.4); } }
  },
  splash(n, s0) { for (let i = 0; i < n; i++) this.drops.push({ s: s0 + rand(-6, 10), o: rand(-5, 5), v: rand(26, 62), t: -rand(.9), l: rand(1.1, 1.9), z: pick([1, 1, 2]) }); },
  scream(why) {
    const P = G.P, k = this.hard > 1 ? 1.25 : 1; this.n++; this.heart(this.where === 'room' ? -5 : -8); vit('stress', 3.6 * k); vit('hp', -1.5 * k); if (P.hp < 5) P.hp = 5; sfx('scream'); this.face = 1.5; this.words.push({ w: pick(CRY), t: 0, x: rand(-8, 8), c: '#ffe07a' }); flashStat('stress'); if (!calmMotion) G.shake = 3; if (why) say(why, 2.6);
  },
  // ---- 시간이 흐른다
  update(dt) {
    const P = G.P, W = this.where; this.t += dt; this.face -= dt; G.shake = Math.max(0, G.shake - dt * 10); if (!this.F) return;
    if (this.veil) { const v = this.veil; v.t += dt; if (!v.done && v.t >= v.d / 2) { v.done = 1; v.f && v.f(); } if (v.t >= v.d) this.veil = null; }
    if (this.ex) this.examRun(dt); else if (this.hold > 0) { this.hold -= dt; if (this.hold <= 0) { this.hold = 0; const f = this.after; this.after = null; f && f(); } }
    else if (this.mode === 'open' || this.mode === 'push') {
      const want = W === 'home' ? 5 : W === 'ward' ? lerp(6.2, 4.9, clamp((this.dil - 2) / 8, 0, 1)) : W === 'move' ? 4.6 : 6.2; this.per += (want - this.per) * Math.min(1, dt); const n0 = Math.floor(this.ph); this.ph += dt / this.per; if (Math.floor(this.ph) > n0) { this.nc++; if (W === 'home') this.ready ||= this.nc >= 2; }
      this.mins += dt * (W === 'home' ? 14 : W === 'ward' ? 7.5 : W === 'move' ? .5 : 1.1); if (W === 'room') this.pushMins += dt * 1.1; this.live(dt, W);
    }
    const see = this.where === 'ward' && (this.ex ? this.ex.t < 6.4 : this.insetOn === 2) ? 1 : 0; this.pan += clamp(see - this.pan, -dt * 2.4, dt * 2.4); if (this.wetT > 0) this.wetT = Math.max(.001, this.wetT - dt); this.inset += ((this.insetOn ? 1 : 0) - this.inset) * Math.min(1, dt * 9);
    if (this.mode === 'out') { this.end += dt; this.A += (30 - this.A) * dt * 2; this.B += (18 - this.B) * dt * 2; }
    else if (this.mode === 'cut') { const e = this.end; this.end += dt; this.A += (12 - this.A) * dt * 2; this.B += (8 - this.B) * dt * 2; if (e < .5 && this.end >= .5) { this.cut = 1; sfx('hit'); } if (e < 1.1 && this.end >= 1.1) { this.cry = 1; sfx('cry'); say('"응애, 응애!"', 3); } if (e < 2.6 && this.end >= 2.6) sfx('cry'); if (this.end > 4.2 && !this.asked) { this.asked = 1; this.finish(); } }
    for (const d of this.drops) { d.t += dt; if (d.t > 0) d.s += d.v * dt; } this.drops = this.drops.filter(d => d.t < d.l); for (const w of this.words) w.t += dt; this.words = this.words.filter(w => w.t < 1.2);
    if ((this.paint -= dt) < 0) { this.paint = .09; this.hudPaint(); }
  },
  live(dt, W) {
    const P = G.P, c = this.c = this.shape(this.ph), con = c > .2, n = Math.floor(this.ph), e = this.epi ? .48 : 1; if (this.lock && !con) { this.lock = 0; this.label(); }
    this.spike *= 1 - dt * .3;
    if (W !== 'room') {
      for (let k = 0; k < 3; k++) if (!this.jd[n * 3 + k] && (this.ph - this.beatAt(n, k)) * this.per > .27) { this.jd[n * 3 + k] = -1; if (!this.lock) this.miss(); }
      const D = W === 'home' ? 1.6 : this.dil, top = lerp(30, 88, clamp((D - 1) / 8.5, 0, 1)), base = lerp(0, 34, clamp((D - 2.5) / 7, 0, 1)); this.A += (clamp((base + (top - base) * c + this.spike * (con ? 1 : .35)) * e, 0, 110) - this.A) * Math.min(1, dt * 4.5);
      if (this.A >= 99 && !this.lock) { this.lock = 1; this.spike = 6; this.scream('호흡을 놓쳤습니다. 다음 진통까지 버팁니다'); }
      if (W !== 'home') {
        const u = clamp((D - 6.4) / 3.4, 0, 1); this.B = clamp(this.B + (con ? 36 * u * c * (this.epi ? .6 : 1) : -5) * dt, 0, 100); if (this.B > 25 && !this.told.urge) { this.told.urge = 1; say('힘주고 싶어집니다. 다 열릴 때까지 호흡으로 참으세요', 3.6); }
        if (this.B >= 100) { this.B = 45; this.mst = Math.max(0, this.mst - 15); this.scream('참지 못하고 힘이 들어갔습니다'); }
      }
      this.mst = clamp(this.mst + (con ? -.7 * this.str() : .9) * dt, 0, 100); vit('stress', .12 * c * dt);
      if (W === 'home') { if (this.nc >= 1 && !this.told.gap) { this.told.gap = 1; say('진통 간격이 점점 짧아집니다', 2.6); } if (this.early && this.nc >= 1 && c > .7 && !this.broke) { this.broke = true; this.ready = 1; sfx('swim'); this.puddle = 1; say('진통보다 양수가 먼저 터졌습니다. 바로 병원으로 가야 합니다', 4); } if (this.ready && !this.told.go) { this.told.go = 1; sfx('level'); if (!this.broke) say('5분 간격이 됐습니다. 이제 병원에 갈 때입니다', 4); } if (this.nc >= 4 && !con) this.leave(); }
      if (W === 'ward') this.ward(dt, c, con); if (W === 'move' && (this.moved += dt) > 4.4) this.toRoom();
    } else this.room2(dt, c, con);
    this.sore = Math.max(this.sore, this.A, this.B); const pain = Math.max(this.A, this.B) / 100; this.heart((con ? -(W === 'home' ? 1.2 : W === 'room' ? 2.6 : 8.5) * pain * pain : W === 'room' ? .8 : .3) * dt); this.plead(dt, W, con);
  },
  plead(dt, W, con) {                                    // 정신력이 떨어질수록 수술을 바란다
    if (this.zero && !this.spent && W !== 'home') { if (this.broke || W !== 'ward') { this.spent = 1; sfx('bad'); say('정신력이 바닥났습니다. 양수가 터져 이대로 자연분만을 이어 갑니다', 4); } else if (!con && !this.busy()) this.collapse(); }
    if (W !== 'home' && !con && (this.mutter -= dt) < 0 && this.will < 72) { this.mutter = rand(5, 8); this.words.push({ w: pick(this.will < 30 ? ['더는 못 하겠어', '수술해 주세요', '제발 그만'] : this.will < 52 ? ['수술하면 안 돼요?', '너무 아파', '언제 끝나요'] : ['아프다', '아직 멀었나']), t: 0, x: 14, c: '#cfe6ff' }); }
  },
  face2(n) { const c = document.createElement('canvas'), f = { r1: 0, r2: 1, c2: 1, c3: 2, c4: 3, r5: 4, r6: 5 }[n || this.look()]; c.width = 62; c.height = 62; const k = c.getContext('2d'); R(0, 0, 62, 62, '#8fb5aa', k); k.drawImage(IMG['mom-face'], f * 62, 38, 62, 62, 0, 0, 62, 62); return c; },
  async want(n) {                                        // 파수 전: 들어줄지, 계속할지
    const T = [['"너무 아파요. 수술로 바꾸면 안 될까요?"', '아직은 달래면 버틸 수 있습니다.'], ['"더는 못 버티겠어요. 수술해 주세요."', '많이 지쳤습니다. 계속하려면 고통을 줄여 줘야 합니다.'], ['"제발요. 지금 바로 수술해 주세요!"', '한계가 가깝습니다. 정신력이 바닥나면 바로 수술로 넘어갑니다.']][n]; sfx('bad');
    const i = await ask({ title: '엄마가 수술을 원합니다', art: this.face2(), scale: 2, text: [T[0], T[1], '양수가 터지기 전까지만 바꿀 수 있습니다.'], choices: [{ t: '자연분만 계속하기', sub: ['정신력이 조금 회복됨', '정신력 변화 없음', '정신력이 더 떨어짐'][n] }, { t: '제왕절개로 바꾸기', sub: '아기 체력은 그대로, 면역력 보너스 없음, 스트레스 증가' }] });
    if (G.scene !== this) return; if (i) this.surgery(0); else { this.heart([7, 0, -5][n]); say(['"그래, 조금만 더 해 볼게."', '"알았어요. 조금만, 조금만 더."', '"……."'][n], 2.6); }
  },
  async collapse() { if (this.gone) return; this.gone = 1; sfx('bad'); await ask({ title: '엄마가 더는 버티지 못합니다', art: this.face2('r5'), scale: 2, text: ['정신력이 바닥났습니다.', '아직 양수가 터지지 않아 바로 제왕절개를 하기로 합니다.'], choices: [{ t: '수술실로 옮기기', cls: 'go' }] }); if (G.scene === this) this.surgery(1); },
  surgery(forced) { this.gone = 1; this.lock = 0; this.insetOn = 0; this.forced = forced; this.cutTo('수술실로 옮깁니다', () => { this.mode = 'gone'; this.c = 0; }, 2.2); this.wait(2.3, () => this.finishCut()); },
  async finishCut() {                                    // 제왕절개 장면이 생기기 전까지는 결과만 보여 준다
    const P = G.P, B = P.birth, s = 16 + (this.forced ? 6 : 0); P.hp = this.hp0; vit('stress', s); B.type = 'csec'; B.hpLoss = 0; B.stressGain = Math.max(0, Math.round((P.stress - this.st0) * 10) / 10); P.immuneB = 0; if (B.comp === 'macro') P.maxHp = 125; P.stage = 'infant'; P.clock = 0; save(); this.hudPaint(); sfx('cry'); const row = (n, v) => `<li><span>${n}</span><b>${v}</b></li>`, i = await ask({
      title: P.sex === 'm' ? '남자아이가 태어났습니다' : '여자아이가 태어났습니다', art: this.portrait(), scale: 2, html: '<ul class="sum">' + row('몸무게', (P.kg0 || 3.3).toFixed(2) + 'kg') + row('키', (P.cm0 || 50).toFixed(1) + 'cm') + row('진통', this.clock(this.mins)) + row('비명', this.n + '번') + row('아기 체력', '그대로') + row('스트레스', '+' + Math.round(B.stressGain)) + '</ul>' + `<p>${this.forced ? '정신력이 바닥나' : '엄마의 뜻을 들어 주어'} 제왕절개로 태어났습니다. 면역력 보너스는 없고, 늘어난 스트레스는 영아 단계 중반까지 사라집니다.</p><p>수술 장면과 다음 영아 단계는 아직 만드는 중입니다.</p>`,
      choices: [{ t: '분만 다시 하기', cls: 'go' }, '로비로 나가기'] }); go(i ? Lobby : Birth);
  },
  ward(dt, c, con) {
    if (con) { this.dil = Math.min(10, this.dil + .17 * c * dt * this.eff()); this.dirty = 1; }
    if (!this.broke && this.dil >= 7 && c > .6) { this.dil = Math.max(7, this.dil); this.insetOn = 2; this.wait(3.2, () => { this.insetOn = 0; }); this.broke = true; this.splash(80, S_CX); this.wetT = 3; sfx('swim'); say('양막이 터지고 양수가 쏟아집니다', 3); this.dirty = 1; return; }
    if (con || c > 0) return; if (!this.broke && this.exam && this.askN < 3 && !this.zero && this.will < [64, 42, 22][this.askN]) { const n = this.will < 22 ? 2 : this.will < 42 ? Math.max(1, this.askN) : this.askN; this.askN = n + 1; this.want(n); return; } const next = this.exam === 0 || (this.exam === 1 && this.dil >= 5.2) || this.dil >= 9.95; if (!next || (this.exam === 1 && this.broke && this.dil < 9.95)) { if (this.exam === 1 && this.broke && !this.told.few) { this.told.few = 1; say('양수가 터진 뒤에는 감염 위험이 있어 내진을 줄입니다', 3); } return; }
    if (this.exam === 0 && this.t - (this.wt ||= this.t) < 1.2) return; const all = this.dil >= 9.95; if (all) this.dil = 10; this.exam++; this.mins += 5; this.dirty = 1; const cm = Math.floor(this.dil + .05);
    this.startExam(cm, all);
  },
  startExam(cm, all) {                                   // 내진: 장갑 낀 손이 들어가 손가락 너비로 재는 동안 아프다
    const n = this.exam, low = this.will < 45, D = t => `의사 "${t}"`, M = t => `엄마 "${t}"`, L = all ? [D('힘주고 싶으시죠? 마지막으로 볼게요.'), M(low ? '으으, 제발 빨리요!' : '으윽, 빨리요!'), D(this.breech ? '아기 엉덩이가 바로 만져져요.' : '아기 머리가 바로 만져져요.'), D('10cm, 다 열렸어요! 분만실로 갈게요.'), M(low ? '이제… 끝나는 거죠?' : '드디어… 네, 갈게요!')]
      : n < 2 ? [D(this.broke ? '양수가 터졌으니 한 번만 짧게 볼게요.' : '내진할게요. 무릎 벌리고 힘 빼세요.'), M('읏… 차가워요.'), D('숨을 천천히 내쉬세요. 거의 다 봤어요.'), D(`${cm}cm 열렸어요. 아직 시간이 좀 걸려요.`), M(`이렇게 아픈데 이제 ${cm}cm예요?`)]
      : [D('얼마나 열렸는지 다시 볼게요.'), M(low ? '또요? 그만하고 싶어요…' : '아, 아파요. 살살요…'), D('조금 뻐근해요. 어깨에 힘 빼시고요.'), D(`${cm}cm 열렸어요. 잘하고 계세요.`), M(low ? '아직도요…? 못 하겠어요.' : '절반은 왔네요. 조금만 더.')];
    this.ex = { t: 0, i: -1, cm, all, L, br: 0, last: -1, peak: (all ? 84 : n < 2 ? 50 : 66) * (this.epi ? .45 : 1), pain: 0, a0: this.A }; this.hold = 99; this.after = null; sfx('click'); this.hudPaint();
  },
  examRun(dt) {
    const x = this.ex, T = [0, 1.5, 3, 4.5, 6.2], t0 = x.t; x.t += dt; const t = x.t, at = v => t0 < v && t >= v;
    if (x.i < 4 && t >= T[x.i + 1]) { x.i++; say(x.L[x.i], 2.4); if (x.i === 1) { sfx('bad'); this.heart(-x.peak * .06); this.words.push({ w: x.peak > 60 ? '아야!' : '읏!', t: 0, x: 8, c: '#ffc2a8' }); } if (x.i === 3) { if (this.known) this.heart(x.cm - this.known >= 2 ? 6 : -4); this.known = x.cm; sfx('level'); } }
    if (at(1.3)) this.insetOn = 1; if (at(5.9)) this.insetOn = 0; if (at(2.2) && !calmMotion) G.shake = 1.2; if (at(3.4)) vit('stress', x.peak * .012);
    const k = sm(clamp((t - 1.3) / .5, 0, 1)) * (1 - sm(clamp((t - 5) / .8, 0, 1))), stir = t > 2 && t < 4.6 ? Math.sin(t * 5) * 6 : 0; x.k = sm(clamp((t - .5) / .9, 0, 1)) * (1 - sm(clamp((t - 5) / .9, 0, 1))); x.open = sm(clamp((t - 2.1) / 1.6, 0, 1)); x.pain = Math.max(0, (x.peak - x.br * 9 + stir) * k); this.A += (Math.max(x.pain, 8) - this.A) * Math.min(1, dt * 8); this.sore = Math.max(this.sore, this.A);
    if (t > 7.6) { this.ex = null; this.hold = 0; if (x.all) this.cutTo('', () => { this.where = 'move'; this.moved = 0; this.B = Math.max(this.B, 38); this.pads(); say('간호사 "힘주지 말고 호흡하세요. 거의 다 왔어요."', 3.4); }, .9); }
  },
  toRoom() { this.cutTo('분만실', () => { this.where = 'room'; this.mode = 'push'; this.ph = Math.floor(this.ph) + 1.12; this.c = 0; this.spike = 0; this.lock = 0; this.B = 14; this.jd = {}; play('birth'); $('g-b').querySelector('span').textContent = '산도 통증'; this.pads(); this.dirty = 1; say(this.breech ? '"엉덩이부터 내려와요. 진통이 올 때 힘주세요!"' : '"진통이 올 때만 힘주세요!"', 3.6); }, 1.6); },
  stretch() { const d = (this.p - this.pc) / (this.p < this.pc ? .24 : .1), k = 14 + 14 * clamp(this.p / .2, 0, 1); let v = k + (84 - k) * Math.exp(-d * d); if (!this.breech && this.p > this.pc + .1) v = Math.max(v, 52 * Math.exp(-(((this.p - this.pc - .2) / .13) ** 2))); return Math.min(92, v * (this.S1 > 80 ? 1.06 : 1)); },
  room2(dt, c, con) {
    const P = G.P, e = this.epi ? .6 : 1, late = 1 + clamp((this.pushMins - 85) / 45, 0, 2); if (late > 1 && !this.told.late) { this.told.late = 1; say('의사 "오래 걸리네요. 진통에 맞춰 저희도 같이 도울게요."', 3); } this.p = Math.min(1, this.p + .026 * late * c * dt * this.zone() * Math.sqrt(this.eff())); this.pk = Math.max(this.pk, this.p); if (!con) this.p = Math.max(this.pk - .02, this.p - .012 * dt);
    this.pu = Math.max(0, this.pu - (con ? 1.5 : 26) * dt); this.bu = Math.max(0, this.bu - (con ? 3 : 12) * dt); const goal = (26 + 48 * Math.min(1, c * 1.7)) * e + this.pu, g2 = this.stretch() * (con ? 1 : .72) * (this.epi ? .8 : 1) + this.bu; this.A += (goal - this.A) * Math.min(1, dt * 7); this.B += (g2 - this.B) * Math.min(1, dt * 6);
    this.mst = clamp(this.mst + (con ? -.35 : 1.6) * dt, 0, 100); vit('hp', -.2 * this.hard * dt); vit('stress', .06 * dt); if (P.hp < 5) P.hp = 5; this.dirty = 1;
    if (!this.lock && con && (this.A >= 99.5 || this.B >= 99.5)) { const a = this.A >= 99.5; this.lock = 1; this.pu = Math.min(this.pu, 26); this.bu = 0; this.p = Math.max(0, this.p - .006); this.scream(a ? '고통이 가득 차 힘이 풀렸습니다' : '산도가 찢어질 듯 아파 힘이 풀렸습니다'); this.label(); }
    if (this.p > this.pc - .13 && !this.told.crown) { this.told.crown = 1; this.heart(12); say(this.breech ? '몸이 나왔습니다. 마지막으로 머리가 남았습니다' : '머리가 보입니다! 산도 통증을 보며 천천히 미세요', 3.4); }
    if (this.p > this.pc + .04 && !this.turned) { this.turned = 1; sfx('good'); if (!this.breech) { this.wait(1.5); say('"머리가 나왔어요! 힘 빼세요, 어깨 돌릴게요."', 3); } else say('"머리까지 나왔어요!"', 2.4); this.label(); }
    if (this.p > .28 && this.p - this.wet > .1) { this.wet = this.p; this.splash(7, S_OUT - 6); }
    if (this.p >= 1) { this.mode = 'out'; this.end = 0; this.c = 0; sfx('good'); say('아기가 나왔습니다', 2.6); this.face = 0; this.label(); }
  },
  look() {                                               // 지금 얼굴: 아픈 뒤로는 쉬는 동안에도 편해지지 않는다
    if (this.mode === 'cut' && this.cry) return 'r6'; if (this.mode === 'out' || this.mode === 'cut') return 'r5'; if (this.face > 0) return this.face > .55 ? 'c4' : 'c3'; const v = Math.max(this.A, this.B * .9);
    if (this.c > .15 || (this.ex && this.ex.pain > 12)) return v >= 56 ? 'c3' : v >= 24 ? 'c2' : 'r1'; return this.sore < 40 ? 'r1' : this.mst < 45 || this.will < 35 || (this.where === 'room' && this.p > .3) || this.sore > 92 ? 'r5' : 'r2';
  },
  clock(m) { const h = Math.floor(m / 60), q = Math.floor(m % 60 / 10) * 10; return h ? `${h}시간${q ? ' ' + q + '분' : ''}` : `${Math.max(1, Math.floor(m))}분`; },
  hudPaint() {
    const W = this.where, M = this.mode, st = W === 'home' ? 0 : W !== 'room' ? 1 : M === 'push' ? 2 : 3, v = [this.ready ? 1 : clamp((this.ph) / 2, 0, 1), W === 'home' ? 0 : W === 'ward' ? this.known / 10 : 1, W === 'room' ? this.p : 0, M === 'cut' ? 1 : M === 'out' ? .4 : 0]; $('stname').textContent = '분만'; $('age').textContent = '진통 ' + this.clock(this.mins); paintStats();
    for (const [k, x] of [['m', this.mst], ['w', this.will], ['a', this.A], ['b', this.B]]) { const e = $('g-' + k); e.firstChild.lastChild.textContent = Math.round(clamp(x, 0, 100)); e.lastChild.firstChild.style.width = clamp(x, 0, 100) + '%'; e.classList.toggle('hot', k === 'm' || k === 'w' ? x < 25 : x > 84); }
    const g = $('g-a').querySelector('span'), t = this.ex ? '내진 통증' : this.epi ? '진통(무통)' : '진통'; if (g.textContent !== t) g.textContent = t; [...$('route').children].forEach((l, i) => { l.className = i === st ? 'on' : i < st ? 'ok' : ''; l.querySelector('s').style.width = v[i] * 100 + '%'; }); this.label();
  },
  async finish() {
    const P = G.P, B = P.birth, m = P.sex === 'm'; B.hpLoss = Math.max(0, Math.round((this.hp0 - P.hp) * 10) / 10); B.stressGain = Math.max(0, Math.round((P.stress - this.st0) * 10) / 10); P.immuneB = 30; if (B.comp === 'macro') P.maxHp = 125; P.stage = 'infant'; P.clock = 0; save(); this.hudPaint(); sfx('win');
    const row = (n, v) => `<li><span>${n}</span><b>${v}</b></li>`, i = await ask({
      title: m ? '남자아이가 태어났습니다' : '여자아이가 태어났습니다', art: this.portrait(), scale: 2,
      html: '<ul class="sum">' + row('몸무게', (P.kg0 || 3.3).toFixed(2) + 'kg') + row('키', (P.cm0 || 50).toFixed(1) + 'cm') + row('진통', this.clock(this.mins - this.pushMins)) + row('밀어내기', this.clock(this.pushMins)) + row('비명', this.n + '번') + row('아기 체력', '-' + Math.round(B.hpLoss)) + row('스트레스', '+' + Math.round(B.stressGain)) + '</ul>' + `<p>총 ${this.clock(this.mins)} 걸렸습니다.</p><p>영아 단계가 끝날 때까지 면역력이 30 높습니다. 잃은 체력과 스트레스는 영아 단계 중반까지 사라집니다.${B.comp === 'macro' ? ' 크게 태어나 유아기까지 최대 체력이 125입니다.' : ''}</p><p>다음 영아 단계는 아직 만드는 중입니다.</p>`,
      choices: [{ t: '분만 다시 하기', cls: 'go' }, '로비로 나가기']
    });
    go(i ? Lobby : Birth);
  },
  portrait() {                                           // 포대기에 싸인 아기: 머리만 내놓고 목 아래를 감싼다
    const c = document.createElement('canvas'); c.width = 150; c.height = 100; const k = c.getContext('2d'), b = document.createElement('canvas'), S = 98, g = -1.12, ox = -30, oy = -45; b.width = b.height = 190; R(0, 0, 150, 100, '#a9cfc8', k); R(0, 80, 150, 20, '#dfe8e2', k); R(0, 80, 150, 2, '#ffffff', k);
    const I = drawBaby(b, { S, day: 280, ang: g, face: 1, pose: { ...POSE.sleep, tilt: 0 }, sex: G.P.sex, eye: 0, mouth: 0 }), ca = Math.cos(g), sa = Math.sin(g), h = [I.head[0] + ox, I.head[1] + oy], at = (x, y) => [95 + ox + (x * ca - (y + .03) * sa) * S, 95 + oy + (x * sa + (y + .03) * ca) * S], A = at(.03, .06), B = at(.05, .36), dx = B[0] - A[0], dy = B[1] - A[1], L = dx * dx + dy * dy;
    for (let y = -26; y <= 26; y++) { const w = Math.sqrt(1 - (y / 26.5) ** 2) * 32 | 0, X = h[0] - 4, Y = h[1] + 12 + y; if (Y > 88) break; R(X - w - 2, Y - 1, w * 2 + 4, 3, '#3a2a33', k); } for (let y = -25; y <= 25; y++) { const w = Math.sqrt(1 - (y / 26.5) ** 2) * 32 | 0, Y = h[1] + 12 + y; if (Y > 87) break; R(h[0] - 4 - w, Y, w * 2, 1, y > 12 ? '#dcd2bf' : '#f6f0e2', k); }
    const cover = (x, y, o) => { const t = clamp(((x - A[0]) * dx + (y - A[1]) * dy) / L, 0, 1), d = Math.hypot(x - A[0] - dx * t, y - A[1] - dy * t), r = lerp(26, 20, t) + o; return d < r && y < 88 + o && Math.hypot(x - h[0], y - h[1]) > 21.8 - o ? [t, d / r] : 0; };
    const H = document.createElement('canvas'); H.width = H.height = 190; const q = H.getContext('2d'); q.drawImage(b, 0, 0); q.globalCompositeOperation = 'destination-in'; q.beginPath(); q.arc(I.head[0] + 3, I.head[1] + 2, 26, 0, 7); q.fill(); k.drawImage(H, ox, oy);
    for (let y = 0; y < 92; y++) for (let x = 0; x < 150; x++) if (cover(x, y, 2) && !cover(x, y, 0)) R(x, y, 1, 1, '#3a2a33', k);
    for (let y = 0; y < 92; y++) for (let x = 0; x < 150; x++) { const v = cover(x, y, 0); if (!v) continue; const e = Math.hypot(x - h[0], y - h[1]) - 21.8, u = (x - A[0]) * dy - (y - A[1]) * dx, f = Math.sin(v[0] * 7 + u * .0016), low = y > A[1] + 11 + v[0] * 5; R(x, y, 1, 1, e < 5 ? (e < 3.5 ? '#ffffff' : '#8fb8cc') : Math.abs(u / Math.sqrt(L) - 6 + v[0] * 17) < 1 ? '#8fb8cc' : low || v[1] > .9 ? '#bdd2dc' : f > .9 ? '#cbdde6' : (x + y * 2) % 13 === 0 && (y - x) % 5 === 0 ? '#f2c46a' : '#e6f0f3', k); }
    return c;
  },
  part(y) { return this.breech ? this.sL + (y - .3) * this.S : this.sL - (y + .25) * this.S; },   // 아기 몸의 한 높이가 산도의 어디쯤인지,
  tube() {                                               // 산도 너비
    const W = this.wide, S = this.S, o = this.dil / 10; W.fill(0); const parts = [[-.27, .215], [-.1, .16], [.05, .18], [.2, .175], [.34, .12]];
    for (let s = S_IN; s < W.length; s++) {
      let w = 0; const g = s < S_CX + 1 ? 1 : Math.exp(-(((s - S_CX - 1) / 10) ** 2)); w = Math.max(w, o * (this.mode === 'open' ? 15 : lerp(15, 9, this.p)) * g, o * 3.5); if (this.p > .35 && s > S_CX) w = Math.max(w, 4.5);
      for (const [y, r] of parts) { const c = this.part(y); if (c < S_CX - 14) continue; const R0 = r * S + 1.5, u = Math.abs(s - c) / (R0 * 2); if (u < 1) w = Math.max(w, R0 * (1 - sm(u))); } W[s] = w;
    }
  },
  flesh() {                                              // 산도를 벌리고 둘레의 장기를 민다
    const L = LIE[this.mode === 'open' ? 0 : this.p < .42 ? 0 : this.p < .56 ? 1 : this.p < .7 ? 2 : this.p < .86 ? 3 : 4], q = this.out.getContext('2d'), w = LIE_W + 8; this.L = L; if (!L.px) { q.clearRect(0, 0, w, LIE_H); L.im && q.drawImage(L.im, 0, 0); return; }
    const im = this.im ||= q.createImageData(w, LIE_H), D = this.buf ||= new Uint32Array(im.data.buffer), B = L.px, F = this.F, W = this.wide, at = (x, y) => x < 0 || y < 0 || x >= LIE_W || y >= LIE_H ? 0 : B[y * LIE_W + x], C = this.col ||= ['#4a0509', '#720a0e', '#8c1214', '#ffa296', '#e87e78', '#6e322e'].map(px);
    for (let y = 0; y < LIE_H; y++) for (let x = 0; x < w; x++) {
      const k = y * w + x, b = at(x, y), s = F.s[k]; if (s < 0) { D[k] = b; continue; } const r = W[s], d = F.d[k], R1 = r * 1.75 + 12; if (r < 1.2 || d > R1 || inCav(b)) { D[k] = b; continue; }
      if (d < r) { D[k] = b || x < LIE_W - 7 ? (s > S_OUT + 2 && !b ? 0 : d > r - 1.3 ? C[0] : d > r - 4 ? C[1] : C[2]) : 0; continue; }
      const e = 1.4 + (d - r) * (R1 - 1.4) / (R1 - r), f = e / d, p = CANAL[s], v = at(Math.round(p[0] - LIE_X + (x - p[0] + LIE_X) * f), Math.round(p[1] + (y - p[1]) * f)); D[k] = !v ? 0 : inCav(v) ? C[4] : d < r + 1.6 ? C[3] : d < r + 4 ? C[4] : d < r + 5 ? C[5] : v;
    }
    q.putImageData(im, 0, 0);
  },
  field() {                                              // 점마다 산도에서 얼마나 떨어져 있는지
    if (this.F) return; const w = LIE_W + 8, F = this.F = { s: new Int16Array(w * LIE_H).fill(-1), d: new Float32Array(w * LIE_H) };
    for (let y = 30; y < LIE_H; y++) for (let x = 60; x < w; x++) { let b = 60, s = -1; for (let i = S_IN; i < CANAL.length; i++) { const d = Math.hypot(CANAL[i][0] - x - LIE_X, CANAL[i][1] - y); if (d < b) { b = d; s = i; } } if (s > S_IN) { F.s[y * w + x] = s; F.d[y * w + x] = Math.max(.01, b); } }
  },
  room({ x, y, narrow }) {
    const key = V.w + '|' + V.h + '|' + y; if (this.rooms[key]) return this.rooms[key]; const w = V.w + 260, c = document.createElement('canvas'); c.width = w; c.height = V.h; const k = c.getContext('2d'), r = (a, b, ww, h, col) => R(a, b, ww, h, col, k);
    r(0, 0, w, V.h, '#c9ddd6'); for (let i = 0; i < w; i += 26) r(i, 0, 1, y + 150, '#b7cfc7'); for (let j = (y + 150) % 26; j < y + 150; j += 26) r(0, j, w, 1, '#b7cfc7'); r(0, y + 96, w, 5, '#8fb5aa'); r(0, y + 101, w, V.h, '#a9c7be'); for (let i = 0; i < w; i += 26) r(i, y + 101, 1, 60, '#9ab9b0');
    r(0, y + 164, w, V.h, '#7f9c98'); r(0, y + 164, w, 2, '#6a8783'); return this.rooms[key] = c;
  },
  layout() {
    const W = this.where, narrow = V.w < 330, mid = !narrow && V.w < 490, cam = narrow || mid, hb = hudEnd(); if (W === 'home') return { narrow, mid, cam, hb, x: narrow ? Math.round((V.w - 178) / 2) - 16 : Math.round(V.w * .5 - (mid ? 104 : 60)), y: Math.round(Math.max(V.h - 398, Math.min(narrow ? hb + 4 : 8, V.h - (G.land ? 345 : 290)))) };
    const y = Math.round(Math.min(V.h - 172, Math.max(V.h * .74 - 150, narrow ? hb + (W === 'room' ? 96 : 104) : V.w > 420 || G.land ? 119 : hb + 34))), f = this.mode === 'open' ? 0 : sm(clamp(this.p * 1.6, 0, 1)); return { narrow, mid, cam, hb, y, x: mid ? Math.round(lerp(18, V.w - 492, W === 'room' ? f : W === 'ward' ? sm(this.pan) : 0)) : narrow ? (W === 'room' ? Math.round(lerp(-(296 - V.w * .62), -(422 - V.w), f)) : Math.round(lerp(2, V.w * .5 - 318, sm(this.pan)))) : Math.round(Math.max(18, V.w * .5 - 240)) };
  },
  resize() { this.rooms = {}; },
  piece(n, x, y) { const [a, b, w, h, u, v] = BP[n]; cx.drawImage(IMG.birth, a, b, w, h, x + u, y + v, w, h); },
  mother(x, y) { let n = this.look(); if (n[0] === 'r' && Math.sin(this.t * (this.sore > 60 ? 3.4 : 2)) > 0) n += 'b'; this.piece(n, x, y); },
  bed(x, y) { this.bedTop(x, y - 5); },
  bedTop(x, y) {
    const l = -30, w = 570; R(x + l, y + 149, w, 3, '#2c3d4a'); R(x + l, y + 150, w, 24, '#eef1ea'); R(x + l, y + 150, w, 3, '#ffffff'); for (let i = l; i < w + l; i += 17) { const h = 12 + (hash(i, 3) * 10 | 0); R(x + i, y + 155, 1, h, '#cfd8d2'); R(x + i + 1, y + 155, 2, h - 3, '#dfe6df'); } R(x + l, y + 174, w, 3, '#2c3d4a'); R(x + l, y + 177, w, 7, '#8ba4ad'); R(x + l, y + 177, w, 2, '#b5cad0'); R(x + l, y + 184, w, 2, '#2c3d4a'); for (let i = l + 30; i < w + l; i += 130) { R(x + i, y + 186, 6, 60, '#2c3d4a'); R(x + i + 1, y + 186, 4, 60, '#8ba4ad'); }
  },
  hand(x, y) {
    if (!this.palm) { const c = this.palm = document.createElement('canvas'); c.width = 170; c.height = 160; const P = [{ a: [158, 146], b: [56, 46], ra: 14, rb: 9.5, z: 0, m: scrub, g: 1 }, { a: [55, 45], b: [40, 33], ra: 7.5, rb: 9, z: 2, m: glove, g: 2 }]; for (let i = 0; i < 4; i++) P.push({ a: [39 - i * 2, 27 + i * 4.5], b: [22 - i * 1.4, 18 + i * 5.4], ra: 3.2, rb: 2.5, z: 5, m: glove, g: 3 + i, gap: .4 }); P.push({ a: [44, 26], b: [38, 13], ra: 3.4, rb: 2.6, z: 7, m: glove, g: 9 }); blobs(c.getContext('2d'), 170, 160, P); } const h = clamp(Math.round(this.bedY - y + 24), 1, 160); cx.drawImage(this.palm, 0, 0, 170, h, Math.round(x - 34), Math.round(y - 24), 170, h);
  },
  strand(P) { for (const [o, c] of [[1, '#210a0a'], [0, '#eebfa9']]) for (const p of P) R(p[0] - 2 - o, p[1] - 2 - o, 4 + o * 2, 4 + o * 2, c); P.forEach((p, i) => { const s = Math.round(Math.sin(i * .6) * 1.5); R(p[0] + s - .5, p[1] + s * .4, 1, 1, '#c8453f'); R(p[0] - s - .5, p[1] - s * .4, 1, 1, '#5f7fa6'); R(p[0] - 2, p[1] - 2, 3, 1, '#ffe6d4'); }); },
  drawBody() {
    const S = this.S, k = this.mode === 'open' ? 0 : clamp(this.p * 4, 0, 1), born = this.cry, pose = born ? mixPose(POSE.birth, POSE.fright, .5 + .3 * Math.sin(this.t * 9)) : mixPose(POSE.idle, POSE.birth, k);
    this.info = drawBaby(this.baby, { S, day: 280, pose, sex: G.P.sex, eye: 0, mouth: born && Math.sin(this.t * 7) > -.3 ? 1 : 0, map: (a, b) => { const q = canalAt(this.part(b)), over = this.part(b) < 0 ? this.part(b) : 0, d = (a - .055) * S; return [q.x - q.ty * d + q.tx * over - 190, q.y + q.tx * d + q.ty * over + 50]; } });
  },
  towel(x, y, far) {                                     // 산도 끝에서 기다리는 수건
    const s0 = S_OUT + 12, s1 = this.sEnd + 18, r = 19, put = (s, k, c, z = 2) => { const q = canalAt(s), o = 7 + far * 60 + k; R(x + q.x - q.ty * o - 1, y + q.y + q.tx * o - 1, z, z, c); };
    for (let s = s0 - 2; s <= s1 + 2; s += .7) for (const k of [-r - 1, r + 3 + Math.sin(s * .3) * 1.5]) put(s, k, '#3a3440'); for (const s of [s0 - 2, s1 + 2]) for (let k = -r; k < r + 3; k++) put(s, k, '#3a3440');
    for (let s = s0; s <= s1; s += .8) { const e = Math.min(s - s0, s1 - s), band = (e > 5 && e < 8) || (e > 10 && e < 12); for (let k = -r; k <= r + 2 + Math.sin(s * .3) * 1.5; k += 1) { const f = Math.sin(s * .34 + k * .1); put(s, k, band ? (f > -.2 ? '#7fb4cc' : '#5f97b4') : k > r - 3 ? '#d8d0c0' : f > .55 ? '#ffffff' : f > -.55 ? '#f3eee2' : '#e2dac9'); } }
  },
  scissors(x, y, e) {                                    // 아래에서 올라와 탯줄을 자른다
    const o = .5 * (e < .3 ? 1 : clamp((.5 - e) / .2, .08, 1)), d = (1 - sm(clamp(e / .3, 0, 1))) * 30 + sm(clamp((e - .65) / .35, 0, 1)) * 40, X = x, Y = y + 6 + d, P = [];
    for (const s of [-1, 1]) { const a = -Math.PI / 2 + s * o; for (let i = 0; i < 13; i++) P.push([X + Math.cos(a) * i, Y + Math.sin(a) * i, '#f4f8f8']); for (let i = 1; i < 6; i++) P.push([X - Math.cos(a) * i, Y - Math.sin(a) * i, '#a8bcc4']); const hx = X - Math.cos(a) * 9 - s * 1.5, hy = Y - Math.sin(a) * 9; for (let g = 0; g < 6.3; g += .4) P.push([hx + Math.cos(g) * 3.4, hy + Math.sin(g) * 3.4, '#5c9ab8']); }
    for (const p of P) R(p[0] - 1, p[1] - 1, 3, 3, '#26323a'); for (const p of P) R(p[0], p[1], 1, 1, p[2]);
  },
  draw() {
    const W = this.where, L = this.layout(), sx = G.shake ? Math.round(rand(-G.shake, G.shake)) : 0, x = L.x + sx, y = L.y; this.bedY = y + 147; this.c2 = this.c;
    if (W === 'home') this.drawHome(L, x, y); else if (W === 'room') this.drawRoom(L, x, y); else this.drawWard(L, x, y);
    const near = L.narrow ? W === 'room' || this.pan > .4 : L.mid && L.x < -30; if (!(L.cam && this.pan > .4)) this.monitor(L); this.lens(L); if (near) this.mug(L);
    for (const w of this.words) if (w.t > 0) { const [a, b] = W === 'home' ? [x + 128, y + 62] : near ? [74, L.hb + 32] : [x + 128, y + 4]; ptext(w.w, clamp(a + w.x, 30, V.w - 40), b - w.t * 12, w.c || '#ffe07a', { align: 'center' }); }
    const v = this.veil; if (v) { cx.save(); cx.globalAlpha = Math.round(clamp(Math.min(v.t, v.d - v.t) * 4.5, 0, 1) * 5) / 5; R(0, 0, V.w, V.h, '#160606'); if (v.text) ptext(v.text, V.w / 2, V.h * .56, '#fff4dc', { align: 'center', line: null }); cx.restore(); }
  },
  drawHome(L, x, y) {                                    // 집: 서서 허리를 짚고 버틴다
    const M = MOM[10], up = IMG['mom-up'], s = seasonAt(DUE), key = 'h' + V.w + '|' + V.h, f = +{ r1: 0, r2: 1, c2: 1, c3: 2, c4: 3, r5: 4, r6: 5 }[this.look()]; if (!this.rooms[key]) this.rooms[key] = roomCanvas(V.w, V.h + 120, L.narrow ? L.x + 42 : L.x + 132, V.h + 30, s); cx.drawImage(this.rooms[key], 0, 0);
    cx.drawImage(up, 0, MOM_ROWS * UPH, 172, 100, x, y + SEAM, 172, 100); cx.drawImage(IMG.mom10, x, y + SEAM); const S = M.r * 2.24 * (this.S1 > 80 ? 1.07 : 1), fr = Math.floor(this.t * 10); if (fr !== this.fr) { this.fr = fr; this.hb ||= Object.assign(document.createElement('canvas'), { width: 150, height: 150 }); this.hi = drawBaby(this.hb, { S, day: 279, ang: this.breech ? .12 : Math.PI - .25, face: 1, pose: this.c > .3 ? mixPose(POSE.idle, POSE.sleep, .7) : POSE.idle, sex: G.P.sex, eye: 0, mouth: 0 }); }
    if (!M.path) { M.path = new Path2D(); for (let i = 0; i < M.s.length; i += 2) M.path.rect(M.s[i], M.y + i / 2, M.s[i + 1], 1); M.h = M.s.length / 2; } cx.save(); cx.translate(x, y); cx.clip(M.path); const a = M.c[0], b = M.c[1] + Math.sin(this.t * .8); if (this.hi.navel) drawCord(M.p, [a - 75 + this.hi.navel[0], b - 75 + this.hi.navel[1]], this.t, 280); cx.drawImage(this.hb, Math.round(a - 75), Math.round(b - 75)); cx.restore();
    cx.drawImage(up, 0, M.u * UPH, UPW, UPH, x, y, UPW, UPH); cx.drawImage(IMG['mom-face'], f * 62, 0, 62, 104, x + 58, y, 62, 104);
    if (this.puddle) for (let i = 0; i < 26; i++) { const u = (this.t * 1.3 + hash(i, 5)) % 1; R(x + 66 + hash(i, 6) * 22 + Math.sin(i) * u * 6, y + 318 + u * 80, i % 3 ? 1 : 2, 3, '#fff0c4'); }
  },
  sky() { const h = (21 + this.mins / 60) % 24; return h < 5 || h >= 20 ? 0 : h < 7 ? 1 : h < 17 ? 2 : 3; },
  wardWall(y) {
    const s = this.sky(), key = 'w' + s + '|' + V.w + '|' + V.h + '|' + y; if (this.rooms[key]) return this.rooms[key]; const c = document.createElement('canvas'); c.width = V.w + 20; c.height = V.h; const k = c.getContext('2d'), w = c.width, r = (a, b, ww, h, col) => R(a, b, ww, h, col, k), S = [['#27305c', '#3a4678', '#f4e9b8'], ['#8a7fb4', '#f0b08a', '#ffe2a8'], ['#8ec3e6', '#c4e2ee', '#ffffff'], ['#d9785c', '#f2b26a', '#ffe2a8']][s];
    r(0, 0, w, V.h, '#ead9bb'); for (let i = 0; i < w; i += 20) r(i, 0, 9, y + 96, '#e5d2b1'); r(0, y + 92, w, 4, '#b98f66'); r(0, y + 96, w, V.h, '#cfae84'); for (let i = 0; i < w; i += 40) { r(i + 4, y + 102, 32, 44, '#c19f76'); r(i + 6, y + 104, 28, 40, '#d6b78e'); } r(0, y + 164, w, V.h, '#8d6f58'); r(0, y + 164, w, 2, '#6d5342');
    const X = V.w < 330 ? V.w - 74 : Math.round(V.w * .5 - 14), Y = y - 66; r(X - 5, Y - 5, 96, 82, '#7a5a42'); r(X - 3, Y - 3, 92, 78, '#f6ecd6'); for (let j = 0; j < 72; j++) r(X, Y + j, 86, 1, j + (j % 3) < 40 ? S[0] : S[1]); if (!s) { for (let i = 0; i < 12; i++) r(X + hash(i, 1) * 84, Y + hash(i, 2) * 44, 1, 1, S[2]); r(X + 60, Y + 10, 9, 9, S[2]); r(X + 57, Y + 9, 7, 8, S[0]); } else r(X + 16, Y + (s === 2 ? 8 : 34), 12, 12, S[2]);
    for (let i = 0; i < 86; i += 1) { const h = 12 + hash(i >> 3, 8) * 22 | 0; r(X + i, Y + 72 - h, 1, h, s ? '#7f8fa6' : '#1c2346'); if (!(i % 4) && hash(i, 9) > .4) r(X + i, Y + 74 - h + (hash(i, 3) * 8 | 0), 1, 2, '#ffdf8a'); } r(X + 41, Y, 4, 72, '#f6ecd6'); r(X, Y + 34, 86, 3, '#f6ecd6'); r(X - 8, Y + 75, 102, 5, '#f6ecd6');
    for (let i = 0; i < 46; i++) { const f = Math.sin(i * .55); r(i, 0, 1, y + 130 + f * 2, f > .4 ? '#a8cfc4' : f > -.4 ? '#8dbcb0' : '#74a69a'); } return this.rooms[key] = c;
  },
  hall(L, x, y) {                                        // 분만실로 가는 복도
    const o = this.t * 150; R(0, 0, V.w, V.h, '#dbe4de'); R(0, y + 82, V.w, 5, '#7fa79c'); R(0, y + 87, V.w, V.h, '#b9d0c8'); R(0, y + 164, V.w, V.h, '#8fa6a4'); R(0, y + 164, V.w, 2, '#6a8783');
    for (let i = -1; i < V.w / 190 + 1; i++) { const X = Math.round(i * 190 + o % 190); R(X, y - 34, 66, 198, '#6f8f8c'); R(X + 3, y - 31, 60, 195, '#a9c3c6'); R(X + 38, y - 18, 16, 46, '#e8f4f2'); R(X + 8, y + 62, 4, 14, '#5b7476'); R(X + 82, y - 20, 34, 22, '#6a8783'); R(X + 84, y - 18, 30, 18, '#f3efe0'); R(X + 130, 0, 44, 6, '#ffffff'); R(X + 126, 0, 52, 3, '#fff8d8'); for (let j = 0; j < 12; j++) R(X + 6 + (j * 37 + 11) % 180, y + 172 + j * 5 % 40, 14, 1, '#7f9794'); }
  },
  drawWard(L, x, y) {
    const move = this.where === 'move'; if (move) { this.hall(L, x, y); y += Math.round(Math.sin(this.t * 22) * .6); } else cx.drawImage(this.wardWall(y), 0, 0); const up = this.c > .35 ? 'bodyc' : 'body', tr = this.c > .5 && !calmMotion ? Math.round(Math.sin(this.t * 30) * .5) : 0; this.piece('back', x, y); this.piece('legb', x + tr, y); this.mother(x, y); this.piece(up, x, y); if (this.ex && this.ex.k > .01) this.probe(x, y, this.ex);
    if (!move && !(L.cam && this.pan > .4)) { const mx = L.narrow ? V.w - 30 : V.w - 90, my = L.narrow ? L.hb + 66 : 86, sx_ = x + 252, sy_ = y + BP[up][5] + 1; for (let i = 0; i <= 46; i++) { const u = i / 46; R(lerp(sx_, mx, u), lerp(sy_, my, u) + Math.sin(u * Math.PI) * 14, 1, 1, '#3a4a56'); } } this.piece('legf', x - tr, y);
    if (this.wetT > 0) { const u = clamp((3 - this.wetT) * 1.6, 0, 1); for (let i = 0; i < 64 && this.wetT > .8; i++) { const v = (this.t * 1.6 + hash(i, 4)) % 1; R(x + 316 + v * (18 + hash(i, 7) * 40), y + 128 + v * v * 15 - Math.sin(v * 3) * 6, i % 3 ? 1 : 2, 2, i % 2 ? '#f7e3b4' : '#fff4d6'); } this.damp = u; }
    this.bed(x, y); this.piece('arm', x + (this.c > .3 && !calmMotion ? Math.round(Math.sin(this.t * 34) * .5) : 0), y);
    if (this.broke && !move && this.damp) { const w = Math.round(74 * this.damp); for (let j = 0; j < 7; j++) R(x + 322 - w * .3 + j * 2, y + 145 + j, w - j * 5, 1, j % 3 ? '#e4dcc0' : '#d8cda8'); } if (move) { for (const i of [30, 230, 430]) for (const [q, c] of [[9, '#2c3d4a'], [7, '#5c6f78'], [3, '#cfd8d8']]) for (let j = -q; j <= q; j++) { const w = Math.sqrt(q * q - j * j + 1) | 0; R(x + i - w, y + 208 + j, w * 2, 1, c); } const b = (this.t * 150 * 1 % 190) / 190; cx.save(); cx.globalAlpha = .16; for (let i = -1; i < V.w / 190 + 1; i++) R(i * 190 + b * 190 + 110, 0, 84, V.h, '#fffbe0'); cx.restore(); }
  },
  drawRoom(L, x, y) {
    const T = this.t, M = this.mode; this.S = this.S1 * lerp(1.07, 1, sm(clamp(this.p * 3, 0, 1))); this.sL = lerp(this.s0, this.sEnd, this.p) + (M === 'cut' ? 17 : M === 'out' ? 17 * sm(clamp(this.end / .8, 0, 1)) : 0);
    cx.drawImage(this.room(L), L.narrow ? Math.round(L.x * .35) - 20 : 0, 0); if (!L.narrow) { const a = x + 262, b = y - 66; R(a - 2, 0, 4, b, '#6a8783'); for (let j = -9; j <= 9; j++) { const w = Math.sqrt(1 - (j / 9.5) ** 2) * 40 | 0; R(a - w - 1, b + j, w * 2 + 2, 1, '#2c3d4a'); R(a - w, b + j, w * 2, 1, j < 0 ? '#dfe9e6' : '#b5cad0'); } for (const i of [-22, 0, 22]) R(a + i - 6, b + 3, 12, 5, '#fff6c8'); }
    this.piece('back', x, y); const j = this.c > .3 && !calmMotion ? Math.round(Math.sin(T * 30) * .5) : 0; this.piece('legs', x + j, y); this.mother(x, y);
    const fr = Math.floor(T * 15); if (fr !== this.fr) { this.fr = fr; this.tube(); if (this.dirty) { this.flesh(); this.dirty = 0; } this.drawBody(); }
    if (this.p > .45) this.towel(x, y, 1 - clamp((this.p - .45) / .25, 0, 1)); if (this.p > .3) { const q = canalAt(Math.max(S_OUT + 20, this.sL - 2)), e = clamp((this.p - .3) / .16, 0, 1), r = this.S * .2 + 5 + (1 - e) * 70; this.hand(x + q.x - q.ty * r + 10, y + q.y + q.tx * r + 6); }
    this.section(x, y); if (M === 'cut' && this.mid && this.end < 1) this.scissors(this.mid[0], this.mid[1], this.end); this.bed(x, y); this.piece('arm', x - j, y);
  },
  section(x, y) {                                        // 단면, 탯줄, 아기, 양막, 양수
    cx.drawImage(this.out, 14, 0, this.out.width - 14, LIE_H, x + LIE_X + 14, y, this.out.width - 14, LIE_H);
    const a = this.L ? this.L.p : [226, 82], nv = this.info && this.info.navel, bx = x + 190, by = y - 50, sN = this.part(.05);
    cx.drawImage(this.baby, bx, by);
    if (!this.broke && this.dil > .8) { const q = canalAt(S_CX + this.dil * .9), r = Math.min(13, 1 + this.dil * 1.7) + this.c; cx.save(); cx.globalAlpha *= .38; cx.fillStyle = '#ffe2b0'; for (let j = -r | 0; j <= r; j++) { const w = Math.sqrt(r * r - j * j) | 0; cx.fillRect(Math.round(x + q.x - w), Math.round(y + q.y + j), w * 2, 1); } cx.restore(); for (let g = -1.5; g < 1.5; g += .09) { const h = Math.atan2(q.ty, q.tx) + g; R(x + q.x + Math.cos(h) * r, y + q.y + Math.sin(h) * r, 1, 1, '#fff2cf'); } }
    for (const d of this.drops) if (d.t > 0) { const q = canalAt(Math.min(d.s, S_OUT + 6)), o = Math.max(0, d.s - S_OUT - 6); R(x + q.x - q.ty * d.o + o * .55, y + Math.min(141, q.y + q.tx * d.o + o * o * .035), d.z, d.z, d.z > 1 ? '#f7e3b4' : '#fff4d6'); }
  },
  probe(x, y, e) {                                       // 진찰하는 팔: 앞쪽 다리 뒤로 들어간다
    if (!this.armC) { const c = this.armC = document.createElement('canvas'); c.width = 230; c.height = 90; const P = [{ a: [222, 26], b: [92, 46], ra: 17, rb: 12.5, z: 0, m: scrub, g: 1 }, { a: [90, 46], b: [52, 51], ra: 9, rb: 9.5, z: 2, m: glove, g: 2 }, { a: [50, 45], b: [28, 47], ra: 4, rb: 3.2, z: 4, m: glove, g: 3, gap: .4 }, { a: [49, 53], b: [27, 53], ra: 4, rb: 3.2, z: 4, m: glove, g: 4, gap: .4 }, { a: [58, 42], b: [44, 33], ra: 4, rb: 3, z: 6, m: glove, g: 5 }]; blobs(c.getContext('2d'), 230, 90, P); }
    const w = e.k > .95 ? Math.sin(e.t * 5) * 1.5 : 0; cx.drawImage(this.armC, Math.round(x + lerp(470, 272, e.k) + w), Math.round(y + lerp(34, 60, e.k)));
  },
  fingers(x, y, e) {                                     // 확대 창 속 두 손가락: 벌어진 만큼이 cm
    const k = clamp(e.k * 1.15, 0, 1), end = lerp(S_OUT + 26, S_CX - 3, k), w = Math.max(2.6, (this.dil * 1.5 - 2) * e.open * k); for (const [o, c] of [[1, '#234a60'], [0, 0]]) for (const s of [1, -1]) for (let i = S_OUT + 34; i >= end; i--) { const q = canalAt(i), u = clamp((S_OUT - i) / (S_OUT - S_CX), 0, 1), d = s * lerp(3.2, w, u), r = (i - end < 2 ? 2 : 3.1) + o; R(x + q.x - q.ty * d - r, y + q.y + q.tx * d - r, r * 2, r * 2, c || (i % 9 ? '#8cc3d8' : '#5c9ab8')); if (!c) R(x + q.x - q.ty * d - 2, y + q.y + q.tx * d - 3, 3, 1, '#e6f7fb'); }
  },
  lens(L) {                                              // 내진과 파수를 보여 주는 동그란 창
    const k = this.inset; if (k < .04 || this.where !== 'ward') return; const wideHud = !G.land && $('hud').offsetWidth > $('stage').clientWidth * .7, r = Math.round((L.narrow ? 46 : 48) * k), X = L.narrow || (L.mid && G.land) ? V.w - 60 : wideHud ? L.x + 214 : Math.round(clamp(L.x + 246, 262, V.w - 262)), Y = wideHud ? Math.round(L.hb) + 50 : 54, tx = L.x + 330, ty = L.y + 104; for (let i = 0; i < 40; i += 2) R(lerp(X, tx, i / 40), lerp(Y, ty, i / 40), 2, 2, '#fff4dc'); this.S = this.S1 * 1.07; this.sL = this.s0 + this.c * 2; const fr = Math.floor(this.t * 12); if (fr !== this.fr2) { this.fr2 = fr; this.tube(); this.flesh(); this.drawBody(); }
    for (const [q, c] of [[r + 4, '#2c0f0f'], [r + 3, '#fff4dc'], [r, '#2c0f0f'], [r - 1, '#5a1a1a']]) { cx.fillStyle = c; for (let j = -q; j <= q; j++) { const w = Math.round(Math.sqrt(q * q - j * j)); cx.fillRect(X - w, Y + j, w * 2 + 1, 1); } }
    cx.save(); cx.beginPath(); cx.arc(X + .5, Y + .5, r - 1, 0, 7); cx.clip(); const q = canalAt(S_CX), x = Math.round(X - q.x - 8), y = Math.round(Y - q.y + 4); this.section(x, y); if (this.ex) this.fingers(x, y, this.ex);
    if (this.ex && this.ex.i >= 3) { const w = this.dil * 1.5 + 1, a = [x + q.x + q.ty * w, y + q.y - q.tx * w], b = [x + q.x - q.ty * w, y + q.y + q.tx * w]; for (let i = 0; i <= 20; i++) R(lerp(a[0], b[0], i / 20), lerp(a[1], b[1], i / 20), 2, 2, i % 2 ? '#2c0f0f' : '#ffcf4a'); for (const e of [a, b]) R(e[0] - 3, e[1] - 1, 7, 2, '#ffcf4a'); } cx.restore();
    if (k > .8) { const t = this.insetOn === 2 ? '파수' : this.ex && this.ex.i >= 3 ? `${this.known}cm` : '내진'; R(X - 20, Y + r - 2, 40, 17, '#2c0f0f'); R(X - 19, Y + r - 1, 38, 15, '#fff4dc'); ptext(t, X, Y + r + 11, '#2c0f0f', { align: 'center', line: null }); }
  },
  mug(L) {
    const x = 7, y = Math.round(L.hb), n = this.look(), f = { r1: 0, r2: 1, c2: 1, c3: 2, c4: 3, r5: 4, r6: 5 }[n], hot = n[0] === 'c' && f > 1, s = 58, j = hot && !calmMotion ? Math.round(Math.sin(this.t * 40)) : 0; R(x - 3, y - 3, s + 6, s + 6, '#2c0f0f'); R(x - 2, y - 2, s + 4, s + 4, '#fff4dc'); R(x, y, s, s, hot ? '#d98a78' : '#8fb5aa'); cx.save(); cx.beginPath(); cx.rect(x, y, s, s); cx.clip(); cx.drawImage(IMG['mom-face'], f * 62 + 2, 40, s, s, x + j, y, s, s); cx.restore();
  },
  monitor(L) {                                           // 진통 기록기: 가운데 줄이 지금, 점은 호흡할 때
    const W = this.where, w = L.narrow ? (W === 'room' ? Math.min(128, V.w - 88) : W === 'home' ? 88 : V.w - 18) : L.mid && W === 'home' ? 112 : 176, h = W === 'home' ? 40 : 46, x = V.w - w - (L.narrow ? 9 : 24), on = this.mode === 'open' || this.mode === 'push' || this.mode === 'gone', y = Math.round(L.narrow ? L.hb : 18), px = 26, str = this.str(), base = y + h - 5, H = h - 13; R(x - 5, y - 5, w + 10, h + 22, '#2c3d4a'); R(x - 4, y - 4, w + 8, h + 20, '#e3e9e2'); R(x - 1, y - 1, w + 2, h + 2, '#2c3d4a'); R(x, y, w, h, '#10261f'); for (let i = 0; i < w; i += 10) R(x + i, y, 1, h, '#1b3a30'); for (let j = 6; j < h; j += 10) R(x, y + j, w, 1, '#1b3a30');
    for (let i = 0; i < w; i++) { const u = this.ph + (i - w / 2) / px / this.per, v = on ? this.shape(u) * str : 0, Y = base - v * H + Math.sin((this.t * px + i) * 1.3) * .6, k = v > .06; if (k) R(x + i, Y, 1, y + h - Y, i < w / 2 ? '#4a3a14' : '#7a5c16'); R(x + i, Y, 1, 2, k ? '#ffcf4a' : '#6fd6a0'); }
    R(x + (w >> 1), y, 1, h, '#fff4dc'); R(x + (w >> 1) - 2, y, 5, 2, '#fff4dc');
    if (on && W !== 'room') for (let n = Math.floor(this.ph) - 1; n < this.ph + 2; n++) for (let k = 0; k < 3; k++) { const b = this.beatAt(n, k), X = x + w / 2 + (b - this.ph) * this.per * px, s = this.jd[n * 3 + k], Y = base - this.shape(b) * str * H; if (X < x + 3 || X > x + w - 4 || n < 0) continue; const c = s === 1 ? '#8dffb5' : s === -1 ? '#8a4a3c' : '#ffffff', z = !s && Math.abs(X - x - w / 2) < 7 ? 3 : 2; R(X - z - 1, Y - z - 1, z * 2 + 2, z * 2 + 2, '#2c0f0f'); R(X - z, Y - z, z * 2, z * 2, c); }
    const con = this.c > .2, gap = ['12분', '8분', '5분', '5분', '4분', '4분'][Math.min(5, this.nc)], t = !on ? '분만 끝' : W === 'home' ? `진통 간격 ${this.ready ? '5분' : gap}` : con ? '진통이 왔습니다' : W === 'ward' && this.known ? `마지막 내진 ${this.known}cm` : '진통 사이'; ptext(t, x + w / 2, y + h + 13, on && con ? '#a8321f' : '#2c3d4a', { align: 'center', line: null });
  }
};
