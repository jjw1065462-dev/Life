// 영아 단계 그림: 받은 그림을 구운 시트(img/infant-*.png, js/infant-map.js)에서 몸과 표정을 골라 붙인다. 침대와 엄마 손은 여기서 그린다
const IW = 250, IH = 216, NX = 125, NY = 88;             // 아기 캔버스와 턱의 자리
const ISIZE = [50, 54, 58, 61, 66, 71];                  // 귀까지 잰 머리 너비. 앞 셋은 보통 아기, 뒤 셋은 우량아
const MOMSKIN = softRamp(['#a8604e', '#cc8a72', '#e8a995', '#f6c9ae', '#ffe0c4', '#fff0e0']);
const FACES = { calm: 'calm', happy: 'happy', hungry: 'hungry', sleepy: 'sleepy', wet: 'upset', bored: 'upset', yuck: 'upset', scared: 'scared', cry: 'cry', sick: 'sick', sleep: 'closed', feed: 'closed', babble: 'talk' };   // 기분마다 쓰는 표정
const OWNFACE = { wrap: 1, tummy: 1, crawl: 1, stand: 1, walk: 1, mouth: 1 };                  // 얼굴이 그림에 이미 있는 자세
const isize = (g, big) => (g < .22 ? 0 : g < .6 ? 1 : 2) + (big ? 3 : 0);
// o: { sex, i: 크기 번호, pose, face, t, blink }
function drawInfant(c, o) {
  const q = c.getContext('2d'), M = IMAP[o.sex], im = IMG['infant-' + o.sex], T = o.t, w = (f, a) => calmMotion ? 0 : Math.round(Math.sin(T * f) * a), two = f => calmMotion ? 0 : Math.sin(T * f) > 0 ? 1 : 0, p = o.pose, put = (n, x, y) => { const b = M[n + '.' + o.i]; q.drawImage(im, b[0], b[1], b[2], b[3], x - b[4], y - b[5], b[2], b[3]); };
  q.clearRect(0, 0, IW, IH); const k = ISIZE[o.i], dx = p === 'cry' || o.face === 'cry' ? w(19, 1) : p === 'crawl' ? w(3.4, 2) : p === 'walk' ? w(4, 1.4) : 0, dy = p === 'up' ? w(9, 1) : p === 'mouth' ? w(7, 1) : p === 'walk' || p === 'stand' ? -Math.abs(w(4, 1.4)) : p === 'tummy' || p === 'crawl' ? w(2.6, 1) : 0, x = NX + dx + (p === 'wrap' ? Math.round(k * .42) : 0), y = NY + dy, n = p === 'base' ? 'base' + two(3.1) : p === 'up' ? 'up' + two(9) : p === 'toy' ? 'toy' + two(13) : p === 'cry' ? 'cry' + two(11) : p;
  put(n, x, y); if (!OWNFACE[p]) put('h_' + (o.blink && (o.face === 'calm' || o.face === 'babble') ? 'blink' : o.face === 'babble' && two(8) ? 'calm' : FACES[o.face]), x, y); o.k = k; o.at = [x, y - Math.round(k * (p === 'wrap' ? .5 : .52))]; return o;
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
