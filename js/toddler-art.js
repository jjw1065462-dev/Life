// 유아 단계 그림: 옆으로 걷는 아이와 어른(머리는 img/kids.png, 몸은 여기서), 집과 놀이터와 유치원. 받은 그림이 오면 사람만 바꿔 끼운다
const KHEAD = ['m', 'f', 'g0', 'g1', 'g2', 'g3', 'b0', 'b1', 'b2', 'b3', 'mom', 'teacher'];
// 머리마다: 턱 자리 x, y, 왼눈 x, 오른눈 x, 눈 y, 입 x, y
const KF = { m: [18, 25, 14, 22, 16, 18, 22], f: [21, 23, 15, 24, 15, 20, 20], bob: [19, 24, 15, 22, 15, 19, 20], pony: [21, 26, 17, 24, 17, 21, 23], spike: [23, 25, 18, 26, 16, 23, 22] };
const HF = { m: 'm', f: 'f', g0: 'bob', g1: 'bob', g2: 'pony', g3: 'f', b0: 'm', b1: 'bob', b2: 'spike', b3: 'm', mom: 'bob', teacher: 'bob' };
const KLINE = px('#18111f'), ramp4 = (...a) => softRamp(a);
const CL = {
  skin: ramp4('#c98768', '#eab394', '#fddcc0', '#fff0dd'), yellow: ramp4('#c98a2a', '#f0b843', '#fbcf5e', '#ffe59a'), blue: ramp4('#2f4d78', '#4774a8', '#5f93c4', '#93bde0'), red: ramp4('#8f2a35', '#c93f4a', '#e55f62', '#f79a90'), white: ramp4('#b9b3bd', '#e4dfe0', '#f8f4ec', '#ffffff'), green: ramp4('#3f7361', '#5c9c83', '#7fbd9f', '#abd9c0'), beige: ramp4('#94785a', '#c2a37c', '#dcc39c', '#f0e0c2'),
  pink: ramp4('#b35a72', '#e08aa0', '#f5aebd', '#ffd3da'), sky: ramp4('#4f86ab', '#7db4d6', '#a6d2ea', '#d2ebf5'), orange: ramp4('#b35a2a', '#e0803f', '#f5a25c', '#ffca8f'), navy: ramp4('#252a48', '#3a4470', '#53619a', '#7f8fc0'), lilac: ramp4('#7a6aa8', '#a594cc', '#c6b8e4', '#e4dcf4'), gray: ramp4('#5a5a68', '#7f8090', '#a3a5b4', '#cdd0da'), cream: ramp4('#b89c78', '#dcc6a0', '#f0e2c4', '#fff7e4'), hash: ramp4('#4d4038', '#6f5b50', '#92796a', '#b59a88'), hdark: ramp4('#2a1c1c', '#46302c', '#664a40', '#856254'), hlight: ramp4('#6b4426', '#96653a', '#c08a52', '#e0b27a'), dog: ramp4('#8a5a34', '#b98350', '#dca873', '#f5d3a4')
};
// 사람: 윗옷, 아래옷, 신발, 치마, 뒷머리, 통통함, 키, 눈매
const WHO = {
  m: { top: 'yellow', low: 'blue', shoe: 'red' }, f: { top: 'white', low: 'green', shoe: 'beige', bib: 1 },
  g0: { top: 'pink', low: 'pink', shoe: 'red', skirt: 1, fat: 1.38, tall: .96, soft: 1 }, g1: { top: 'sky', low: 'sky', shoe: 'navy', skirt: 1, fat: .8, long: 'hdark' }, g2: { top: 'orange', low: 'navy', shoe: 'white', tall: 1.32 }, g3: { top: 'lilac', low: 'white', shoe: 'beige', skirt: 1, tall: .78, curl: 'hlight', soft: 1 },
  b0: { top: 'green', low: 'beige', shoe: 'blue', fat: 1.4, tall: .96, soft: 1 }, b1: { top: 'white', low: 'gray', shoe: 'navy', fat: .8 }, b2: { top: 'red', low: 'navy', shoe: 'white', tall: 1.32 }, b3: { top: 'sky', low: 'blue', shoe: 'beige', bib: 1, tall: .78, curl: 'hlight', soft: 1 },
  mom: { top: 'cream', low: 'navy', shoe: 'beige', skirt: 2, long: 'hash', adult: 1, soft: 1 }, teacher: { top: 'white', low: 'gray', shoe: 'navy', adult: 1, apron: 'sky', soft: 1 }
};
const KW = 120, KH = 140, KX = 60, KY = 132;             // 캔버스와 발바닥 가운데의 자리
const KFR = {};
// u: 자란 정도 0(만 1세)~1(만 6세). 몸은 자세마다 관절 자리만 정하고 둥근 덩어리로 그린다
function kidFrame(who, u, pose, ph) {
  const W = WHO[who], uq = W.adult ? 1 : Math.round(clamp(u, 0, 1) * 6) / 6, key = [who, uq, pose, ph].join(); if (KFR[key]) return KFR[key];
  const c = document.createElement('canvas'); c.width = KW; c.height = KH; const q = c.getContext('2d'), A = W.adult, tall = W.tall || 1, fat = W.fat || 1, leg = A ? 32 : lerp(8, 20, uq) * tall, tor = A ? 22 : lerp(11, 16, uq) * (tall > 1 ? 1.1 : tall < 1 ? .95 : 1), arm = A ? 25 : lerp(9, 15, uq) * (tall > 1 ? 1.12 : 1), rT = (A ? 8.6 : lerp(6.3, 7, uq)) * fat, rl = (A ? 3.8 : lerp(3, 3.2, uq)) * (fat > 1 ? 1.2 : fat < 1 ? .88 : 1), t = ph / 8 * Math.PI * 2, S = Math.sin(t), C = Math.cos(t), P = [], add = (a, b, ra, rb, z, m, g, o) => P.push({ a, b, ra, rb, z, m: CL[m], g, gap: 1.2, ...o });
  let hip = [0, -leg - 1], lean = 0, bob = 0, F = [[-3, 0], [3, 0]], H = null, tilt = 0, sit = 0; const sh = arm * .92;
  if (pose === 'walk' || pose === 'run') { const st = (pose === 'run' ? .72 : .5) * leg + 2, up = (pose === 'run' ? .42 : .24) * leg + 1; F = [[-S * st, -Math.max(0, -C) * up], [S * st, -Math.max(0, C) * up]]; bob = pose === 'run' ? -Math.abs(C) * 2.4 : -Math.abs(C) * 1.1; lean = pose === 'run' ? 4 : 1; const k = pose === 'run' ? .95 : .65; H = [[Math.sin(S * k) * sh, Math.cos(S * k) * sh], [Math.sin(-S * k) * sh, Math.cos(S * k) * sh]]; if (pose === 'run') H = H.map(([x, y]) => [x + 3, y * .72]); }
  else if (pose === 'waddle') { F = [[-4.5 - S, -Math.max(0, -C) * 2.4], [4.5 + S, -Math.max(0, C) * 2.4]]; lean = S * 2.4; tilt = S * 1.4; H = [[-sh * .9, -1 + S * 3], [sh * .9, -1 - S * 3]]; }
  else if (pose === 'sit' || pose === 'fall' || pose === 'write') { sit = 1; hip = [-3, -3.4]; F = [[leg * .72 + 1, -1.2], [leg * .72 + 5, 0]]; H = pose === 'fall' ? [[3, -4 + S], [8, -4 - S]] : pose === 'write' ? [[7, tor * .45], [sh * .95 + S * 1.6, tor * .72]] : [[sh * .62, tor * .42], [sh * .78, tor * .42 + S * .8]]; if (pose === 'write') lean = 3; if (pose === 'fall') lean = -1; }
  else if (pose === 'chair') { sit = 2; hip = [-3, -15]; F = [[8, -5], [9, -3]]; H = [[sh * .7, 4], [sh * .62, 3 - Math.max(0, S) * 7]]; }
  else if (pose === 'sing') { bob = -Math.abs(S) * 1.2; H = [[-sh * .82, -3 - S * 2], [sh * .86, -3 + S * 2]]; }
  else if (pose === 'wave') { H = [[-2, sh], [sh * .55 + S * 2, -sh * .8]]; }
  else if (pose === 'hold') { H = [[sh * .7, sh * .5], [sh * .82, sh * .44]]; }
  else if (pose === 'swing') { sit = 2; hip = [-1, -13]; F = [[8 + S * 2, -5 - S * 2], [9 + S * 2, -4 - S * 2]]; H = [[4, -8], [6, -8]]; }
  else if (pose === 'squat') { hip = [-3, -leg * .5]; F = [[-5, 0], [4, 0]]; H = [[sh * .9, 4 + S], [sh, 1 - S]]; lean = 4; }
  else { bob = S > .3 ? -.6 : 0; H = [[-1.5, sh], [2.5, sh]]; }
  hip = [hip[0], hip[1] + bob]; const ch = [hip[0] + lean + (sit === 1 ? 1 : 0), hip[1] - tor], neck = [ch[0] + tilt + 1, ch[1] - (A ? 3 : 1.5)], si = [ch[0] - 1, ch[1] + rT * .55];
  if (W.long) add([neck[0] - 3, neck[1] - 6], [ch[0] - 5, ch[1] + (A ? 17 : 12)], A ? 10 : 9.5, A ? 7 : 5.5, -16, W.long, 20); if (W.curl) for (const [x, y, r] of [[-12, -5, 5], [-13, -13, 5], [11, -6, 4], [-9, 1, 4.4], [9, 1, 3.6]]) add([neck[0] + x, neck[1] + y], [neck[0] + x, neck[1] + y + .1], r, r, -15, W.curl, 20 + Math.abs(x));
  // 다리
  F.forEach((f, i) => { const z = i ? 3 : -6, h0 = [hip[0] + (i ? 1.6 : -1.6) * (sit ? .3 : 1), hip[1] + 1], kn = sit === 2 ? [hip[0] + 9, hip[1] + 1] : sit === 1 ? [(h0[0] + f[0]) / 2, h0[1] - 2.4] : [(h0[0] + f[0]) / 2 + (A ? 1.5 : 1), (h0[1] + f[1]) / 2], ft = [f[0], f[1] - 2.2], sk = W.skirt; if (sit) { add(h0, kn, rl + 1, rl + .5, z, sk ? W.low : W.low, 4 + i); add(kn, ft, rl, rl - .4, z, 'skin', 6 + i); } else { add(h0, kn, rl + 1.1, rl + .7, z, sk ? 'skin' : W.low, 4 + i); add(kn, ft, A && !sk ? rl + .3 : rl - .1, rl - .5, z, A && !sk ? W.low : 'skin', A && !sk ? 4 + i : 6 + i); } add([ft[0] - .6, ft[1] + .4], [ft[0] + 2.6, ft[1] + .7], 2.5, 2.2, z + 2, W.shoe, 8 + i); });
  // 몸통과 치마
  add([ch[0], ch[1] + rT * .75], [hip[0], hip[1] - 1], rT * .9, rT, 0, W.top, 1); if (W.skirt) add([hip[0], hip[1] - 3], sit ? [hip[0] + 6, hip[1] + 1] : [hip[0], hip[1] + (W.skirt > 1 ? leg * .52 : leg * .32)], rT * .95, rT * (W.skirt > 1 ? 1.36 : 1.28), 1.5, W.low, 2); else add([hip[0], hip[1] - (W.bib ? tor * .45 : 1.5)], [hip[0], hip[1] + .5], rT * (W.bib ? .9 : .96), rT * .98, .6, W.low, 2);
  if (W.apron) add([ch[0] + 3, ch[1] + rT], [hip[0] + 3, hip[1] + leg * .34], rT * .75, rT * 1.02, 3, W.apron, 3); if (A) add([neck[0], neck[1] - 1], [ch[0], ch[1] + 3], 2.8, 3, 1, 'skin', 12);
  // 팔: 뒤쪽 팔은 몸 뒤로
  const hands = H.map(([x, y], i) => { const s = [si[0] + (i ? 2.4 : -2.4), si[1]], e = [s[0] + x, s[1] + y], m = [lerp(s[0], e[0], .5) - (A ? 1 : .6), lerp(s[1], e[1], .5) + (A ? 1.5 : 1)], z = i ? 9 : pose === 'waddle' || pose === 'sing' ? 5 : -7; add(s, m, rl + .2, rl - .1, z, W.top, 13 + i * 2); add(m, e, rl - .5, rl - .3, z + .5, 'skin', 14 + i * 2); return e; });
  for (const p of P) for (const n of ['a', 'b']) p[n] = [p[n][0] + KX, p[n][1] + KY]; blobs(q, KW, KH, P, KLINE);
  const K = KF[HF[who]], hx = Math.round(KX + neck[0]) - K[0], hy = Math.round(KY + neck[1]) - K[1]; q.drawImage(IMG.kids, KHEAD.indexOf(who) * 48, 0, 48, 30, hx, hy, 48, 30);
  return KFR[key] = { c, hx: hx - KX, hy: hy - KY, hands, top: hy - KY, neck };
}
// 얼굴: calm, happy, sing, cry, closed, sad, sick
function kidFace(who, X, Y, mood, T, blink, q = cx) {
  const K = KF[HF[who]], soft = WHO[who].soft, D = '#2a1c2c', ey = Y + K[4], mx = X + K[5], my = Y + K[6], p = (x, y, w, h, c) => R(x, y, w, h, c, q), eyes = [X + K[2], X + K[3]], shut = blink && (mood === 'calm' || mood === 'sad');
  for (const [i, x] of eyes.entries()) {
    p(x - 1 + (i ? 1 : -1), ey + 4, 3, 1, mood === 'sick' ? '#f08a7a' : '#f9b9a6'); if (mood === 'sick') p(x - 1 + (i ? 1 : -1), ey + 5, 3, 1, '#f5a090');
    if (mood === 'happy' || mood === 'sing') { p(x - 1, ey + 2, 1, 1, D); p(x, ey + 1, 2, 1, D); p(x + 2, ey + 2, 1, 1, D); } else if (mood === 'closed' || shut) { p(x - 1, ey + 2, 1, 1, D); p(x, ey + 3, 2, 1, D); p(x + 2, ey + 2, 1, 1, D); }
    else if (mood === 'cry') { p(x - 1, ey + 1, 1, 1, D); p(x, ey + 2, 2, 1, D); p(x + 2, ey + (i ? 1 : 3), 1, 1, D); const d = Math.floor(T * 8 + i * 2) % 4; p(x, ey + 3 + d, 1, 2, '#8fd3f5'); p(x + 1, ey + 3 + (d + 2) % 4, 1, 2, '#c4ecff'); }
    else { p(x, ey, 2, 4, D); if (soft) { p(x - 1, ey + 1, 1, 2, D); p(x + 2, ey + 1, 1, 2, D); } else { p(i ? x + 2 : x - 1, ey, 1, 3, D); p(i ? x + 3 : x - 2, ey, 1, 1, D); } p(x, ey + (mood === 'sick' ? 2 : 0), 1, 1, '#fff'); p(x + 1, ey + 3, 1, 1, '#6d4a5c'); if (mood === 'sad' || mood === 'sick') p(x - 1 + (i ? 1 : 0), ey - 2, 2, 1, '#8a5a4a'); }
  }
  if (mood === 'sing' || mood === 'cry') { const h = mood === 'cry' ? 3 : 2 + (Math.sin(T * 9) > 0); p(mx - 1, my - 1, 4, h, '#8f2f3a'); p(mx, my - 2 + h, 2, 1, '#f08a8a'); } else if (mood === 'happy') { p(mx - 2, my - 1, 1, 1, '#a85a4a'); p(mx + 3, my - 1, 1, 1, '#a85a4a'); p(mx - 1, my, 4, 1, '#a85a4a'); p(mx, my + 1, 2, 1, '#e8857a'); } else if (mood === 'sad' || mood === 'sick') { p(mx - 1, my + 1, 1, 1, '#a86a55'); p(mx, my, 2, 1, '#a86a55'); p(mx + 2, my + 1, 1, 1, '#a86a55'); } else { p(mx - 1, my - 1, 1, 1, '#a86a55'); p(mx, my, 2, 1, '#a86a55'); p(mx + 2, my - 1, 1, 1, '#a86a55'); }
}
// 발바닥 가운데가 X, Y. o: { who, u, pose, ph(0~1), dir, mood, t, blink, lie }
function drawKid(X, Y, o) {
  const f = kidFrame(o.who, o.u || 0, o.pose || 'stand', Math.floor((((o.ph || 0) % 1) + 1) % 1 * 8)); cx.save(); cx.translate(Math.round(X), Math.round(Y)); if (o.dir < 0) cx.scale(-1, 1); if (o.lie) cx.rotate(-Math.PI / 2); cx.drawImage(f.c, -KX, -KY); kidFace(o.who, f.hx, f.hy, o.mood || 'calm', o.t || 0, o.blink); cx.restore(); return f;
}
function bustArt(who, mood = 'calm', bg = '#f7dfb0', w = 72, h = 52) {   // 대화창에 넣는 상반신
  const c = document.createElement('canvas'); c.width = w; c.height = h; const k = c.getContext('2d'), f = kidFrame(who, 1, 'stand', 0), x = (w >> 1) - 1, y = 9 - f.top; R(0, 0, w, h, bg, k); for (let i = 0; i < 24; i++) R(hash(i, 3) * w, hash(i, 9) * h, 2, 2, ['#fff4dc', '#ffc3cc', '#ffe59a'][i % 3], k);
  k.drawImage(f.c, x - KX, y - KY); kidFace(who, x + f.hx, y + f.hy, mood, 0, 0, k); return c;
}

// ---- 사는 곳: 집(30~820), 동네와 놀이터(820~1660), 유치원(1660~2440). 바닥은 GR
const WORLD = 2480, GR = 280, WH = 356, DOOR = 820, GATE = 1660;
const HOMEW = { bed: 92, shelf: 214, song: 352, block: 470, draw: 560, table: 668, wash: 775 };
const ink = '#3a2430';
function box(r, x, y, w, h, c, hi, lo) { r(x - 1, y - 1, w + 2, h + 2, ink); r(x, y, w, h, c); if (hi) r(x, y, w, 2, hi); if (lo) r(x, y + h - 2, w, 2, lo); }
function windowArt(r, x, y, w, h, S, cur) {
  box(r, x - 4, y - 4, w + 8, h + 8, '#f3e6cc', '#ffffff', '#c9b48f'); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) r(x + i, y + j, 1, 1, S.sky[clamp(Math.floor(j / h * 2.4 + (BAY[(j & 3) * 4 + (i & 3)] - .5) * .8), 0, 2)]);
  for (let i = 0; i < w; i++) { const v = h - 9 + Math.round(Math.sin(i / 6) * 2); r(x + i, y + v, 1, h - v, S.land); } for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) if (Math.hypot(i, j) < 7.6 + hash(i, j) && x + w * .68 + i < x + w) r(x + Math.round(w * .68) + i, y + h - 18 + j, 1, 1, S.tree[clamp(Math.floor(1.5 + (i - j) / 9 + (hash(i >> 1, j >> 1) - .5)), 0, 2)]);
  r(x + (w >> 1) - 1, y, 2, h, '#f3e6cc'); r(x, y + (h >> 1) - 1, w, 2, '#f3e6cc'); if (cur) for (const a of [x - 8, x + w - 5]) for (let i = 0; i < 13; i++) r(a + i, y - 7, 1, h + 14 - Math.abs(i - 6) * .4, cur[Math.floor(i / 2) % cur.length]); r(x - 11, y - 9, w + 22, 3, '#7a4a35');
}
function treeArt(r, x, y, z, S, seed) {                  // z: 잎 뭉치의 크기
  r(x - 4, y - z * 1.9, 9, z * 1.9, ink); r(x - 3, y - z * 1.9, 7, z * 1.9, '#8a5a40'); r(x - 3, y - z * 1.9, 2, z * 1.9, '#ab7753'); r(x - 6, y - 3, 13, 3, '#8a5a40');
  const B = [[0, -z * 2.3, z], [-z * .75, -z * 1.75, z * .72], [z * .75, -z * 1.75, z * .72]], inn = (i, j) => { for (const [a, b, q] of B) { const d = Math.hypot(i - a, j - b) + 2.6 * hash((i + 90 + seed) >> 2, (j + 200) >> 2); if (d < q) return (i - a - (j - b)) / q; } return null; }; const Z = Math.ceil(z * 1.6);
  for (let j = -Math.ceil(z * 3.4); j < -z * .9; j++) for (let i = -Z; i <= Z; i++) { const v = inn(i, j); if (v === null) continue; const e = inn(i - 1, j) === null || inn(i + 1, j) === null || inn(i, j - 1) === null || inn(i, j + 1) === null; r(x + i, y + j, 1, 1, e ? ink : S.tree[clamp(Math.floor(1.5 + v * .85 + (hash(i >> 1, j >> 1) - .5) * 1.1), 0, 2)]); }
}
function plank(r, x0, x1, a, b, d) { r(x0, GR, x1 - x0, WH - GR, a); r(x0, GR, x1 - x0, 2, b); r(x0, GR + 2, x1 - x0, 1, d); for (let y = GR + 14, n = 0; y < WH; y += 15, n++) { r(x0, y, x1 - x0, 1, d); for (let x = x0 + (n % 2) * 31 + 12; x < x1; x += 62) r(x, y - 14, 1, 14, d); } for (let i = 0; i < (x1 - x0) / 14; i++) r(x0 + hash(i, 4) * (x1 - x0 - 12), GR + 5 + hash(i, 7) * 56, 9, 1, b); }
function skyArt(k, w, h, S) { const t = document.createElement('canvas'); t.width = 8; t.height = h; const q = t.getContext('2d'); for (let y = 0; y < h; y++) for (let x = 0; x < 8; x += 2) R(x, y, 2, 1, S.sky[clamp(Math.floor(y / GR * 2.7 + (BAY[(y & 3) * 4 + (x >> 1 & 3)] - .5) * .9), 0, 2)], q); k.fillStyle = k.createPattern(t, 'repeat'); k.fillRect(0, 0, w, h); }
function homeArt(sex, s) {
  const c = document.createElement('canvas'); c.width = DOOR + 10; c.height = WH; const k = c.getContext('2d'), r = (x, y, w, h, q) => R(x, y, w, h, q, k), S = SEASON[s], T = GR - 142, b = sex === 'm'; skyArt(k, c.width, WH, S); r(0, GR, 30, 70, S.land);
  // 지붕
  for (let y = 0; y < 46; y++) { const e = Math.round((45 - y) * .9); r(14 + e, T - 52 + y, DOOR - 6 - e * 2, 1, ink); r(16 + e, T - 52 + y, DOOR - 10 - e * 2, 1, y % 9 === 8 ? '#8f3f3a' : y % 9 === 0 ? '#e58b72' : '#c8604f'); if (y % 9 < 8) for (let x = 18 + e + (Math.floor(y / 9) % 2) * 9; x < DOOR - e; x += 18) r(x, T - 52 + y, 1, 1, '#a44a43'); } r(12, T - 7, DOOR - 2, 7, ink); r(14, T - 6, DOOR - 6, 5, '#f3e6cc'); r(14, T - 2, DOOR - 6, 1, '#c9b48f');
  const room = (a, z, w1, w2, dot) => { r(a, T, z - a, GR - T, w1); for (let x = a + 4; x < z; x += 14) r(x, T, 5, GR - T, w2); if (dot) for (let y = T + 12; y < GR - 30; y += 18) for (let x = a + 11 + (y / 18 & 1) * 14; x < z - 4; x += 28) { r(x, y, 1, 3, dot); r(x - 1, y + 1, 3, 1, dot); } r(a, T, z - a, 4, '#00000018'); r(a, GR - 12, z - a, 12, '#f3e6cc'); r(a, GR - 12, z - a, 1, '#ffffff'); r(a, GR - 2, z - a, 2, '#c9b48f'); };
  room(30, 290, b ? '#b9d7e8' : '#f3cfd6', b ? '#aecfe2' : '#ecc3cc', b ? '#e4f1f7' : '#fbe9ec'); room(290, 610, '#ecd9ae', '#e5cf9f', '#d2ab74'); room(610, 735, '#d5e8dc', '#cbe0d3'); room(735, DOOR, '#cfe3ec', '#c4dbe6');
  plank(r, 28, DOOR + 10, '#c08d5e', '#dcae7e', '#956540'); for (let x = 735; x < DOOR; x += 14) for (let y = GR + 2; y < WH; y += 14) r(x, y, 13, 13, (x + y) / 14 & 1 ? '#e8f0f2' : '#bcd3dc'); r(24, T, 6, GR - T + 70, ink); r(25, T, 4, GR - T + 70, '#e9d8b8');
  for (const x of [290, 610, 735]) { r(x - 4, T, 8, 46, ink); r(x - 3, T, 6, 45, '#f3e6cc'); r(x - 5, T + 44, 10, 3, ink); r(x - 4, T + 44, 8, 2, '#ffffff'); }
  // 침실
  windowArt(r, 128, T + 24, 44, 46, S, b ? ['#5f93c4', '#93bde0'] : ['#e08aa0', '#f5aebd']);
  { const X = 46, Y = GR; box(r, X, Y - 52, 8, 52, '#c98f5e', '#e8b98a'); box(r, X + 8, Y - 20, 88, 14, '#b97f50', '#dca873'); box(r, X + 92, Y - 34, 8, 34, '#c98f5e', '#e8b98a'); box(r, X + 9, Y - 32, 82, 13, '#fbf6ea', '#ffffff', '#dcd0ba'); box(r, X + 11, Y - 40, 24, 10, '#ffffff', '#ffffff', '#ccd7e2'); r(X + 12, Y - 6, 4, 6, '#8a5a38'); }
  { const X = 184, Y = GR; box(r, X, Y - 74, 60, 74, '#a8713f', '#cf9a66'); for (let n = 0; n < 3; n++) { const y = Y - 70 + n * 23; r(X + 4, y, 52, 19, '#6b4028'); let x = X + 5, i = 0; while (x < X + 52) { const h = hash(n * 9 + i, 5), w = 3 + Math.floor(h * 4), t = 11 + Math.floor(hash(i, n + 3) * 7); if (x + w > X + 56) break; if (h < .88) { r(x, y + 19 - t, w, t, pick2(h)); r(x, y + 19 - t, 1, t, '#ffffff44'); } x += w + 1; i++; } } r(X + 20, Y - 86, 12, 11, '#dca873'); r(X + 18, Y - 89, 5, 5, '#dca873'); r(X + 29, Y - 89, 5, 5, '#dca873'); r(X + 23, Y - 83, 1, 2, ink); r(X + 28, Y - 83, 1, 2, ink); r(X + 24, Y - 80, 4, 2, '#8a5a34'); }
  box(r, 254, T + 34, 22, 26, '#fff8e6'); r(257, T + 48, 16, 9, '#8fc26a'); r(262, T + 40, 6, 6, '#ffcf4a');
  // 거실: 소파, 장난감 피아노, 블록 상자, 그림 책상
  windowArt(r, 396, T + 22, 56, 50, S, ['#c9584a', '#e07a62', '#f0997c']); { const X = 300, Y = GR; box(r, X + 26, Y - 24, 52, 8, '#e0725a', '#f5a08a'); for (let i = 0; i < 9; i++) { r(X + 28 + i * 5.5, Y - 16, 5, 9, '#fffdf4'); r(X + 32 + i * 5.5, Y - 16, 1, 9, '#b9b3bd'); if (i % 7 !== 2 && i % 7 !== 6) r(X + 31 + i * 5.5, Y - 16, 3, 5, '#2a1c2c'); } r(X + 26, Y - 17, 52, 1, ink); r(X + 26, Y - 7, 52, 2, ink); r(X + 30, Y - 5, 4, 5, '#a84a3a'); r(X + 70, Y - 5, 4, 5, '#a84a3a'); }
  { const X = 442, Y = GR; box(r, X, Y - 20, 40, 20, '#f0c04a', '#ffe08a', '#c9922a'); for (const [x, y, q] of [[4, -27, '#e0475a'], [15, -29, '#4f98c9'], [26, -26, '#5fae6a'], [10, -36, '#ffb14a']]) box(r, X + x, Y + y, 8, 8, q, '#ffffff66'); r(X + 14, Y - 14, 12, 8, '#fff4dc'); }
  { const X = 536, Y = GR; box(r, X, Y - 21, 48, 5, '#c98f5e', '#e8b98a'); r(X + 4, Y - 15, 4, 15, '#8a5a38'); r(X + 40, Y - 15, 4, 15, '#8a5a38'); box(r, X + 10, Y - 24, 20, 2, '#ffffff'); for (let i = 0; i < 4; i++) r(X + 34 + i * 3, Y - 26, 2, 4, ['#e0475a', '#4f98c9', '#5fae6a', '#ffb14a'][i]); box(r, X + 2, T + 36, 20, 24, '#ffffff'); r(X + 6, T + 42, 8, 8, '#ffb14a'); r(X + 5, T + 52, 13, 2, '#5fae6a'); box(r, X + 28, T + 42, 18, 20, '#ffffff'); r(X + 32, T + 47, 9, 6, '#7ec4ee'); r(X + 32, T + 56, 10, 1, '#e0475a'); }
  // 부엌과 화장실
  { const X = 626, Y = GR; box(r, X, T + 14, 100, 30, '#c98f5e', '#e8b98a'); r(X + 32, T + 14, 1, 30, ink); r(X + 66, T + 14, 1, 30, ink); for (const x of [26, 38, 60, 72]) r(X + x, T + 30, 2, 6, '#fff4dc'); box(r, X + 74, Y - 66, 26, 66, '#e9eef0', '#ffffff', '#b8c4ca'); r(X + 74, Y - 42, 26, 1, ink); r(X + 78, Y - 56, 2, 9, '#8fa3b5'); r(X + 78, Y - 36, 2, 12, '#8fa3b5'); r(X + 86, Y - 60, 6, 5, '#ffcf4a'); box(r, X + 18, Y - 23, 50, 5, '#e8b98a', '#ffdcb0'); r(X + 22, Y - 17, 4, 17, '#a8713f'); r(X + 60, Y - 17, 4, 17, '#a8713f'); box(r, X + 36, Y - 27, 14, 3, '#ffffff'); r(X + 38, Y - 29, 10, 2, '#fff4dc'); box(r, X + 54, Y - 30, 6, 6, '#7ec4ee', '#d5f0ff'); }
  { const X = 744, Y = GR; box(r, X, Y - 16, 18, 10, '#ffffff', '#ffffff', '#c4d3da'); r(X + 4, Y - 6, 10, 6, '#e4ecf0'); box(r, X - 3, Y - 34, 7, 22, '#ffffff', '#ffffff', '#c4d3da'); box(r, X + 26, Y - 32, 24, 7, '#ffffff', '#ffffff', '#c4d3da'); r(X + 34, Y - 25, 8, 25, '#e4ecf0'); r(X + 37, Y - 40, 2, 7, '#8fa3b5'); box(r, X + 28, T + 40, 20, 30, '#bfe3ee', '#e8f8fc'); r(X + 32, T + 46, 3, 14, '#ffffff'); box(r, X + 22, Y - 7, 32, 7, '#f0c04a', '#ffe08a'); }
  return c;
}
function outArt(s) {                                     // 집 앞에서 유치원 문까지
  const w = GATE - DOOR, c = document.createElement('canvas'); c.width = w; c.height = WH; const k = c.getContext('2d'), r = (x, y, a, b, q) => R(x, y, a, b, q, k), S = SEASON[s], snow = s === 3; skyArt(k, w, WH, S);
  for (const [x, y, q] of [[90, 60, 1], [330, 84, .8], [560, 52, 1.1], [740, 90, .7]]) for (const [a, b, l] of [[0, 0, 46], [8, -6, 28], [-8, 5, 60]]) r(x + a * q, y + b * q, l * q, 6 * q, '#ffffffcc');
  for (let x = 0; x < w; x++) { const y = GR - 56 - 16 * Math.sin(x / 74) - 7 * Math.sin(x / 27); r(x, y, 1, GR - y, snow ? '#d4dee8' : ['#a9c48a', '#7fb06a', '#c4a062', ''][s]); r(x, y, 1, 2, '#ffffff55'); }
  for (let i = 0; i < 7; i++) { const x = 60 + i * 118 + hash(i, 2) * 30, h = 34 + hash(i, 5) * 34; box(r, x, GR - 30 - h, 52, h + 20, ['#e8cfae', '#d9b7a0', '#cfd8c4', '#e4d9b8'][i % 4], '#ffffff55'); r(x - 3, GR - 36 - h, 58, 7, ink); r(x - 2, GR - 35 - h, 56, 5, ['#b5604f', '#6f8fae', '#8f7a5a'][i % 3]); for (let a = 0; a < 3; a++) for (let b = 0; b < h / 20 - 1; b++) r(x + 6 + a * 15, GR - 22 - h + b * 18, 9, 9, hash(i * 7 + a, b) > .7 ? '#ffe59a' : '#8fb7cf'); }
  for (let x = 0; x < w; x += 12) { r(x, GR - 22, 8, 22, ink); r(x + 1, GR - 21, 6, 21, '#f8f1e0'); r(x + 1, GR - 21, 2, 21, '#ffffff'); r(x + 3, GR - 23, 2, 2, ink); } r(0, GR - 15, w, 3, '#e4d8bd'); r(0, GR - 7, w, 3, '#e4d8bd');
  r(0, GR, w, WH - GR, S.land); r(0, GR, w, 2, snow ? '#ffffff' : '#ffffff66'); r(0, GR + 16, w, WH, '#c9b79a'); r(0, GR + 16, w, 2, '#e8dabf'); r(0, GR + 18, w, 1, '#9c8a6e'); for (let y = GR + 18, n = 0; y < WH; y += 14, n++) { r(0, y + 13, w, 1, '#ab987a'); for (let x = (n % 2) * 18; x < w; x += 36) r(x, y, 1, 14, '#ab987a'); }
  for (let i = 0; i < 90; i++) { const x = hash(i, 11) * w; r(x, GR + 3 + hash(i, 12) * 10, 2, 1, snow ? '#ffffff' : i % 3 ? '#ffffff44' : '#00000022'); }
  // 우체통, 나무, 꽃밭, 개집
  box(r, 16, GR - 34, 18, 14, '#d9484a', '#f58a80'); r(23, GR - 20, 4, 20, ink); r(24, GR - 20, 2, 20, '#8a5a40'); treeArt(r, 118, GR + 1, 24, S, 1); treeArt(r, 330, GR + 1, 27, S, 5); treeArt(r, 700, GR + 1, 25, S, 9);
  box(r, 46, GR - 5, 60, 6, '#a8713f', '#cf9a66'); for (let i = 0; i < 9; i++) { const x = 49 + i * 6.4, h = 7 + hash(i, 6) * 7; if (snow) { r(x, GR - 8, 5, 3, '#ffffff'); continue; } r(x + 2, GR - 5 - h, 1, h, '#4c8a46'); r(x, GR - 7 - h, 5, 3, ['#ff8fae', '#ffcf4a', '#e0475a', '#b79cf0'][i % 4]); r(x + 1, GR - 8 - h, 3, 5, ['#ff8fae', '#ffcf4a', '#e0475a', '#b79cf0'][i % 4]); r(x + 2, GR - 6 - h, 1, 1, '#fff4dc'); }
  for (let y = 0; y < 14; y++) { r(176 - y * 1.3, GR - 40 + y, y * 2.6 + 4, 1, y ? '#c8604f' : ink); } box(r, 162, GR - 26, 32, 26, '#dca873', '#f5d3a4'); r(170, GR - 17, 16, 17, '#4a2d22');
  // 놀이터: 모래밭, 그네, 미끄럼틀
  box(r, 236, GR - 6, 78, 8, '#c98f5e', '#e8b98a'); r(240, GR - 9, 70, 5, snow ? '#ffffff' : '#ecd08f'); r(262, GR - 14, 20, 6, snow ? '#ffffff' : '#ecd08f'); r(267, GR - 17, 9, 4, snow ? '#ffffff' : '#ecd08f'); box(r, 292, GR - 15, 8, 8, '#e0475a', '#f58a80');
  for (const x of [392, 466]) { r(x - 1, GR - 82, 6, 84, ink); r(x, GR - 82, 4, 83, '#4f98c9'); r(x, GR - 82, 1, 83, '#a6d2ea'); } r(388, GR - 86, 86, 6, ink); r(389, GR - 85, 84, 4, '#e0475a'); r(389, GR - 85, 84, 1, '#f79a90');
  { const x = 540; for (const a of [0, 14]) { r(x + a, GR - 62, 4, 62, ink); r(x + a + 1, GR - 62, 2, 62, '#ffcf4a'); } for (let y = 10; y < 60; y += 10) { r(x + 2, GR - y - 1, 14, 3, ink); r(x + 2, GR - y, 14, 1, '#ffe59a'); } box(r, x + 12, GR - 63, 22, 5, '#5fae6a', '#a5dba5'); r(x + 14, GR - 78, 2, 16, ink); r(x + 32, GR - 78, 2, 16, ink); r(x + 13, GR - 79, 22, 3, '#e0475a'); for (let i = 0; i < 62; i++) { const y = GR - 62 + Math.min(56, Math.round(i * 1.02)); r(x + 34 + i, y - 7, 1, 13, ink); r(x + 34 + i, y - 6, 1, 3, '#a6d2ea'); r(x + 34 + i, y - 3, 1, 7, '#4f98c9'); } r(x + 95, GR - 7, 12, 7, ink); r(x + 95, GR - 6, 11, 4, '#4f98c9'); }
  // 유치원 문
  { const x = w - 58; box(r, x, GR - 60, 9, 60, '#f0c04a', '#ffe08a'); box(r, x + 46, GR - 60, 9, 60, '#f0c04a', '#ffe08a'); for (let i = 0; i < 58; i++) { const y = Math.round(Math.sin(i / 57 * Math.PI) * 15); r(x - 1 + i, GR - 66 - y, 1, 12, ink); r(x - 1 + i, GR - 65 - y, 1, 10, ['#e0475a', '#ffb14a', '#5fae6a', '#4f98c9', '#b79cf0'][Math.floor(i / 11.6)]); } }
  return c;
}
function kinderArt(s) {
  const w = WORLD - GATE, c = document.createElement('canvas'); c.width = w; c.height = WH; const k = c.getContext('2d'), r = (x, y, a, b, q) => R(x, y, a, b, q, k), S = SEASON[s], T = GR - 150, E = w - 34; skyArt(k, w, WH, S); r(E, GR, 40, 80, S.land);
  for (let y = 0; y < 30; y++) { const e = Math.round((29 - y) * .8); r(e, T - 36 + y, E - e * 2 + 6, 1, y ? (y % 8 === 7 ? '#3f7fa8' : '#5f9fc9') : ink); } r(0, T - 7, E + 6, 7, ink); r(0, T - 6, E + 4, 5, '#ffcf4a');
  r(0, T, E, GR - T, '#fbeecb'); for (let x = 6; x < E; x += 18) r(x, T, 8, GR - T, '#f7e6bb'); r(0, GR - 38, E, 26, '#a8d8c0'); r(0, GR - 40, E, 3, '#fffdf4'); r(0, GR - 12, E, 12, '#fffdf4'); r(0, GR - 2, E, 2, '#c9b48f'); for (let i = 0; i < 52; i++) { const x = i * 15; for (let j = 0; j < 9; j++) r(x + 1 + j / 2, T + 6 + j, 10 - j, 1, ['#e0475a', '#ffb14a', '#5fae6a', '#4f98c9'][i % 4]); } r(0, T + 4, E, 2, '#fffdf4');
  plank(r, 0, E + 4, '#d9ab74', '#efcb97', '#b07f4e'); r(E, T, 5, GR - T + 70, ink); r(E + 1, T, 3, GR - T + 70, '#e9d8b8');
  windowArt(r, 150, T + 30, 58, 46, S, ['#7fbd9f', '#abd9c0']); windowArt(r, 402, T + 30, 58, 46, S, ['#7fbd9f', '#abd9c0']); windowArt(r, 600, T + 30, 58, 46, S, ['#7fbd9f', '#abd9c0']);
  // 신발장과 가방걸이
  box(r, 14, GR - 40, 44, 40, '#e8b98a', '#ffdcb0'); for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) { r(17 + i * 14, GR - 36 + j * 19, 11, 15, '#a8713f'); r(18 + i * 14, GR - 26 + j * 19, 4, 4, ['#e0475a', '#4f98c9', '#ffcf4a'][(i + j) % 3]); r(23 + i * 14, GR - 26 + j * 19, 4, 4, ['#e0475a', '#4f98c9', '#ffcf4a'][(i + j) % 3]); }
  // 책, 블록, 그림, 피아노, 간식
  { const X = 64; box(r, X, GR - 46, 50, 46, '#e8b98a', '#ffdcb0'); for (let n = 0; n < 2; n++) { r(X + 3, GR - 42 + n * 21, 44, 17, '#a8713f'); for (let i = 0; i < 4; i++) box(r, X + 5 + i * 11, GR - 39 + n * 21, 8, 13, pick2(hash(i, n + 20)), '#ffffff66'); } }
  { const X = 236; box(r, X, GR - 3, 56, 4, '#7ec4ee', '#b9e2f5'); for (const [x, y, z, q] of [[4, -13, 10, '#e0475a'], [15, -13, 10, '#5fae6a'], [9, -23, 10, '#ffcf4a'], [38, -13, 10, '#4f98c9'], [40, -21, 8, '#ff9bb5']]) box(r, X + x, GR + y, z, z - 1, q, '#ffffff66'); }
  { const X = 330; box(r, X, GR - 22, 54, 5, '#ffb14a', '#ffd9a0'); r(X + 5, GR - 16, 4, 16, '#a8713f'); r(X + 45, GR - 16, 4, 16, '#a8713f'); box(r, X + 8, GR - 25, 18, 2, '#ffffff'); for (let i = 0; i < 5; i++) r(X + 32 + i * 3, GR - 27, 2, 4, ['#e0475a', '#4f98c9', '#5fae6a', '#ffb14a', '#b79cf0'][i]); for (let i = 0; i < 3; i++) { box(r, X - 4 + i * 22, T + 34, 16, 18, '#ffffff'); r(X - 1 + i * 22, T + 38, 9, 7, ['#ff9bb5', '#7ec4ee', '#8fc26a'][i]); r(X - 1 + i * 22, T + 47, 10, 1, '#b9b3bd'); } }
  { const X = 474; box(r, X, GR - 58, 60, 58, '#7a4a35', '#a86f52'); r(X + 3, GR - 54, 54, 16, '#8f5a40'); box(r, X - 3, GR - 34, 66, 7, '#fffdf4'); for (let i = 0; i < 13; i++) { r(X + 1 + i * 5, GR - 34, 1, 7, '#b9b3bd'); if (i % 7 !== 2 && i % 7 !== 6) r(X + i * 5, GR - 34, 3, 4, '#2a1c2c'); } box(r, X + 18, GR - 50, 24, 12, '#fff8e6'); for (let i = 0; i < 3; i++) r(X + 21, GR - 47 + i * 3, 18, 1, '#b9a98c'); }
  { const X = 664; box(r, X, GR - 23, 66, 5, '#8fc26a', '#bfe0a0'); r(X + 6, GR - 17, 4, 17, '#a8713f'); r(X + 56, GR - 17, 4, 17, '#a8713f'); box(r, X + 12, GR - 27, 16, 3, '#ffffff'); r(X + 14, GR - 30, 5, 3, '#ffb14a'); r(X + 20, GR - 30, 5, 3, '#e0475a'); box(r, X + 38, GR - 31, 6, 7, '#fffdf4'); box(r, X + 48, GR - 31, 6, 7, '#fffdf4'); }
  box(r, 716, T + 34, 26, 30, '#fff8e6', '#ffffff'); r(720, T + 39, 18, 3, '#e0475a'); for (let i = 0; i < 4; i++) r(720, T + 46 + i * 4, 16 - (i * 5) % 8, 1, '#8c7a6a');
  return c;
}
function dogArt(X, Y, T, happy) {                        // 강아지
  const c = KFR['dog' + (Math.floor(T * (happy ? 12 : 4)) % 2)] ||= (() => { const c = document.createElement('canvas'); c.width = 44; c.height = 34; const w = Math.floor(T * (happy ? 12 : 4)) % 2; const m = CL.dog; blobs(c.getContext('2d'), 44, 34, [{ a: [14, 19], b: [26, 18], ra: 6, rb: 6, m, g: 1 }, { a: [12, 23], b: [12, 29], ra: 2.6, rb: 2.4, z: 2, m, g: 2 }, { a: [27, 23], b: [27, 29], ra: 2.6, rb: 2.4, z: 2, m, g: 3 }, { a: [8, 17], b: [w ? 4 : 6, 9], ra: 2.4, rb: 1.8, z: -2, m, g: 4 }, { a: [31, 12], b: [31, 12.1], ra: 7, rb: 7, z: 4, m, g: 5 }, { a: [37, 15], b: [38, 15], ra: 3.4, rb: 3, z: 6, m: CL.cream, g: 5 }, { a: [26, 9], b: [25, 15], ra: 2.8, rb: 3.2, z: 9, m: CL.hdark, g: 6 }], KLINE); const q = c.getContext('2d'); R(32, 10, 2, 3, '#2a1c2c', q); R(32, 10, 1, 1, '#fff', q); R(39, 13, 2, 2, '#2a1c2c', q); return c; })(); cx.drawImage(c, Math.round(X - 20), Math.round(Y - 31));
}
