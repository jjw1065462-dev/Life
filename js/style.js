// 꾸미기: 머리 모양, 머리색, 안경, 사복의 색. 그림 파일은 그대로 두고 js/style-art.js 의 칸을 색으로 칠해 얹는다. 주인공의 모든 옷차림을 한 장(img 'me-cast')으로 다시 묶는다
// P.sty: h 머리 모양, c 머리색, g 안경, w 옷, own 가진 옷, gl 가진 안경, my 맞춘 옷의 색 넷, fr 새 단장의 기운이 남은 달, was 입대 전 머리
const SCODE = Object.fromEntries([...STYART.ch].map((c, i) => [c, i])), SLOOK = {}, SIMG0 = {}, SDEC = new Map(), SHDEF = { m: 0, f: 2 };
// 머리색: [이름, 여섯 단계, 값, 튀는 정도]
const SHAIR = [['검정', '1e1b2b 2c2739 3d3549 4b4259 5e5470 7a7090', 6, 0], ['흑갈색', '2a1c1c 3a2827 4c3531 5e433b 745548 92705c', 8, 0], ['갈색', '4a2829 6b3a35 874b3c a16248 b87550 d99a66', 8, 0], ['밤색', '3c1a1c 5a2424 7a3028 96402f b2553a d27a52', 9, 0], ['애쉬', '3c4048 535963 6c737e 868d98 a3a9b2 c6cbd2', 14, 1], ['금발', '7c5a34 a67c42 c79c55 deb96f efd48f fbeab8', 16, 1], ['와인', '3a1020 561830 72223f 8f2f50 ab4666 cc7088', 12, 1], ['분홍', '84435c a85a76 c97690 e095aa f0b5c4 fbd6de', 18, 1], ['파랑', '1a2a52 264076 34589a 4a74b8 6c94cf 9dbde6', 18, 1], ['은발', '7e8290 9da2b0 bcc1cd d5d9e2 e8ebf1 fafbfd', 20, 1]];
// 머리 모양: [이름, 값, 분위기, 길이]. 짧은 머리에서 긴 머리로 가면 이어 붙이는 값이 더 든다
const SCUT = { m: [['가르마 머리', 3, 'easy', 1], ['짧게 깎은 머리', 2, 'neat', 0], ['단정한 앞머리', 3, 'neat', 1], ['세운 머리', 4, 'cool', 0], ['곱슬머리', 11, 'easy', 1], ['덮은 머리', 4, 'easy', 1], ['넘긴 머리', 5, 'neat', 0]], f: [['단발머리', 4, 'easy', 1], ['일자 앞머리', 5, 'cool', 1], ['긴 생머리', 6, 'neat', 2], ['높게 묶은 머리', 3, 'easy', 1], ['물결 머리', 14, 'glam', 2], ['이마를 드러낸 머리', 12, 'neat', 2]] };
const SCLO = { black: ['검정', '14141c 22222c 33343f 4b4d5a'], gray: ['회색', '3f434d 656a75 8e939e b6bac3'], white: ['흰색', '8d93a6 bcc1d0 e6e9f0 ffffff'], navy: ['남색', '121a36 1f2c54 30427a 4c62a0'], blue: ['파랑', '16305c 24508e 3b78c0 6ea6de'], sky: ['하늘색', '4a7896 78a9c6 a9d2e8 d6eefa'], denim: ['청색', '141d30 24344c 384e69 5d7893'], olive: ['올리브색', '22271f 434a33 68704a 929a6c'], green: ['초록', '173a28 27603f 3f8c5c 72b889'], mint: ['민트색', '3c7a70 66aa9c 9ad6c6 ccf0e4'], beige: ['베이지색', '7d5a50 bd967a e6cba6 f7e8cc'], brown: ['갈색', '2e1a16 54332a 824b3a ad7350'], yellow: ['노랑', '8a5a1c c08a30 eab94c f8dd90'], red: ['빨강', '541620 8e2430 c63c44 e87268'], wine: ['와인색', '2e0f1c 551a30 82304a ac5670'], pink: ['분홍', '96506a c97c94 efaabc fbd6de'], purple: ['보라', '3a2860 5e4492 8a6cc0 b9a2e2'], skin: ['맨다리', 'a85f5c a85f5c ecad95 fcdac0'] };
// 옷: [이름, [겉옷, 안, 아래옷, 신발], 값, 분위기]. 첫 옷은 처음부터 있다
const SWEAR = {
  m: [['올리브 재킷과 청바지', null, 0, 'easy'], ['검은 점퍼와 검은 바지', ['black', 'gray', 'black', 'brown'], 28, 'cool'], ['남색 재킷과 베이지 바지', ['navy', 'white', 'beige', 'brown'], 32, 'neat'], ['베이지 재킷과 회색 바지', ['beige', 'white', 'gray', 'brown'], 30, 'neat'], ['빨간 점퍼와 청바지', ['red', 'white', 'denim', 'white'], 24, 'glam'], ['회색 재킷과 검은 바지', ['gray', 'white', 'black', 'white'], 18, 'easy'], ['하늘색 재킷과 남색 바지', ['sky', 'white', 'navy', 'white'], 20, 'easy'], ['보라 재킷과 검은 바지', ['purple', 'black', 'black', 'black'], 36, 'glam']],
  f: [['베이지 카디건과 청치마', null, 0, 'easy'], ['검은 재킷과 검은 치마', ['black', 'black', 'black', 'black'], 28, 'cool'], ['흰 카디건과 연보라 치마', ['white', 'purple', 'skin', 'brown'], 26, 'neat'], ['남색 카디건과 흰 치마', ['navy', 'white', 'skin', 'brown'], 30, 'neat'], ['분홍 카디건과 와인색 치마', ['pink', 'wine', 'black', 'brown'], 24, 'glam'], ['회색 카디건과 남색 치마', ['gray', 'navy', 'black', 'white'], 18, 'easy'], ['민트색 카디건과 흰 치마', ['mint', 'white', 'skin', 'white'], 20, 'easy'], ['빨간 재킷과 검은 치마', ['red', 'black', 'black', 'black'], 34, 'cool']]
};
const SPART = { m: ['겉옷', '티셔츠', '바지', '신발'], f: ['겉옷', '치마', '스타킹', '신발'] }, SMYPAY = 40, SMOOD = { neat: '단정함', easy: '편안함', cool: '멋짐', glam: '화려함' };
const SGLASS = [['쓰지 않음', 0, ''], ['검은 뿔테', 12, 'neat', '#221c2a'], ['동그란 금테', 16, 'easy', '#b98a34'], ['얇은 은테', 18, 'neat', '#7f8796'], ['선글라스', 20, 'cool', '#221c2a']];
const styNew = () => ({ h: 0, c: -1, g: 0, w: 0, own: [0], gl: [0], my: null, fr: 0 }), styOf = P => P && P.sty || styNew();

// ---- 칠하기
function sdec(s) { let o = SDEC.get(s); if (o) return o; o = []; let n = 0; for (const c of s) { const d = c.charCodeAt(0) - 48; if (d >= 0 && d < 10) n = n * 10 + d; else { const v = SCODE[c]; for (let i = n || 1; i--;) o.push(v); n = 0; } } SDEC.set(s, o = Uint8Array.from(o)); return o; }
const srgb = h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
function spal(sex, S) {                                  // 부호마다의 색. 없으면 원래 그림이 비친다
  const L = Array(23).fill(null), put = (at, s) => s.split(' ').forEach((h, i) => { L[at + i] = srgb(h); }); put(1, SHAIR[S.c < 0 ? SHDEF[sex] : S.c][1]); const W = sclo(sex, S); if (W) W.forEach((c, i) => { if (SCLO[c]) put(7 + i * 4, SCLO[c][1]); }); L.push(null, ...STYART.pal.map(srgb)); return L;
}
const sclo = (sex, S) => S.w < 0 ? S.my : (SWEAR[sex][S.w] || SWEAR[sex][0])[1];
function slayer(w, str, L) {                             // 칸을 그림으로. 23 은 지우는 칸
  const v = sdec(str), h = v.length / w, c = document.createElement('canvas'); c.width = w; c.height = h; const k = c.getContext('2d'), D = k.createImageData(w, h); let er = null; for (let i = 0; i < v.length; i++) { const q = v[i]; if (q === 23) (er ||= []).push(i); const p = q && L[q]; if (p) D.data.set([p[0], p[1], p[2], 255], i * 4); } k.putImageData(D, 0, 0); c.er = er; return c;
}
function sglass(k, g, E, d, big) {                       // 안경. E 눈의 왼쪽 위 칸
  if (!g || !E) return; const C = SGLASS[g][3], r = (x, y, w, h, c = C) => { k.fillStyle = c; k.fillRect(x, y, w, h); }, tint = g === 4 ? 'rgba(34,28,42,.86)' : 'rgba(255,255,255,.28)';
  const lens = (x, y, w, h) => { r(x + 1, y + 1, w - 2, h - 2, tint); if (g === 2) { r(x + 2, y, w - 4, 1); r(x + 2, y + h - 1, w - 4, 1); r(x, y + 2, 1, h - 4); r(x + w - 1, y + 2, 1, h - 4); r(x + 1, y + 1, 1, 1); r(x + w - 2, y + 1, 1, 1); r(x + 1, y + h - 2, 1, 1); r(x + w - 2, y + h - 2, 1, 1); } else { r(x + 1, y, w - 2, 1); r(x + 1, y + h - 1, w - 2, 1); r(x, y + 1, 1, h - 2); r(x + w - 1, y + 1, 1, h - 2); if (big && g === 1) { r(x + 1, y + 1, w - 2, 1); } } if (g === 4) r(x + 2, y + 1, big ? 3 : 1, 1, 'rgba(255,255,255,.5)'); };
  if (big) { const [a, b, y] = E, w = 14, h = 11; lens(a - 7, y - 5, w, h); lens(b - 7, y - 5, w, h); r(a + 7, y - 2, b - a - 14, 1); return; }
  if (d === 0) { const [a, b, y] = E; lens(a - 1, y - 1, 7, 6); lens(b - 1, y - 1, 7, 6); r(a + 6, y + 1, Math.max(1, b - a - 7), 1); } else if (d === 1) { const [x, y] = E; lens(x, y - 1, 6, 6); r(x - 7, y + 1, 7, 1); }
}
function scell(sex, i, d, S, L, base) {                  // 칸 하나를 다시 만든다: [그림, 기준 x, 발바닥 줄]
  const A = STYART, [x, y, w, h, ax, by, sh] = TEENCELL[i], im = IMG[SCAST[sh | 0]], sp = A.spot[i], own = S.h || S.c >= 0 && S.c !== SHDEF[sex], H = sp && own ? A.heads[sex + S.h][d] : null, c = document.createElement('canvas'), k = c.getContext('2d'), cl = base && sclo(sex, S) && A.cloth[i], tn = !sp && own && A.tint[i]; let X = 0, Y = 0, l = 0, t = 0;
  if (H) { X = Math.round(sp[1] - H[2]); Y = sp[0] - H[1]; l = Math.max(0, -X); t = Math.max(0, -Y); } const hc = H && slayer(H[0], H[3], L); c.width = l + Math.max(w, H ? X + H[0] : 0); c.height = t + h; const cut = H ? Math.max(0, sp[0]) : 0;
  k.drawImage(im, x, y + cut, w, h - cut, l, t + cut, w, h - cut); if (cl) { const q = slayer(cl[2], cl[3], L), z = Math.max(0, cut - cl[1]); k.drawImage(q, 0, z, q.width, q.height - z, l + cl[0], t + cl[1] + z, q.width, q.height - z); } if (tn) k.drawImage(slayer(tn[2], tn[3], L), l + tn[0], t + tn[1]); if (hc) k.drawImage(hc, l + X, t + Y);
  if (S.g && d < 2) { if (H && H[4]) { k.save(); k.translate(l + X, t + Y); sglass(k, S.g, H[4], d); k.restore(); } else if (sp) { const Q = A.heads[sex + 0][d], ox = Math.round(sp[1] - Q[2]), oy = sp[0] - Q[1]; k.save(); k.translate(l + ox, t + oy); sglass(k, S.g, Q[4], d); k.restore(); } else if (A.tint[i] && A.tint[i][4]) sglass(k, S.g, A.tint[i][4], d); } return [c, ax + l, by + t];
}
const SCAST = ['teen-cast', 'young-cast', 'army-cast', 'work-cast', 'wed-cast', 'kid-cast', 'more-cast'], SBASE = TEENCELL.length; for (const n in TEENLOOK) if (/^[mf]9/.test(n)) SLOOK[n] = TEENLOOK[n];
const splain = (sex, S) => !S.h && !S.g && (S.c < 0 || S.c === SHDEF[sex]) && !sclo(sex, S);
// 프로필 창의 그림. n: m9, f9, f9p0~4
const SEYE = { m: [47, 62, 30], f: [37, 53, 30] };
function sprof(n, S) {
  const im = SIMG0['teen-prof-' + n] || IMG['teen-prof-' + n], sex = n[0]; if (!im || splain(sex, S)) return im; const A = STYART, L = spal(sex, S), c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const k = c.getContext('2d'), P = A.prof[sex + S.h], C = A.pcloth[n]; k.drawImage(im, 0, 0);
  if (sclo(sex, S) && C) k.drawImage(slayer(C[2], C[3], L), C[0], C[1]); if (S.h || S.c >= 0) { const q = slayer(P[2], P[3], L); if (q.er) for (const i of q.er) k.clearRect(P[0] + i % P[2], P[1] + Math.floor(i / P[2]), 1, 1); k.drawImage(q, P[0], P[1]); } if (S.g) sglass(k, S.g, SEYE[sex], 0, 1); c.src = n + JSON.stringify([S.h, S.c, S.g, S.w, S.w < 0 ? S.my : 0]); return c;
}
// ---- 지금 사람의 모습으로 바꾼다. 꾸미지 않았으면 받은 그림 그대로 쓴다
let SNOW = '';
function styApply(P = G.P, force) {
  const S = styOf(P), sex = P ? P.sex : 'm', key = P && P.stage === 'young' && !splain(sex, S) ? sex + JSON.stringify([S.h, S.c, S.g, S.w, S.w < 0 ? S.my : 0]) : ''; if (key === SNOW && !force) return; SNOW = key; for (const n in SLOOK) TEENLOOK[n] = SLOOK[n]; TEENCELL.length = SBASE; for (const k in YCUT) if (parseInt(k) >= SBASE) delete YCUT[k]; if (key) {
    const L = spal(sex, S), Q = [], M = {}; for (const n in SLOOK) { if (n[0] !== sex || n.endsWith('hat')) continue; const a = SLOOK[n], b = a.map((i, j) => { if (M[i] === undefined) { M[i] = SBASE + Q.length; Q.push(scell(sex, i, j < 4 ? 0 : j < 8 ? 1 : 2, S, L, n.length === 2)); } return M[i]; }); if (a.fw) b.fw = a.fw; TEENLOOK[n] = b; }
    const W = 1000, at = []; let x = 0, y = 0, rh = 0; for (const [c] of Q) { if (x + c.width + 1 > W) { x = 0; y += rh + 1; rh = 0; } at.push([x, y]); x += c.width + 1; rh = Math.max(rh, c.height); } const sheet = IMG['me-cast'] && IMG['me-cast'].getContext ? IMG['me-cast'] : document.createElement('canvas'); sheet.width = W; sheet.height = y + rh; const k = sheet.getContext('2d'); Q.forEach(([c, ax, by], i) => { k.drawImage(c, ...at[i]); TEENCELL.push([...at[i], c.width, c.height, ax, by, 7]); c.width = c.height = 0; }); IMG['me-cast'] = sheet;
  } stImgs(Object.keys(SIMG0).concat(['teen-prof-m9', 'teen-prof-f9']), 1);
}
function stImgs(names, redo) {                           // 프로필, 분만, 육아 그림. 나중에 불러온 그림도 여기서 바꾼다
  const P = G.alt && G.alt.P && G.P && G.P.stage !== 'young' ? G.alt.P : G.P, S = styOf(P), on = P && SNOW; for (const n of new Set(names)) {   // 낳는 동안 G.P 는 아기다
    const pr = /^teen-prof-([mf]9(p\d)?)$/.exec(n), tn = STYART.img[n]; if (!pr && !tn || !IMG[n]) continue; if (!redo || !SIMG0[n]) SIMG0[n] = IMG[n]; const im = SIMG0[n]; if (!on || !im.width) { IMG[n] = im; continue; } if (pr) { IMG[n] = pr[1][0] === P.sex ? sprof(pr[1], S) : im; continue; }
    if (S.c < 0 || S.c === SHDEF.f || P.sex !== 'f') { IMG[n] = im; continue; } const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const k = c.getContext('2d'); k.drawImage(im, 0, 0); k.drawImage(slayer(tn[2], tn[3], spal('f', S)), tn[0], tn[1]); c.src = n + S.c; IMG[n] = c;
  }
}
// 창에서 미리 볼 사람 하나. d 0 앞, 1 옆, 2 뒤
function sdoll(sex, S, d, k, x, y, n = sex + '9') { const a = SLOOK[n], j = d * 4, i = a[j], [c, ax, by] = scell(sex, i, d, S, spal(sex, S), n.length === 2); k.drawImage(c, Math.round(x) - ax, Math.round(y) - by); }
// 분위기: 옷 두 몫, 머리 모양 한 몫, 튀는 머리색 한 몫, 안경 반 몫
function smood(sex, S) { const v = { neat: 0, easy: .1, cool: .05, glam: 0 }, W = S.w < 0 ? smyMood(S.my) : (SWEAR[sex][S.w] || SWEAR[sex][0])[3]; v[W] += 2; v[SCUT[sex][S.h][2]] += 1; if (S.c >= 0 && SHAIR[S.c][3]) v.glam += 1.2; if (S.g) v[SGLASS[S.g][2]] += .6; return Object.keys(v).sort((a, b) => v[b] - v[a])[0]; }
function smyMood(m) { const L = (m || []).slice(0, 3), n = a => L.filter(c => a.includes(c)).length; if (n(['red', 'purple', 'pink', 'yellow', 'mint']) >= 2) return 'glam'; if (n(['black', 'wine']) >= 2) return 'cool'; if (n(['navy', 'white', 'beige', 'gray']) >= 2) return 'neat'; return 'easy'; }
