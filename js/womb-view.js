// 임신 중에 보는 태아 단계 창: 태아 단계의 그림을 그대로 쓰고, 엄마만 여자 주인공이나 배우자로 바꾼다
const WVIEW = Object.assign(Object.create(Womb), {
  layout() { const H = V.h, want = this.care && !this.still || this.t < this.hold ? 4 : Math.min(4, H - 350); this.y0 = this.y0 === undefined ? want : this.y0 + (want - this.y0) * .09; return { x0: 12, y0: Math.round(this.y0), narrow: 1 }; },
  frame() { const w = Math.min(40, this.day / 7 + (this.kids.length > 1 ? 4 : 0)); let n = 0; for (let i = 1; i < MOM.length; i++) if (w >= (MOM[i - 1].w + MOM[i].w) / 2) n = i; return n; },
  inside(M, X, y0, T) {                                  // 쌍둥이는 둘이 나란히
    const n = this.kids.length, d1 = this.day; if (n > 1) this.day = Math.min(280, d1 + 28); const S0 = this.spot(); this.day = d1; const S = this.at = { ...S0 }, D = d1, fr = Math.floor(T * 14), go = fr !== this.fr; this.fr = fr;
    if (!M.path) { M.path = new Path2D(); for (let i = 0; i < M.s.length; i += 2) M.path.rect(M.s[i], M.y + i / 2, M.s[i + 1], 1); M.h = M.s.length / 2; }
    cx.save(); cx.translate(X, y0); cx.clip(M.path); for (const [a, b, p] of this.motes) { const y = M.y + ((b + T * .012) % 1) * M.h, i = clamp(Math.floor(y - M.y), 0, M.h - 1) * 2; R(M.s[i] + a * M.s[i + 1] + Math.sin(T * .7 + p) * 2, y, 1, 1, '#c24a3c'); }
    this.kids.forEach((b, i) => { const q = n > 1 ? .7 : 1, r = M.r * .46, x = S.x + (n > 1 ? (i ? r : -r) : 0), y = S.y + (n > 1 ? (i ? r * .35 : -r * .35) : 0); if (go) b.info = drawBaby(b.c, { S: S.S * q, day: D, ang: b.ang, face: b.face, act: b.act, sex: b.sex }); const v = b.info && b.info.navel; if (v) drawCord(M.p, [x - 75 + v[0], y - 75 + v[1]], T + i, D); cx.drawImage(b.c, Math.round(x - 75), Math.round(y - 75)); if (!i) this.info = b.info || {}; }); cx.restore(); this.ang = this.kids[0].ang; this.show = this.kids[0].act;
  },
  lens(L, M, T) { const s = G.P.sex; if (this.kids[0].sex !== s) G.P.sex = this.kids[0].sex; Womb.lens.call(this, L, M, T); G.P.sex = s; },
  mimic(pose, X, y0, T) { const W = WUP[this.key], f = W.f[pose]; if (f && this.blink < 0) { const [x, y, w, h, l] = f; R(X + x, y0 + y, w, h, W.k); R(X + x + 1, y0 + l, w - 3, 1, INK[1]); R(X + x + 4, y0 + l + 1, w - 8, 1, INK[1]); } if (pose === 2 && Math.sin(T * 9) + Math.sin(T * 5.3) > .1) { R(X + 90, y0 + 75, 9, 9, W.k); R(X + 93, y0 + 80, 6, 1, INK[4]); } },
  weather() {},
  poke(k) {                                              // 배를 톡톡 두드리면 대답한다
    const D = this.day, b = pick(this.kids); if (D < 56) { this.beat = 1; sfx('kick'); } else { b.act = k || (D > 126 && Math.random() < .35 ? 'listen' : 'kick'); b.left = k ? 2.6 : 1.2; if (b.act === 'kick') { sfx('kick'); this.kickT = .5; } } this.hearts(k ? 5 : 2);
  },
  talk(k) { this.care = k === 'walk' ? { k: 'talk', t: 4, walk: 1 } : { k, t: 5, n: 0, dad: this.still }; },
  step(dt) {
    this.t += dt; const D = this.day; for (const b of this.kids) { if ((b.left -= dt) < 0) { const L = ['idle', 'idle', 'sleep', ...ORDER.filter(k => k !== 'turn' && ACT[k].u <= D)]; b.act = b.act === 'idle' ? ACT[pick(L)]?.pose || 'idle' : 'idle'; b.left = b.act === 'idle' ? rand(1.5, 4) : b.act === 'kick' ? .9 : rand(2, 3.4); } b.ang = b.a0 + Math.sin(this.t * .23 + b.p) * .16; }
    this.kickT -= dt; if ((this.blink -= dt) < -.13) this.blink = rand(2, 5); this.beat = Math.max(0, this.beat - dt * 3); const c = this.care;
    if (c) { c.t -= dt; if (!c.walk && (c.n -= dt) < 0) { c.n = .34; this.bits.push({ k: c.k, t: 0, l: 1.7, p: rand(6), s: rand(-10, 10), ...(c.dad ? { x: 200, y: 214, mx: 168, my: 196 } : { x: 100, y: c.k === 'talk' ? 92 : 84 }) }); } if (c.t <= 0) this.care = null; } for (const b of this.bits) b.t += dt; this.bits = this.bits.filter(b => b.t < b.l);
  },
  paintTo(k, w, h) {                                     // 게임 화면의 그림판과 크기를 잠깐 바꿔 그린다
    const a = cx, vw = V.w, vh = V.h, sh = G.shake; cx = k; V.w = w; V.h = h; G.shake = 0; try { Womb.draw.call(this); if (this.echo) this.echo.forEach((e, i) => { const x = w - 92, y = 6 + i * 74; R(x - 3, y - 3, 92, 74, '#17101f', k); R(x - 1, y - 1, 88, 70, '#8fb5aa', k); k.drawImage(e, 23, 13, 86, 68, x, y, 86, 68); }); } finally { cx = a; V.w = vw; V.h = vh; G.shake = sh; }
  }
});
// 사람마다 다른 아랫몸: 줄마다 바깥선을 WUP.b 만큼 옮겨 그려 둔다 (art/tools/wife_shape.py 와 같은 셈)
const WBODC = {};
function wbody(key, n) {
  const im = IMG['mom' + n], W = WUP[key]; if (!W || !W.b || !im || !im.width) return [im, 0]; const id = key + n; if (WBODC[id]) return [WBODC[id], 8];
  const c = document.createElement('canvas'), k = c.getContext('2d'), w = im.width; c.width = w + 8; c.height = im.height; let y = 0;
  for (const [d, h] of W.b) for (let i = 0; i < h && y < im.height; i++, y++) { const a = WAX[y], g = Math.abs(d); if (!d) { k.drawImage(im, 0, y, w, 1, 8, y, w, 1); continue; } k.drawImage(im, a, y, w - a, 1, 8 + a, y, w - a, 1); if (d > 0) { k.drawImage(im, 0, y, a, 1, 8 - d, y, a, 1); k.drawImage(im, a, y, 1, 1, 8 + a - d, y, d, 1); } else k.drawImage(im, 0, y, a - g, 1, 8 + g, y, a - g, 1); }
  return [WBODC[id] = c, 8];
}
const wkey = id => id === 'me' || id[0] === 'x' ? 'me' : WUP[id] ? id : WLOVE[id] && WUP[WLOVE[id].b] ? WLOVE[id].b : 'me';
const wday = mo => clamp(mo * 30 + 8, 36, 276), wgrow = d => { const w = d / 7; return Math.exp(.578 + .332 * w - .00354 * w * w) / 3619; };   // 태어날 때의 몸무게에 견준 지금
const WLEN = keyed([[35, .2], [63, 2.4], [98, 9], [128, 20], [158, 28], [188, 36], [218, 41], [248, 46], [280, 50]]);
const WNOW = ['콩알만 한 크기. 작은 심장이 막 뛰기 시작함', '팔과 다리가 생겨 조금씩 움직임', '손가락과 발가락이 모두 나뉨', '엄지를 입에 넣고, 양수를 마시며 놂', '바깥의 목소리와 음악을 듣기 시작함', '빛을 느끼고, 잠자고 깨는 시간이 생김', '눈을 뜨고 감음. 발차기가 아주 셈', '살이 오르고 머리카락이 자람', '언제 나와도 괜찮음'];
const WBODY = ['쉽게 피곤해지고 잠이 늘어남', '냄새에 예민하고 속이 울렁거림', '입덧이 가장 심한 때', '입덧이 가라앉고 배가 조금 나옴', '배가 눈에 띄게 나오고 입맛이 돌아옴', '허리가 아프기 시작함', '계단을 오르면 숨이 참', '자다가 자주 깨고 다리가 부음', '배가 내려오고 가끔 뭉침'];
// 창을 만든다. o: 헤어진 사람이면 far, 초음파 사진이면 echo
function wview(g, mo, o = {}) {
  const key = wkey(g.by === 'me' ? 'me' : g.id), tall = innerHeight / UI, free = G.flat ? tall - 62 : tall * (o.big ? .56 : .46), UI0 = free / 2 >= 300 ? 2 : 1.5, w = 214, h = Math.round(clamp(free / UI0, 170, 352)), c = document.createElement('canvas'), k = c.getContext('2d'); c.width = w; c.height = h; const me = Object.create(WVIEW), D = wday(mo), n = g.seen || g.s && g.s.includes('echo') || o.echo ? g.n : 1, fin = g.s && g.s.includes('final') || o.fin, up = key === 'me' ? 'me-up' : 'wu-' + key, need = [up, ...MOM.map((_, i) => 'mom' + i)].filter(a => !IMG[a]); if (need.length) loadImages(need);
  Object.assign(me, { key, upk: up, ux: WUP[key].x, still: key !== 'me' || g.by !== 'me', day: D, t: rand(9), comp: g.comp, sea: yseason(G.P.tm), care: null, bits: [], rooms: {}, blink: 2, kickT: 0, beat: 0, bob: rand(6), info: {}, big: Object.assign(document.createElement('canvas'), { width: 110, height: 110 }), motes: Array.from({ length: 16 }, () => [rand(1), rand(1), rand(6)]), y0: undefined, hold: 0, fr: -1, fr2: -2, echo: o.echo || null });
  me.kids = g.sx.slice(0, n).map((sex, i) => ({ sex: g.know ? sex : 'f', a0: n > 1 ? g.cp && mo >= 7 ? g.cp[i] === 'breech' ? .12 : Math.PI - .25 : i ? 2.7 : .25 : g.comp === 'breech' ? .12 : mo >= 7 ? Math.PI - .25 : rand(-.6, .9), ang: 0, p: i * 2 + rand(3), face: i ? -1 : 1, act: 'idle', left: rand(.5, 2), c: Object.assign(document.createElement('canvas'), { width: 150, height: 150 }), info: null })); me.hold = me.t + 1.3; me.step(.01);
  let last = performance.now(), on = 0; const t0 = last, tick = now => { if (!c.isConnected) { if (on || now - t0 > 4000) { me.rooms = {}; return; } } else on = 1; if (now - last > 30) { const dt = Math.min(.1, (now - last) / 1000); last = now; me.step(dt); me.paintTo(k, w, h); } requestAnimationFrame(tick); }; me.paintTo(k, w, h); requestAnimationFrame(tick);
  c.className = 'wv'; c.onpointerdown = () => { audioOn(); me.poke(); }; c.view = me; c.fit = UI0; return c;
}
