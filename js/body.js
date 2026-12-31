// 몸속 단면 그림: 조직, 세포, 정자. 모두 픽셀마다 색을 정해 도트로 찍는다
const px = h => { const n = hexNum(h); return (255 << 24 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0; };
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
const hash = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
const sm = t => t * t * (3 - 2 * t);
function vn(x, y) { const X = Math.floor(x), Y = Math.floor(y), u = sm(x - X), v = sm(y - Y); return lerp(lerp(hash(X, Y), hash(X + 1, Y), u), lerp(hash(X, Y + 1), hash(X + 1, Y + 1), u), v); }
const keyed = K => x => { if (x <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (x < K[i][0]) return lerp(K[i - 1][1], K[i][1], sm((x - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; };

// 구역: 이름, 시작 위치, 조직 색(어두움→밝음), 속(내강) 색, 안내
const REG = [
  { n: '질', x: 0, v: 60, wall: ['#2b0d14', '#521a24', '#842f37', '#b84a4c', '#dc6f68', '#f0948a', '#f9bcae', '#ffe0d0'], in: ['#260a0c', '#3a1012', '#4f191a', '#652423', '#7b322f'], say: '질: 산성 방울을 피하세요' },
  { n: '자궁경부', x: 1000, v: 56, wall: ['#300d12', '#5e1d21', '#943134', '#c65350', '#e47a70', '#f4a292', '#fbc5b5', '#ffe6d8'], in: ['#290b0c', '#401213', '#591d1d', '#712a28', '#883c37'], say: '자궁경부: 끈끈한 점액 사이로 통과하세요' },
  { n: '자궁', x: 1760, v: 62, wall: ['#2c0a0c', '#57141a', '#8b2126', '#bf3a35', '#e05c4a', '#f08668', '#f9b391', '#ffe0c2'], in: ['#26080a', '#3c0e11', '#54161a', '#6d2224', '#853130'], say: '자궁: 백혈구가 쫓아옵니다' },
  { n: '나팔관', x: 2900, v: 60, wall: ['#331212', '#5f2420', '#944034', '#c5624d', '#e48a6c', '#f3ae8c', '#fbd0b2', '#fff0dc'], in: ['#2a0e0e', '#411815', '#5a251e', '#743529', '#8d4737'], say: '나팔관: 섬모 물살에 밀리지 마세요' },
  { n: '난자', x: 3960, v: 46, wall: ['#331416', '#622a28', '#99493f', '#cb6f58', '#ea9a78', '#f7bf9b', '#fddcc0', '#fff4e4'], in: ['#2c1011', '#451b1a', '#5f2a25', '#7a3c32', '#955142'], say: '난자가 보입니다' }];
for (const r of REG) { r.wp = r.wall.map(px); r.ip = r.in.map(px); }
const END = 4290, regAt = x => { let i = 0; while (i < 4 && x >= REG[i + 1].x) i++; return i; };
const wide = keyed([[0, 80], [880, 78], [1080, 48], [1650, 46], [1880, 102], [2740, 100], [2980, 49], [3860, 47], [4080, 112], [4800, 112]]);
const amp = keyed([[0, 7], [1000, 9], [1700, 5], [2800, 8], [3060, 34], [3780, 32], [4040, 0], [4800, 0]]);
const fold = keyed([[0, 7], [1000, 5], [1760, 5], [2900, 5], [4000, 7]]);
const PX0 = -320, PN = 5400, TOP = new Float32Array(PN), BOT = new Float32Array(PN), MID = new Float32Array(PN);
for (let i = 0; i < PN; i++) {
  const x = i + PX0, c = amp(x) * Math.sin(x / 74), w = wide(x), f = fold(x), b = (s, o) => f * (Math.abs(Math.sin(x / s + o)) ** .7 + .5 * Math.abs(Math.sin(x / (s * .43) + o * 2)));
  MID[i] = c; TOP[i] = c - w + b(17, .4) * .8; BOT[i] = c + w - b(19, 1.7) * .8;
}
const at = (A, x) => A[clamp(Math.round(x) - PX0, 0, PN - 1)];

const CW = 160, CH = 620, near = new Map(), far = new Map();
const blendReg = (x, dx, dy) => { let i = regAt(x); const nx = i < 4 ? REG[i + 1].x - x : 999; if (nx < 90 && 1 - nx / 90 > BAY[(dy & 3) * 4 + (dx & 3)]) i++; return REG[i]; };
function wallChunk(n) {                                 // 앞쪽 조직
  const c = document.createElement('canvas'); c.width = CW; c.height = CH; const q = c.getContext('2d'), im = q.createImageData(CW, CH), D = new Uint32Array(im.data.buffer), line = px('#21080c');
  for (let i = 0; i < CW; i++) {
    const x = n * CW + i, t = at(TOP, x), b = at(BOT, x), st = (at(TOP, x + 2) - at(TOP, x - 2)) / 4, sb = (at(BOT, x + 2) - at(BOT, x - 2)) / 4, ct = 1 / Math.hypot(1, st), cb = 1 / Math.hypot(1, sb);
    for (let j = 0; j < CH; j++) {
      const y = j - CH / 2, up = y < (t + b) / 2, d = up ? (t - y) * ct : (y - b) * cb, by = BAY[(j & 3) * 4 + (i & 3)], k = j * CW + i;
      if (d < 0) { if (d > -14 && 1 + d / 14 > by * 1.5 + .1) D[k] = 0x8c08061c; continue; }        // 벽 그림자
      const g = blendReg(x, i, j).wp; let v;
      if (d < 1.3) { D[k] = line; continue; }
      const sl = up ? st : -sb;
      if (d < 3.2) v = up ? 6 : 7.2;
      else if (d < 19) {                                // 상피: 세포가 한 줄로 선다
        const s = x + (up ? st : sb) * (d - 10) * .9, cell = 9, sw = s + 3 * Math.sin(s / 13) + 2 * Math.sin(s / 5.3 + 1), id = Math.floor(sw / cell), f = sw / cell - id, h = hash(id, up ? 3 : 7), nu = Math.hypot((f - .5) * cell / 1.7, (d - 10 - h * 3) / 2.7);
        v = (up ? 4.7 : 5.5) + h * .8 - (d - 3) * .05 + sl * .8; if (f * cell < 1 || d > 18) v -= 1.7; if (nu < 1) v = nu < .45 ? 1.7 : 2.5;
      } else if (d < 46) {                              // 고유층: 얼룩과 실핏줄
        const a = vn(x / 7, y / 7), e = vn(x / 23 + 9, y / 15); v = 3.9 - (d - 19) * .035 + (a - .5) * 1.7 + (e - .5) * 1.5;
        const r = Math.abs(vn(x / 26 + 40, y / 13 + (up ? 0 : 50)) - .5); if (r < .022) v = 1.6; else if (r < .04) v += .8;
      } else {                                          // 근육층: 물결치는 결
        const e = Math.abs(y - at(MID, x)) - wide(x), w = Math.sin((e + 9 * vn(x / 42, y / 30) + 3 * Math.sin(x / 33)) / 3.1); v = 3 + w * .85 - (d - 46) * .017 + (vn(x / 13, y / 3) - .5) * .9;
      }
      D[k] = g[clamp(Math.floor(v + by - .5), 0, 7)];
    }
  }
  q.putImageData(im, 0, 0); return c;
}
function farChunk(n) {                                  // 뒤쪽: 먼 주름이 절반 속도로 흐른다
  const c = document.createElement('canvas'); c.width = CW; c.height = CH; const q = c.getContext('2d'), im = q.createImageData(CW, CH), D = new Uint32Array(im.data.buffer);
  for (let i = 0; i < CW; i++) {
    const x = n * CW + i, X = x * 2 - V.w * .55, w = wide(X), m = 26 * Math.sin(x / 61) + 9 * Math.sin(x / 23 + 2);
    for (let j = 0; j < CH; j++) {
      const y = j - CH / 2, by = BAY[(j & 3) * 4 + (i & 3)], g = blendReg(X, i, j).ip, e = Math.abs(y - m * .4) / w;
      let v = 3.5 - e * 2.1 + (vn(x / 34, y / 20) - .5) * 1.5;
      const r = Math.abs(y) - w * .62 - m * .35 * Math.sign(y) - 8 * Math.abs(Math.sin(x / 21 + (y < 0 ? 0 : 1.4))); if (r > 0) { v = 1.6 + .9 * Math.sin(r / 4 + vn(x / 20, y / 20) * 5) * (r < 40 ? 1 : .5); if (r < 2) v = 4; }
      D[j * CW + i] = g[clamp(Math.floor(v + by - .5), 0, 4)];
    }
  }
  q.putImageData(im, 0, 0); return c;
}
function chunk(M, make, n, budget) { let c = M.get(n); if (!c && budget.n-- > 0) { M.set(n, c = make(n)); if (M.size > 22) { const f = M.keys().next().value; M.delete(f); } } return c; }

// 픽셀 함수로 그림을 만들고 어두운 외곽선을 두른다
function shade(w, h, fn, line = '#1c0a0e') {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'), im = q.createImageData(w, h), D = new Uint32Array(im.data.buffer), l = line && px(line), on = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = fn(x, y, BAY[(y & 3) * 4 + (x & 3)]); if (v) { D[y * w + x] = v; on[y * w + x] = 1; } }
  if (l) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = y * w + x; if (!on[k] && ((x && on[k - 1]) || (x < w - 1 && on[k + 1]) || (y && on[k - w]) || (y < h - 1 && on[k + w]))) D[k] = l; }
  q.putImageData(im, 0, 0); return c;
}
const ramp = a => { const p = a.map(px); return (v, b) => p[clamp(Math.floor(v * p.length + (b - .5) * .55), 0, p.length - 1)]; };

// 정자 머리: 기울기별로 따로 찍어 도트가 뭉개지지 않는다
const HEADS = {}, CAP = { m: ['#1f4a73', '#3f7fb5', '#79b7e0', '#c3e6f7'], f: ['#7d2a4c', '#c9527a', '#f08fa8', '#ffd0d6'], x: ['#6b4a50', '#94706f', '#b8958f', '#d6bbb0'] };
const TILT = 9, tiltOf = a => clamp(Math.round((a / .7 + 1) / 2 * (TILT - 1)), 0, TILT - 1);
function spermHead(kind, tilt, mood) {
  const key = kind + tilt + mood; if (HEADS[key]) return HEADS[key];
  const big = kind !== 'x', a = (tilt / (TILT - 1) * 2 - 1) * .7, ca = Math.cos(a), sa = Math.sin(a), S = big ? 34 : 18, L = big ? 11.5 : 5.5, Hh = big ? 8.6 : 3.8;
  const body = ramp(big ? ['#a3776c', '#d3b0a4', '#f2e0d4', '#fff8ec', '#ffffff'] : ['#7a5a5c', '#a58283', '#c9a9a4', '#e3cdc4']), cap = ramp(CAP[kind]);
  const c = shade(S, S, (x, y, b) => {
    const X = x + .5 - S / 2, Y = y + .5 - S / 2, u = X * ca + Y * sa, v = -X * sa + Y * ca, h = Hh * (u > 0 ? 1 - .13 * (u / L) ** 2 : 1 - .1 * (u / L) ** 2), r = (u / L) ** 2 + (v / h) ** 2;
    if (r > 1) return 0; const li = .68 - v / h * .34 - u / L * .06 - r * .16;
    return u > L * .42 + v * v * .03 ? cap(li, b) : body(li, b);
  });
  if (big) {                                            // 눈과 볼
    const q = c.getContext('2d'), P = (u, v, w, h, col) => { q.fillStyle = col; q.fillRect(Math.round(S / 2 + u * ca - v * sa - w / 2), Math.round(S / 2 + u * sa + v * ca - h / 2), w, h); };
    for (const [u, v] of [[-4.6, -.8], [1.6, -.8]]) if (mood === 'hurt') { P(u, v - 1, 3, 1, '#2a1626'); P(u, v + 1, 3, 1, '#2a1626'); P(u, v, 1, 1, '#2a1626'); } else { P(u, v, 3, 5, '#2a1626'); P(u + .4, v - 1.2, 1, 2, '#ffffff'); P(u, v + 1.7, 1, 1, '#8a5a50'); }
    P(-7.6, 2.6, 2, 1, '#f4a5a5'); P(4, 2.8, 2, 1, '#f4a5a5'); P(-1.5, 2.6, 3, 1, '#8f3440');
  }
  return HEADS[key] = c;
}
function drawTail(pts, big, col) {                       // pts: 화면 좌표, 머리 쪽부터
  const n = pts.length; if (big) for (let i = 0; i < n; i++) { const w = i < n * .3 ? 5 : i < n * .7 ? 4 : 3; R(pts[i][0] - w / 2, pts[i][1] - w / 2, w, w, '#1c0a0e'); }
  for (let i = 0; i < n; i++) { const w = big ? (i < n * .3 ? 3 : i < n * .7 ? 2 : 1) : 1; R(pts[i][0] - w / 2, pts[i][1] - w / 2, w, w, big && i % 7 < 2 ? '#e2c9bb' : col); }
}

// 장애물과 난자
const ART = {};
function makeArt() {
  if (ART.acid) return;
  const ac = ramp(['#2f5a22', '#5c9430', '#96c93d', '#cdea62', '#f6ffc4']);
  ART.acid = [8, 10, 12].map(r => [0, 1, 2, 3].map(f => shade(r * 2 + 8, r * 2 + 8, (x, y, b) => {
    const X = x + .5 - r - 4, Y = y + .5 - r - 4, an = Math.atan2(Y, X), R1 = r + .55 * Math.sin(an * 4 + f * 1.57), d = Math.hypot(X, Y) / R1; if (d > 1) return 0;
    if (Math.hypot(X + r * .38, Y + r * .4) < r * .2) return px('#ffffff'); for (const [a, c, s] of [[.35, .3, .2], [-.25, .45, .13], [.4, -.25, .12]]) { const e = Math.hypot(X - a * r, Y - c * r) / (s * r); if (e < 1) return e > .55 ? px('#5c9430') : px('#e6f98a'); }
    return ac(.72 - (X + Y) / r * .2 - (d > .8 ? .22 : 0), b);
  })));
  const wb = ramp(['#8f8fab', '#bcbcd0', '#dfe0ea', '#f5f6fa', '#ffffff']), nc = ramp(['#27386e', '#3c5699', '#5f7fc2', '#8facdf']);
  ART.wbc = [0, 1, 2, 3].map(f => shade(46, 46, (x, y, b) => {
    const X = x + .5 - 23, Y = y + .5 - 23, an = Math.atan2(Y, X), r = 17.5 + 1.7 * Math.sin(an * 7 + f * 1.57) + .8 * Math.sin(an * 4 - f * 1.57), d = Math.hypot(X, Y); if (d > r) return 0;
    const U = X + 5, ax = Math.abs(U);
    if (ax > 2 && ax < 7 && Math.abs(Y + 9.2 - (ax - 2) * -.55 - 1.6) < .95) return px('#2a1626');
    if (Y > -5 && Y < 1 && Math.abs(ax - 4) < 1.6) return Y < -3 && X > (U > 0 ? -1.6 : -9.6) && X < (U > 0 ? 0 : -8) ? px('#ffffff') : px('#2a1626');
    if (ax < 3.2 && Math.abs(Y - 4.4 - (ax > 1.6 ? .9 : 0)) < .6) return px('#8f3440');
    let m = 9; for (const [a, c, s] of [[7.5, -8, 4.6], [10.5, .5, 4.4], [6.5, 8.5, 5]]) m = Math.min(m, Math.hypot(X - a, Y - c) / s); if (m < 1) return nc(.86 - m * .4 - (X + Y) * .012, b);
    if (hash(x, y + 60) > .955) return px('#b9bfd6'); return wb(.76 - (X + Y) / r * .22 - (d / r > .84 ? .2 : 0), b);
  }));
  const gl = ramp(['#a55a1c', '#e79a2b', '#ffcf4a', '#ffedA0', '#ffffff']);
  ART.sugar = shade(17, 17, (x, y, b) => { const X = Math.abs(x - 8), Y = Math.abs(y - 8); return Math.max(Y * .5 + X * .87, Y) > 6.4 ? 0 : (x - 5) ** 2 + (y - 5) ** 2 < 3 ? px('#ffffff') : gl(.72 - (x + y - 16) * .04, b); });
}
function mucus(h, down, seed) {                         // 점액 기둥
  const m = ramp(['#86a09c', '#b4cbc3', '#dbe9de', '#f4faf0', '#ffffff']), W = 24;
  return shade(W, h, (x, y, b) => {
    const e = down ? h - 1 - y : y, X = x + .5 - W / 2, half = 7.5 + 1.6 * Math.sin(y / 9 + seed) + clamp((e - h + 16) / 5, 0, 3), cap = e < 9 ? Math.sqrt(Math.max(0, 1 - ((9 - e) / 9) ** 2)) : 1;
    if (Math.abs(X) > half * cap - .5) return 0; if (Math.abs(X + 3) < 1 && e > 6 && Math.sin(y / 11 + seed) > -.4) return px('#ffffff');
    return m(.62 - X / half * .3 + (vn(x / 2.2 + seed * 9, y / 16) - .5) * .7, b);
  }, '#3a2a2c');
}
const EGG = {};
function egg(cells, s) {                                // cells 1, 2, 4  /  s: 갈라진 정도 0~1
  const key = cells + '_' + s; if (EGG[key]) return EGG[key]; const S = 170, c = S / 2, Ry = 56, y0 = ramp(['#6e2f3c', '#b0554a', '#e28d52', '#f8bd63', '#ffe08f', '#fff6d2']), z = ramp(['#c08a86', '#e6bdb2', '#f8e0d4', '#fff8f0']);
  const o = cells === 1 ? [[0, 0, Ry]] : cells === 2 ? [[-26 * s, 0, Ry - 18 * s], [26 * s, 0, Ry - 18 * s]] : [[-22, -22, 31], [22, -22, 31], [-22, 22, 31], [22, 22, 31]].map(([a, b, r]) => [a * (cells === 4 ? .55 + .45 * s : 1) - (a < 0 ? 1 : -1) * 4 * (1 - s), b * s, r + 7 * (1 - s)]);
  return EGG[key] = shade(S, S, (x, y, b) => {
    const X = x + .5 - c, Y = y + .5 - c, d = Math.hypot(X, Y); if (d > 74) return 0;
    if (d > 64) return z(.5 - (X + Y) / 74 * .3 + (d > 72 || d < 65.3 ? .22 : 0) + (vn(x / 3, y / 3) - .5) * .25, b);
    let best = 9, w = null; for (const k of o) { const e = Math.hypot(X - k[0], Y - k[1]) / k[2]; if (e < best) { best = e; w = k; } }
    if (best > 1) return px(best < 1.03 ? '#5a2620' : '#a65a4c'); if (best > .965) return px('#6e2f3c');
    const u = (X - w[0]) / w[2], v = (Y - w[1]) / w[2], nr = Math.hypot(u - .1, v + .02) / .3; let li = .74 - (u + v) * .27 - (best > .82 ? .12 : 0) + (vn(x / 5, y / 5) - .5) * .28 + (hash(x >> 1, y >> 1) > .93 ? -.14 : 0);
    if (nr < 1) li = nr > .88 ? .28 : .56 - (u + v) * .22 + (Math.hypot(u - .15, v + .06) < .08 ? -.3 : 0); return y0(li, b);
  });
}
const crown = [];                                       // 난자를 둘러싼 세포들
function makeCrown() {
  if (crown.length) return; const g = [['#8a4a5e', '#c97f80', '#f0b39b', '#ffe0c0'], ['#8c3f4c', '#c56f74', '#eda59c', '#ffdccb']].map(ramp);
  const cell = (r, k) => shade(r * 2 + 4, r * 2 + 4, (x, y, b) => { const X = x + .5 - r - 2, Y = y + .5 - r - 2, d = Math.hypot(X, Y) / r; return d > 1 ? 0 : Math.hypot(X - 1, Y - 1) < r * .34 ? px('#7a2f35') : g[k](.7 - (X + Y) / r * .24, b); });
  const im = [cell(7, 0), cell(8, 1), cell(6, 1), cell(6, 0)];
  for (let ring = 0; ring < 2; ring++) for (let i = 0, n = 34 + ring * 7; i < n; i++) { const a = i / n * 6.283 + ring * .09, gap = Math.abs(Math.atan2(Math.sin(a - Math.PI), Math.cos(a - Math.PI))); if (gap > .34 + ring * .12) crown.push([a, 81 + ring * 13 + hash(i, ring) * 4, im[(i * 7 + ring) % 4], hash(i, 9) * 6]); }
}
