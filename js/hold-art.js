// 엄마가 아기를 안은 그림: 수유(breast), 분유(formula), 안고 마주 보기(react). 엄마 몸은 img/hold.png, 나머지는 여기서 그린다
const HOLD = { w: 190, h: 310, breast: { a: 1.0, at: [113, 163] }, formula: { a: 1.2, at: [127, 157] } };   // a: 아기가 누운 각도, at: 아기 입의 자리
const HC = {};                                           // 한 번 그린 그림을 담아 둔다
const keep = (k, w, h, f) => { if (HC[k]) return HC[k]; const c = document.createElement('canvas'); c.width = w; c.height = h; f(c, c.getContext('2d')); return HC[k] = c; };
const chairArt = () => keep('chair', 270, 330, (c, k) => {   // 안락의자
  const m = softRamp(['#4d2f2a', '#74463a', '#9a6350', '#b97f66', '#cf9a7f']), l = px('#2e1a18'); blobs(k, 270, 330, [{ a: [66, 84], b: [50, 300], ra: 38, rb: 46, m, g: 1 }, { a: [70, 82], b: [92, 96], ra: 34, rb: 22, z: 3, m, g: 1 }, { a: [40, 318], b: [214, 318], ra: 36, rb: 30, z: 6, m, g: 3 }], l);
  for (let i = 0; i < 5; i++) { const x = 40 - i * 2, y = 84 + i * 36; R(x, y, 4, 4, '#4d2f2a', k); R(x, y, 3, 3, '#cf9a7f', k); R(x + 1, y + 1, 2, 2, '#9a6350', k); }
});
const cushionArt = sex => keep('cushion' + sex, 210, 90, (c, k) => {   // 수유 쿠션
  const m = softRamp(sex === 'm' ? ['#6f8fae', '#94b4cf', '#bcd5e6', '#dcebf4', '#f4fafc'] : ['#b07a92', '#d09db2', '#e8c0cf', '#f6dde6', '#fdf3f6']); blobs(k, 210, 90, [{ a: [38, 44], b: [160, 40], ra: 27, rb: 25, m, g: 1 }, { a: [160, 40], b: [176, 50], ra: 25, rb: 22, z: 2, m, g: 1 }], px('#4a4058'));
  for (let i = 0; i < 15; i++) { const x = 26 + i * 11, y = 28 + (i * 17) % 32; R(x + 1, y, 1, 3, '#ffcf4a', k); R(x, y + 1, 3, 1, '#ffcf4a', k); }
});
const clothArt = () => keep('cloth', 90, 110, (c, k) => {   // 가슴을 가리는 가리개 천
  const P = [[8, 0], [20, 2], [44, 26], [62, 36], [72, 52], [70, 74], [58, 90], [30, 96], [6, 84], [2, 52], [0, 22]], ins = (x, y) => { let r = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) r = !r; return r; };
  for (let y = 0; y < 110; y++) for (let x = 0; x < 90; x++) if (ins(x, y)) { const edge = !ins(x - 1, y) || !ins(x + 1, y) || !ins(x, y - 1) || !ins(x, y + 1), f = Math.sin((x * 1.1 - y * .55) * .26) + (x - 34) * .012 + (BAY[(y & 3) * 4 + (x & 3)] - .5) * .3; R(x, y, 1, 1, edge ? '#5b5468' : f > .55 ? '#fffaf0' : f > -.35 ? '#f3e8d8' : '#dccbb8', k); }
  for (let y = 10; y < 90; y += 13) for (let x = 8 + (y % 2) * 7; x < 66; x += 14) if (ins(x - 2, y) && ins(x + 4, y + 3)) { R(x + 1, y, 1, 3, '#9fd3c4', k); R(x, y + 1, 3, 1, '#9fd3c4', k); }
});
const HB = 210;                                          // 안긴 아기: 속싸개는 그대로 두고 울 때만 얼굴을 바꾼다
function heldBaby(kind, S, sex, cry, nod) {
  const Q = HOLD[kind], key = ['held', kind, Math.round(S), sex, cry, nod].join(); return keep(key, HB, HB, (c, q) => {
    const k = 224 / S, a = Q.a + nod * .03, ca = Math.cos(a), sa = Math.sin(a), at = [HB / 2, HB / 2], o = { S, day: 280, sex, ang: a, face: -1 }; drawBaby(c, { ...o, frame: 'wrap', at });
    if (cry) {                                           // 속싸개 윗선보다 위는 우는 그림의 머리로
      const d = document.createElement('canvas'); d.width = d.height = HB; const X = 7 / k, Y = -137 / k; drawBaby(d, { ...o, frame: cry > 1 ? 'cry2' : 'cry1', at: [at[0] + X * ca - Y * sa, at[1] + X * sa + Y * ca] });
      const A = q.getImageData(0, 0, HB, HB), B = d.getContext('2d').getImageData(0, 0, HB, HB), a32 = new Uint32Array(A.data.buffer), b32 = new Uint32Array(B.data.buffer), T = [[-20, 60], [16, 66], [34, 74], [58, 85], [74, 97], [84, 86], [90, 84], [98, 96], [140, 110]];
      for (let y = 0; y < HB; y++) for (let x = 0; x < HB; x++) { const dx = x + .5 - at[0], dy = y + .5 - at[1], u = 59 - (dx * ca + dy * sa) * k, v = 137 + (dy * ca - dx * sa) * k; let i = 0; while (i < T.length - 2 && u > T[i + 1][0]) i++; if (v < lerp(T[i][1], T[i + 1][1], clamp((u - T[i][0]) / (T[i + 1][0] - T[i][0]), 0, 1))) a32[y * HB + x] = b32[y * HB + x]; }
      q.putImageData(A, 0, 0);
    }
    const mx = -(92 - 59) / k, my = (77 - 137) / k; c.at = [HB / 2 + mx * ca - my * sa, HB / 2 + mx * sa + my * ca];   // 입의 자리
  });
}
const bottleHand = lv => keep('bottle' + lv, 120, 120, (c, k) => {   // 반대쪽 손에 쥔 젖병. 젖꼭지 끝이 (84, 84)
  const milk = flat('#b9c3cf', '#dfe6ea', '#fbf6ea', '#ffffff'), empty = flat('#8fb3c4', '#b5d2de', '#d5e8ef', '#f2fafc'), cap = flat('#2f6fa0', '#4f98c9', '#8cc8ea'), nip = flat('#b8742e', '#e0a24a', '#ffd48a'), m = MOMSKIN, fill = 38 + (1 - lv / 6) * 32;   // 기울어진 병이라 위쪽부터 빈다
  blobs(k, 120, 120, [{ a: [6, 104], b: [40, 60], ra: 10, rb: 8, m, g: 1 }, { a: [40, 60], b: [44, 52], ra: 9, rb: 9, z: 1, m, g: 1 }, { a: [44, 40], b: [64, 62], ra: 9, rb: 9.5, z: 7, m: (v, d, x, y) => (y + x * .15 > fill + 4 ? milk : empty)(v, d), g: 2 }, { a: [68, 66], b: [71, 69.5], ra: 8.5, rb: 8.5, z: 10, m: cap, g: 3 }, { a: [76, 75], b: [83, 82.5], ra: 5.6, rb: 2.4, z: 8, m: nip, g: 4 }, ...[0, 1, 2, 3].map(i => ({ a: [43 + i * 5.2, 59 + i * 5.4], b: [54 + i * 5, 47 + i * 5.6], ra: 4, rb: 3.4, z: 17, m, g: 5 + i, gap: .4 }))], px('#3a1a16'));
  for (let i = 0; i < 3; i++) R(47 + i * 5, 36 + i * 5.5, 3, 1, '#8fa3b5', k);
});
// X, Y: 엄마 그림의 왼쪽 위. o: { k, t, u: 먹은 정도, g: 자란 정도, sex, bad, cry, nurse: 가리개, baby: 정면 아기 캔버스 }
function drawHold(X, Y, o) {
  const T = o.t, sw = (f, a) => calmMotion ? 0 : Math.sin(T * f) * a, sway = Math.round(sw(1.3, 1.4)), put = (c, x, y) => cx.drawImage(c, Math.round(X + x), Math.round(Y + y)), H = IMG.hold; put(chairArt(), -44, 0);
  if (o.k === 'formula') { const j = o.bad ? sw(9, 2) : sw(4, .7); put(bottleHand(clamp(Math.ceil((1 - o.u) * 6), 0, 6)), 127 - 84 + j + (o.away || 0) * 10, 157 - 84 + sway - (o.away || 0) * 14); }
  cx.drawImage(H, 0, 0, 190, 310, Math.round(X), Math.round(Y), 190, 310);
  if (o.k === 'formula') { cx.save(); cx.beginPath(); cx.rect(Math.round(X) + 84, Math.round(Y), 200, 310); cx.clip(); const j = o.bad ? sw(9, 2) : sw(4, .7); put(bottleHand(clamp(Math.ceil((1 - o.u) * 6), 0, 6)), 127 - 84 + j + (o.away || 0) * 10, 157 - 84 + sway - (o.away || 0) * 14); cx.restore(); }
  put(cushionArt(o.sex), -4, 212); if (o.k === 'breast') put(clothArt(), 50, 118);
  if (o.k === 'react') { put(o.baby, 142 - NX + sway, 146 - NY + Math.round(sw(2.6, 1.2))); }
  else { const Q = HOLD[o.k], c = heldBaby(o.k, lerp(98, 116, o.g), o.sex, o.cry ? 1 + (Math.sin(T * 9) > 0) : 0, o.cry || o.bad ? (Math.sin(T * 8) > 0 ? 2 : -2) : Math.sin(T * 5) > .2 ? 1 : 0); put(c, Q.at[0] - c.at[0] + sway * .5 + (o.off || 0), Q.at[1] - c.at[1] + sway + (o.off || 0)); }
  if (o.bad && o.k !== 'react') { const [x, y] = HOLD[o.k].at; for (let i = 0; i < 6; i++) { const u = (T * .9 + i / 6) % 1; R(X + x + 3 - u * 9 + (i % 3) * 2, Y + y + 3 + u * u * 26, i % 2 ? 2 : 3, 2, u > .6 ? '#e6e2d6' : '#fffdf4'); } R(X + x + 1, Y + y + 3, 5, 3, '#fffdf4'); }   // 게워 낸 분유
  cx.drawImage(H, 190, 0, 190, 310, Math.round(X), Math.round(Y) + sway, 190, 310);
}
