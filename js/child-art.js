// 어린이 단계 그림: 공부방, 동네, 초등학교, 공원, 체육관. 바닥은 GR, 물건의 자리는 s-child.js의 CACT와 맞춘다
const CD = 970, CT = 1730, CS = 2850, CP = 3570, CWORLD = 4240;   // 현관문, 학교 앞, 공원 앞, 체육관 앞, 끝
let KBIG = 0, KU = 1, KFAT = 0;                          // 어린이 그림을 쓰는지, 키 단계(0~1), 통통한지
const BARH = 98;                                         // 철봉을 잡은 손끝의 높이
const CPOSE = {                                          // 동작마다 [그림, 들리는 높이]
  stand: [['st', 0]], walk: [['w1', 0], ['w2', 1], ['w3', 0], ['w2', 1]], run: [['r1', 2], ['w2', 0], ['r2', 2], ['w2', 0]], tired: [['tired', 0]], wave: [['wave', 0], ['wave', 1]], hand: [['hand', 0], ['hand', 1]], cheer: [['wave', 0], ['wave', 2]],
  sit: [['book', 0]], write: [['block', 0]], draw: [['draw', 0]], squat: [['block', 0]], fall: [['block', 0]], chair: [['eat', 0]], desk: [['chair', 0]], seat: [['seat', 0]], dine: [['dine', 0]], ride: [['seat', 0]], hold: [['reach', 0]], sing: [['reach', 0], ['reach', 1]],
  kick: [['reach', 0], ['kick', 0], ['kick', 0], ['reach', 0]], tkd: [['reach', 0], ['tkd', 1], ['tkd', 0], ['reach', 0]], hang: [['hang', 0]], swim: [['kick', 0], ['reach', 0]] };
function sign(r, k, x, y, w, t, c, tc = '#fff8e6', h = 20) { box(r, x, y, w, h, c, '#ffffff55', '#00000033'); ptext(t, x + w / 2, y + h - 5, tc, { align: 'center', k, line: tc === '#fff8e6' ? '#2b2147' : null }); }
function cloudArt(r, L) { for (const [x, y, q] of L) for (const [a, b, l] of [[0, 0, 46], [8, -6, 28], [-8, 5, 60]]) r(x + a * q, y + b * q, l * q, 6 * q, '#ffffffcc'); }
function hillArt(r, w, s, off = 0) { for (let x = 0; x < w; x++) { const X = x + off, y = GR - 58 - 18 * Math.sin(X / 81) - 7 * Math.sin(X / 29); r(x, y, 1, GR - y, s === 3 ? '#d4dee8' : ['#a9c48a', '#7fb06a', '#c4a062'][s]); r(x, y, 1, 2, '#ffffff55'); } }
// 공원 뒤의 먼 산. 학교 쪽에서는 낮게 시작하고 체육관 뒤까지 이어진다
function farArt(r, w, s, off) { for (let x = 0; x < w; x++) { const X = x + off, q = Math.min(1, X / 110), y = GR - 40 - (q * q * (3 - 2 * q)) * (56 + 26 * Math.sin(X / 96 + 1) + 9 * Math.sin(X / 31)); r(x, y, 1, GR - y, s === 3 ? '#c4d0de' : ['#93b48a', '#6f9f78', '#b08a64'][s]); r(x, y, 1, 2, '#ffffff44'); } }
function paveArt(r, w, S, snow, off = 0) {               // 잔디 띠와 보도
  r(0, GR, w, WH - GR, S.land); r(0, GR, w, 2, snow ? '#ffffff' : '#ffffff66'); r(0, GR + 10, w, WH, '#c9b79a'); r(0, GR + 10, w, 2, '#e8dabf'); r(0, GR + 12, w, 1, '#9c8a6e');
  for (let y = GR + 12, n = 0; y < WH; y += 14, n++) { r(0, y + 13, w, 1, '#ab987a'); for (let x = ((n % 2) * 18 - off % 36 + 72) % 36; x < w; x += 36) r(x, y, 1, 14, '#ab987a'); }
}
function townRow(r, w, s) { for (let i = 0; i * 66 < w; i++) { const x = i * 66 + hash(i, 21) * 14, h = 40 + hash(i, 25) * 46; box(r, x, GR - 26 - h, 54, h + 20, ['#cfd8c4', '#e8cfae', '#d9b7a0', '#d5cfe0'][i % 4], '#ffffff55'); r(x - 3, GR - 32 - h, 60, 7, ink); r(x - 2, GR - 31 - h, 58, 5, ['#6f8fae', '#b5604f', '#8f7a5a'][i % 3]); for (let a = 0; a < 3; a++) for (let b = 0; b < h / 20 - 1; b++) r(x + 7 + a * 15, GR - 18 - h + b * 18, 9, 9, hash(i * 5 + a, b + 9) > .7 ? '#ffe59a' : '#8fb7cf'); } }

// 집에 이어 붙인 공부방: 820~970
const DESKH = [30, 34, 40];
FURN.desk = function (r, X, Y, T, g) {                   // 책상은 앞판이 있어 앉은 다리를 가린다
  const w = g === 1 ? ['#c98f5e', '#e8b98a', '#a8713f'] : g === 2 ? ['#f3e6cc', '#ffffff', '#d2bf9a'] : ['#5a4a72', '#8a78a8', '#3f3354'], H = 30;
  if (g === 2) { box(r, X + 2, Y - 62, 60, 12, w[0], w[1]); books(r, X + 5, Y - 61, 34, 10, 5, 0); r(X + 2, Y - 50, 4, 20, w[2]); r(X + 58, Y - 50, 4, 20, w[2]); }
  if (g === 3) { box(r, X + 10, Y - 62, 40, 26, '#2f2838', '#4a4060'); r(X + 13, Y - 59, 34, 19, '#7ec4ee'); r(X + 13, Y - 47, 34, 7, '#8fc26a'); r(X + 33, Y - 57, 6, 6, '#ffcf4a'); r(X + 26, Y - 36, 8, 5, ink); r(X + 27, Y - 36, 6, 5, '#8a78a8'); box(r, X + 54, Y - 46, 8, 15, '#3f3354', '#8a78a8'); r(X + 56, Y - 43, 3, 2, '#7fd6a2'); }
  box(r, X, Y - H, 64, 5, w[0], w[1]); box(r, X + 3, Y - H + 6, 58, H - 6, w[2]); r(X + 5, Y - H + 8, 54, 9, w[0]); r(X + 29, Y - H + 11, 7, 2, g === 3 ? GOLD[1] : ink); r(X + 5, Y - H + 19, 54, 9, w[0]); r(X + 29, Y - H + 22, 7, 2, g === 3 ? GOLD[1] : ink);
  if (g < 3) { r(X + 5, Y - H - 12, 2, 12, '#e0475a'); for (let i = 0; i < 6; i++) r(X + 3 + i, Y - H - 17 + i, 10 - i, 1, i ? '#f58a80' : ink); }
  box(r, X + 34, Y - H - 3, 16, 2, '#ffffff'); r(X + 36, Y - H - 3, 8, 1, '#8c7a6a');
};
BUY.desk = { n: '책상', g: ['작은 책상', '책꽂이 책상', '컴퓨터 책상'], c: [0, 400, 2400], e: '숙제로 배우는 양' }; WAREX.desk = [877, 74]; WAREH.desk = [56, 70, 72];
const ROOFX = 50;                                       // 본채 지붕의 비탈을 덮는 너비
function studyArt(s, own, boy) {
  const w = CD - 820 + 12, c = document.createElement('canvas'); c.width = w + ROOFX; c.height = WH; const k = c.getContext('2d'), S = SEASON[s], T = GR - 142, E = CD - 820, q0 = document.createElement('canvas'); q0.width = w; q0.height = WH; skyArt(q0.getContext('2d'), w, WH, S); k.drawImage(q0, ROOFX, 0); k.translate(ROOFX, 0); const r = (x, y, a, b, q) => R(x, y, a, b, q, k); r(E, GR, 14, 80, S.land);
  for (let y = 0; y < 46; y++) { const e = Math.round((45 - y) * .9); r(-ROOFX, T - 52 + y, E + ROOFX + 8 - e, 1, ink); r(-ROOFX, T - 52 + y, E + ROOFX + 6 - e, 1, y === 0 ? ink : y % 9 === 8 ? '#8f3f3a' : y % 9 === 0 ? '#e58b72' : '#c8604f'); if (y % 9 < 8) for (let x = -ROOFX + (Math.floor(y / 9) % 2) * 9; x < E - e; x += 18) r(x, T - 52 + y, 1, 1, '#a44a43'); } r(0, T - 7, E + 8, 7, ink); r(0, T - 6, E + 6, 5, '#f3e6cc'); r(0, T - 2, E + 6, 1, '#c9b48f');
  const a = boy ? ['#cfe0c4', '#c3d7b6'] : ['#e6d5ea', '#dccae2']; r(0, T, E, GR - T, a[0]); for (let x = 4; x < E; x += 14) r(x, T, 5, GR - T, a[1]); r(0, T, E, 4, '#00000018'); r(0, GR - 12, E, 12, '#f3e6cc'); r(0, GR - 12, E, 1, '#ffffff'); r(0, GR - 2, E, 2, '#c9b48f'); plank(r, 0, E + 2, '#c08d5e', '#dcae7e', '#956540');
  r(-4, T, 8, 46, ink); r(0, T, 3, 45, '#f3e6cc'); r(0, T + 44, 5, 3, ink); r(0, T + 44, 4, 2, '#ffffff');
  windowArt(r, 90, T + 26, 44, 42, S, boy ? ['#6fa06a', '#9cc790'] : ['#a889c4', '#cbb4e0']);
  box(r, 22, T + 24, 42, 30, '#fff8e6'); r(24, T + 26, 38, 26, '#a6d2ea'); for (const [x, y, z, h] of [[27, 30, 9, 6], [30, 36, 5, 8], [40, 29, 11, 8], [44, 37, 4, 7], [53, 34, 7, 6]]) r(x, T + y, z, h, '#8fc26a');   // 세계 지도
  FURN.desk(r, 25, GR, T, G_(own, 'desk')); box(r, 106, GR - 44, 34, 44, '#a8713f', '#cf9a66'); for (let n = 0; n < 2; n++) { r(109, GR - 40 + n * 20, 28, 16, '#6b4028'); books(r, 110, GR - 40 + n * 20, 27, 16, n + 31, .05); } r(116, GR - 55, 13, 10, ink); r(117, GR - 54, 11, 8, '#5f9fc9'); r(119, GR - 52, 5, 3, '#8fc26a'); r(121, GR - 46, 4, 2, GOLD[1]);
  r(E, T, 6, 2, ink); return c;
}

// 동네: 버스 정류장, 문구점, 분식집, 도서관
const RED = ['#e0475a', '#fff4dc'];
function awning(r, x, y, w, c) { for (let i = 0; i < w; i++) { const n = Math.floor(i / 8) % 2; r(x + i, y, 1, 13 + (i % 8 === 0 || i % 8 === 7 ? 0 : 2), c[n]); } r(x - 1, y - 2, w + 2, 2, ink); for (let i = 0; i < w; i += 8) r(x + i, y + 13 + 2, 8, 1, ink); r(x - 1, y, 1, 14, ink); r(x + w, y, 1, 14, ink); }
function busStop(r, k, x) { r(x, GR - 74, 4, 74, ink); r(x + 1, GR - 74, 2, 74, '#8fa3b5'); box(r, x - 10, GR - 92, 24, 20, '#4f98c9', '#a6d2ea'); ptext('버스', x + 2, GR - 77, '#ffffff', { align: 'center', k, line: null }); box(r, x + 12, GR - 14, 34, 4, '#c98f5e', '#e8b98a'); r(x + 16, GR - 10, 3, 10, ink); r(x + 38, GR - 10, 3, 10, ink); }
function townArt(s) {
  const w = CT - CD, c = document.createElement('canvas'); c.width = w; c.height = WH; const k = c.getContext('2d'), r = (x, y, a, b, q) => R(x, y, a, b, q, k), S = SEASON[s], snow = s === 3; skyArt(k, w, WH, S); cloudArt(r, [[70, 60, 1], [310, 90, .8], [560, 54, 1.1]]); hillArt(r, w, s); townRow(r, w, s); paveArt(r, w, S, snow);
  box(r, 18, GR - 34, 18, 14, '#d9484a', '#f58a80'); r(25, GR - 20, 4, 20, ink); r(26, GR - 20, 2, 20, '#8a5a40'); busStop(r, k, 64);
  const shop = (x, z, h, wall, hi, name, sc, aw) => { box(r, x, GR - h, z, h, wall, hi); for (let y = GR - h + 8; y < GR; y += 8) for (let i = x + (y / 8 & 1) * 8; i < x + z - 8; i += 16) r(i, y, 9, 1, '#00000014'); sign(r, k, x + 8, GR - h + 7, z - 16, name, sc); awning(r, x - 4, GR - 78, z + 8, aw); };
  // 문구점: 진열창의 장난감과 뽑기 기계
  shop(140, 132, 122, '#f0dcae', '#fff4dc', '문구점', '#3f7fa8', ['#4f98c9', '#fff4dc']); box(r, 148, GR - 58, 66, 38, '#bfe3ee', '#e8f8fc'); for (const [x, y, z, h, q] of [[152, -34, 10, 14, '#e0475a'], [164, -40, 8, 20, '#ffcf4a'], [175, -32, 12, 12, '#5fae6a'], [190, -42, 7, 22, '#b79cf0'], [200, -34, 11, 14, '#ff9bb5']]) box(r, x, GR + y, z, h, q, '#ffffff66'); r(150, GR - 56, 3, 30, '#ffffff99'); box(r, 146, GR - 20, 70, 20, '#c98f5e', '#e8b98a');
  box(r, 222, GR - 60, 26, 60, '#8a5a38', '#ab7753'); box(r, 226, GR - 55, 18, 28, '#bfe3ee', '#e8f8fc'); r(242, GR - 24, 2, 4, GOLD[1]); for (const [x, q] of [[250, '#e0475a'], [262, '#ffb14a']]) { box(r, x, GR - 34, 10, 34, q, '#ffffff66'); r(x + 1, GR - 31, 8, 11, '#e8f8fc'); for (let i = 0; i < 5; i++) r(x + 2 + i % 3 * 2, GR - 28 + (i >> 1) * 3, 2, 2, ['#5fae6a', '#4f98c9', '#ffcf4a', '#ff9bb5', '#b79cf0'][i]); r(x + 3, GR - 13, 4, 4, ink); }
  // 분식집: 떡볶이 철판과 어묵 솥
  shop(304, 128, 116, '#ffd9a0', '#fff0cc', '분식', '#c9483f', ['#ff8c5a', '#fff4dc']); r(312, GR - 60, 112, 34, '#7a4a35'); r(312, GR - 60, 112, 3, '#4a2d22'); for (let i = 0; i < 3; i++) { box(r, 318 + i * 22, GR - 56, 16, 9, '#fff8e6'); r(320 + i * 22, GR - 53, 12, 1, '#8c7a6a'); r(320 + i * 22, GR - 51, 8, 1, '#e0475a'); } box(r, 308, GR - 28, 120, 28, '#f3e6cc', '#ffffff', '#c9b48f'); box(r, 314, GR - 32, 44, 4, '#8fa3b5', '#d5e2ea'); for (let i = 0; i < 9; i++) r(317 + i * 4.5, GR - 34 + (i % 2), 4, 2, i % 4 === 3 ? '#fff4dc' : '#e0572f'); box(r, 368, GR - 40, 26, 12, '#8fa3b5', '#d5e2ea'); for (let i = 0; i < 4; i++) { r(372 + i * 6, GR - 49, 1, 9, '#e8b98a'); r(370 + i * 6, GR - 46, 4, 4, '#dca873'); } box(r, 402, GR - 34, 16, 6, '#ffcf4a', '#ffe59a'); r(318, GR - 18, 100, 1, '#e0d2b2');
  treeArt(r, 476, GR + 1, 24, S, 3); if (!snow) { box(r, 452, GR - 5, 48, 6, '#a8713f', '#cf9a66'); for (let i = 0; i < 7; i++) { const x = 455 + i * 6.2; r(x + 2, GR - 11, 1, 6, '#4c8a46'); r(x, GR - 13, 5, 3, ['#ff8fae', '#ffcf4a', '#b79cf0'][i % 3]); } }
  // 도서관: 앞이 트여 안이 보인다
  { const X = 520, Z = 176, H = 128, T = GR - H; for (let i = 0; i < 26; i++) r(X - 6 + i * 3.6, T - 30 + i * 0 + (25 - i), Z + 12 - i * 7.2, 1, '#00000000'); for (let y = 0; y < 26; y++) { const e = (25 - y) * 3.5; r(X - 6 + e, T - 34 + y, Z + 12 - e * 2, 1, y ? (y < 3 ? '#e4ecf0' : '#c4d3da') : ink); } box(r, X - 8, T - 8, Z + 16, 8, '#e4ecf0', '#ffffff', '#b8c4ca'); r(X, T, Z, H, '#f3e6cc'); r(X, T, Z, 3, '#c9b48f'); sign(r, k, X + 50, T - 28, 76, '도서관', '#5f7f6a');
    for (let n = 0; n < 4; n++) { const y = T + 12 + n * 22; r(X + 12, y - 2, 98, 23, '#8a5a38'); r(X + 14, y, 94, 19, '#5a3826'); books(r, X + 15, y, 46, 19, n + 41, .03); books(r, X + 62, y, 45, 19, n + 51, .06); } r(X + 12, T + 98, 98, GR - T - 98, '#8a5a38'); r(X + 14, T + 101, 94, GR - T - 104, '#6b4028');
    windowArt(r, X + 126, T + 22, 32, 36, S, 0); box(r, X + 118, GR - 25, 48, 5, '#c98f5e', '#e8b98a'); r(X + 122, GR - 19, 4, 19, '#8a5a38'); r(X + 158, GR - 19, 4, 19, '#8a5a38'); box(r, X + 126, GR - 29, 18, 3, '#fff8e6'); r(X + 135, GR - 29, 1, 3, '#b9a98c'); r(X + 154, GR - 38, 3, 12, GOLD[0]); for (let i = 0; i < 6; i++) r(X + 149 + i, GR - 44 + i, 13 - i * 2, 1, '#5fae6a');
    r(X, GR - 3, Z, 3, '#c9b48f'); for (const x of [X - 6, X + Z - 6]) { box(r, x, T, 12, H, '#e4ecf0', '#ffffff'); r(x + 3, T + 6, 1, H - 12, '#b8c4ca'); r(x + 8, T + 6, 1, H - 12, '#b8c4ca'); box(r, x - 2, GR - 6, 16, 6, '#e4ecf0', '#ffffff'); } }
  // 건널목과 어린이 보호구역 표지
  for (let i = 0; i < 6; i++) r(700 + i * 10, GR + 14, 6, WH - GR - 14, '#fffdf4'); r(716, GR - 80, 4, 80, ink); r(717, GR - 80, 2, 80, '#8fa3b5'); for (let y = 0; y < 22; y++) { const z = y < 11 ? y : 21 - y; r(718 - z - 1, GR - 102 + y, z * 2 + 3, 1, ink); r(718 - z, GR - 102 + y, z * 2 + 1, 1, '#ffcf4a'); } r(715, GR - 96, 3, 3, ink); r(715, GR - 92, 3, 5, ink); r(720, GR - 94, 2, 3, ink); r(720, GR - 91, 2, 4, ink); return c;
}

// 초등학교: 교실, 과학실, 급식실, 운동장
function schairArt(r, x) { r(x + 13, GR - 36, 3, 36, '#8a5a38'); r(x, GR - 17, 3, 17, '#8a5a38'); r(x + 13, GR - 36, 3, 12, '#c98f5e'); r(x, GR - 19, 16, 3, '#c98f5e'); }
function sdesk(r, x, w = 40) { box(r, x, GR - 27, w, 5, '#e8b98a', '#ffdcb0'); box(r, x + 3, GR - 21, w - 6, 12, '#8fa3b5', '#b8c8d4'); r(x + 4, GR - 9, 3, 9, '#5b6b8c'); r(x + w - 7, GR - 9, 3, 9, '#5b6b8c'); }
function schoolArt(s) {
  const w = CS - CT, c = document.createElement('canvas'); c.width = w; c.height = WH; const k = c.getContext('2d'), r = (x, y, a, b, q) => R(x, y, a, b, q, k), S = SEASON[s], snow = s === 3, T = GR - 152, A = 62, E = 720; skyArt(k, w, WH, S); cloudArt(r, [[760, 64, 1], [1000, 96, .8]]); hillArt(r, w, s, 760);
  for (let x = E + 6; x < w; x += 12) { r(x, GR - 30, 2, 30, '#5fae6a'); } r(E + 6, GR - 30, w, 2, '#5fae6a'); r(E + 6, GR - 16, w, 2, '#5fae6a'); r(0, GR, w, WH - GR, snow ? '#eef3f8' : '#dcb98a'); r(0, GR, w, 2, snow ? '#ffffff' : '#ecd2a8'); for (let i = 0; i < 160; i++) r(hash(i, 31) * w, GR + 4 + hash(i, 32) * 68, 2, 1, snow ? '#d4dee8' : i % 2 ? '#c9a270' : '#ecd2a8'); for (let y = GR + 22; y < GR + 60; y += 18) r(E + 10, y, w, 2, '#fffdf4');
  // 교문
  for (const x of [4, 40]) { box(r, x, GR - 74, 12, 74, '#b5604f', '#d98a6a'); for (let y = GR - 68; y < GR; y += 7) r(x, y, 12, 1, '#8f3f3a'); box(r, x - 2, GR - 80, 16, 6, '#e4ecf0', '#ffffff'); } r(0, GR, A, 3, '#c9b79a');
  // 건물
  box(r, A - 4, T - 14, E - A + 8, 14, '#e4ecf0', '#ffffff', '#b8c4ca'); { const m = 330; box(r, m - 26, T - 44, 52, 30, '#e9b98a', '#ffdcb0'); for (let j = -10; j <= 10; j++) for (let i = -10; i <= 10; i++) { const d = Math.hypot(i, j); if (d < 10.4) r(m + i, T - 29 + j, 1, 1, d > 9 ? ink : '#fffdf4'); } r(m, T - 36, 1, 8, ink); r(m, T - 29, 6, 1, ink); r(m - 34, T - 76, 2, 62, '#8fa3b5'); box(r, m - 32, T - 76, 24, 15, '#fffdf4'); r(m - 24, T - 72, 8, 4, '#e0475a'); r(m - 24, T - 68, 8, 3, '#4f7fc0'); }
  const room = (a, z, c1, c2, low) => { r(a, T, z - a, GR - T, c1); for (let x = a + 6; x < z; x += 18) r(x, T, 8, GR - T, c2); r(a, GR - 34, z - a, 22, low); r(a, GR - 36, z - a, 3, '#fffdf4'); r(a, GR - 12, z - a, 12, '#fffdf4'); r(a, GR - 2, z - a, 2, '#c9b48f'); r(a, T, z - a, 4, '#00000018'); };
  room(A, 360, '#f7efd8', '#f2e8ca', '#b9d8c0'); room(360, 540, '#dfe9f2', '#d5e1ec', '#a9c4d8'); room(540, E, '#fbe6cf', '#f7dcbf', '#f0b98a'); plank(r, A - 4, E + 4, '#d0a06a', '#e6bf8e', '#a87a48');
  for (const x of [360, 540]) { r(x - 4, T, 8, 50, ink); r(x - 3, T, 6, 49, '#e4ecf0'); r(x - 5, T + 48, 10, 3, ink); r(x - 4, T + 48, 8, 2, '#ffffff'); }
  // 교실
  box(r, A + 14, T + 34, 104, 48, '#8a5a38', '#c98f5e'); r(A + 18, T + 38, 96, 40, '#2f6b52'); r(A + 18, T + 38, 96, 2, '#24543f'); ptext('3 + 5 = 8', A + 66, T + 60, '#f4f7ee', { align: 'center', k, line: null }); for (let i = 0; i < 5; i++) r(A + 26 + i * 16, T + 68, 10, 1, '#a9cdb9'); box(r, A + 20, T + 82, 40, 3, '#c98f5e'); r(A + 24, T + 81, 6, 1, '#ffffff'); r(A + 34, T + 81, 6, 1, '#ffcf4a');
  windowArt(r, 212, T + 34, 46, 44, S, 0); windowArt(r, 296, T + 34, 46, 44, S, 0); r(192, T + 30, 12, 12, ink); r(193, T + 31, 10, 10, '#ffffff'); r(198, T + 33, 1, 4, ink); r(198, T + 36, 3, 1, ink);
  for (const x of [196, 252, 308]) { if (x > 196) schairArt(r, x + 39); sdesk(r, x); box(r, x + 8, GR - 30, 16, 2, '#ffffff'); r(x + 28, GR - 29, 8, 1, '#e0475a'); }
  // 과학실
  { box(r, 374, T + 30, 58, 46, '#c98f5e', '#e8b98a'); r(377, T + 33, 52, 18, '#6b4028'); r(377, T + 54, 52, 19, '#6b4028'); for (const [x, y, h, q] of [[380, 40, 11, '#7ec4ee'], [390, 37, 14, '#5fae6a'], [400, 41, 10, '#ff9bb5'], [410, 36, 15, '#b79cf0'], [420, 42, 9, '#ffcf4a'], [382, 61, 12, '#ffb14a'], [394, 58, 15, '#7ec4ee'], [408, 63, 10, '#e0475a'], [418, 59, 14, '#8fe0c4']]) { r(x, T + y, 6, h, '#e8f8fc'); r(x, T + y + 4, 6, h - 4, q); r(x + 1, T + y - 2, 4, 2, '#e8f8fc'); }
    box(r, 448, T + 28, 74, 46, '#28305a', '#46508a'); for (let i = 0; i < 14; i++) r(450 + hash(i, 61) * 70, T + 31 + hash(i, 62) * 40, 1, 1, '#ffffff'); r(454, T + 44, 12, 12, '#ffb14a'); for (const [x, y, z, q] of [[472, 48, 4, '#dca873'], [481, 45, 5, '#5f9fc9'], [491, 50, 4, '#e0725a'], [500, 42, 9, '#f0c04a']]) r(x, T + y, z, z, q); r(498, T + 46, 13, 1, '#fff4dc');
    box(r, 418, GR - 32, 84, 5, '#4a4660', '#7a7696'); box(r, 422, GR - 26, 76, 26, '#e4ecf0', '#ffffff', '#b8c4ca'); r(459, GR - 26, 1, 26, ink); r(454, GR - 16, 2, 4, ink); r(464, GR - 16, 2, 4, ink); r(480, GR - 47, 4, 13, '#5b6b8c'); r(478, GR - 50, 5, 5, ink); r(476, GR - 36, 12, 4, ink); r(483, GR - 44, 6, 3, '#8fa3b5'); for (const [x, q] of [[428, '#7fd6a2'], [440, '#ff9bb5']]) { r(x + 2, GR - 44, 4, 5, '#e8f8fc'); for (let i = 0; i < 7; i++) r(x + 2 - i * .6, GR - 39 + i, 4 + i * 1.2, 1, i > 2 ? q : '#e8f8fc'); } }
  // 급식실
  { sign(r, k, 594, T + 22, 72, '급식실', '#e08a3f'); box(r, 556, T + 50, 60, 24, '#fff8e6'); for (let i = 0; i < 3; i++) { r(560, T + 54 + i * 6, 30, 1, '#8c7a6a'); r(596, T + 53 + i * 6, 14, 3, ['#e0475a', '#5fae6a', '#ffcf4a'][i]); } windowArt(r, 652, T + 50, 40, 34, S, 0);
    box(r, 552, GR - 36, 40, 36, '#b8c4ca', '#e4ecf0', '#8fa3b5'); for (const [x, q] of [[555, '#fff4dc'], [568, '#c98f5e'], [580, '#5fae6a']]) { box(r, x, GR - 40, 9, 5, '#8fa3b5', '#d5e2ea'); r(x + 1, GR - 42, 7, 3, q); } box(r, 612, GR - 27, 92, 5, '#8fc6b4', '#c4e6da'); for (const x of [618, 692]) r(x, GR - 21, 5, 21, '#5fa08c'); for (const x of [628, 668]) { box(r, x, GR - 31, 20, 3, '#d5e2ea', '#ffffff'); r(x + 2, GR - 33, 5, 2, '#fff4dc'); r(x + 9, GR - 33, 4, 2, '#e0572f'); r(x + 15, GR - 33, 3, 2, '#5fae6a'); } }
  r(E, T, 5, GR - T, ink); r(E + 1, T, 3, GR - T, '#e4ecf0');
  // 운동장: 철봉, 나무, 축구 골대
  treeArt(r, 772, GR + 1, 26, S, 7); for (const [x, h] of [[824, 96], [876, 96], [926, 74]]) { r(x - 1, GR - h, 5, h + 2, ink); r(x, GR - h, 3, h + 1, '#4f98c9'); } r(824, GR - 96, 54, 4, ink); r(824, GR - 95, 54, 2, '#e4ecf0'); r(876, GR - 74, 52, 4, ink); r(876, GR - 73, 52, 2, '#e4ecf0');
  { const X = 1046; for (let i = 0; i < 44; i += 5) { r(X + i + 4, GR - 56, 1, 56, '#ffffffbb'); } for (let y = 4; y < 56; y += 5) r(X + 4, GR - y, 46, 1, '#ffffffbb'); r(X - 1, GR - 61, 6, 62, ink); r(X, GR - 60, 4, 60, '#fffdf4'); r(X - 1, GR - 61, 54, 6, ink); r(X, GR - 60, 52, 4, '#fffdf4'); r(X + 49, GR - 58, 4, 58, ink); r(X + 50, GR - 58, 2, 58, '#d4dee8'); }
  return c;
}

// 공원: 연못, 나무 위 비밀 기지, 풀숲, 자전거 길
function parkArt(s) {
  const w = CP - CS, c = document.createElement('canvas'); c.width = w; c.height = WH; const k = c.getContext('2d'), r = (x, y, a, b, q) => R(x, y, a, b, q, k), S = SEASON[s], snow = s === 3; skyArt(k, w, WH, S); cloudArt(r, [[100, 70, 1], [420, 50, 1.1], [640, 92, .7]]);
  farArt(r, w, s, 0); hillArt(r, w, s, 1880); for (let i = 0; i < 9; i++) treeArt(r, Math.min(w - 26, 26 + i * 84 + hash(i, 71) * 20), GR - 12, 13 + hash(i, 72) * 6, S, i + 20);
  r(0, GR - 14, w, 16, S.land); r(0, GR - 14, w, 2, snow ? '#ffffff' : '#ffffff66'); r(0, GR, w, WH - GR, S.land); r(0, GR + 8, w, 46, '#dcc39a'); r(0, GR + 8, w, 2, '#f0dfba'); r(0, GR + 53, w, 2, '#b99b6e'); for (let i = 0; i < 120; i++) r(hash(i, 81) * w, GR + 12 + hash(i, 82) * 38, 2, 1, i % 2 ? '#c9ac7c' : '#ecd9b2'); for (let i = 0; i < 90; i++) { const x = hash(i, 83) * w, y = i % 2 ? GR - 10 + hash(i, 84) * 10 : GR + 58 + hash(i, 84) * 14; r(x, y, 1, 3, snow ? '#ffffff' : '#00000022'); r(x + 2, y + 1, 1, 2, snow ? '#ffffff' : '#ffffff55'); }
  busStop(r, k, 26);
  // 연못
  for (let y = 0; y < 18; y++) { const z = Math.round(56 * Math.sqrt(1 - ((y - 9) / 9.6) ** 2)); r(168 - z, GR - 17 + y, z * 2, 1, y === 0 || y === 17 ? ink : snow ? '#dbe9f2' : '#5f9fc9'); r(168 - z - 1, GR - 17 + y, 2, 1, ink); r(168 + z - 1, GR - 17 + y, 2, 1, ink); } for (const [x, y, z] of [[132, -10, 14], [160, -5, 20], [190, -12, 12]]) r(x, GR + y, z, 1, '#d5f0ff'); for (const x of [120, 125, 214, 219]) { r(x, GR - 34, 1, 24, '#4c8a46'); r(x - 1, GR - 36, 3, 8, '#8a5a38'); }
  // 비밀 기지
  { const X = 320; r(X - 9, GR - 150, 20, 150, ink); r(X - 8, GR - 150, 18, 150, '#8a5a40'); r(X - 8, GR - 150, 5, 150, '#ab7753'); for (let i = 0; i < 12; i++) r(X - 2 + hash(i, 91) * 8, GR - 140 + i * 12, 5, 1, '#6b4028'); treeArt(r, X, GR - 58, 36, S, 44); r(X - 9, GR - 116, 20, 60, ink); r(X - 8, GR - 116, 18, 60, '#8a5a40'); r(X - 8, GR - 116, 5, 60, '#ab7753');
    box(r, X - 46, GR - 66, 92, 6, '#c98f5e', '#e8b98a'); r(X - 40, GR - 60, 4, 10, ink); r(X + 36, GR - 60, 4, 10, ink); for (let y = 0; y < 15; y++) r(X + 2 - y * 1.6, GR - 122 + y, y * 3.2 + 4 + 20, 1, y ? '#c8604f' : ink); box(r, X - 14, GR - 107, 58, 41, '#dca873', '#f5d3a4'); for (let y = GR - 100; y < GR - 68; y += 8) r(X - 14, y, 58, 1, '#b98350'); box(r, X + 20, GR - 98, 14, 14, '#a6d2ea', '#e8f8fc'); r(X + 26, GR - 98, 2, 14, ink); box(r, X - 8, GR - 94, 18, 28, '#4a2d22'); r(X + 42, GR - 140, 2, 34, ink); r(X + 44, GR - 140, 16, 10, '#ffcf4a'); r(X + 48, GR - 137, 6, 4, ink);
    for (const a of [0, 13]) { r(X - 44 + a, GR - 62, 3, 62, ink); r(X - 43 + a, GR - 62, 1, 62, '#e8b98a'); } for (let y = 8; y < 60; y += 9) { r(X - 42, GR - y - 1, 13, 3, ink); r(X - 42, GR - y, 13, 1, '#e8b98a'); } }
  // 풀숲과 자전거 거치대, 긴 의자
  for (const x of [440, 462, 488]) for (let j = 0; j < 16; j++) for (let i = -13; i <= 13; i++) { const d = Math.hypot(i / 13, (j - 13) / 13) + hash(i + x, j) * .16; if (d < 1) r(x + i, GR - 16 + j, 1, 1, d > .88 ? ink : S.tree[clamp(Math.floor(1.6 + (i - j) / 14 + hash(i >> 1, j + x)), 0, 2)]); } if (!snow) for (const [x, y, q] of [[434, -12, '#ff8fae'], [450, -8, '#ffcf4a'], [468, -13, '#fff4dc'], [482, -9, '#b79cf0'], [494, -12, '#ff8fae']]) { r(x, GR + y, 3, 3, q); r(x + 1, GR + y + 1, 1, 1, '#c9584a'); }
  box(r, 540, GR - 18, 44, 5, '#c98f5e', '#e8b98a'); box(r, 540, GR - 32, 44, 5, '#c98f5e', '#e8b98a'); for (const x of [544, 577]) r(x, GR - 30, 3, 30, ink);
  r(676, GR - 60, 3, 60, ink); box(r, 662, GR - 66, 32, 16, '#5fae6a', '#a5dba5'); r(668, GR - 57, 5, 5, ink); r(682, GR - 57, 5, 5, ink); r(671, GR - 61, 13, 2, ink); r(676, GR - 60, 2, 5, ink); return c;
}
function bikeArt(sx, Y, T, dir, spin) {                  // 자전거: 바퀴 가운데 사이가 26
  const w = x => { for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) { const d = Math.hypot(i, j); if (d < 8.4 && d > 6.2) R(sx + x + i, Y - 9 + j, 1, 1, ink); } for (let n = 0; n < 4; n++) { const a = (spin || 0) + n * Math.PI / 4; for (let q = -5; q <= 5; q++) R(sx + x + Math.cos(a) * q, Y - 9 + Math.sin(a) * q, 1, 1, '#b8c4ca'); } R(sx + x - 1, Y - 10, 3, 3, ink); }; w(-14); w(14);
  const l = (a, b, c, d, q) => { const n = Math.max(Math.abs(c - a), Math.abs(d - b)); for (let i = 0; i <= n; i++) R(sx + dir * lerp(a, c, i / n) - 1, Y + lerp(b, d, i / n), 2, 2, q); }; l(-14, -9, -5, -21, '#e0475a'); l(-5, -21, 9, -21, '#e0475a'); l(-5, -21, 1, -9, '#e0475a'); l(1, -9, -14, -9, '#e0475a'); l(1, -9, 9, -21, '#e0475a'); l(14, -9, 9, -26, '#c43a4c'); R(sx - dir * 5 - 5, Y - 25, 10, 3, ink); R(sx + dir * 9 - 3, Y - 29, 7, 2, ink); R(sx + 1 - 2, Y - 10, 4, 4, '#5b6b8c');
}
function duckArt(x, y, T, dir) { const b = Math.round(Math.sin(T * 2 + x)); R(x - 6, y - 5 + b, 12, 5, ink); R(x - 5, y - 4 + b, 10, 4, '#fff8e6'); R(x + dir * 5 - 2, y - 11 + b, 5, 7, ink); R(x + dir * 5 - 1, y - 10 + b, 3, 6, '#fff8e6'); R(x + dir * 8 - 1, y - 8 + b, 3, 2, '#ffb14a'); R(x + dir * 5, y - 9 + b, 1, 1, ink); }

// 체육관: 태권도장, 키 재는 곳, 수영장
const POOL = [390, 636];
function gymArt(s) {
  const w = CWORLD - CP, c = document.createElement('canvas'); c.width = w; c.height = WH; const k = c.getContext('2d'), r = (x, y, a, b, q) => R(x, y, a, b, q, k), S = SEASON[s], T = GR - 152, A = 24, E = w - 22; skyArt(k, w, WH, S); farArt(r, w, s, CP - CS); hillArt(r, w, s, 1880 + CP - CS); paveArt(r, w, S, s === 3);
  for (let y = 0; y < 34; y++) { const e = Math.round((33 - y) ** 2 / 14); r(A - 7 + e, T - 42 + y, E - A + 14 - e * 2, 1, ink); if (y) r(A - 5 + e, T - 42 + y, E - A + 10 - e * 2, 1, y < 4 ? '#8fc0dc' : y % 11 === 10 ? '#4a86b0' : '#5f9fc9'); } box(r, A - 4, T - 9, E - A + 8, 9, '#e4ecf0', '#ffffff', '#b8c4ca'); sign(r, k, 250, T - 32, 130, '어린이 체육관', '#28456e');
  const room = (a, z, c1, c2) => { r(a, T, z - a, GR - T, c1); for (let x = a + 6; x < z; x += 18) r(x, T, 8, GR - T, c2); r(a, T, z - a, 4, '#00000018'); }; room(A, 262, '#f3e6cc', '#eedebd'); room(262, 372, '#e4ecf0', '#dae4ea'); room(372, E, '#d5eef2', '#c9e6ec');
  plank(r, A - 4, 374, '#d0a06a', '#e6bf8e', '#a87a48'); r(A, GR - 26, 262 - A, 14, '#c98f5e'); r(A, GR - 26, 262 - A, 1, '#e8b98a'); r(A, GR - 12, 372 - A, 12, '#fffdf4');
  // 태권도장: 깔개, 샌드백, 띠
  for (let x = 40; x < 250; x += 30) for (let y = 0; y < 3; y++) { r(x, GR + 4 + y * 16, 29, 15, (x / 30 + y) & 1 ? '#4f7fc0' : '#e0475a'); r(x, GR + 4 + y * 16, 29, 1, '#ffffff55'); } sign(r, k, 92, T + 20, 84, '태권도', '#2b2147'); box(r, 184, T + 24, 34, 22, '#fffdf4'); r(196, T + 30, 10, 5, '#e0475a'); r(196, T + 35, 10, 5, '#4f7fc0'); for (let i = 0; i < 5; i++) { r(44, T + 52 + i * 7, 34, 5, ['#fffdf4', '#ffcf4a', '#5fae6a', '#4f7fc0', '#e0475a'][i]); r(58, T + 52 + i * 7, 5, 8, ['#fffdf4', '#ffcf4a', '#5fae6a', '#4f7fc0', '#e0475a'][i]); r(44, T + 56 + i * 7, 34, 1, '#00000022'); } windowArt(r, 112, T + 54, 44, 32, S, 0);
  r(232, T, 2, 44, '#5b6b8c'); box(r, 224, T + 44, 18, 62, '#c43a4c', '#f58a80'); r(224, T + 60, 18, 3, ink); r(224, T + 90, 18, 3, ink);
  // 키와 몸무게 재는 곳
  box(r, 296, GR - 104, 10, 104, '#fffdf4', '#ffffff'); for (let i = 0; i < 24; i++) r(296, GR - 6 - i * 4, i % 5 ? 4 : 8, 1, '#5b6b8c'); box(r, 288, GR - 8, 34, 8, '#8fa3b5', '#d5e2ea'); box(r, 300, GR - 76, 24, 5, '#ffcf4a', '#ffe59a'); box(r, 334, GR - 78, 30, 78, '#e0475a', '#f58a80'); r(337, GR - 73, 20, 42, '#bfe3ee'); for (let i = 0; i < 9; i++) r(339 + i % 3 * 6, GR - 70 + (i / 3 | 0) * 13, 4, 9, ['#ffb14a', '#5fae6a', '#4f98c9'][(i + (i / 3 | 0)) % 3]); r(337, GR - 20, 20, 8, ink);
  // 수영장
  for (const x of [404, 484, 564]) windowArt(r, x, T + 34, 50, 40, S, 0); for (let y = GR - 40; y < GR; y += 8) for (let x = 372; x < E; x += 8) r(x, y, 7, 7, (x + y) >> 3 & 1 ? '#a6dcd8' : '#ffffff'); r(372, GR - 42, E - 372, 2, '#5fb0b0');
  r(372, GR, E - 372, WH - GR, '#e8f0f2'); for (let x = 372; x < E; x += 14) for (let y = GR + 2; y < WH; y += 14) r(x, y, 13, 13, (x / 14 + y / 14) & 1 ? '#dbe6ea' : '#f4f9fb'); const [p0, p1] = POOL; r(p0 - 3, GR, p1 - p0 + 6, WH - GR, ink); r(p0 - 2, GR, p1 - p0 + 4, WH, '#8fc6d8'); r(p0, GR + 6, p1 - p0, WH, '#4fa8d0'); for (let y = GR + 14; y < WH; y += 9) for (let x = p0 + (y % 2) * 12; x < p1 - 16; x += 34) r(x, y, 14, 1, '#7ec4ee');
  for (const x of [262, 372]) { r(x - 4, T, 8, 50, ink); r(x - 3, T, 6, 49, '#e4ecf0'); r(x - 5, T + 48, 10, 3, ink); } r(E, T, 6, GR - T + 70, ink); r(E + 1, T, 4, GR - T + 70, '#e4ecf0'); r(A - 5, T, 4, 60, ink); return c;
}
