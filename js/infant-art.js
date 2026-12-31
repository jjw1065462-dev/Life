// 영아 단계 그림: 엄마가 내려다본 아기, 침대, 엄마 손. 정면 그림을 받기 전까지 쓰는 임시 도안이다
const IW = 190, IH = 214, NX = 95, NY = 84;              // 아기 캔버스와 목의 자리
const CLOTH = { m: softRamp(['#355f8f', '#4d82b3', '#74aad3', '#a3cdea', '#cfe8f7']), f: softRamp(['#a8506e', '#cc7391', '#e898b1', '#f7bfd0', '#fddfe7']), sock: softRamp(['#9aa6b4', '#c3ccd6', '#e3e8ec', '#ffffff']), wrap: softRamp(['#8fb0c2', '#b4cedb', '#d5e6ee', '#eff7fa', '#ffffff']) };
const MOMSKIN = softRamp(['#a8604e', '#cc8a72', '#e8a995', '#f6c9ae', '#ffe0c4', '#fff0e0']);
const FACES = {                                          // 표정: 눈, 눈썹, 입, 볼
  calm: { e: 'open', b: 0, m: 'small' }, happy: { e: 'smile', b: 1, m: 'laugh', c: 1 }, hungry: { e: 'open', b: -1, m: 'suck' }, bored: { e: 'open', b: -1, m: 'wave' }, yuck: { e: 'shut', b: -2, m: 'wave' }, sleepy: { e: 'half', b: 0, m: 'yawn' }, wet: { e: 'open', b: -2, m: 'wave' }, scared: { e: 'wide', b: -1, m: 'o' }, cry: { e: 'shut', b: -3, m: 'cry', c: 1, tear: 1 }, sick: { e: 'half', b: -1, m: 'wave', c: 2, ice: 1 },
  sleep: { e: 'closed', b: 0, m: 'small' }, feed: { e: 'half', b: 0, m: 'none' }, babble: { e: 'open', b: 1, m: 'talk' }
};
const ARM = {                                            // 어깨에서 팔꿈치, 손목까지 [x, y] (오른쪽 기준, 왼쪽은 뒤집는다)
  rest: [[15, 11], [21, -9]], up: [[18, 0], [27, -21]], fist: [[16, 9], [20, -8]], hold: [[14, 17], [-6, 12]], down: [[14, 17], [17, 36]], mouth: [[16, 15], [2, 2]]
};
function drawInfant(c, o) {
  const q = c.getContext('2d'), g = o.g, s = lerp(.8, 1, g), r = lerp(27.5, 31.5, g), T = o.t, sit = o.sit, C = CLOTH[o.sex], sk = o.face === 'sick' ? BABY.blush : BABY.skin, hair = BABY[o.sex], P = [], F = FACES[o.face], w = (f, a) => calmMotion ? 0 : Math.sin(T * f) * a;
  const br = w(2.1, .7), hx = NX + (o.look || 0) * 2.4 + (o.face === 'cry' ? w(17, 1) : 0), hy = NY - r * .76 + (sit ? w(1.3, 1) : 0) + (o.nod || 0), by = NY + 48 * s;
  if (o.wrap) {                                          // 속싸개: 갓 태어난 동안은 팔다리가 싸여 있다
    P.push({ a: [NX, NY + 9], b: [NX + w(1.4, 1.5), NY + 74 * s], ra: 25 * s + br, rb: 20 * s, z: 3, m: CLOTH.wrap, g: 1 }, { a: [NX - 4, NY + 34 * s], b: [NX + w(1.4, 1), NY + 62 * s], ra: 28 * s, rb: 23 * s, z: 3, m: CLOTH.wrap, g: 1 }, { a: [NX - 19 * s, NY + 3], b: [NX + 19 * s, NY + 3], ra: 11 * s, rb: 11 * s, z: 13, m: CLOTH.wrap, g: 2, gap: 5 });
  } else {
    P.push({ a: [NX, NY + 9], b: [NX, by - 6], ra: 19 * s, rb: 25 * s + br, z: 4, m: C, g: 1 }, { a: [NX - 13 * s, NY + 9], b: [NX + 13 * s, NY + 9], ra: 11 * s, rb: 11 * s, z: 5, m: C, g: 1 });
    for (const d of [-1, 1]) {
      let A = ARM[o.arm || 'rest'], shake = [0, 0]; if (o.arm === 'up') shake = [w(9, 2.5), w(9 + d, 3)]; else if (o.face === 'cry') { A = ARM.fist; shake = [w(15 + d, 2.2), w(13, 2.6)]; } else if (o.arm === 'toy') { A = d > 0 ? ARM.up : ARM.rest; if (d > 0) shake = [w(13, 4), w(13, 2)]; } else if (o.arm === 'mouth') A = d > 0 ? ARM.mouth : ARM.up; else if (!o.arm && sit) A = ARM.down;
      if (!o.arm && o.face !== 'cry') shake = [w(1.1 + d * .2, 1.2), w(1.7 + d * .3, 1.6)];
      const S = [NX + d * 18 * s, NY + 12 * s], E = [S[0] + d * A[0][0] * s + shake[0] * .4, S[1] + A[0][1] * s + shake[1] * .4], H = [S[0] + d * A[1][0] * s + shake[0], S[1] + A[1][1] * s + shake[1]], up = o.arm === 'hold' || (o.arm === 'mouth' && d > 0) ? 26 : 9, G = d > 0 ? 10 : 20; if (d > 0) o.hand = H;
      P.push({ a: S, b: E, ra: 10 * s, rb: 9 * s, z: up - 2, m: C, g: G, gap: 3 }, { a: E, b: H, ra: 9 * s, rb: 7 * s, z: up, m: C, g: G, gap: 3 });
      const v = [H[0] - E[0], H[1] - E[1]], l = Math.hypot(...v) || 1, h = [H[0] + v[0] / l * 5 * s, H[1] + v[1] / l * 5 * s]; P.push({ a: H, b: h, ra: 6 * s, rb: 6.4 * s, z: up + 1, m: BABY.skin, g: G + 1, gap: 1 }); if (o.face !== 'cry') for (let i = -1; i <= 1; i++) P.push({ a: h, b: [h[0] + v[0] / l * 5 * s + v[1] / l * i * 4, h[1] + v[1] / l * 5 * s - v[0] / l * i * 4], ra: 2.6 * s, rb: 1.9 * s, z: up + 3, m: BABY.skin, g: G + 3 + i, gap: .5 });
      // 다리
      const kick = o.kick ? w(8 + d, 5) : sit ? 0 : w(1.9 + d * .5, 1.8), L = sit ? [[22, 6], [25, 24]] : [[17, 14], [8, 33]], h0 = [NX + d * 12 * s, by - 1], k0 = [h0[0] + d * L[0][0] * s, h0[1] + L[0][1] * s - Math.max(0, kick)], a0 = [h0[0] + d * L[1][0] * s, h0[1] + L[1][1] * s - kick];
      P.push({ a: h0, b: k0, ra: 14 * s, rb: 11.5 * s, z: 7, m: C, g: G + 6, gap: 4 }, { a: k0, b: a0, ra: 11 * s, rb: 8 * s, z: 9, m: C, g: G + 6, gap: 4 }, sit ? { a: a0, b: [a0[0] + d * 3, a0[1] + 3], ra: 9 * s, rb: 9.5 * s, z: 12, m: CLOTH.sock, g: G + 7 } : { a: a0, b: [a0[0] - d * 1, a0[1] + 8 * s], ra: 7.5 * s, rb: 7 * s, z: 10, m: CLOTH.sock, g: G + 7, gap: 1 });
    }
  }
  // 머리: 이마 위쪽은 머리카락 색으로 칠한다
  const line = x => hy - r * .54 + (x - hx + 4) ** 2 * .0105 - Math.abs(((x - hx + 41) / 8.5 % 1) - .5) * 6, mh = (v, b, x, y) => { const dx = Math.abs(x - hx), ex = (x - hx) / (r + 1), ey = (y - hy - 1) / (r * 1.06), ez = Math.sqrt(Math.max(0, 1 - ex * ex - ey * ey)); v = .3 + (ex * LX + ey * LY + ez * LZ) * .62; return y < line(x) || (dx > r * .87 && y < hy + 3) ? hair(v * .9 + (Math.sin(x * .55 + y * .3 + Math.sin(y * .4)) * .06), b) : sk(Math.max(v, .47) + .1, b); };
  for (const d of [-1, 1]) P.push({ a: [hx + d * (r + 1.5), hy + 5], b: [hx + d * (r + 1), hy + 10], ra: 5, rb: 4, z: 8, m: sk, g: 40, d: -.04 });
  P.push({ a: [hx - 3, hy - 2], b: [hx + 3, hy - 2], ra: r, rb: r, z: 14, m: mh, g: 0, gap: 6 }, { a: [hx - 8, hy + 8], b: [hx + 8, hy + 8], ra: r * .76, rb: r * .76, z: 22, m: mh, g: 0, gap: 6 }, { a: [hx + 2, hy - r + 1], b: [hx + 7, hy - r - 5], ra: 4, rb: 1.6, z: 30, m: hair, g: 0 }, { a: [hx - 2, hy - r + 1], b: [hx - 4, hy - r - 4], ra: 4, rb: 1.4, z: 30, m: hair, g: 0 });
  blobs(q, IW, IH, P);
  infantFace(q, hx + (o.look || 0) * 1.5, hy + 5, o, F, T);
  if (o.wrap) { for (let i = 0; i < 44 * s; i++) { const x = NX - 23 * s + i * .95, y = NY + 13 + i * .95 + Math.sin(i * .12) * 2; R(x, y, 2, 1, '#7f9fb3', q); } for (let i = 0; i < 26 * s; i++) R(NX + 24 * s - i * 1.1, NY + 20 + i * 1.2, 1, 1, '#9dbccb', q); }
  else { R(NX, NY + 17, 1, 30 * s, 'rgba(40,40,80,.22)', q); for (let i = 0; i < 3; i++) R(NX - 1, NY + 20 + i * 10 * s, 3, 3, '#fff4dc', q); for (let i = -9; i <= 9; i++) R(NX + i, NY + 7 + Math.round(Math.sqrt(100 - i * i) * .42), 1, 2, '#fff4dc', q); }
  o.at = [hx, hy]; return o;
}
function infantFace(k, x, y, o, F, T) {
  const D = '#4a231f', br = o.sex === 'm' ? '#4b4058' : '#8f533d', r = (a, b, w, h, c) => R(x + a, y + b, w, h, c, k), blink = o.blink && (F.e === 'open' || F.e === 'wide'), tw = Math.sin(T * 9) > 0;
  for (const d of [-1, 1]) {
    const f = (a, b, w, h, c) => r(d > 0 ? a : -a - w + 1, b, w, h, c), X = 8;                                                                  // f: 바깥쪽으로 가는 좌표
    if (F.c) { const c = F.c > 1 ? '#ee6a5c' : '#f2917e'; f(X + 1, 9, 10, 4, c); f(X + 3, 8, 6, 6, c); } else { f(X + 3, 9, 7, 3, '#f7b19b'); }
    if (blink || F.e === 'closed') { f(X, 5, 9, 1, D); f(X + 1, 6, 7, 1, D); f(X + 8, 4, 1, 1, D); }
    else if (F.e === 'smile') { f(X, 4, 2, 2, D); f(X + 1, 2, 7, 2, D); f(X + 7, 4, 2, 2, D); f(X + 2, 4, 5, 1, '#f3b196'); }
    else if (F.e === 'shut') { f(X, 2, 3, 2, D); f(X + 2, 4, 4, 2, D); f(X + 5, 3, 4, 1, D); f(X + 1, 7, 6, 1, '#d98a70'); }
    else {
      const l = Math.round((o.look || 0) * d), half = F.e === 'half'; if (F.e === 'wide') { f(X, 0, 9, 9, '#fffaf2'); f(X + 1, -1, 7, 11, '#fffaf2'); f(X + 1, -2, 7, 1, D); f(X + 2 + l, 2, 5, 5, '#2f1a1c'); r((d > 0 ? X + 3 : -X - 5) + (d > 0 ? l : -l), 2, 2, 2, '#ffffff'); }
      else { f(X + 1 + l, 0, 6, 9, '#2f1a1c'); f(X + l, 1, 8, 7, '#2f1a1c'); f(X + 1 + l, 5, 6, 3, '#6b3f34'); f(X + 2 + l, 7, 4, 1, '#a5664d'); r((d > 0 ? X + 1 : -X - 6) + (d > 0 ? l : -l), 1, 3, 3, '#ffffff'); r((d > 0 ? X + 5 : -X - 2) + (d > 0 ? l : -l), 6, 1, 1, '#ffe9da'); f(X + 8 + l, 1, 1, 1, D); if (half) { f(X - 1 + l, -1, 11, 5, '#fbd0b3'); f(X + l, 4, 9, 1, D); } }
    }
    const b = F.b, by = b === 1 ? -9 : -7; for (let i = 0; i < 6; i++) f(X + 1 + i, by + (b === 1 ? Math.abs(i - 3) >> 1 : b < 0 ? Math.round((i - 1) * (b === -3 ? -.1 : .55)) + (b === -3 && i < 3 ? 3 - i : 0) : i > 4 ? 1 : 0), 1, b < -1 ? 2 : 1, br);
    if (F.tear) { const u = (T * 1.4 + (d > 0 ? .5 : 0)) % 1; f(X + 6, 8, 2, 7, '#a9dcf5'); f(X + 6, 8 + Math.round(u * 13), 3, 3, '#dff4ff'); }
  }
  r(-1, 9, 3, 1, '#e39a7f'); r(-2, 10, 1, 1, '#c9755c'); r(2, 10, 1, 1, '#c9755c');
  const m = F.m, M = '#8c322e', G = '#ee8a84';
  if (m === 'small') { r(-2, 16, 5, 1, M); r(-4, 15, 2, 1, M); r(3, 15, 2, 1, M); r(-1, 18, 3, 1, '#e79a86'); }
  else if (m === 'laugh') { r(-6, 13, 13, 2, M); r(-5, 15, 11, 3, M); r(-3, 18, 7, 2, M); r(-3, 16, 7, 3, G); r(-1, 13, 3, 1, '#fff4ea'); }
  else if (m === 'talk') { if (tw) { r(-3, 13, 7, 5, M); r(-2, 15, 5, 2, G); } else { r(-4, 14, 9, 2, M); r(-2, 15, 5, 1, G); } }
  else if (m === 'suck') { const u = Math.sin(T * 6) > 0 ? 1 : 0; r(-3, 14, 7, 3 + u, M); r(-2, 15, 5, 2, G); r(4, 17, 2, 3 + u * 2, '#dff4ff'); }
  else if (m === 'yawn') { const u = Math.sin(T * 1.1) > .2; if (u) { r(-3, 12, 7, 8, M); r(-4, 13, 9, 6, M); r(-2, 16, 5, 3, G); } else { r(-3, 15, 7, 1, M); } }
  else if (m === 'wave') { r(-5, 16, 2, 1, M); r(-3, 15, 2, 1, M); r(-1, 16, 3, 1, M); r(2, 15, 2, 1, M); r(4, 16, 2, 1, M); r(-2, 18, 5, 1, '#e79a86'); }
  else if (m === 'o') { r(-2, 13, 5, 6, M); r(-3, 14, 7, 4, M); r(-1, 15, 3, 3, '#5a1a1c'); }
  else if (m === 'cry') { const u = tw ? 1 : 0; r(-6, 12, 13, 7 + u, M); r(-4, 11, 9, 9 + u, M); r(-3, 15, 7, 4 + u, G); r(-4, 12, 9, 1, '#fff4ea'); }
  if (F.ice) { r(-13, -18, 27, 7, '#8fc7e6'); r(-13, -18, 27, 2, '#d8f0fb'); r(-13, -12, 27, 1, '#5f9ac0'); r(12, -4, 2, 5, '#a9dcf5'); }
}

// ---- 침대와 방: 위에서 내려다본 모습
function cribCanvas(w, h, X, top) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const k = c.getContext('2d'), r = (x, y, a, b, q) => R(x, y, a, b, q, k), L = X - 97, W = 194, dot = (x, y, a, q) => { for (const [i, l] of [...'.#.|###|.#.'.split('|')].entries()) [...l].forEach((u, j) => u === '#' && r(x + j * a, y + i * a, a, a, q)); };
  r(0, 0, w, h, '#b98457'); for (let x = X % 26 - 26, i = 0; x < w; x += 26, i++) { r(x, 0, 1, h, '#8f5f3d'); r(x + 1, 0, 1, h, '#cf9c6c'); for (let y = (i * 47) % 90 - 90; y < h; y += 90) r(x, y, 26, 1, '#8f5f3d'); for (let n = 0; n < h / 26; n++) r(x + 5 + hash(i, n) * 14, n * 26 + hash(n, i) * 20, 1, 9, '#a87448'); }
  const y0 = Math.max(0, top - 26), A = L - 74, B = L + W + 74; for (let y = y0; y < h; y++) { const e = top > 26 ? Math.round(Math.max(0, 16 - (y - y0)) ** 2 * .07) : 0, u = y - y0; r(A + e, y, B - A - e * 2, 1, u < 1 ? '#5b7f77' : '#7ba39a'); if (u === 4 || u === 5) r(A + e + 6, y, B - A - e * 2 - 12, 1, '#e9dfc2'); if (u > 5) { r(A + e + 5, y, 2, 1, '#e9dfc2'); r(B - e - 7, y, 2, 1, '#e9dfc2'); } if (u > 16 && y % 6 < 3) { r(A - 3, y, 3, 1, '#e9dfc2'); r(B, y, 3, 1, '#e9dfc2'); } }   // 깔개
  for (const [x, y, q] of [[L - 40, top + 66, '#e0725a'], [L - 27, top + 72, '#ffcf4a'], [L + W + 24, top + 96, '#6fa9d6'], [L + W + 36, top + 40, '#e0725a']]) { r(x - 1, y - 1, 14, 14, '#3a2020'); r(x, y, 12, 12, q); r(x, y, 12, 2, '#ffffff66'); r(x + 4, y + 4, 4, 5, '#fff4dc'); }
  r(L - 3, top - 3, W + 6, h, '#3a2020'); r(L - 2, top - 2, W + 4, h, '#e2b27c'); r(L + 10, top + 12, W - 20, h, '#8a5a38');                          // 난간
  r(L - 2, top - 2, W + 4, 3, '#f7d6a4'); for (let y = top + 16; y < h; y += 24) for (const x of [L, L + W - 8]) { r(x, y, 8, 15, '#c99560'); r(x, y, 8, 1, '#a8713f'); r(x + 1, y + 1, 2, 14, '#f0c792'); } for (let x = L + 14; x < L + W - 14; x += 21) { r(x, top + 1, 13, 8, '#c99560'); r(x, top + 1, 13, 2, '#f0c792'); }
  const mx = L + 12, mw = W - 24; r(mx, top + 14, mw, h, '#d8ccb4'); r(mx + 2, top + 16, mw - 4, h, '#f6eedb'); r(mx + 5, top + 19, mw - 10, h, '#fdf8ea');   // 매트와 이불보
  for (let y = 0; y < (h - top) / 22; y++) for (let x = 0; x < 9; x++) { const a = mx + 10 + x * 19 + (y & 1 ? 9 : 0), b = top + 27 + y * 22; if (a > mx + mw - 12) continue; (x + y) % 3 ? dot(a, b, 1, ['#f3c6b4', '#bcd9e6', '#f4dc9a'][(x + y * 2) % 3]) : r(a + 1, b + 1, 1, 1, '#d9c7a6'); }
  return c;
}
function pillowArt() { const c = document.createElement('canvas'); c.width = 112; c.height = 66; const m = softRamp(['#a9b9c9', '#c9d6e0', '#e4ecf1', '#f8fbfc', '#ffffff']); blobs(c.getContext('2d'), 112, 66, [{ a: [26, 26], b: [86, 26], ra: 19, rb: 19, m, g: 0 }, { a: [26, 40], b: [86, 40], ra: 19, rb: 19, m, g: 0 }], px('#6f7f92')); return c; }
function blanketArt(sex) {                               // 잘 때 덮어 주는 이불
  const c = document.createElement('canvas'); c.width = 150; c.height = 220; const k = c.getContext('2d'), P = sex === 'm' ? ['#4d82b3', '#74aad3', '#a3cdea', '#fff4dc'] : ['#cc7391', '#e898b1', '#f7bfd0', '#fff4dc'];
  for (let y = 0; y < 220; y++) { const e = y < 10 ? Math.round((10 - y) ** 1.6 * .5) : 0, w = 150 - e * 2; R(e, y, w, 1, '#3a2030', k); R(e + 1, y, w - 2, 1, y < 12 ? (y < 2 ? '#3a2030' : P[3]) : P[1], k); if (y >= 12) for (let x = e + 1; x < 149 - e; x++) { const a = (x / 15 | 0) + (y - 12 >> 4); if (a & 1) R(x, y, 1, 1, P[2], k); if (x % 15 === 0 || (y - 12) % 16 === 0) R(x, y, 1, 1, P[0], k); } if (y === 12) R(e + 1, y, w - 2, 2, P[0], k); }
  return c;
}
// 엄마 손: 손끝 자리(tip)로 뻗어 온 맨팔. 왼손은 뒤집어 쓴다
const hands = {};
function momHand(kind) {
  if (hands[kind]) return hands[kind]; const c = document.createElement('canvas'); c.width = 250; c.height = 380; const m = MOMSKIN, P = [{ a: [222, 387], b: [62, 62], ra: 24, rb: 10.5, z: 0, m, g: 1 }];
  if (kind === 'pat') { P.push({ a: [58, 54], b: [49, 40], ra: 11, rb: 12, z: 3, m, g: 1 }); for (let i = 0; i < 4; i++) P.push({ a: [41 + i * 5.6, 33 - i * 1.5], b: [30 + i * 6.4, 13 - i * 2 + (i === 0 ? 4 : i === 3 ? 3 : 0)], ra: 4.3, rb: 3.4, z: 5, m, g: 3 + i, gap: .4 }); P.push({ a: [44, 50], b: [28, 40], ra: 4.8, rb: 3.6, z: 7, m, g: 9, gap: .5 }); }
  else { P.push({ a: [58, 54], b: [50, 40], ra: 11, rb: 11.5, z: 3, m, g: 1 }); for (let i = 0; i < 4; i++) P.push({ a: [57 - i * 1.5, 34 + i * 6], b: [40 - i * 1.2, 27 + i * 6.4], ra: 4.4, rb: 4, z: 13, m, g: 3 + i, gap: .4 }); P.push({ a: [52, 32], b: [47, 18], ra: 4.8, rb: 3.8, z: 9, m, g: 9, gap: .5 }); }
  blobs(c.getContext('2d'), 250, 380, P, px('#3a1a16')); return hands[kind] = { c, x: kind === 'pat' ? 36 : 42, y: kind === 'pat' ? 18 : 34 };
}
function putHand(kind, x, y, flip) { const h = momHand(kind); cx.save(); cx.translate(Math.round(x), Math.round(y)); if (flip) cx.scale(-1, 1); cx.drawImage(h.c, -h.x, -h.y); cx.restore(); }
const flat = (...a) => { const p = a.map(px); return (v, b) => p[clamp(Math.floor(v * p.length + (b - .5) * .2), 0, p.length - 1)]; };
function propArt(kind) {
  const k0 = 'p' + kind; if (hands[k0]) return hands[k0]; const c = document.createElement('canvas'), k = c.getContext('2d');
  if (kind === 'bottle') { c.width = 60; c.height = 60; const milk = flat('#b9c3cf', '#dfe6ea', '#fbf6ea', '#ffffff'), cap = flat('#2f6fa0', '#4f98c9', '#8cc8ea'), nip = flat('#b8742e', '#e0a24a', '#ffd48a'); blobs(k, 60, 60, [{ a: [24, 24], b: [46, 46], ra: 9, rb: 9.5, z: 2, m: milk, g: 1 }, { a: [18, 18], b: [21, 21], ra: 8.5, rb: 8.5, z: 5, m: cap, g: 2 }, { a: [8, 8], b: [14, 14], ra: 2.6, rb: 6, z: 3, m: nip, g: 3 }]); for (let i = 0; i < 4; i++) R(31 + i * 5, 24 + i * 5, 4, 1, '#8fa3b5', k); }
  else if (kind === 'rattle') { c.width = 40; c.height = 46; const a = flat('#a8385a', '#d9587c', '#ff8fae', '#ffd0dc'), b = flat('#d99a22', '#ffcf4a', '#ffe9a0'); blobs(k, 40, 46, [{ a: [20, 24], b: [20, 34], ra: 2.6, rb: 2.6, z: 0, m: b, g: 1 }, { a: [20, 39], b: [20, 39.1], ra: 4.6, rb: 4.6, z: 1, m: a, g: 2 }, { a: [20, 14], b: [20, 14.1], ra: 11.5, rb: 11.5, z: 3, m: (v, d, x, y) => (Math.abs(y - 14) < 3 ? b : a)(v, d), g: 3 }]); }
  else { c.width = 134; c.height = 66; const r = (x, y, w, h, q) => R(x, y, w, h, q, k); for (const d of [0, 1]) for (let i = 0; i < 64; i++) { const x = d ? 67 + i : 66 - i, y = Math.round(4 + Math.sin(i / 64 * 2.6) * -4 + i * .05); r(x, y + 1, 1, 60, '#2c1a24'); r(x, y + 2, 1, 57, i > 61 ? '#c9584a' : i % 63 < 3 ? '#d9c7a6' : '#fff8e6'); r(x, y + 58, 1, 3, '#c9584a'); } r(66, 2, 2, 62, '#cdbb9a');
    r(14, 14, 40, 26, '#a9d8ea'); r(14, 32, 40, 8, '#8fc26a'); r(24, 20, 14, 12, '#e0a03f'); r(22, 17, 5, 6, '#e0a03f'); r(35, 17, 5, 6, '#e0a03f'); r(27, 24, 2, 2, '#2c1a24'); r(33, 24, 2, 2, '#2c1a24'); r(29, 27, 4, 2, '#2c1a24'); r(44, 16, 6, 6, '#ffcf4a'); for (let i = 0; i < 3; i++) r(16, 45 + i * 4, 34 - i * 7, 1, '#8c7a6a'); for (let i = 0; i < 7; i++) r(80, 13 + i * 5, 40 - (i * 13) % 17, 1, '#8c7a6a'); r(98, 45, 10, 9, '#e0475a'); r(102, 42, 2, 4, '#4f8a3f'); }
  return hands[k0] = c;
}
function mobile(x, y, T) {                               // 노래할 때 도는 모빌
  R(x - 1, y - 30, 2, 34, '#8a5a38'); R(x - 36, y + 3, 72, 3, '#3a2020'); R(x - 35, y + 3, 70, 2, '#e2b27c');
  for (let i = 0; i < 4; i++) { const a = T * 1.1 + i * Math.PI / 2, X = Math.round(x + Math.cos(a) * 32), l = 15 + (i & 1) * 7 + Math.round(Math.sin(T * 2 + i) * 1.5), q = ['#ffcf4a', '#ff9bb5', '#9fd3c4', '#7ec4ee'][i]; R(X, y + 5, 1, l, '#fff4dc'); const Y = y + 5 + l; if (i & 1) { R(X - 5, Y, 11, 7, '#3a2020'); R(X - 4, Y + 1, 9, 5, q); R(X - 2, Y - 1, 5, 2, q); } else { R(X - 5, Y + 2, 11, 4, '#3a2020'); R(X - 2, Y - 1, 5, 10, '#3a2020'); R(X - 4, Y + 3, 9, 2, q); R(X - 1, Y, 3, 8, q); R(X - 2, Y + 2, 5, 4, q); } }
}
Object.assign(GLYPH, {
  smile: '....KKKKKK....|..KKssssssKK..|.KssssssssssK.|.KssssssssssK.|KsssKssssKsssK|KssKsKssKsKssK|KssssssssssssK|KsppssssssppsK|KsssKssssKsssK|.KsssKKKKsssK.|.KssssssssssK.|..KKssssssKK..|....KKKKKK....',
  cry: '....KKKKKK....|..KKssssssKK..|.KssssssssssK.|.KssssssssssK.|KssKKssssKKssK|KsssbssssbsssK|KsssbsKKsbsssK|KsssbKrrKbsssK|KsssbKrrKbsssK|.KssbsKKsbssK.|.KssssssssssK.|..KKssssssKK..|....KKKKKK....',
  feed: '.....KKKK.....|.....KooK.....|....KooooK....|...KBbbbbbK...|...KBbbbbbK...|...KwwwwwwK...|...KwwwKKwK...|...KwwwwwwK...|...KwwwKKwK...|...KwwwwwwK...|...KccccccK...|...KccccccK...|....KKKKKK....',
  toy: '....KKKKK.....|...KpppppK....|..KpwpppppK...|..KpppppppK...|..KgggggggK...|..KpppppppK...|...KPPPPPK....|....KKKKK.....|.....KcK......|.....KcK......|....KKcKK.....|...KpK.KpK....|....KKKKK.....',
  babble: '..KKKKKKKKKK..|.KccccccccccK.|KccccccccccccK|KccKKcKKcKKccK|KccKKcKKcKKccK|KccccccccccccK|.KccccccccccK.|..KKccKKKKKK..|...KccK.......|...KcK........|...KK.........'
});
