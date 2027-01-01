// 1단계 정자: 탭하면 위로 헤엄친다. 질 → 자궁경부 → 자궁 → 나팔관 → 난자
const EX = END + 40, left = keyed([[0, 2.5e8], [1000, 1.2e7], [1760, 1e6], [2900, 9000], [3960, 240], [4300, 190]].map(([x, n]) => [x, Math.log(n)]));
const Sperm = {
  reg: 0,
  enter(reg = 0) {
    makeArt(); makeCrown(); play('sperm'); $('hud').hidden = false; $('hud').dataset.s = 'sperm'; document.body.classList.add('inside'); $('stname').textContent = '정자'; $('route').innerHTML = REG.map(r => `<li><i><s></s></i>${r.n}</li>`).join('');
    this.took = 0; this.time = 0; this.pals = []; this.motes = Array.from({ length: 34 }, () => ({ x: rand(2000), y: rand(-110, 110), s: pick([1, 1, 2]), p: rand(6) }));
    this.bub = []; this.asked = 0; this.start(typeof reg === 'number' ? reg : 0); this.camY = this.y; if (!G.alt) return;   // 청년기에 아기를 기다릴 때: 나팔관 앞에서 짧게
    pad('one', '<button id="sp-skip"><span>건너뛰기</span><small>하지 않고 결과만 보기</small></button>'); $('sp-skip').onclick = () => { if (G.modal || this.asked || this.mode === 'fert') return; audioOn(); sfx('click'); this.asked = 1; G.alt.done({ skip: 1 }); };
  },
  exit() { document.body.classList.remove('inside'); $('hud').hidden = true; $('hint').hidden = true; pad(); say(''); },
  start(reg) {
    this.reg = reg; this.shown = -1; this.x = REG[reg].x + (reg ? 30 : 0); this.y = at(MID, this.x); this.vy = 0; this.hp = 3; this.inv = 0; this.beat = 0; this.mode = 'ready'; this.end = 0; this.drill = 0; this.hist = []; this.wait = 0;
    this.obs = this.build(); $('hint').style.top = ''; this.hint('화면을 탭하면 헤엄칩니다'); this.hearts();
    this.pals = Array.from({ length: [15, 11, 8, 5, 3][reg] }, () => this.pal());
  },
  pal(right) { return { x: right ? 1.1 : rand(-.1, 1.05), y: rand(-.72, .72), v: rand(-.05, .035), p: rand(6), s: rand(.6, 1.4) }; },
  hint(t) { $('hint').hidden = !t; $('hint').textContent = t; },
  hearts() { const q = $('hearts').getContext('2d'); q.clearRect(0, 0, 38, 11); for (let i = 0; i < 3; i++) for (let y = 0; y < 9; y++) for (let x = 0; x < 11; x++) { const u = '..KK...KK..|.KrrK.KrrK.|KrwrrKrrrrK|KrrrrrrrrrK|KrrrrrrrrrK|.KrrrrrrrK.|..KrrrrrK..|...KrrrK...|....KKK....'.split('|')[y][x]; if (u !== '.') { q.fillStyle = u === 'K' ? '#fff4dc' : i < this.hp ? (u === 'w' ? '#ffd0d6' : '#e0475a') : '#5e2b29'; q.fillRect(i * 13 + x, y + 1, 1, 1); } } $('hearts').setAttribute('aria-label', '체력 ' + this.hp); },
  build() {
    const o = [], sp = (x, m = 0) => [at(TOP, x) + m, at(BOT, x) - m]; let h = 0; const r = (a, b) => a + (b - a) * hash(++h, 11);
    for (let x = 330, i = 0; x < 960; x += 96 - i * 2.2, i++) { const [a, b] = sp(x, 20), k = i % 3; o.push({ k: 'acid', x, y0: lerp(a, b, [.2, .78, .48, .85, .3][i % 5]), s: k, r: [8, 10, 12][k], a: r(8, 20), p: r(0, 6), w: r(1.2, 2) }); }
    for (let x = 1140, i = 0; x < 1690; x += 108, i++) { const c = at(MID, x) + [-13, 12, -4, 17, -17, 6][i % 6], g = 29; o.push({ k: 'gate', x, a: c - g, b: c + g, up: mucus(Math.round(c - g - at(TOP, x) + 6), true, i), dn: mucus(Math.round(at(BOT, x) - c - g + 6), false, i + 3) }); }
    for (let x = 1960, i = 0; x < 2840; x += 122, i++) { const [a, b] = sp(x, 26); o.push({ k: 'wbc', x, y: lerp(a, b, [.25, .75, .5, .15, .85][i % 5]), r: 16, p: r(0, 6) }); }
    for (let x = 3080, i = 0; x < 3860; x += 190, i++) o.push({ k: 'flow', x, w: 104, d: i % 2 ? -1 : 1 });
    for (let x = 3175, i = 0; x < 3860; x += 190, i++) o.push({ k: 'wbc', still: 1, x, y: at(MID, x) + (i % 2 ? 23 : -23), r: 16, p: i });
    for (const x of [700, 1410, 2390, 3360]) o.push({ k: 'sugar', x: x + 2, y: at(MID, x) + (x === 1410 ? 8 : -8) });
    return o;
  },
  tap() {
    if (this.mode === 'ready') { this.mode = 'swim'; this.hint(''); }
    if (this.mode === 'swim') { this.vy = -88; this.beat = 1; sfx('swim'); for (let i = 0; i < 3; i++) this.bub.push({ x: this.x - 12, y: this.y + rand(-3, 3), vx: rand(-22, -6), vy: rand(6, 26), t: 0, s: pick([1, 2]) }); }
    else if (this.mode === 'egg' && this.dock) { this.drill = Math.min(1, this.drill + .085); this.beat = 1; sfx('drill'); if (!calmMotion) G.shake = 2; for (let i = 0; i < 3; i++) this.bub.push({ x: this.x + 9, y: this.y + rand(-6, 6), vx: rand(-50, -10), vy: rand(-30, 30), t: 0, s: 2, c: '#f8e0d4' }); }
  },
  hurt(n = 1) {
    if (this.inv > 0 || this.mode !== 'swim') return; this.hp -= n; this.inv = 1.4; this.hearts(); sfx('hit'); if (!calmMotion) G.shake = 5;
    if (this.hp <= 0) { this.mode = 'lost'; this.wait = 1.9; this.took++; say(G.alt && this.took > 1 ? '이번 달은 여기까지입니다' : '힘이 다했습니다. 다음 정자가 이어받습니다'); }
  },
  update(dt) {
    const T = this.time += dt; this.beat = Math.max(0, this.beat - dt * 2.6); this.inv -= dt; this.wait -= dt; G.shake = Math.max(0, G.shake - dt * 14);
    const reg = regAt(this.x); if (reg !== this.shown && this.mode !== 'fert') { if (reg > this.reg) sfx('good'); this.reg = this.shown = reg; say(REG[reg].say, 3.4); this.pals.length = Math.min(this.pals.length, [15, 11, 8, 5, 3][reg]); }
    if (this.mode === 'ready') this.y = at(MID, this.x) + Math.sin(T * 3) * 4;
    else if (this.mode === 'swim') {
      this.x += REG[reg].v * dt; let g = 235;
      for (const o of this.obs) if (o.k === 'flow' && Math.abs(this.x - o.x) < o.w / 2) g += o.d * 92;
      this.vy = clamp(this.vy + g * dt, -120, 135); this.y += this.vy * dt;
      const a = at(TOP, this.x) + 7, b = at(BOT, this.x) - 7; if (this.y < a) { this.y = a; this.vy = 40; this.hurt(); } else if (this.y > b) { this.y = b; this.vy = -92; this.hurt(); }
      if (this.x > EX - 250) { this.mode = 'egg'; this.dock = 0; this.inv = 0; say(''); }
    } else if (this.mode === 'lost') { this.vy = lerp(this.vy, 16, dt * 3); this.y = Math.min(this.y + this.vy * dt, at(BOT, this.x) - 8); if (this.wait < 0) { if (G.alt && this.took > 1) { if (!this.asked) { this.asked = 1; G.alt.done({ win: 0 }); } return; } this.start(this.reg); this.shown = this.reg; } }
    else if (this.mode === 'egg') {
      const gx = EX - 88 + this.drill * 26; this.y = lerp(this.y, 0, 1 - Math.exp(-dt * 2.2)); this.vy = 0;
      if (!this.dock) { this.x = Math.min(gx, this.x + 52 * dt); if (this.x >= gx - .5) { this.dock = 1; this.hint('빠르게 연타하세요!'); $('hint').style.top = (Math.min(V.h - 44, V.h * .54 + 104) + 13) / V.h * 100 + '%'; } }
      else { this.x = lerp(this.x, gx, 1 - Math.exp(-dt * 12)); if (this.drill < 1) this.drill = Math.max(0, this.drill - dt * .11); else { this.mode = 'fert'; this.end = 0; this.hint(''); sfx('fert'); A.song = null; say('수정막이 단단해져 다른 정자는 들어올 수 없습니다', 3.4); } }
    } else if (this.mode === 'fert') {
      const e = this.end += dt; if (e < 1.6) this.x += 34 * dt * (1.6 - e); if (e > 3.6 && e - dt <= 3.6) { sfx('level'); say('세포가 둘로 나뉩니다', 2.2); } if (e > 5.8 && e - dt <= 5.8) { sfx('level'); say('넷으로 나뉩니다. 새 생명이 자라기 시작했습니다', 2.6); }
      if (e > 8.6 && !this.asked) { this.asked = 1; this.finish(); }
    }
    this.hist.unshift([this.x, this.y]); if (this.hist.length > 90) this.hist.pop();
    for (const o of this.obs) {
      const d = o.x - this.x; if (d < -260 || d > 460) continue;
      if (o.k === 'acid') { o.y = o.y0 + Math.sin(T * o.w + o.p) * o.a; if (Math.hypot(d, o.y - this.y) < o.r + 5) this.hurt(); }
      else if (o.k === 'wbc') { if (!o.still && this.mode === 'swim' && d < 170 && d > -10) { o.x -= 11 * dt; o.y += clamp(this.y - o.y, -13, 13) * dt; } o.yy = o.y + Math.sin(T * 1.3 + o.p) * (o.still ? 3 : 5); if (Math.hypot(d, o.yy - this.y) < o.r + 5) this.hurt(); }
      else if (o.k === 'gate') { if (Math.abs(d) < 12 && (this.y < o.a + 4 || this.y > o.b - 4)) { this.hurt(); this.vy = this.y < o.a + 4 ? 50 : -80; this.y = clamp(this.y, o.a + 4, o.b - 4); } }
      else if (o.k === 'sugar' && !o.got && Math.hypot(d, o.y - this.y) < 17) { o.got = 1; sfx('good'); if (this.hp < 3) { this.hp++; this.hearts(); } floatText('과당 +1', o.x, o.y - 8); }
    }
    for (const b of this.bub) { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; } this.bub = this.bub.filter(b => b.t < .7);
    for (const p of this.pals) { if (this.mode === 'ready' || this.mode === 'swim') p.x += p.v * dt * p.s; if (p.x < -.2 || p.x > 1.25) Object.assign(p, this.pal(p.x < 0)); }
    const n = this.mode === 'fert' ? 0 : Math.round(Math.exp(left(this.x)) - (this.time * 37 % 97)); if ((this.ct = (this.ct || 0) - dt) < 0) { this.ct = .12; $('left').firstElementChild.textContent = this.mode === 'fert' ? '난자에 들어간 정자' : '남은 정자'; $('count').textContent = (this.mode === 'fert' ? 1 : n).toLocaleString('ko-KR') + '마리'; [...$('route').children].forEach((l, i) => { const a = REG[i].x, b = i < 4 ? REG[i + 1].x : EX - 80; l.className = i === reg ? 'on' : i < reg ? 'ok' : ''; l.querySelector('s').style.width = clamp((this.x - a) / (b - a), 0, 1) * 100 + '%'; }); }
  },
  async finish() {
    if (G.alt) return G.alt.done({ win: 1, took: this.took }); const P = G.P, m = P.sex === 'm', i = await ask({
      title: m ? '남자아이가 생겼습니다' : '여자아이가 생겼습니다', art: egg(4, 1), scale: 1,
      text: [(m ? 'Y' : 'X') + ' 염색체를 가진 정자가 난자에 도착했습니다.', this.took ? `${this.took + 1}번째 정자가 해냈고, ${Math.round(this.time)}초 걸렸습니다.` : `한 번도 쓰러지지 않고 ${Math.round(this.time)}초 만에 해냈습니다.`],
      choices: [{ t: '태아 단계로', cls: 'go' }, '정자 단계 다시 하기', '로비로 나가기']
    });
    this.asked = 0; go([Womb, Sperm, Lobby][i]);
  },
  resize() { if (this.vw !== V.w) { this.vw = V.w; far.clear(); } },
  draw(dt) {
    const T = G.t, f = this.mode === 'egg' || this.mode === 'fert', want = f ? 0 : (this.y + at(MID, this.x + 50)) / 2 * (V.h > 330 ? .5 : .8);
    this.camY = lerp(this.camY, want, 1 - Math.exp(-(dt || .016) * 4)); 
    const cam = f ? lerp(this.x - V.w * .3, EX - V.w * .54, clamp((this.x - EX + 250) / 130, 0, 1)) : this.x - V.w * .3, sx = G.shake ? rand(-G.shake, G.shake) : 0, X0 = Math.round(cam + sx), oy = Math.round(V.h * .54 - this.camY + (G.shake ? rand(-G.shake, G.shake) / 2 : 0));
    const top = oy - CH / 2, bud = { n: 1 }, reg = REG[regAt(this.x)]; this.X0 = X0;
    R(0, 0, V.w, V.h, reg.in[1]); if (top > 0) R(0, 0, V.w, top, reg.wall[1]);
    const F = Math.round(X0 / 2); if (!far.size) bud.n = 9; for (let n = Math.floor(F / CW); n * CW < F + V.w + 20; n++) { const c = chunk(far, farChunk, n, bud); c && cx.drawImage(c, n * CW - F, top); }
    for (const m of this.motes) { const x = ((m.x - X0 * .7) % (V.w + 20) + V.w + 20) % (V.w + 20) - 10; R(x, oy + m.y + Math.sin(T + m.p) * 4, m.s, m.s, reg.wall[4]); }
    for (const p of this.pals) if (!(this.mode === 'fert' && this.end > 1)) { const x = p.x * V.w, wx = X0 + x, y = oy + at(MID, wx) + p.y * (wide(wx) - 14) + Math.sin(T * 2 + p.p) * 3; if (f && wx > EX - 108) continue; const pts = []; for (let i = 0; i < 15; i++) pts.push([x - 5 - i, y + Math.sin(T * 13 + p.p - i * .6) * Math.min(2.4, i * .24)]); drawTail(pts, 0, '#c9a9a4'); const h = spermHead('x', 4, ''); cx.drawImage(h, Math.round(x - 9), Math.round(y - 9)); }
    if (f || X0 + V.w > EX - 130) this.drawEgg(EX - X0, oy, T);
    for (const o of this.obs) if (o.k === 'flow') this.flow(o, X0, oy, T); else if (o.k === 'gate' && Math.abs(o.x - X0 - V.w / 2) < V.w) { const x = Math.round(o.x - X0) - 12; cx.drawImage(o.up, x, Math.round(oy + o.a) - o.up.height); cx.drawImage(o.dn, x, Math.round(oy + o.b)); }
    bud.n = near.size ? 1 : 9; for (let n = Math.floor(X0 / CW); n * CW < X0 + V.w + CW; n++) { const c = chunk(near, wallChunk, n, bud); c && cx.drawImage(c, n * CW - X0, top); }
    this.cilia(X0, oy, T);
    for (const o of this.obs) {
      const x = Math.round(o.x - X0); if (x < -40 || x > V.w + 40) continue; const fr = Math.floor(T * 5 + (o.p || 0)) & 3;
      if (o.k === 'acid') { const c = ART.acid[o.s][fr]; cx.drawImage(c, x - (c.width >> 1), Math.round(oy + (o.y ?? o.y0) - c.height / 2)); if (fr === 0) R(x + 3, oy + (o.y ?? o.y0) - o.r - 7, 2, 2, '#cdea62'); }
      else if (o.k === 'wbc') cx.drawImage(ART.wbc[fr], x - 23, Math.round(oy + (o.yy ?? o.y) - 23));
      else if (o.k === 'sugar' && !o.got) { const y = Math.round(oy + o.y + Math.sin(T * 3) * 2); cx.drawImage(ART.sugar, x - 8, y - 8); if (Math.floor(T * 4) % 3 === 0) { R(x + 6, y - 9, 1, 5, '#fff'); R(x + 4, y - 7, 5, 1, '#fff'); } }
    }
    for (const b of this.bub) R(b.x - X0, oy + b.y, b.s, b.s, b.c || '#ffeadf');
    if (!(this.mode === 'fert' && this.end > 1.5)) this.hero(X0, oy, T);
    if (this.mode === 'egg' && this.dock) { const w = 90, x = (V.w - w) >> 1, y = Math.min(V.h - 44, oy + 104); R(x - 3, y - 3, w + 6, 13, '#fff4dc'); R(x - 2, y - 2, w + 4, 11, '#33100f'); R(x, y, w * this.drill, 7, '#ffcf4a'); R(x, y, w * this.drill, 2, '#ffedA0'); }
    if (this.mode === 'fert' && this.end < .35 && !calmMotion) { cx.globalAlpha = 1 - this.end / .35; R(0, 0, V.w, V.h, '#fff6d2'); cx.globalAlpha = 1; }
    for (const f of G.floats) f.y0 ??= f.y; cx.save(); cx.translate(0, oy); drawFloats(dt || 0, X0); cx.restore();
  },
  hero(X0, oy, T) {
    if (this.inv > 0 && this.mode === 'swim' && Math.floor(T * 14) % 2) return; const x = this.x - X0, y = oy + this.y, a = clamp(this.vy / 170, -.62, .62), ca = Math.cos(a), sa = Math.sin(a), pts = [], w = this.mode === 'lost' ? 3 : 15 + this.beat * 12;
    for (let i = 0; i < 34; i++) { const h = this.hist[Math.min(this.hist.length - 1, Math.round(i * .9))] || [0, this.y], k = Math.min(1, i / 14), d = 9 + i * 1.05; pts.push([x - d * lerp(ca, 1, k), lerp(y - d * sa, oy + h[1], k * .8) + Math.sin(T * w - i * .42) * Math.min(5, i * .2) * (.7 + this.beat * .5)]); }
    drawTail(pts, 1, '#fff1e6'); const c = spermHead(G.P.sex, tiltOf(a), this.mode === 'lost' || this.inv > .8 ? 'hurt' : ''); cx.drawImage(c, Math.round(x - 17), Math.round(y - 17));
  },
  flow(o, X0, oy, T) {                                  // 물살: 흐르는 방향을 줄무늬로 보여 준다
    const x0 = o.x - o.w / 2 - X0; if (x0 > V.w || x0 + o.w < 0) return;
    for (let i = 0; i < 15; i++) { const wx = o.x - o.w / 2 + (i + .5) * o.w / 15, a = at(TOP, wx), b = at(BOT, wx), k = ((T * .9 + hash(i, 5)) % 1), y = o.d > 0 ? lerp(a, b, k) : lerp(b, a, k), x = wx - X0; R(x, oy + y - 5, 1, 11, '#d99a7c'); R(x - 1, oy + y + (o.d > 0 ? 4 : -4), 3, 1, '#ffe0c8'); R(x, oy + y + (o.d > 0 ? 5 : -5), 1, 1, '#ffffff'); }
  },
  cilia(X0, oy, T) {
    const a = Math.max(X0 - 4, 2900), b = Math.min(X0 + V.w + 4, 4010); for (let x = a - a % 4; x < b; x += 4) for (const up of [1, 0]) {
      const y = up ? at(TOP, x) : at(BOT, x), s = up ? 1 : -1, l = 7 + hash(x, up) * 4 | 0, w = Math.sin(T * 5 - x * .09 + up); for (let i = 0; i < l; i++) R(x - X0 + w * i * i * .055, oy + y + s * (i - 1), 1, 1, i < 2 ? '#944034' : i > l - 3 ? '#fff0dc' : '#f3ae8c');
    }
  },
  drawEgg(x, oy, T) {
    const fert = this.mode === 'fert', e = this.end, y = oy + Math.round(Math.sin(T * 1.2) * 2), q = (v, n) => Math.round(clamp(v, 0, 1) * n) / n;
    for (let i = 3; i > 0; i--) { const r = 92 + i * 9 + Math.sin(T * 2 + i) * 2; cx.fillStyle = ['', '#a8604a', '#8d4c3d', '#733a30'][i]; for (let j = -r | 0; j < r; j++) { const w = Math.sqrt(r * r - j * j) | 0; cx.fillRect(Math.round(x - w), y + j, w * 2, 1); } }
    for (const [a, r, im, p] of crown) { const k = fert ? r + Math.min(60, Math.max(0, e - 1.2) * 16) : r + Math.sin(T * 1.6 + p) * 1.2; if (fert && e > 4) continue; cx.drawImage(im, Math.round(x + Math.cos(a) * k - im.width / 2), Math.round(y + Math.sin(a) * k - im.height / 2)); }
    const im = !fert || e < 3.6 ? egg(1, 0) : e < 5.8 ? egg(2, q((e - 3.6) / .9, 6)) : egg(4, q((e - 5.8) / .9, 6)); cx.drawImage(im, Math.round(x - 85), y - 85);
    if (fert && e < 2.2) { const r = 66 + e * 5; for (let a = 0; a < 120; a++) { const g = a / 120 * 6.283; R(x + Math.cos(g) * r, y + Math.sin(g) * r, 2, 2, a % 2 ? '#fff6d2' : '#ffcf4a'); } }
  }
};
