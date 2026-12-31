// 태아 단계 그림: 아기(임시), 탯줄, 방, 단추 그림. 엄마는 img/mom*.png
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
const BM = 218, bId = new Int16Array(BM * BM), bZ = new Float32Array(BM * BM), bV = new Float32Array(BM * BM);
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

// 자세: 어깨-팔꿈치-손, 엉덩이-무릎-발목-발끝 (머리가 위, 오른쪽을 본다)
const POSE = {
  idle: { el: [.15, .12], wr: [.25, .0], kn: [.25, .14], an: [.17, .33], to: [.28, .37], fe: [.17, .08], fw: [.27, -.07], fk: [.29, .1], fa: [.23, .3], ft: [.33, .33], tilt: 0 },
  kick: { el: [.11, .1], wr: [.22, .06], kn: [.27, .21], an: [.46, .3], to: [.52, .2], fe: [.18, .04], fw: [.29, -.1], fk: [.27, .12], fa: [.2, .32], ft: [.3, .35], tilt: -.14 },
  listen: { el: [.2, .06], wr: [.055, -.15], kn: [.25, .15], an: [.18, .34], to: [.29, .37], fe: [.18, .1], fw: [.29, .02], fk: [.29, .11], fa: [.23, .31], ft: [.33, .34], tilt: -.24 },
  suck: { el: [.2, .1], wr: [.268, -.115], kn: [.25, .12], an: [.17, .32], to: [.28, .36], fe: [.18, .1], fw: [.27, .03], fk: [.29, .08], fa: [.22, .29], ft: [.32, .32], tilt: .1 },
  drink: { el: [.14, .13], wr: [.25, .1], kn: [.25, .16], an: [.17, .34], to: [.28, .38], fe: [.19, .09], fw: [.3, .06], fk: [.29, .12], fa: [.23, .32], ft: [.33, .35], tilt: -.2 },
  sleep: { el: [.15, .1], wr: [.24, -.05], kn: [.24, .08], an: [.14, .28], to: [.25, .33], fe: [.18, .06], fw: [.26, -.02], fk: [.27, .05], fa: [.18, .26], ft: [.29, .3], tilt: .3 },
  fright: { el: [.2, -.01], wr: [.36, -.13], kn: [.27, .2], an: [.36, .39], to: [.46, .37], fe: [.22, -.06], fw: [.39, -.2], fk: [.31, .15], fa: [.43, .29], ft: [.52, .25], tilt: -.2 },
  birth: { el: [.13, .09], wr: [.12, -.04], kn: [.17, .27], an: [.08, .42], to: [.16, .47], fe: [.14, .08], fw: [.15, -.05], fk: [.19, .25], fa: [.12, .4], ft: [.2, .44], tilt: .2 },
  happy: { el: [.18, .02], wr: [.33, -.1], kn: [.25, .15], an: [.18, .34], to: [.29, .37], fe: [.2, -.02], fw: [.34, -.18], fk: [.29, .11], fa: [.24, .31], ft: [.34, .33], tilt: -.12 }
};
const JOINT = Object.keys(POSE.idle);
const mixPose = (A, B, k) => { const o = {}; for (const j of JOINT) o[j] = j === 'tilt' ? lerp(A[j], B[j], k) : [lerp(A[j][0], B[j][0], k), lerp(A[j][1], B[j][1], k)]; return o; };
const EMB = { el: [.09, .02], wr: [.13, .03], kn: [.03, .24], an: [.09, .25], to: [.12, .25], fe: [.09, .0], fw: [.13, .0], fk: [.04, .23], fa: [.1, .23], ft: [.13, .23], tilt: .35 };
function drawBaby(c, { S, day, ang = 0, face = 1, pose, sex, eye = 0, mouth = 0, beat = 0, map }) {   // map: 휜 산도를 따라 그릴 때 쓰는 자리 함수
  const n = c.width, q = c.getContext('2d'), k = sm(clamp((day - 38) / 38, 0, 1)), wk = day / 7, ca = Math.cos(ang), sa = Math.sin(ang), J = mixPose(EMB, pose, k), plump = lerp(.72, 1.06, sm(clamp((wk - 9) / 27, 0, 1))), hs = lerp(1.12, .94, clamp((wk - 9) / 30, 0, 1));
  const T = map || ((x, y) => { x *= face; y -= -.03; return [n / 2 + (x * ca - y * sa) * S, n / 2 + (x * sa + y * ca) * S]; });
  const ct = Math.cos(J.tilt), st = Math.sin(J.tilt), nk = [lerp(.03, .02, k), lerp(-.06, -.085, k)], HC = [lerp(.1, .085, k), lerp(-.13, -.165, k)];
  const Hd = (x, y) => { x = x * hs + HC[0]; y = y * hs + HC[1]; return T(nk[0] + x * ct - y * st, nk[1] + x * st + y * ct); };
  const skin = k < 1 || wk < 14 ? BABY.young : BABY.skin, hair = sm(clamp((wk - 25) / 9, 0, 1)), hairM = BABY[sex], O = Hd(0, 0), hx = Hd(.1, 0).map((v, i) => (v - O[i]) * 10), hy = Hd(0, .1).map((v, i) => (v - O[i]) * 10), det = hx[0] * hy[1] - hx[1] * hy[0], inv = (X, Y) => { X -= O[0]; Y -= O[1]; return [(X * hy[1] - Y * hy[0]) / det, (Y * hx[0] - X * hx[1]) / det]; };
  const head = (v, b, X, Y) => { const [x, y] = inv(X, Y); if (hair > .02 && x * .8 + y < -.055 - (1 - hair) * .16 + .012 * Math.sin(Math.atan2(y, x) * 17)) return hairM(v * .95 + .02 + (Math.sin(x * 90 + y * 40) > .5 ? -.12 : 0), b); if (S > 40 && Math.hypot(x - .1, y - .075) < .038) return BABY.blush(v, b); return skin(v, b); };
  const pt = (a, b, ra, rb, z, m, g, d = 0) => ({ a, b, ra: ra * S, rb: rb * S, z: z * S, m, g, d, gap: Math.max(1, S * .02) }), l = plump * lerp(.8, 1, k), P = [];
  const limb = (a, b, e, r1, r2, r3, z, g, d) => { P.push(pt(T(...a), T(...b), r1 * l, r2 * l, z, skin, g, d), pt(T(...b), T(...e), r2 * l, r3 * l, z + .012, skin, g, d)); };
  // 먼 쪽 팔다리 → 몸 → 머리 → 가까운 쪽
  limb([.02, .23], J.fk, J.fa, .085, .066, .05, -.16, 1, -.13); P.push(pt(T(...J.fa), T(...J.ft), .046 * l, .04 * l, -.15, skin, 1, -.13));
  limb([.04, -.03], J.fe, J.fw, .058, .048, .04, -.15, 2, -.13); P.push(pt(T(...J.fw), T(...J.fw), .05 * l, .05 * l, -.14, skin, 2, -.13));
  const bp = lerp(.9, 1, k) * lerp(.92, 1.06, clamp((wk - 12) / 26, 0, 1));
  P.push(pt(T(lerp(-.05, -.005, k), lerp(-.03, -.03, k)), T(lerp(-.1, .0, k), .1), .125 * bp, .15 * bp, -.03, skin, 3), pt(T(lerp(-.1, .0, k), .1), T(lerp(-.05, -.035, k), .23), .15 * bp, .132 * bp, -.03, skin, 3));
  if (k < .98) P.push(pt(T(-.05, .23), T(lerp(.12, -.02, k), lerp(.36, .27, k)), .1 * (1 - k * .5), .028 * (1 - k) + .02, -.04, skin, 3), pt(T(.045, .01), T(.05, .03), (.056 + .012 * beat) * (1 - k), (.05 + .01 * beat) * (1 - k), .09, BABY.heart, 9));
  P.push(pt(T(nk[0], nk[1] + .03), Hd(-.03, .1), .085, .1, -.02, skin, 4), pt(Hd(-.035, -.02), Hd(.02, -.025), .2 * hs, .2 * hs, .02, head, 4), pt(Hd(.05, .05), Hd(.085, .075), .15 * hs, .115 * hs, .035, head, 4), pt(Hd(.198, .035), Hd(.204, .043), .026 * hs, .026 * hs, .06, head, 4));
  if (k > .6) P.push(pt(Hd(-.06, .035), Hd(-.055, .065), .036 * hs, .028 * hs, .215, skin, 5, -.06));
  limb([.01, .235], J.kn, J.an, .1, .076, .054, .05, 6); P.push(pt(T(...J.an), T(...J.to), .05 * l, .042 * l, .07, skin, 6));
  limb([.015, -.02], J.el, J.wr, .066, .052, .042, .1, 7); P.push(pt(T(...J.wr), T(...J.wr), .054 * l, .054 * l, .12, skin, 7));
  blobs(q, n, c.height, P);
  // 얼굴
  const unit = v => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l]; }, ux = unit(hx), vy = unit(hy), dot = (p, a, b, w, h, col) => { q.fillStyle = col; q.fillRect(Math.round(p[0] + a * ux[0] + b * vy[0] - w / 2), Math.round(p[1] + a * ux[1] + b * vy[1] - h / 2), w, h); };
  const e = Hd(.125, .012), mo = Hd(.158, .108);
  const r2 = (a, b) => [a, b];
  if (S < 34) dot(e, 0, 0, S < 20 ? 1 : 2, S < 20 ? 1 : 2, '#33131a');
  else {
    const L = S > 80 ? 3 : 2;
    if (eye > .5) { for (let i = -L + 1; i <= L - 1; i++) for (let j = -L; j <= L; j++) if ((i / (L - .3)) ** 2 + (j / (L + .4)) ** 2 < 1) dot(e, ...r2(i, j), 1, 1, '#2a1220'); dot(e, ...r2(.4, -L * .5), S > 80 ? 2 : 1, S > 80 ? 2 : 1, '#ffffff'); }
    else for (let i = -L; i <= L; i++) dot(e, ...r2(i, 1.2 - i * i / L * .42), 1, 1, '#5a1f20');
    if (S > 60) for (let i = -1; i <= 2; i++) dot(e, ...r2(i + .5, -L - 3), 1, 1, '#b5654c');
    if (mouth > .5) { for (let i = -1; i <= 1; i++) for (let j = 0; j <= 1; j++) dot(mo, ...r2(i, j), 1, 1, j ? '#d9596a' : '#6a1a22'); } else for (let i = -1; i <= (S > 80 ? 2 : 1); i++) dot(mo, ...r2(i, i === 2 || (i === 1 && S <= 80) ? -1 : 0), 1, 1, '#8f3a34');
    if (S > 46) { const er = Hd(-.055, .05); dot(er, 0, 0, 2, S > 80 ? 3 : 2, '#b5604c'); }
  }
  return { navel: T(.13, .1), toe: T(...J.to), mouth: mo, head: Hd(0, 0), ear: Hd(-.05, .05) };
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
  const w = 132, h = 96, b = document.createElement('canvas'); b.width = b.height = 96; drawBaby(b, { S: day < 100 ? 62 : day < 170 ? 74 : 84, day: Math.max(day, 80), ang, pose: POSE.idle, sex });
  const d = b.getContext('2d').getImageData(0, 0, 96, 96).data, U = ['#05070a', '#12181e', '#2a343b', '#4d5a60', '#7f8d90', '#b9c4c2', '#eef3ec'].map(px);
  return shade(w, h, (x, y, by) => {
    const X = x + .5 - w / 2, r = Math.hypot(X, y + 22), a = Math.abs(Math.atan2(X, y + 22)); if (r < 30 || r > 116 || a > .62) return px('#05070a');
    const i = ((y | 0) * 96 + clamp(Math.round(X + 48), 0, 95)) * 4, on = Math.abs(X) < 47 && d[i + 3], l = on ? (d[i] * .3 + d[i + 1] * .6 + d[i + 2] * .1) / 255 : 0, sac = Math.hypot(X / 52, (y - 48) / 42);
    let v = on ? 1.6 + l * 4.2 : sac < 1 ? .5 : 2.4; v += (hash(x, y) - .5) * 1.5 + (vn(x / 3, r / 2) - .5) * 1.4 - (a > .56 ? 1.2 : 0); return U[clamp(Math.floor(v + by - .5), 0, 6)];
  }, null);
}
