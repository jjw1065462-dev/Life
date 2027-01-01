// 3단계 제왕절개: 위에서 내려다본 수술대. 소독하고 한 층씩 열어 아기를 꺼낸 뒤 다시 꿰맨다. 피는 그리지 않는다
// 좌표는 모두 절개선 가운데가 (0, 0)이다. 위쪽이 엄마 머리, 아래쪽이 다리
const OPS = [
  { k: 'prep', r: 0, b: '소독하기', s: '누를수록 빨리 끝남', n: 6, min: 12, say: '하반신만 마취했습니다. 엄마는 깨어 있지만 아프지 않습니다' },
  { k: 'skin', r: 1, b: '피부 열기', cut: .16, min: 1, st: 1, say: '바늘이 가운데 칸에 올 때 누르세요. 한 층씩 얕게 엽니다' },
  { k: 'fat', r: 1, b: '지방층 열기', cut: .145, min: 1, st: 1, say: '피부 아래 노란 지방층입니다' },
  { k: 'fascia', r: 1, b: '근막 열기', cut: .13, min: 1, st: 1, say: '배를 단단히 잡아 주는 하얀 근막입니다' },
  { k: 'muscle', r: 1, b: '근육 벌리기', s: '빠르게 연타', n: 9, min: 2, st: 2, say: '배 근육은 자르지 않고 양옆으로 벌립니다' },
  { k: 'uterus', r: 1, b: '자궁 열기', cut: .11, min: 1, st: 3, say: '자궁입니다. 바로 아래에 아기가 있어 가장 조심해야 합니다' },
  { k: 'sac', r: 1, b: '양막 터뜨리기', s: '한 번 누르기', n: 1, min: 1, st: 2, say: '얇은 양막 너머로 아기가 비칩니다' },
  { k: 'pull', r: 2, b: '아기 꺼내기', s: '빠르게 연타', n: 15, min: 2, st: 4 },
  { k: 'cord', r: 3, b: '탯줄 자르기', s: '한 번 누르기', n: 1, min: 1, st: 2 },
  { k: 'sew', r: 3, b: '꿰매기', s: '한 땀씩 누르기', n: 6, min: 32, say: '태반도 꺼냈습니다. 자궁부터 한 겹씩 다시 꿰맵니다' }
];
const OPI = Object.fromEntries(OPS.map((o, i) => [o.k, i])), CROUTE = ['준비', '절개', '꺼내기', '마무리'];
const CR = Object.fromEntries(Object.entries({
  skin: ['#a45c46', '#cb8567', '#e6aa88', '#f6cbab', '#fde0c6', '#fff0de'], iodine: ['#7b431f', '#a5642c', '#c98940', '#e0a75c', '#efc382', '#f9dba8'], fat: ['#a96d1c', '#cf9430', '#ebb746', '#f8d36e', '#fee9a4'],
  fascia: ['#b08a84', '#d2b0a8', '#eacfc6', '#f8e6de', '#fffaf4'], muscle: ['#5f1a1a', '#8a2925', '#b03f35', '#cc5a4a', '#e48370'], womb: ['#73282a', '#9c3f3e', '#c06056', '#d98274', '#eca798', '#f9cfc0'], drape: ['#1f4a63', '#2d6480', '#3f7f9b', '#5a9bb3', '#82b9cb', '#acd5e0'],
  steel: ['#4a5a66', '#7a8c98', '#aabac3', '#d6e1e6', '#ffffff'], cloth: ['#8fa9b0', '#b7cbd0', '#d7e4e6', '#eef5f5', '#ffffff'], sponge: ['#6d3a16', '#96581f', '#bd7c33', '#dba253', '#f2c784']
}).map(([k, v]) => [k, softRamp(v)]));
const canvasOf = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.ceil(w), height: Math.ceil(h) });
const mixPx = (a, b, t) => { const f = s => { const p = a >>> s & 255; return Math.round(p + ((b >>> s & 255) - p) * t) << s; }; return (255 << 24 | f(16) | f(8) | f(0)) >>> 0; };
const WIN2 = { x: 66, y0: -64, y1: 31 }, FX = 74, FY = 72;     // 수술포에 뚫린 네모와, 그 안을 그리는 캔버스의 원점

const Csec = {
  minH: 325, mute: 1,
  async enter(arg) {
    const P = G.P, B = P.birth; P.stage = 'birth'; P.clock = DUE; P.immuneB = 0; P.maxHp = 100;
    if (arg) B.cs = arg; else if (!B.cs) { if (B.start) [P.hp, P.stress] = B.start; else B.start = [P.hp, P.stress]; B.cs = { will: rand(80, 98) - (against('csec') ? WISH.cost : 0), st: P.stress, st0: P.stress, forced: 0, mins: 0, n: 0 }; } P.stress = B.cs.st; if (B.start) P.hp = B.start[0]; B.type = 'csec';
    play(''); document.body.classList.add('inside'); const h = $('hud'); h.hidden = false; h.dataset.s = 'birth'; $('hint').hidden = true; $('mom').innerHTML = `<div class="st" id="st-w" style="--c:#8fd0ff;grid-column:1/-1"><div><span>${bown('정신력')}</span><span></span></div><u><s></s></u></div>`;
    buildStats(['hp', 'stress', 'immune']); $('st-hp').querySelector('span').textContent = '아기 체력'; $('route').innerHTML = CROUTE.map(n => `<li><i><s></s></i>${n}</li>`).join('');
    Object.assign(this, { t: 0, i: 0, v: 0, q: 0, mins: 0, miss: 0, ph: rand(6), anim: null, rest: 0, veil: { t: .6, d: 1.6, text: '수술실' }, o: null, out: 0, lift: 0, cut: 0, meet: 0, sewn: 0, pad: 0, flood: 0, light: 0, drops: [], face: 0, fr: -1, cy: null, done: 0, bk: '', top: null, two: B.twin || null, nth: 0, kid1: null, will: B.cs.will === undefined ? 80 : B.cs.will, sad: against('csec'), pop: 0, later: '', met: 0, bg: null, hard: B.comp === 'none' ? 1 : 1.3, breech: B.comp === 'breech', S: (B.comp === 'macro' ? 120 : 98) * (B.twin && B.twin.wk === 35 ? .88 : 1), cords: null });
    pad('one', '<button id="op"><span></span><small></small></button>'); const b = $('op'); b.addEventListener('pointerdown', e => { e.preventDefault(); audioOn(); this.tap(); }); b.onclick = e => { if (e.detail === 0) this.tap(); };
    const sure = B.sure || G.alt && !G.alt.help; delete B.sure; save(); await Promise.all([loadBaby(), meLoad()]); if (G.scene !== this) return; this.art(); this.hudPaint(); if (!B.cs.mins && !sure) await this.consent(); if (G.scene !== this) return;
    if (this.sad) { this.pop = 3; say(bsay(G.alt ? bvoice().sad : '내 힘으로 낳고 싶었는데…'), 3); this.later = bnar(OPS[0].say); } else say((B.cs.forced ? '진통 끝에 수술을 하게 됐습니다. ' : '') + bnar(OPS[0].say), 5);
  },
  async consent() {                                      // 시작하기 직전까지는 자연분만으로 바꿀 수 있다
    const i = await ask({ title: '수술을 시작할까요?', art: Birth.face2(this.sad ? 'r2' : 'r1'), scale: 2, text: [`${bnar(WISH[wish()][0])} ${G.alt ? bvoice().wish[wish()] : WISH[wish()][1]}`, '지금이라면 자연분만으로 바꿀 수 있습니다.'], choices: [{ t: '제왕절개 시작', sub: wishSub('csec'), cls: 'go' }, { t: '자연분만으로 바꾸기', sub: wishSub('natural') }] });
    if (i && G.scene === this) { G.P.birth.type = 'natural'; go(Birth); }
  },
  exit() { $('mom').innerHTML = ''; document.body.classList.remove('inside'); $('hud').hidden = true; $('stats').innerHTML = ''; $('route').innerHTML = ''; pad(); say(''); },
  resize() { this.bg = null; this.cy = null; },
  get op() { return OPS[this.i]; },
  is(k) { return this.op.k === k; },
  past(k) { return this.i > OPI[k]; },
  heart(n) { vit('stress', n); flashStat('stress'); },

  // ---- 조작
  needle() { return .5 + .5 * Math.sin(this.ph); },
  tap() {
    const o = this.op; if (this.veil || this.anim || this.rest > 0 || this.done || !this.top) return;
    if (o.cut) { const good = Math.abs(this.needle() - .5) < o.cut; this.anim = { k: o.k, t: 0, d: good ? .95 : 1.5, good }; if (!good) { this.miss++; this.mins += 3; this.heart(1.5); say('조금 빗나가 다시 맞춥니다. 시간이 더 걸립니다', 2.4); } return; }
    if (o.k === 'sac' || o.k === 'cord') { this.anim = { k: o.k, t: 0, d: o.k === 'sac' ? .7 : 1.1, good: 1 }; return; }
    if (o.k === 'sew') { this.anim = { k: 'sew', t: 0, d: .34, good: 1 }; return; }
    this.v = Math.min(1, this.v + 1 / o.n / (o.k === 'pull' ? this.hard : 1)); this.pulse = 1; if (this.v >= 1) this.next();
  },
  next() {
    const o = this.op, B = G.P.birth; if (o.k === 'sew' && this.sewn < o.n) return; this.mins += o.min; if (o.st) this.heart(o.st + (o.k === 'pull' && B.comp !== 'none' ? 1.5 : 0));
    this.rest = .5; if (o.k === 'uterus') this.light = 1; if (o.k === 'sac') { const w = B.cs.broke ? '양수는 이미 빠졌습니다.' : '양수가 빠지고'; if (!B.cs.broke) this.flood = 1; say(this.breech ? `${w} 발이 보입니다. 역아라서 발부터 꺼냅니다` : `${w} 머리가 보입니다`, 3); }
    if (o.k === 'pull') { this.rest = 2.6; say(''); } if (o.k === 'cord') { this.rest = 4.2; say(G.alt ? bfill(bvoice().meet) : '깨어 있던 엄마가 아기와 처음 만났습니다', 4); }
    if (o.k === 'sew') { this.done = 1; this.hudPaint(); return; } if (o.k === 'cord' && this.two && !this.nth) return this.again(); this.i++; this.v = 0; this.ph = rand(6); this.told = 0; this.hudPaint();
  },
  again() {                                              // 쌍둥이: 첫째를 엄마 곁에 눕히고 둘째를 꺼낸다
    const T = this.two, B = G.P.birth; this.rest = 99; this.v = 0; this.hudPaint(); say(bnar('첫째가 엄마 곁에 누웠습니다. 아직 한 명이 남았습니다'), 3.4); setTimeout(() => { if (G.scene !== this) return; this.nth = 1; this.kid1 = this.wrap; G.P.sex = T.sx[1]; this.breech = T.cp[1] === 'breech'; this.hard = T.cp[1] === 'none' ? 1 : 1.3; this.S = (T.cp[1] === 'macro' ? 120 : 98) * (T.wk === 35 ? .88 : 1); Object.assign(this, { i: OPI.pull, v: 0, q: 0, out: 0, lift: 0, cut: 0, meet: 0, met: 1, bk: '', anim: null, rest: .6, told: 0 }); this.art(); say(this.breech ? '둘째는 거꾸로 있습니다. 발부터 꺼냅니다' : '둘째의 머리가 보입니다', 3); this.hudPaint(); }, 3600);
  },
  update(dt) {
    this.t += dt; const o = this.op, near = (a, b, r) => a + (b - a) * Math.min(1, dt * r); if (this.veil && (this.veil.t += dt) > this.veil.d) this.veil = null; if (this.veil && this.veil.t < .8) return;
    if (this.rest > 0) { this.rest -= dt; } else if (!this.told && this.i) { this.told = 1; if (o.say) say(bnar(o.say), 4); }
    if (o.cut && !this.anim && this.rest <= 0) this.ph += dt * (o.k === 'uterus' ? 3.3 : 2.7);
    if (o.k === 'prep' && !this.veil) { this.v += dt / 9; if (this.v >= 1) { this.v = 1; this.next(); } } else if ((o.k === 'muscle' || o.k === 'pull') && this.v > 0) this.v = Math.max(o.k === 'pull' && this.v > .42 ? .42 : 0, this.v - dt * .045);
    this.pulse = Math.max(0, (this.pulse || 0) - dt * 6); this.q = near(this.q, o.k === 'prep' ? 0 : this.v, 9); this.light = Math.max(0, this.light - dt * 1.1); this.flood = this.flood ? Math.max(.001, this.flood - dt * .3) : 0;
    if (this.anim && (this.anim.t += dt / this.anim.d) >= 1) { const a = this.anim; this.anim = null; if (a.k === 'sew') { this.sewn++; if (this.sewn < o.n) return; } if (a.k === 'cord') this.cut = 1; this.next(); }
    this.out = this.past('pull') ? 1 : this.is('pull') ? near(this.out, this.v, 7) : 0;
    if (this.past('pull')) { this.lift = Math.min(1, this.lift + dt / 1.1); if (this.cut) this.meet = Math.min(1, this.meet + dt / 1.5); }
    if (this.done) { this.done += dt; this.pad = Math.min(1, this.pad + dt * 1.6); if (this.done > 2.6 && this.done < 90) { this.done = 99; this.result(); } }
    if (this.pop > 0) this.pop -= dt; if (this.later && this.t > 4.8) { if (this.is('prep')) say(this.later, 4); this.later = ''; } if (this.meet >= 1 && !this.met) { this.met = 1; this.will = Math.min(100, this.will + 12); flashStat('w'); }
    this.shape(dt); this.hudPaint();
  },
  // ---- 층마다 벌어진 정도. a: 너비 절반, b: 높이 절반, c: 잘린 길이
  shape(dt) {
    const an = this.anim, c = k => this.past(k) ? 1 : an && an.k === k ? sm(clamp(an.t * 1.25, 0, 1)) : 0, pull = this.is('pull') ? this.out : 0, W = this.past('pull') ? 0 : this.need || 0, mus = this.past('muscle') ? 1 : this.is('muscle') ? this.q : 0, shut = this.is('sew') ? clamp(1 - (this.sewn + (an ? sm(clamp(an.t, 0, 1)) : 0)) / 6, 0, 1) : 1, in1 = this.is('sew') ? 1 : 0;
    const b = in1 ? 6 * shut : (4.5 * c('skin') + 3.5 * c('fat') + 5 * c('fascia') + 9 * mus + 1 * c('uterus') + (this.past('pull') ? -4 : 0)), a = Math.max(36, W + 13), wb = in1 || this.cut ? 0 : this.past('pull') ? 6 : Math.max(7 * c('uterus') + 4 * c('sac'), W * (this.slim || .82)), to = { a, b: Math.max(b, W ? wb + 9 : 0), m: in1 ? 2 : 1 + 24 * mus, w: wb };
    this.o ||= { ...to }; for (const k in to) this.o[k] += (to[k] - this.o[k]) * Math.min(1, dt * 9); this.cs = { skin: in1 ? shut : c('skin'), fat: c('fat'), fascia: c('fascia'), uterus: c('uterus') }; this.right = in1;
  },
  label() {
    const b = $('op'); if (!b) return; const o = this.op, z = !!(this.veil || this.anim && this.anim.k !== 'sew' || this.rest > 0 || this.done), n = this.done ? '수술 끝' : o.k === 'sac' && G.P.birth.cs && G.P.birth.cs.broke ? '남은 양막 벌리기' : o.b, s = z && !this.done ? '잠시만요' : this.done ? '고생하셨습니다' : o.cut ? '바늘이 가운데 칸에 올 때' : o.k === 'sew' ? `${this.sewn}땀 / ${o.n}땀` : o.s, A = b.firstChild, q = b.lastChild;
    if (A.textContent !== n) A.textContent = n; if (q.textContent !== s) q.textContent = s; const k = !z && (!o.cut || Math.abs(this.needle() - .5) < o.cut) ? 'go' : ''; if (b.className !== k) b.className = k; if (b.disabled !== z) b.disabled = z;
  },
  hudPaint() {
    const r = this.op.r, S = OPS.filter(o => o.r === r), at = S.indexOf(this.op); $('stname').textContent = '제왕절개'; $('age').textContent = `수술 ${Math.round(this.mins)}분`; paintStats(); const e = $('st-w'), w = Math.round(this.will); if (e) { e.firstChild.lastChild.textContent = w; e.lastChild.firstChild.style.width = w + '%'; e.classList.toggle('hot', w < 25); }
    [...$('route').children].forEach((l, i) => { l.className = i === r && !this.done ? 'on' : i <= r ? 'ok' : ''; l.querySelector('s').style.width = (i < r || this.done ? 100 : i > r ? 0 : clamp((at + (this.is('sew') ? this.sewn / 6 : this.v)) / S.length, 0, 1) * 100) + '%'; }); this.label();
  },
  async result() {
    const P = G.P, B = P.birth, C = B.cs; if (B.start) P.hp = B.start[0]; B.hpLoss = 0; B.stressGain = Math.max(0, Math.round((P.stress - C.st0) * 10) / 10); P.immuneB = 0; P.momWill = Math.round(this.will); delete P.milk; delete P.know; delete P.special; delete P.meal; delete P.fed; delete P.cold; delete P.cold0; P.momHurt = clamp(.42 + this.miss * .025 + (C.mins ? .12 : 0) + (this.will < 25 ? .1 : 0), 0, 1); if (B.comp === 'macro') P.maxHp = 125; P.stage = 'infant'; P.clock = 0; const mins = Math.round(this.mins); delete B.cs; save(); this.hudPaint();
    const row = (n, v) => `<li><span>${n}</span><b>${v}</b></li>`, why = C.forced ? bnar('엄마의 정신력이 바닥나') : C.n || C.mins ? bAlt() === 'me' ? (this.sad ? '버티고 버틴 끝에' : '내 뜻대로') : bnar(this.sad ? '버티던 엄마와 의논한 끝에' : '엄마의 뜻을 들어 주어') : B.known ? (B.comp === 'breech' ? '역아라서 미리 정한 대로' : B.comp === 'macro' ? '아기가 커서 미리 정한 대로' : '미리 정한 대로') : '미리 정한 날에', i = await ask({
      title: this.two ? '두 아이가 태어났습니다' : P.sex === 'm' ? '남자아이가 태어났습니다' : '여자아이가 태어났습니다', art: Birth.portrait(), scale: 2, html: '<ul class="sum">' + (this.two ? this.two.nm.map((n, i) => row(n, this.two.kg[i].toFixed(2) + 'kg')).join('') : row('몸무게', (P.kg0 || 3.3).toFixed(2) + 'kg') + row('키', (P.cm0 || 50).toFixed(1) + 'cm')) + (C.mins ? row('진통', Birth.clock(C.mins)) + row('비명', C.n + '번') : '') + row('수술', mins + '분') + (C.mins ? '' : row('빗나감', this.miss + '번')) + row('아기 체력', '그대로') + row('스트레스', '+' + Math.round(B.stressGain)) + row(bown('정신력'), P.momWill) + row(bown('몸'), hurtWord(P.momHurt)) + '</ul>' + `<p>${why} 제왕절개로 태어났습니다.${this.sad ? bnar(' 엄마는 자연분만을 바랐기에 정신력이 ') + WISH.cost + ' 줄었습니다.' : ''} 면역력 보너스는 없고, 늘어난 스트레스는 영아 단계 중반까지 사라집니다. ${hurtNote(P.momHurt)}</p>`.replace(G.alt ? /면역력 보너스는 없고.*$/s : /$^/, '</p>'),
      choices: G.alt ? [{ t: '계속', cls: 'go' }] : [{ t: '영아 단계로', cls: 'go' }, '분만 다시 하기', '로비로 나가기'] }); if (G.scene !== this) return; if (G.alt) return G.alt.done({ ...(G.alt.tale || {}), labor: C.mins, way: 'csec', mins: C.mins + mins, hurt: P.momHurt, will: this.will }); if (i !== 1) go(i ? Lobby : Infant); else { if (B.start) [P.hp, P.stress] = B.start; go(C.mins ? Birth : Csec); }
  },

  // ---- 그림 준비
  art() {
    const S = this.S, sex = G.P.sex, put = (frame, W, H, at, ang = 0, s = S) => { const c = canvasOf(W * s, H * s); drawBaby(c, { S: s, day: 280, frame, sex, at: at.map(v => v * s), ang }); return c; };
    this.top = put('top', .66, .66, [.33, .33]); this.neck = put('neck', .66, .8, [.33, .45]); this.body = this.breech ? put('down', .9, 1.42, [.45, .12], Math.PI) : put('down', .9, 1.42, [.45, 1.3]); this.wrap = put('wrap', .7, 1.3, [.35, .65], .1, 62);
    const px4 = c => new Uint32Array(c.getContext('2d').getImageData(0, 0, c.width, c.height).data.buffer), W = this.body.width, H = this.body.height, d = this.bodyPx = px4(this.body); this.topPx = px4(this.top);
    this.span = Array.from({ length: H }, (_, j) => { let a = W, b = -1; for (let i = 0; i < W; i++) if (d[j * W + i]) { a = Math.min(a, i); b = i; } return b < 0 ? null : [(a + b + 1) / 2 - .45 * S, (b - a + 1) / 2]; });
    if (!this.tex) this.texture(); this.hands();
  },
  texture() {                                            // 지방 알갱이와 자궁 혈관
    const w = FX * 2, h = FY + 46, fat = this.tex = new Float32Array(w * h), ves = this.ves = new Uint8Array(w * h), C = 6;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let m = 99, dx = 0, dy = 0; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const a = Math.floor(i / C) + u, b = Math.floor(j / C) + v, X = (a + .15 + hash(a, b) * .7) * C, Y = (b + .15 + hash(a + 50, b) * .7) * C, l = Math.hypot(i - X, j - Y); if (l < m) { m = l; dx = i - X; dy = j - Y; } } fat[j * w + i] = .86 - m * .085 - (dx * .35 + dy * .6) * .045; }
    for (const [x, y, a, n] of [[-34, -16, .5, 34], [36, -14, 2.6, 34], [-30, 16, -.4, 30], [33, 18, 3.5, 30], [2, -24, 1.7, 16]]) { let X = x, Y = y, A = a; for (let k = 0; k < n; k++) { X += Math.cos(A); Y += Math.sin(A); A += (hash(k, n + x) - .5) * .55; const p = Math.round(Y + FY) * w + Math.round(X + FX); if (p > 0 && p < ves.length) ves[p] = 1; if (k === n >> 1) { let x2 = X, y2 = Y, a2 = A + 1; for (let q = 0; q < 11; q++) { x2 += Math.cos(a2); y2 += Math.sin(a2); const p2 = Math.round(y2 + FY) * w + Math.round(x2 + FX); if (p2 > 0 && p2 < ves.length) ves[p2] = 1; } } } }
  },
  hands() {                                              // 왼쪽에서 들어오는 손. 오른쪽 손은 뒤집어 쓴다
    if (this.hk) return; const G2 = (P, w = 190, h = 150) => { const c = canvasOf(w, h); blobs(c.getContext('2d'), w, h, P); return c; }, cuff = (wx, wy) => [{ a: [wx - 3, wy + 1], b: [wx + 3, wy - 1], ra: 13.4, rb: 12.6, z: 1, m: CR.cloth, g: 1, gap: .3 }];
    const fin = (L, g) => L.map(([a, b, ra, rb, z], i) => ({ a, b, ra, rb, z, m: glove, g: g + i, gap: .4 }));
    this.hk = {
      knife: { c: G2([...cuff(78, 84), { a: [82, 82], b: [100, 70], ra: 11, rb: 12, z: 3, m: glove, g: 2 }, ...fin([[[108, 76], [120, 84], 4.4, 3.6, 5], [[109, 70], [125, 78], 4.6, 3.6, 7], [[108, 64], [131, 71], 4.7, 3.4, 9], [[96, 62], [127, 65], 5.2, 3.8, 12]], 3)]), x: 158, y: 90, wx: -80, wy: -6 },
      open: { c: G2([...cuff(88, 80), { a: [92, 78], b: [110, 68], ra: 11, rb: 13, z: 3, m: glove, g: 2 }, ...fin([[[118, 78], [140, 82], 4.6, 3.7, 5], [[120, 72], [147, 73], 4.8, 3.7, 5], [[119, 65], [147, 63], 4.8, 3.7, 5], [[116, 59], [141, 53], 4.7, 3.6, 5], [[106, 60], [120, 41], 5.2, 4.1, 7]], 3)]), x: 146, y: 68, wx: -58, wy: 12 }
    };
    const t = canvasOf(54, 16), k = t.getContext('2d'); for (let i = 0; i < 40; i++) { R(i, 5 + Math.round(i * .1), 1, 5, '#2c3d4a', k); R(i, 6 + Math.round(i * .1), 1, 3, i % 4 < 2 && i > 12 ? '#aabac3' : '#d6e1e6', k); R(i, 6 + Math.round(i * .1), 1, 1, '#ffffff', k); } for (let i = 0; i < 13; i++) { const h = Math.round(Math.sqrt(1 - (i / 13) ** 2) * 5); R(40 + i, 9 - 1, 1, h + 2, '#2c3d4a', k); R(40 + i, 9, 1, Math.max(1, h), i < 2 ? '#7a8c98' : '#eef5f5', k); } this.blade = t;
  },
  back(X, Y) {                                           // 바닥, 수술대, 베개는 뒤 그림. 가림막과 수술포는 앞 그림
    const w = V.w, h = V.h + 330, oy = 350, bg = canvasOf(w, h), k = bg.getContext('2d'), fg = canvasOf(w, h), f = fg.getContext('2d'); this.bg = { bg, fg, oy, X };
    for (let y = 0; y < h; y += 18) for (let x = (X % 18) - 18; x < w; x += 18) { R(x, y, 18, 18, (Math.round((x - X) / 18) + Math.round(y / 18)) & 1 ? '#7fa79f' : '#88b0a7', k); R(x, y, 18, 1, '#6d968e', k); R(x, y, 1, 18, '#6d968e', k); }
    const at = (x, y, c, a, b) => R(X + x, oy + y, a, b, c, k); at(-101, -222, 'rgba(20,48,48,.35)', 208, 700); at(-97, -226, '#33424d', 194, 700); at(-94, -223, '#6f8593', 188, 700); at(-90, -219, '#dfe9ea', 180, 700); at(-90, -219, '#ffffff', 180, 2); for (let i = -84; i < 90; i += 24) at(i, -217, '#cfdddf', 1, 700);
    for (let j = -212; j < -84; j++) { const u = (j + 148) / 64, W = Math.round(76 * (1 - Math.abs(u) ** 5) ** .3); if (!(W > 0)) continue; for (let i = -W; i < W; i++) { const v = .8 - (i / 76) ** 2 * .2 - Math.max(0, u) * .16 - Math.exp(-(((i + 14) / 50) ** 2 + ((j + 142) / 44) ** 2)) * .3 + Math.sin(i * .09 + j * .05) * .03; const c = Math.abs(i) > W - 2 || Math.abs(u) > .97 ? '#7d959c' : v > .72 ? '#ffffff' : v > .58 ? '#eef5f5' : v > .44 ? '#d3e1e4' : '#b4c9ce'; at(i, j, c, 1, 1); } }
    const im = f.createImageData(w, h), D = new Uint32Array(im.data.buffer), H = (x, y) => { const e = Math.max(0, 1 - (x / 100) ** 2 - ((y + 30) / 92) ** 2), bel = 58 * e ** .62, leg = sm(clamp((y - 6) / 70, 0, 1)) * 40 * Math.exp(-(((Math.abs(x) - 40) / 24) ** 2)), k = 6, z = Math.log(Math.exp(bel / k) + Math.exp(leg / k)) * k, d = Math.hypot(x, y + 16), q = Math.atan2(y + 16, x); return z + Math.abs(Math.sin(q * 5 + .6)) ** 1.5 * 3 * clamp((d - 74) / 50, 0, 1) * (y > 40 ? clamp(1 - (y - 40) / 40, 0, 1) : 1) + Math.sin(x * .05 + y * .13) * .45; };
    for (let j = oy - 100; j < h; j++) for (let i = 0; i < w; i++) {
      const x = i + .5 - X, y = j + .5 - oy, ax = Math.abs(x), inX = ax < WIN2.x; if (ax > 106) continue; const p = j * w + i, B = BAY[(j & 3) * 4 + (i & 3)];
      if (y < -78) { const q = Math.sin(x * .55) * .16 + Math.sin(x * .21) * .1, e = y + 100; D[p] = e < 2 || ax > 104.5 ? LINE2 : CR.drape(e < 6 ? .95 : .74 + q - e * .018, B); continue; }
      if (inX && y > WIN2.y0 && y < WIN2.y1) continue;
      const fx = ax < WIN2.x + 5 && y > WIN2.y0 - 5 && y < WIN2.y1 + 5; if (fx) { const o = ax < WIN2.x + 1 && y > WIN2.y0 - 1 && y < WIN2.y1 + 1; D[p] = o ? px('#2f5f78') : CR.cloth(.86 - (x + y) * .0016 - (y > WIN2.y1 || x > WIN2.x ? .14 : 0), B); continue; }
      if (ax > 95) { D[p] = ax > 104.6 ? LINE2 : CR.drape(.34 + Math.sin(y * .24) * .14 + Math.sin(y * .09) * .08 - (ax - 95) * .012, B); continue; }
      const z = H(x, y), nx = z - H(x + 1.5, y), ny = z - H(x, y + 1.5), v = (nx * -.36 + ny * -.6 + 1.05) / Math.hypot(nx * .8, ny * .8, 1.35); D[p] = CR.drape(clamp(v * .62 + .1 - (y < -74 ? .18 : 0), .2, .95), B);
    } f.putImageData(im, 0, 0);
    for (const s of [-1, 1]) { R(X + s * 108 - 2, oy - 104, 5, 30, '#2c3d4a', f); R(X + s * 108 - 1, oy - 103, 3, 28, '#d6e1e6', f); }
    if (w > 330) this.staff(k, X, oy);
  },
  staff(k, X, Y) {                                       // 넓은 화면에서만 보이는 사람과 기구대
    const cap = softRamp(['#2f7f86', '#4a9ca2', '#74bfc1', '#a6dcdb', '#d3f1ef']), skin = CR.skin, put = (x, y, s) => {
      const c = canvasOf(120, 130), q = c.getContext('2d'); blobs(q, 120, 130, [{ a: [46, 36], b: [46, 94], ra: 19, rb: 19, z: 0, m: scrub, g: 1 }, { a: [40, 44], b: [40, 86], ra: 17, rb: 17, z: 5, m: scrub, g: 1 }, { a: [66, 65], b: [71, 65], ra: 9, rb: 6, z: 12, m: skin, g: 2 }, { a: [71, 65], b: [75, 65], ra: 8, rb: 5.5, z: 14, m: CR.cloth, g: 3 }, { a: [54, 65], b: [58, 65], ra: 15.5, rb: 15, z: 20, m: cap, g: 4 }]);
      for (const [a, b, w, h, o] of [[27, 60, 9, 1, '#1f4b4a'], [27, 70, 9, 1, '#1f4b4a'], [30, 61, 2, 9, '#a6dcdb'], [46, 58, 1, 14, '#4a9ca2'], [51, 53, 1, 24, '#74bfc1'], [57, 51, 1, 28, '#74bfc1']]) R(a, b, w, h, o, q); k.save(); k.translate(Math.round(X + x), Math.round(Y + y)); k.scale(s, 1); k.drawImage(c, -46, -65); k.restore(); };
    for (const e of [-1, 1]) for (let j = -54; j < 58; j++) { const u = 24 * Math.sqrt(Math.max(0, 1 - Math.abs(j / 57) ** 4)); R(X + e * 148 - u + 3, Y + j + 4, u * 2, 1, 'rgba(20,48,48,.26)', k); } put(-145, -2, 1); put(145, -2, -1);
    const x = X + 126, y = Y + 74; R(x + 4, y + 5, 78, 66, 'rgba(20,48,48,.3)', k); R(x, y, 78, 66, '#2c3d4a', k); R(x + 1, y + 1, 76, 64, '#aabac3', k); R(x + 4, y + 4, 70, 58, '#5a9bb3', k); R(x + 4, y + 4, 70, 2, '#82b9cb', k);
    for (let i = 0; i < 6; i++) { const a = x + 11 + i * 10; R(a, y + 12, 3, 36, '#2c3d4a', k); R(a + 1, y + 13, 1, 34, '#eef5f5', k); if (i % 2) { for (const d of [-2, 2]) { R(a + d - 1, y + 46, 5, 6, '#2c3d4a', k); R(a + d, y + 47, 3, 4, '#d6e1e6', k); R(a + d + 1, y + 48, 1, 2, '#5a9bb3', k); } } else R(a - 1, y + 8, 5, 6, '#d6e1e6', k); }
    const m = X + 124, n = Y - 176; R(m + 4, n + 5, 74, 62, 'rgba(20,48,48,.3)', k); R(m, n, 74, 62, '#2c3d4a', k); R(m + 1, n + 1, 72, 60, '#e3e9e2', k); R(m + 5, n + 5, 64, 38, '#2c3d4a', k); R(m + 6, n + 6, 62, 36, '#10261f', k); for (let i = 0; i < 5; i++) R(m + 8 + i * 12, n + 48, 8, 6, ['#e0475a', '#ffcf4a', '#6fd6a0', '#7ec4ee', '#aabac3'][i], k); this.ecg = 1;
  },
  layout() {                                             // 절개선이 놓일 자리. 좁으면 단계에 따라 화면이 따라간다
    const hb = V.w > 420 && !slim() && !G.land ? 6 : hudEnd(), room = V.h - hb, up = hb + 212, low = V.h - (this.past('pull') && !this.cut ? 134 : 112), meet = this.cut && !this.is('sew') || this.is('sew') && this.rest > 0, want = room > 346 ? Math.round(up + (room - 346) * .4) : meet ? up : this.i ? Math.min(up, low) : Math.min(up, V.h - 96); return { X: Math.round(V.w / 2), Y: want };
  },
  bar() {                                                // 수술창 바로 아래. 설명 글과 겹칠 만큼 낮은 화면이면 가림막 위로 올린다
    const y = Math.round(this.cy); return { x: Math.round(V.w / 2 - 62), y: y + 78 > V.h - 84 * V.h / $('stage').clientHeight ? y - 82 : y + 61 };
  },

  // ---- 그리기
  open(o, x, y) { if (o.c <= .01 || o.b < .4) return -9; const a = o.a * o.c, u = (x - (this.right ? o.a - a : a - o.a)) / a; if (u * u >= 1) return -9; return o.b * Math.min(1, o.c * 1.6) * (1 - u * u) ** lerp(.62, .4, clamp(o.b / 22, 0, 1)) - Math.abs(y + 3 * (x / 34) ** 2 - 1); },
  field() {
    const w = FX * 2, h = FY + 46, c = this.fc ||= canvasOf(w, h), k = c.getContext('2d'), im = this.fi ||= k.createImageData(w, h), D = this.fd ||= new Uint32Array(im.data.buffer), O = this.o, C = this.cs, t = clamp(O.b / 14, .3, 1), L = [{ a: O.a, b: O.b, c: C.skin }, { a: O.a - 4 * t, b: O.b - 4.6 * t, c: C.fat }, { a: O.a - 6.4 * t, b: O.b - 7.4 * t, c: C.fascia }, { a: O.a - 10, b: O.w, c: C.uterus }], F = this.tex, sag = this.past('pull') ? .8 : 1, wet = this.is('prep') ? this.v : 1, sew = this.is('sew');
    const lit = px('#ffe3d2'), dk = px('#8f4a36'), cav = px('#4a1212'), cav2 = px('#2c0a0a'), pale = px('#e9d9c8'), wh = px('#ffffff'), wall = px('#b04a42'), wall2 = px('#7e2c2c'), sac = this.past('uterus') || C.uterus > 0, popped = this.past('sac') ? 1 : this.anim && this.anim.k === 'sac' ? sm(clamp(this.anim.t * 1.4, 0, 1)) : 0, S = this.S, B = this.breech, gone = this.past('pull'), g = clamp(this.out / .4, 0, 1), hs = B ? 1 : lerp(.84, 1, g), hy = B ? 0 : lerp(1, 5, g), T = B ? this.bodyPx : this.topPx, tw = (B ? this.body : this.top).width, th = (B ? this.body : this.top).height, dim = gone ? 1 : lerp(.42, .04, B ? g : g), head = !gone && (B ? this.out < .06 : this.out < .4), nav = [0, -40];
    const cast = (o, x, y) => { const d = this.open(o, x, y - 3); return d <= 0 ? .2 : 0; };
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const x = i + .5 - FX, y = j + .5 - FY, p = j * w + i, Q = BAY[(j & 3) * 4 + (i & 3)]; if (Math.abs(x) > WIN2.x || y < WIN2.y0 || y > WIN2.y1) { D[p] = 0; continue; }
      const d0 = this.open(L[0], x, y);
      if (d0 <= 0) {
        const bx = x / 98, by = (y + 30) / (84 / sag), z = Math.sqrt(Math.max(.05, 1 - bx * bx - by * by)); let v = .24 + (-bx * .2 - by * .27) * sag + z * .55; const nx = x - nav[0], ny = y - nav[1], nd = Math.hypot(nx, ny * 1.15); if (nd < 8) v += nd < 1.8 ? -.34 : nd < 4.4 ? (-(nx * .4 + ny * .8) / nd) * .2 : (nx * .4 + ny * .8) / nd * -.14; if (d0 > -1.6 && d0 > -8) v += y < 0 ? .1 : -.08; const wx = 5 * Math.sin(y * .3), row = Math.floor((y + 66) / 16.4), u = row & 1 ? (66 - x + wx) / 132 : (x + 66 + wx) / 132; D[p] = (wet >= 1 || (row + u) / 6 < wet * 1.03 ? CR.iodine : CR.skin)(v, Q); continue;
      }
      if (d0 < 1.1) { D[p] = y < 0 ? dk : lit; continue; }
      if (sew) { D[p] = d0 < 2.6 ? CR.fat(F[p] + (y < 0 ? -.2 : .05), Q) : CR.womb(.4 + (y > 0 ? .12 : -.08) + F[p] * .12, Q); continue; }
      const d1 = this.open(L[1], x, y); if (d1 <= 0) { D[p] = CR.fat(F[p] - cast(L[0], x, y) + (y > 0 ? .06 : -.04), Q); continue; }
      const d2 = this.open(L[2], x, y); if (d2 <= 0) { const n = Math.sin((x + y * .55) * 1.25) * .1 + Math.sin((x - y * .4) * .5) * .06; D[p] = CR.fascia(.68 + n - cast(L[1], x, y) * 1.3 + (y > 0 ? .06 : 0), Q); continue; }
      const gap = O.m - 1, mx = Math.abs(x) - gap * (1 - (y / (O.b + 14)) ** 2 * .3); if (mx > 0 || gap < .6) { const n = hash(i, j >> 3) * .13 + Math.sin(x * 2.1 + Math.sin(y * .16) * 1.4) * .15, e = gap < .6 && Math.abs(x) < 1.2 ? .5 : 0; D[p] = CR.muscle(.52 + n + e - cast(L[2], x, y) + (mx < 1.6 && gap > .6 ? (x < 0 ? .22 : -.2) : 0) - x * .002, Q); continue; }
      const d3 = this.open(L[3], x, y); if (d3 <= 0 || !sac) { let v = .66 - (x + 14) ** 2 * .00016 - (y + 9) ** 2 * .0008 - x * .003 - (mx > -3 && x < 0 ? .22 : 0) - cast(L[2], x, y) * .8; if ((x + 14) ** 2 / 90 + (y + 8) ** 2 / 9 < 1) v += .16; if (this.ves[p]) v -= .17; if (d3 > -1.4) v += .12; D[p] = CR.womb(v, Q); continue; }
      if (d3 < 2.2) { D[p] = y < 0 ? wall2 : wall; continue; }
      let c2 = mixPx(cav, cav2, clamp(.5 - y * .03, 0, 1)); if (head) { const sx = Math.floor(tw / 2 + x / hs), sy = Math.floor(B ? (1.12 * S + y) : th / 2 + (y - hy) / hs), s = sx >= 0 && sy >= 0 && sx < tw && sy < th ? T[sy * tw + sx] : 0; if (s) c2 = mixPx(s, cav2, clamp(dim + (d3 < 5 ? .22 : 0), 0, .8)); }
      if (popped < 1) { const r = Math.hypot(x, y * 1.6) > popped * 40; if (r) { c2 = mixPx(c2, pale, .34); if ((x + 11 - Math.sin(this.t * 1.6)) ** 2 / 70 + (y + 3.5) ** 2 / 3 < 1) c2 = mixPx(c2, wh, .75); else if (d3 < 3.4) c2 = mixPx(c2, wh, .35); } }
      D[p] = c2;
    }
    k.putImageData(im, 0, 0); return c;
  },
  hand(h, x, y, flip, top) {                             // 손과, 어깨까지 이어지는 소매
    const a = this.hk[h], e = flip ? -1 : 1, X = Math.round(V.w / 2), Y = Math.round(this.cy); x = Math.round(x); y = Math.round(y); const w = [x + a.wx * e, y + a.wy], sh = [X - 142 * e, Y + (top ? -26 : 22)], q = [(w[0] + sh[0]) / 2 - 4 * e, (w[1] + sh[1]) / 2 + 13], x0 = Math.floor(Math.min(w[0], q[0], sh[0])) - 21, y0 = Math.floor(Math.min(w[1], q[1], sh[1])) - 21, W = Math.min(BM, Math.ceil(Math.max(w[0], q[0], sh[0])) + 21 - x0), H = Math.min(BM, Math.ceil(Math.max(w[1], q[1], sh[1])) + 21 - y0);
    const c = this.sl ||= canvasOf(BM, BM), k = c.getContext('2d'), P = p => [p[0] - x0, p[1] - y0]; k.clearRect(0, 0, BM, BM); blobs(k, W, H, [{ a: P(sh), b: P(q), ra: 17, rb: 14.5, z: 0, m: scrub, g: 1 }, { a: P(q), b: P(w), ra: 14.5, rb: 12.6, z: 1, m: scrub, g: 1 }]); cx.drawImage(c, 0, 0, W, H, x0, y0, W, H);
    cx.save(); cx.translate(x, y); if (flip) cx.scale(-1, 1); cx.drawImage(a.c, -a.x, -a.y); cx.restore();
  },
  hook(x, y, up) {                                       // 벌려 주는 견인기: 아래로 구부러진 납작한 쇠
    const d = up ? -1 : 1; for (let i = -9; i <= 9; i++) for (let j = -4; j < 34; j++) { const W = j < 7 ? 9 : 3.6; if (Math.abs(i) > W) continue; const e = Math.abs(i) > W - 1 || j === -4 || (j === 6 && Math.abs(i) > 3), v = e ? '#2c3d4a' : j < 0 ? '#7a8c98' : i < -W * .3 ? '#ffffff' : i > W * .45 ? '#aabac3' : '#d6e1e6'; R(x + i, y + j * d, 1, 1, v); }
  },
  line(P, line = '#210a0a') { for (const [o, c] of [[1, line], [0, '#eebfa9']]) for (const p of P) R(p[0] - 1 - o, p[1] - 1 - o, 3 + o * 2, 3 + o * 2, c); P.forEach((p, i) => R(p[0] - 1 + (i >> 2) % 3, p[1] - 1, 1, 1, i % 12 < 6 ? '#ffe9da' : '#a9bdd0')); },
  draw() {
    if (!this.top || !this.o) { R(0, 0, V.w, V.h, '#160606'); return; } const L = this.layout(); this.cy = this.cy === null ? L.Y : lerp(this.cy, L.Y, .07); const X = L.X, Y = Math.round(this.cy); if (!this.bg || this.bg.X !== X) this.back(X, Y); const g = this.bg, an = this.anim, S = this.S, P = (x, y) => [X + x, Y + y], st = this.op.k, calm = calmMotion;
    R(0, 0, V.w, V.h, '#7fa79f'); cx.drawImage(g.bg, 0, Y - g.oy);
    const M = MOM[10], fx = this.lift > .75 ? 5 : this.will < 35 ? 4 : this.sad && !this.past('uterus') || this.past('uterus') && !this.lift ? 1 : 0; momTop(fx, M.u * UPH, X - 82, Y - 204, 4, 124, 112);
    if (this.need === undefined) this.need = 0; const fr = Math.floor(this.t * 15); if (fr !== this.fr || an) { this.fr = fr; this.field(); } cx.drawImage(this.fc, X - FX, Y - FY); cx.drawImage(g.fg, 0, Y - g.oy);
    if (this.flood > .001 && this.flood < 1) for (let i = 0; i < 34; i++) { const u = (1 - this.flood) * 2.3 - hash(i, 3) * .9; if (u < 0 || u > 1) continue; const x = (hash(i, 4) - .5) * 44, y = 14 + u * (26 + hash(i, 5) * 34); R(X + x * (1 + u * .4), Y + y, 2, 3 + (i % 3), i % 3 ? '#e7f1e8' : '#ffffff'); }
    if (this.ecg && V.w > 330) { const m = X + 130, n = Y - 170; const E = i => { const u = ((i + Math.floor(this.t * 34)) % 31) / 31; return u > .42 && u < .48 ? -10 : u >= .48 && u < .54 ? 4 : u > .7 && u < .82 ? -3 : 0; }; for (let i = 0; i < 62; i++) { const y = E(i), z = E(i + 1); R(m + i, n + 17 + Math.min(y, z), 1, Math.abs(y - z) + 1, '#6fd6a0'); R(m + i, n + 30 + Math.sin((i + this.t * 34) * .2) * 3, 1, 1, '#7ec4ee'); } }

    // 견인기: 근막을 연 뒤부터 위아래로 벌려 준다
    const O = this.o, hookOn = this.past('fascia') && !this.past('pull') && !(st === 'pull' && this.out > .3); if (hookOn) { const z = Math.round((this.pulse || 0) * 1.5); this.hook(X - 15, Y - O.b + 3 - z, 1); this.hook(X + 15, Y + O.b - 3 + z, 0); }
    if (this.past('sew') || st === 'sew') { const n = this.sewn, T = 6; for (let i = 0; i < n; i++) { const x = -28 + i * 11.2, y = -3 * (x / 34) ** 2 + 1; R(X + x, Y + y - 5, 1, 10, '#1c2c4a'); R(X + x - 1, Y + y - 1, 3, 2, '#3d5a8c'); } if (n) { const w = Math.round(68 * n / T); for (let i = 0; i < w; i++) { const x = -34 + i; R(X + x, Y + 1 - 3 * (x / 34) ** 2, 1, 1, '#8f4a36'); } } }

    const breathe = calm ? 0 : Math.round(Math.sin(this.t * 2.2)); if (st === 'prep') {                                 // 소독솜이 지그재그로 지나간다
      const v = clamp(this.v, 0, .999) * 6, r = Math.floor(v), u = v - r, x = (r & 1 ? 1 - u : u) * 118 - 59, y = -57 + r * 16.4; this.hand('knife', X + x + 2, Y + y + 34); for (let i = 0; i < 28; i++) { const a = X + x + 1 - i * .3, b = Y + y + 3 + i * .95; R(a - 2, b, 5, 2, '#2c3d4a'); R(a - 1, b, 3, 2, i % 3 ? '#d6e1e6' : '#ffffff'); } if (!this.spg) { this.spg = canvasOf(26, 26); blobs(this.spg.getContext('2d'), 26, 26, [{ a: [11, 12], b: [15, 13], ra: 8, rb: 8, m: CR.sponge, g: 1 }]); } cx.drawImage(this.spg, X + x - 13, Y + y - 12);
    }
    if (OPS[this.i].cut) {                               // 메스는 잘리는 자리를 따라간다
      const c = an ? sm(clamp(an.t * 1.25, 0, 1)) : 0, off = an ? sm(clamp(an.t * 5 - 4.1, 0, 1)) : 0, x = -30 + 60 * c, y = -3 * (x / 34) ** 2 + 1 - (an ? 0 : 7 + breathe) - off * 14, sh = an && !an.good && !calm ? Math.round(Math.sin(this.t * 46) * 1.5) : 0; if (!an && this.i < 5) for (let i = -30; i <= 30; i += 5) R(X + i, Y - 3 * (i / 34) ** 2 + 1, 3, 1, st === 'skin' ? '#4b2a8a' : '#fff4dc');
      cx.drawImage(this.blade, Math.round(X + x - 52 + sh), Math.round(Y + y - 14)); this.hand('knife', X + x - 6 + sh, Y + y + 4);
    }
    if (st === 'muscle') { const g2 = 15 + (O.m - 1) * .75, z = (this.pulse || 0) * 3; this.hand('open', X - g2 - z, Y + 5); this.hand('open', X + g2 + z, Y + 5, 1); }
    if (st === 'sac') { const c = an ? Math.sin(clamp(an.t, 0, 1) * Math.PI) : 0, x = 8, y = -c * 3; for (let i = 0; i < 34; i++) { R(X + x - i * .9 - 1, Y + y + 6 + i * .5 - c * 4, 2, 3, '#2c3d4a'); R(X + x - i * .9 - 1, Y + y + 7 + i * .5 - c * 4, 2, 1, '#eef5f5'); } this.hand('knife', X - 6, Y + 26 - c * 4); }
    this.baby(X, Y, st);
    if (st === 'sew' && this.rest <= 0 && !this.done) { const i = Math.min(5, this.sewn), u = an ? Math.sin(clamp(an.t, 0, 1) * Math.PI) : 0, x = -28 + i * 11.2 + (an ? an.t * 6 : 0), y = -4 + u * 7; for (let q = 0; q < 24; q++) { R(X + x - q * .8 - 1, Y + y + q * .7, 3, 3, '#2c3d4a'); R(X + x - q * .8, Y + y + q * .7 + 1, 1, 1, '#ffffff'); } for (let q = 0; q < 9; q++) { const r = q / 8 * Math.PI; R(X + x + 4 - Math.cos(r) * 5, Y + y - Math.sin(r) * 5 + 1, 1, 1, '#eef5f5'); } this.hand('knife', X + x - 8, Y + y + 22); }
    if (this.pad > 0) { cx.globalAlpha = Math.round(this.pad * 4) / 4; const y = Y - 11 - Math.round((1 - this.pad) * 10); R(X - 45, y - 1, 90, 22, '#8fa9b0'); R(X - 44, y, 88, 20, '#eef5f5'); R(X - 44, y, 88, 1, '#ffffff'); R(X - 34, y + 4, 68, 12, '#ffffff'); R(X - 34, y + 16, 68, 1, '#c3d5d8'); for (let i = -40; i < 44; i += 4) { R(X + i, y + 2, 1, 1, '#c3d5d8'); R(X + i, y + 18, 1, 1, '#c3d5d8'); } cx.globalAlpha = 1; }
    if (this.pop > 0 && !this.veil) ptext(`정신력 -${WISH.cost}`, Math.min(X + 98, V.w - 14), Math.max(Y - 172, (V.w > 420 && !slim() && !G.land ? 6 : hudEnd()) + 32) - (3 - this.pop) * 5, '#ffd0b8', { align: 'right', line: '#2c0f0f' });
    if (this.light > 0) { cx.globalAlpha = Math.round(this.light * (calm ? 1.5 : 3)) / 5; R(0, 0, V.w, V.h, '#fffbe6'); cx.globalAlpha = 1; }
    if (this.op.cut && !this.veil) this.gauge(); const v = this.veil; if (v) { cx.save(); cx.globalAlpha = Math.round(clamp(Math.min(v.t, v.d - v.t) * 4.5, 0, 1) * 5) / 5; R(0, 0, V.w, V.h, '#160606'); ptext(v.text, V.w / 2, V.h * .56, '#fff4dc', { align: 'center', line: null }); cx.restore(); }
  },
  gauge() {                                              // 칼 깊이: 바늘이 가운데 칸에 있을 때 누른다
    const { x, y } = this.bar(), W = 124, o = this.op.cut, n = this.needle(), a = Math.round(W * (.5 - o)), b = Math.round(W * o * 2), hit = Math.abs(n - .5) < o, X = Math.round(x + n * W); R(x - 5, y - 19, W + 10, 35, '#2c0f0f'); R(x - 4, y - 18, W + 8, 33, '#fff4dc'); ptext('얕음', x, y - 4, '#6a3a2c', { line: null }); ptext('칼 깊이', x + W / 2, y - 4, '#2c0f0f', { align: 'center', line: null }); ptext('깊음', x + W, y - 4, '#6a3a2c', { align: 'right', line: null });
    R(x, y, W, 10, '#2c0f0f'); R(x + 1, y + 1, W - 2, 8, '#a86a5a'); R(x + a, y + 1, b, 8, hit ? '#ffe07a' : '#e0a33a'); R(x + a, y + 1, 1, 8, '#fff4dc'); R(x + a + b - 1, y + 1, 1, 8, '#fff4dc'); R(X - 2, y - 2, 5, 14, '#2c0f0f'); R(X - 1, y - 1, 3, 12, '#ffffff');
  },
  baby(X, Y, st) {                                       // 절개선에서 나와, 들려 올라가고, 엄마 옆으로 간다
    this.need = 0; if (!this.past('sac')) return; const S = this.S, O = this.o, p = this.out, B = this.breech, calm = calmMotion, lipY = x => { const u = x / Math.max(8, O.a - 10); return u * u >= 1 ? 1 : 1 - 3 * (x / 34) ** 2 - O.w * (1 - u * u) ** .62 + 2; };
    const under = (im, ox, oy) => { for (let i = 0; i < im.width; i++) { const c = Math.round(Y + lipY(ox + i + .5 - X)), s = Math.max(0, c - oy); if (s < im.height) cx.drawImage(im, i, s, 1, im.height - s, ox + i, oy + s, 1, im.height - s); } }, pull = (this.pulse || 0) * 2;
    if (st === 'pull') {
      if (!B && p < .4) { const g = p / .4; this.need = lerp(15, .235 * S, g); this.slim = .82; this.hand('open', X - lerp(27, 20, g), Y + 24 + pull); this.hand('open', X + lerp(70, 20, sm(clamp(g * 3, 0, 1))), Y - 44 + pull * 2, 1); return; }
      const g = B ? p : (p - .4) / .6, len = Math.round((B ? lerp(.16, 1.2, g) : lerp(.36, 1.24, g)) * S), y1 = len - Math.round(S * (B ? .12 + 1.156 : 1.3)), n = this.span[clamp(-y1 - 2, 0, this.span.length - 1)], nk = !B && g < .16; this.need = nk ? 13 : n ? n[1] : 8; this.slim = .6; const hy = Y + (B ? Math.max(20, len * .6) : len - S * .2) + pull, hw = S * (B ? .1 : .13); this.hand('open', X - hw, hy + 6); this.hand('open', X + hw, hy + 6, 1);
      if (nk) under(this.neck, X - Math.round(.33 * S), Math.round(Y + len - S * .7)); else under(this.body, X - Math.round(.45 * S), Y + y1);
      return;
    }
    if (this.kid1) cx.drawImage(this.kid1, Math.round(X - 84), Math.round(Y - 192)); if (this.meet >= 1 || this.meet > .5) { const u = sm(clamp((this.meet - .5) * 2, 0, 1)); cx.globalAlpha = Math.round(u * 5) / 5; cx.drawImage(this.wrap, Math.round(X + 42), Math.round(Y - 192 + (1 - u) * 26)); cx.globalAlpha = 1; if (this.meet >= 1 && this.rest > 0 && !calm) for (let i = 0; i < 3; i++) { const q = (this.t * .5 + i / 3) % 1; ptext('♥', X + 40 + i * 7, Y - 168 - q * 22, '#ff9bb5', { align: 'center' }); } }
    if (this.meet > .5) return; const L = sm(this.lift), up = sm(clamp(this.meet * 2, 0, 1)), cry = L > .75 && this.t % 1.15 < .75, nm = L < .75 ? 'birth' : cry ? 'cry2' : 'cry1', fr = nm + Math.round(L * 12), s = S * lerp(1, 1.06, L), N = 176; if (this.bk !== fr) { this.bk = fr; this.bc ||= canvasOf(N, N); const A = BABY_ART.f[nm], a = B ? 0 : Math.PI * (1 - L), k = s / A[10], dx = (A[2] / 2 - A[4]) * k, dy = (A[3] / 2 - A[5]) * k; this.bi = drawBaby(this.bc, { S: s, day: 280, frame: nm, sex: G.P.sex, ang: a, at: [N / 2 - dx * Math.cos(a) + dy * Math.sin(a), N / 2 - dx * Math.sin(a) - dy * Math.cos(a)] }); }
    const j = cry && !calm ? Math.round(Math.sin(this.t * 24) * .8) : 0, cxB = lerp(0, 24, L), cyB = lerp(S * .6, 68, L) - up * 60, x0 = Math.round(X + cxB - N / 2) + j, y0 = Math.round(Y + cyB - N / 2), nv = this.bi.navel, an = this.anim && this.anim.k === 'cord' ? this.anim.t : 0; cx.save(); cx.globalAlpha = Math.round((1 - up) * 5) / 5;
    const hw = S * .1, hy = y0 + N / 2 + 8; this.hand('open', X + cxB - hw, hy + 10); this.hand('open', X + cxB + hw + 4, hy + 6, 1);
    if (!this.cut) { const a = [X - 4, Y + 3], b = [x0 + nv[0], y0 + nv[1]], c = [X - 52, Y + 10], d = [X - 44, b[1] + 14], Q = []; for (let i = 0; i <= 70; i++) { const t = i / 70, q = 1 - t; Q.push([0, 1].map(e => Math.round(q ** 3 * a[e] + 3 * q * q * t * c[e] + 3 * q * t * t * d[e] + t ** 3 * b[e]))); } this.line(an > .55 ? Q.filter((_, i) => i < 30 || i > 36) : Q); this.cq = Q; } cx.drawImage(this.bc, x0, y0); if (cry && !this.cut) ptext('응애!', x0 + N / 2 + 34, y0 + 48 - (this.t % 1.15) * 8, '#ffe07a');
    if (!this.cut && L >= 1) for (const i of [27, 39]) { const q = this.cq[i]; R(q[0] - 7, q[1] - 2, 14, 5, '#2c3d4a'); R(q[0] - 6, q[1] - 1, 12, 3, '#7ec4ee'); R(q[0] - 6, q[1] - 1, 12, 1, '#d6f0ff'); }
    if (!this.cut && L >= 1 && this.rest <= 0) { const q = this.cq[33], o2 = an ? Math.abs(Math.cos(an * Math.PI)) : 1, r = lerp(1, 6, o2); for (const e of [-1, 1]) for (let i = 0; i < 30; i++) { const a = q[0] + 7 - i, b = q[1] + e * r * (i < 14 ? (14 - i) / 14 : (14 - i) / 16); R(a - 1, b - 1, 2, 4, '#2c3d4a'); R(a - 1, b, 2, 2, i < 14 ? '#ffffff' : '#aabac3'); } this.hand('knife', q[0] - 6, q[1] + 9, 0, 1); } cx.restore();
  }
};
