// 태아 단계 그림: 아기, 탯줄, 방, 단추 그림. 엄마는 img/mom*.png
const curve = K => {                                     // 부드러운 곡선 [[x, y], ...]
  const n = K.length, m = K.map((p, i) => { const a = K[Math.max(0, i - 1)], b = K[Math.min(n - 1, i + 1)]; return (b[1] - a[1]) / (b[0] - a[0]); });
  return x => {
    if (x <= K[0][0]) return K[0][1];
    for (let i = 1; i < n; i++) if (x <= K[i][0]) { const a = K[i - 1], b = K[i], h = b[0] - a[0], t = (x - a[0]) / h, u = t * t, w = u * t; return (2 * w - 3 * u + 1) * a[1] + (w - 2 * u + t) * h * m[i - 1] + (3 * u - 2 * w) * b[1] + (w - u) * h * m[i]; }
    return K[n - 1][1];
  };
};
const LINE2 = px('#210a0a');

// ---- 둥근 덩어리로 입체를 만든다: 아기와 손
const BM = 310, bId = new Int16Array(BM * BM), bZ = new Float32Array(BM * BM), bV = new Float32Array(BM * BM);
const LX = .42, LY = -.66, LZ = .62;
function blobs(q, w, h, P, line = LINE2) {
  bId.fill(-1); bZ.fill(-1e9); const im = q.createImageData(w, h), D = new Uint32Array(im.data.buffer);
  P.forEach((p, n) => {
    const { a, b, ra, rb, z = 0 } = p, dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1e-6, m = Math.max(ra, rb) + 1;
    const x0 = Math.max(1, Math.floor(Math.min(a[0], b[0]) - m)), x1 = Math.min(w - 2, Math.ceil(Math.max(a[0], b[0]) + m)), y0 = Math.max(1, Math.floor(Math.min(a[1], b[1]) - m)), y1 = Math.min(h - 2, Math.ceil(Math.max(a[1], b[1]) + m));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const X = x + .5 - a[0], Y = y + .5 - a[1], t = clamp((X * dx + Y * dy) / L, 0, 1), ex = X - dx * t, ey = Y - dy * t, r = lerp(ra, rb, t), s = r * r - ex * ex - ey * ey; if (s < 0) continue;
      const hh = Math.sqrt(s), zz = z + hh, k = y * w + x; if (zz > bZ[k]) { bZ[k] = zz; bId[k] = n; bV[k] = (ex * LX + ey * LY + hh * LZ) / r; }
    }
  });
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const k = y * w + x, n = bId[k]; if (n < 0) { if (bId[k - 1] >= 0 || bId[k + 1] >= 0 || bId[k - w] >= 0 || bId[k + w] >= 0) D[k] = line; continue; }
    let v = .3 + bV[k] * .62 + (P[n].d || 0); const lim = bZ[k] + (P[n].gap || 2);
    for (const o of [k - 1, k + 1, k - w, k + w]) if (bId[o] >= 0 && bZ[o] > lim && P[bId[o]].g !== P[n].g) { v -= .3; break; }
    D[k] = P[n].m(v, BAY[(y & 3) * 4 + (x & 3)], x + .5, y + .5);
  }
  q.putImageData(im, 0, 0);
}
const softRamp = a => { const p = a.map(px), n = p.length; return (v, b) => p[clamp(Math.floor(v * n + (b - .5) * .22), 0, n - 1)]; };
const BABY = { young: softRamp(['#6d2023', '#a03c38', '#cc6556', '#e8937b', '#f8bea3', '#ffe0cb']), skin: softRamp(['#8a3d30', '#bd634c', '#e08e6e', '#f4b797', '#fdd8bc', '#fff0de']), blush: softRamp(['#9a3a38', '#c75a52', '#e8796a', '#f79c88', '#ffbda8', '#ffd9c8']), m: softRamp(['#191423', '#2b2338', '#443a55', '#67597c']), f: softRamp(['#33161a', '#5f3029', '#8f533d', '#c08457']), heart: softRamp(['#6a0d18', '#a81826', '#e0374a', '#ff7f86']) };

// ---- 아기: baby-data.js의 그림을 크기와 각도에 맞춰 도트로 다시 찍는다
const BB = { ix: null, w: 0, pal: BABY_ART.pal.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))), lut: {}, grid: null };
const HAIR = { m: ['#191423', '#221b2e', '#2f273d', '#443a55', '#594c6b', '#67597c'], f: ['#33161a', '#4a2420', '#633229', '#844a37', '#a56b49', '#c08457'] };
let babyReady;
function loadBaby() {
  return babyReady ||= new Promise((ok, no) => { const i = new Image(); i.onerror = no; i.onload = () => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(i, 0, 0); const d = q.getImageData(0, 0, c.width, c.height).data; BB.w = c.width; BB.ix = new Uint8Array(c.width * c.height); for (let k = 0; k < BB.ix.length; k++) BB.ix[k] = Math.round(d[k * 4] / 8); ok(); }; i.src = BABY_ART.src; });
}
function babyLut(sex, day, own) {                        // 색표: 머리카락은 주수만큼 짙어지고, 이른 시기에는 살이 붉고 어둡다
  const wk = Math.floor(day / 7), key = sex + wk + own; if (BB.lut[key]) return BB.lut[key]; const h = own && wk >= 26 ? 1 : clamp((wk - 21) / 13, 0, 1) ** .7, red = own ? 0 : 1 - clamp((wk - 14) / 8, 0, 1), skin = [[236, 164, 140], [238, 176, 150], [244, 188, 162], [248, 196, 168], [250, 204, 178], [252, 212, 188]], L = new Uint32Array(32), W = new Float32Array(32).fill(1);
  const put = (i, c) => { L[i] = (255 << 24 | c[2] << 16 | c[1] << 8 | c[0]) >>> 0; }, tint = c => [c[0] * (1 - .05 * red), c[1] * (1 - .15 * red), c[2] * (1 - .16 * red)].map(Math.round);
  for (let i = 0; i < 6; i++) { const p = HAIR[sex][i], c = [1, 3, 5].map(k => parseInt(p.slice(k, k + 2), 16)), s = tint(skin[i]); put(i + 1, c.map((v, j) => Math.round(lerp(s[j], v, h)))); } L[7] = h > .5 ? L[3] : 0;
  BB.pal.forEach((c, i) => { put(i + 8, tint(c)); if (c[0] * .3 + c[1] * .6 + c[2] * .1 < 125) W[i + 8] = c[0] < 60 ? 2.4 : 1.55; }); return BB.lut[key] = { L, W };
}
const HITS = new Float32Array(32), LINED = 0xff0a0a21;
function babyFrame(act, day, T) {                        // 주수와 행동에 맞는 그림
  if (day < 56) return 'g1'; if (day < 84) return 'g2'; const alt = (f, k) => Math.sin(T * f) > k;
  if (act === 'kick') return alt(11, -.35) ? 'kick' : 'idle'; if (act === 'drink') return alt(6, 0) ? 'drink' : 'idle'; if (BABY_ART.f[act] && act !== 'idle') return act; return day < 140 ? 'g3' : day < 196 ? 'g4' : day < 238 ? 'g5' : 'g6';
}
// bend: 산도를 따라 휘어 그릴 때 [칸마다의 s, d, 화면 점 → 그림 점]
function drawBaby(c, { S, day, ang = 0, face = 1, act = 'idle', frame, sex, bend, at }) {   // at: 캔버스 안에서 몸 중심이 놓일 자리
  const n = c.width, m = c.height, q = c.getContext('2d'); q.clearRect(0, 0, n, m); if (!BB.ix) { loadBaby(); return {}; }
  const nm = frame || babyFrame(act, day, G.t), A = BABY_ART.f[nm], [ax, ay, w, h, ox, oy, nx, ny, tx, ty, K] = A, k = K / S, { L, W } = babyLut(sex, day, nm === 'g5' || nm === 'g6'), im = q.createImageData(n, m), D = new Uint32Array(im.data.buffer), f = BABY_ART.f[nm] && 'birth cry1 cry2 wrap top neck down'.includes(nm) ? face : -face, ca = Math.cos(ang), sa = Math.sin(ang), [cX, cY] = at || [n / 2, m / 2];
  const to = bend ? null : (x, y) => { const X = (x - ox) / k * f, Y = (y - oy) / k; return [cX + X * ca - Y * sa, cY + X * sa + Y * ca]; };
  let x0 = 1, y0 = 1, x1 = n - 2, y1 = m - 2; if (to) { const P = [to(0, 0), to(w, 0), to(0, h), to(w, h)]; x0 = Math.max(1, Math.floor(Math.min(...P.map(p => p[0]))) - 1); x1 = Math.min(n - 2, Math.ceil(Math.max(...P.map(p => p[0]))) + 1); y0 = Math.max(1, Math.floor(Math.min(...P.map(p => p[1]))) - 1); y1 = Math.min(m - 2, Math.ceil(Math.max(...P.map(p => p[1]))) + 1); }
  const N = k < 1.6 ? 2 : k < 3 ? 3 : 4, I = BB.ix, bw = BB.w, o = { x: 0, y: 0 };
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    if (bend && !bend.near(x, y, k, w, h)) continue; HITS.fill(0); let got = 0, best = 0, bv = 0;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const X = x + (i + .5) / N, Y = y + (j + .5) / N; let u, v; if (bend) { bend.at(X, Y, o); u = ox + o.x * k * f; v = oy + o.y * k; } else { const a = X - cX, b = Y - cY; u = ox + (a * ca + b * sa) * k * f; v = oy + (b * ca - a * sa) * k; }
      if (u < 0 || v < 0 || u >= w || v >= h) continue; const t = I[(ay + (v | 0)) * bw + ax + (u | 0)]; if (!t || !L[t]) continue; got++; const z = HITS[t] += W[t]; if (z > bv) { bv = z; best = t; }
    } if (got * 2 >= N * N) D[y * n + x] = L[best];
  }
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const p = y * n + x; if (D[p] && D[p] !== LINED) continue; if (!D[p] && ((D[p - 1] && D[p - 1] !== LINED) || (D[p + 1] && D[p + 1] !== LINED) || (D[p - n] && D[p - n] !== LINED) || (D[p + n] && D[p + n] !== LINED))) D[p] = LINED; }
  q.putImageData(im, 0, 0); return to ? { navel: to(nx, ny), toe: to(tx, ty), frame: nm } : { frame: nm, a: [nx, ny, ox, oy, k, f] };
}

// ---- 탯줄
function drawCord(a, b, t, day) {
  const W = day < 60 ? 2 : day < 130 ? 3 : day < 210 ? 4 : 5, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, s = Math.max(10, 58 * Math.min(1, day / 200) - L * .25);
  const p1 = [a[0] + dx * .3 + nx * (s + 5 * Math.sin(t * .9)), a[1] + dy * .3 + ny * s], p2 = [a[0] + dx * .72 - nx * (s * .7 + 4 * Math.sin(t * .7 + 1)), a[1] + dy * .72 - ny * s * .7], n = Math.ceil(L * 1.6 + s), P = [];
  for (let i = 0; i <= n; i++) { const u = i / n, w = 1 - u; P.push([w ** 3 * a[0] + 3 * w * w * u * p1[0] + 3 * w * u * u * p2[0] + u ** 3 * b[0], w ** 3 * a[1] + 3 * w * w * u * p1[1] + 3 * w * u * u * p2[1] + u ** 3 * b[1]]); }
  for (const p of P) R(p[0] - W / 2 - 1, p[1] - W / 2 - 1, W + 2, W + 2, '#210a0a');
  P.forEach((p, i) => { const m = Math.floor(i * .55 - t * 5) % 8; R(p[0] - W / 2, p[1] - W / 2, W, W, '#eebfa9'); if (W > 2) { R(p[0] - W / 2, p[1] - W / 2, W, 1, '#ffe6d4'); const o = Math.round(Math.sin(i * .5) * (W / 2 - .5)); R(p[0] + o - .5, p[1] + o * .4, 1, 1, m === 0 ? '#ffb0a0' : '#c8453f'); R(p[0] - o - .5, p[1] - o * .4, 1, 1, '#5f7fa6'); } });
}

// ---- 방: 창밖으로 계절이 지나간다
const SEASON = [
  { sky: ['#8ec3dd', '#b9dbe2', '#f2e6d0'], tree: ['#b55a72', '#e58ba0', '#ffc3cc'], land: '#8fae62', fall: '#ffc3cc', n: '봄' },
  { sky: ['#4f9fd0', '#86c4e0', '#d3ecea'], tree: ['#2c6a3a', '#4c9446', '#8cc25a'], land: '#5f9a48', fall: 0, n: '여름' },
  { sky: ['#6f8fc0', '#c4a9a2', '#f7c98e'], tree: ['#a03a25', '#d96a2e', '#f5a845'], land: '#a88446', fall: '#d96a2e', n: '가을' },
  { sky: ['#7d8fae', '#a9b8cb', '#dfe6ec'], tree: ['#7a6a66', '#a89a94', '#eef4f8'], land: '#eef4f8', fall: '#ffffff', n: '겨울' }];
const WIN = { x: 92, y: -262, w: 92, h: 116 };
function roomCanvas(w, h, ox, oy, s) {                   // ox, oy: 몸 좌표 원점의 화면 위치
  const c = document.createElement('canvas'); c.width = w; c.height = h; const k = c.getContext('2d'), r = (x, y, a, b, col) => R(ox + x, oy + y, a, b, col, k), S = SEASON[s];
  R(0, 0, w, h, '#dcbf92', k); for (let x = ox % 16 - 16; x < w; x += 16) { R(x, 0, 7, h, '#d5b687', k); for (let y = (oy % 22) - 22; y < h; y += 22) { R(x + 11, y + 4, 2, 2, '#c69a6c', k); R(x + 10, y + 5, 4, 1, '#c69a6c', k); } }
  const fl = 112; R(0, oy + fl, w, h, '#9c6b45', k); R(0, oy + fl, w, 3, '#c99566', k); R(0, oy + fl + 3, w, 2, '#6f4630', k); for (let x = ox % 34 - 34; x < w; x += 34) { R(x, oy + fl + 9, 28, 46, '#8d5d3c', k); R(x + 2, oy + fl + 11, 24, 42, '#a5734b', k); } R(0, oy + fl + 62, w, 4, '#6f4630', k); R(0, oy + fl + 66, w, h, '#7a5139', k);
  for (let x = ox % 40 - 40; x < w; x += 40) R(x, oy + fl + 74, 26, 2, '#8c6146', k);
  // 창문
  const W = WIN; r(W.x - 7, W.y - 7, W.w + 14, W.h + 16, '#5d3b2a'); r(W.x - 5, W.y - 5, W.w + 10, W.h + 10, '#f3e6cc');
  for (let y = 0; y < W.h; y++) for (let x = 0; x < W.w; x++) { const v = y / W.h * 2.4 + (BAY[(y & 3) * 4 + (x & 3)] - .5) * .8; r(W.x + x, W.y + y, 1, 1, S.sky[clamp(Math.floor(v), 0, 2)]); }
  for (let x = 0; x < W.w; x++) { const y = 78 + 5 * Math.sin(x / 15) + 2 * Math.sin(x / 6); r(W.x + x, W.y + y, 1, W.h - y, S.land); r(W.x + x, W.y + y, 1, 1, '#ffffff55'); }
  r(W.x + 57, W.y + 48, 6, 40, '#6a4632'); r(W.x + 57, W.y + 48, 2, 40, '#8f6244');
  for (const [x, y, q] of [[60, 34, 21], [44, 44, 13], [76, 42, 13]]) for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) { const d = Math.hypot(i, j) + 2.4 * vn((x + i) / 3, (y + j) / 3); if (d < q && x + i < W.w && x + i >= 0) r(W.x + x + i, W.y + y + j, 1, 1, S.tree[clamp(Math.floor(1.6 + (i - j) / q * .9 + (hash(x + i >> 1, y + j >> 1) - .5) * 1.2), 0, 2)]); }
  r(W.x + W.w / 2 - 2, W.y, 4, W.h, '#f3e6cc'); r(W.x, W.y + W.h / 2 - 2, W.w, 4, '#f3e6cc'); r(W.x + W.w / 2 + 2, W.y, 1, W.h, '#b99a72'); r(W.x, W.y + W.h / 2 + 2, W.w, 1, '#b99a72'); r(W.x - 9, W.y + W.h + 7, W.w + 18, 5, '#f3e6cc'); r(W.x - 9, W.y + W.h + 12, W.w + 18, 2, '#8d5d3c');
  for (const [a, f] of [[W.x + W.w - 6, 1], [W.x - 14, 0]]) for (let i = 0; i < 22; i++) { const b = f ? i : 21 - i, l = W.h + 30 - b * .3; r(a + (f ? i : i), W.y - 14, 1, l, ['#c9584a', '#e07a62', '#f0997c', '#e07a62'][Math.floor(i / 2) % 4]); }
  r(W.x - 20, W.y - 18, W.w + 44, 4, '#5d3b2a'); r(W.x - 20, W.y - 18, W.w + 44, 1, '#8d5d3c');
  // 책장과 화분 (왼쪽)
  const bx = -262; r(bx, -128, 84, 242, '#5d3b2a'); r(bx + 4, -124, 76, 234, '#7d5237'); for (let n = 0; n < 5; n++) { const y = -124 + n * 47; r(bx + 4, y, 76, 44, '#4a2d22'); r(bx + 4, y + 42, 76, 5, '#a5734b'); r(bx + 4, y + 42, 76, 1, '#c99566'); let x = bx + 6, i = 0; while (x < bx + 74) { const q = hash(n * 17 + i, 3), ww = 4 + Math.floor(q * 5), hh = 22 + Math.floor(hash(i, n) * 15); if (q > .86) { x += 9; i++; continue; } if (x + ww > bx + 79) break; const col = pick2(q); r(x, y + 42 - hh, ww, hh, col); r(x, y + 42 - hh, 1, hh, '#ffffff33'); r(x, y + 47 - hh, ww, 2, '#f3e6cc'); x += ww + (hash(i, 8) > .8 ? 2 : 0); i++; } }
  r(-168, -232, 40, 32, '#5d3b2a'); r(-165, -229, 34, 26, '#f3e6cc'); r(-162, -226, 28, 20, '#8ec3dd'); r(-162, -214, 28, 8, '#8fae62'); r(-150, -220, 8, 8, '#ffcf4a');
  // 스탠드 (오른쪽)
  r(214, -70, 5, 182, '#5d3b2a'); r(202, 106, 29, 6, '#5d3b2a'); for (let i = 0; i < 30; i++) r(203 - i * .33 + 4, -102 + i, 24 + i * .66, 1, i < 3 ? '#ffe9a8' : i > 26 ? '#d99a3a' : '#ffcf6a');
  return c;
}
const pick2 = q => ['#c9584a', '#e0a03f', '#4f8a7f', '#42629e', '#d98a6a', '#7d9a52'][Math.floor(q * 7) % 6];

// ---- 태교 물건과 단추 그림
const INKS = { K: '#2c0f0f', s: '#f9d2b4', d: '#d99478', w: '#ffffff', c: '#fff4dc', g: '#ffcf4a', G: '#d99a22', b: '#7ec4ee', B: '#3f7fb5', o: '#ffb14a', O: '#d97a22', p: '#ff9bb5', P: '#d9587c', t: '#9fd3c4', T: '#4f9a86', r: '#e0475a', n: '#cdbb9a' };
const GLYPH = {
  kick: '...KKKKK......|..KsssssK.....|..KsssssK.....|..KsssssK...g.|..KsssssK..g..|..KssssdK.....|..KssssdKK..gg|.KssssssssKK..|.KsssssssssdK.|KdssssssssssdK|KddssdddsssssK|.KKKKKKKKKKKK.',
  turn: '.....KKKKK....|...KKgggggKK..|..KggGKKKGggK.|.KggK.....KggK|.KgK.......KgK|KKgKK......KgK|KgggK......KgK|.KgK.......KgK|..K.......KggK|.........KggK.|....KKKKKggK..|....KgggggK...|....KKKKKK....',
  listen: '....KKKKK.....|..KKsssssKK...|.KsssdddsssK..|.KssdKKKdssK.b|KssdKsssKdsK.b|KsdKsddsKdsK.b|KsdKsKdsKsdK.b|KssKsKsdKsK..b|.KsdKKsKssK..b|.KssdKKssK....|..KssdsssK....|..KsssssK.....|...KKKKK......',
  suck: '......KKK.....|.....KsssK....|.....KsssK....|....KKsssK....|..KKssssdKKK..|.KsssssssssdK.|.KssssKKKKKsK.|KssssKssssssdK|KsssssKKKKKKK.|KssssKsssssdK.|KdssssKKKKKK..|.KdssKssssdK..|..KKdsKKKKK...|....KKK.......',
  drink: '......KK......|.....KbbK.....|.....KbbK.....|....KbbbbK....|...KbwbbbbK...|..KbwbbbbbbK..|..KbwbbbbbBK..|.KbwbbbbbbBBK.|.KbbbbbbbbBBK.|.KbbbbbbbBBBK.|..KbbbbBBBBK..|...KBBBBBBK...|....KKKKKK....',
  sleep: '....KKKK..ccc.|..KKgggK....c.|.KgggKK....c..|.KggK.....ccc.|KgggK.........|KggK...ccc....|KggK.....c....|KgggK...c.....|KgggGK.ccc.K..|.KgggGKKKKKgK.|.KKggggggggK..|...KKggggKK...|.....KKKK.....',
  book: '.KKKKK..KKKKK.|KcccccKKcccccK|KcnnncKcnnnncK|KcccccKcccccck|KcnnncKcnnnncK|KcccccKcccccck|KcnnncKcnnnncK|KbbbbcKcbbbbbK|KBBBBBKBBBBBBK|.KKKKKKKKKKKK.'.replace(/k/g, 'K'),
  song: '.....KKKKKKKK.|.....KoooooooK|.....KoooooooK|.....KoKKKKKoK|.....KoK...KoK|.....KoK...KoK|.....KoK...KoK|..KKKKoK.KKKoK|.KooooOKKooooK|KoooooOKoooooK|KooooOKKooooOK|.KKKKK..KKKKK.',
  talk: '..KKKKKKKKKK..|.KppppppppppK.|KppppppppppppK|KppKKppKKppKKK|KppKKppKKppKKK|KppppppppppppK|KppppppppppPPK|.KPPPPPPPPPPK.|..KKKPPKKKKK..|....KPPK......|....KPK.......|....KK........'
};
function glyph(n) { const g = GLYPH[n].split('|'), c = document.createElement('canvas'); c.width = 14; c.height = 14; const q = c.getContext('2d'), o = (14 - g.length) >> 1; g.forEach((l, y) => [...l].forEach((u, x) => { if (INKS[u]) { q.fillStyle = INKS[u]; q.fillRect(x, y + o, 1, 1); } })); return c; }
const TINY = { book: '..b..|.bwb.|bwwwb|.bwb.|..b..', song: '..ooo|..o.o|..o.o|oOoO.|OO.OO', talk: '.p.p.|pwppp|ppppp|.ppp.|..P..' };
const tiny = {}; for (const k in TINY) { const c = document.createElement('canvas'); c.width = c.height = 5; const q = c.getContext('2d'); TINY[k].split('|').forEach((l, y) => [...l].forEach((u, x) => { if (INKS[u]) { q.fillStyle = INKS[u]; q.fillRect(x, y, 1, 1); } })); tiny[k] = c; }

// 초음파 사진
function sonogram(day, sex, ang) {
  const w = 132, h = 96, b = document.createElement('canvas'); b.width = b.height = 96; drawBaby(b, { S: day < 100 ? 62 : day < 170 ? 74 : 84, day: Math.max(day, 84), ang, sex });
  const d = b.getContext('2d').getImageData(0, 0, 96, 96).data, U = ['#05070a', '#12181e', '#2a343b', '#4d5a60', '#7f8d90', '#b9c4c2', '#eef3ec'].map(px);
  return shade(w, h, (x, y, by) => {
    const X = x + .5 - w / 2, r = Math.hypot(X, y + 22), a = Math.abs(Math.atan2(X, y + 22)); if (r < 30 || r > 116 || a > .62) return px('#05070a');
    const i = ((y | 0) * 96 + clamp(Math.round(X + 48), 0, 95)) * 4, on = Math.abs(X) < 47 && d[i + 3], l = on ? (d[i] * .3 + d[i + 1] * .6 + d[i + 2] * .1) / 255 : 0, sac = Math.hypot(X / 52, (y - 48) / 42);
    let v = on ? 1.6 + l * 4.2 : sac < 1 ? .5 : 2.4; v += (hash(x, y) - .5) * 1.5 + (vn(x / 3, r / 2) - .5) * 1.4 - (a > .56 ? 1.2 : 0); return U[clamp(Math.floor(v + by - .5), 0, 6)];
  }, null);
}
