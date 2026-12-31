// 엄마가 아기를 안고 먹이는 그림: 받은 그림을 구운 img/feed.png 에서 고르고, 의자는 여기서 그린다
const HC = {};                                           // 한 번 그린 그림을 담아 둔다
const keep = (k, w, h, f) => { if (HC[k]) return HC[k]; const c = document.createElement('canvas'); c.width = w; c.height = h; f(c, c.getContext('2d')); return HC[k] = c; };
const FEEDH = 302;                                       // 머리 위에서 무릎까지의 높이
const chairArt = () => keep('chair', 270, 330, (c, k) => {   // 안락의자
  const m = softRamp(['#4d2f2a', '#74463a', '#9a6350', '#b97f66', '#cf9a7f']), l = px('#2e1a18'); blobs(k, 270, 330, [{ a: [66, 84], b: [50, 300], ra: 38, rb: 46, m, g: 1 }, { a: [70, 82], b: [92, 96], ra: 34, rb: 22, z: 3, m, g: 1 }, { a: [40, 318], b: [214, 318], ra: 36, rb: 30, z: 6, m, g: 3 }], l);
  for (let i = 0; i < 5; i++) { const x = 40 - i * 2, y = 84 + i * 36; R(x, y, 4, 4, '#4d2f2a', k); R(x, y, 3, 3, '#cf9a7f', k); R(x + 1, y + 1, 2, 2, '#9a6350', k); }
});
// X, Y: 그림의 왼쪽 위. o: { k: breast|formula, t, v: 아기 크기 0~2, sex, bad: 게워 냄, off: 젖병을 뗌, dry, shut: 엄마가 눈을 감음 }
const AFTER = { smile: 1, cry: 2, sleep: 3, wait: 4 };   // 다 먹은 뒤: 웃음, 울음, 잠, 오물오물
function drawAfter(X, Y, o) {
  const T = o.t, n = AFTER[o.mood], b = IMAP.after[o.sex + (o.k === 'formula' ? 'f' : 'b') + n + o.v], s = calmMotion ? 0 : n === 1 ? Math.abs(Math.sin(T * 6)) > .5 ? 1 : 0 : n === 2 ? Math.sin(T * 13) > 0 ? 1 : 0 : Math.sin(T * (n === 3 ? 1.6 : 2.6)) > 0 ? 1 : 0; cx.drawImage(chairArt(), X - 46, Y + 26); cx.drawImage(IMG.after, b[0], b[1], b[2], b[3], X - b[4], Y - b[5] + s, b[2], b[3]);
  if (n === 2) for (let i = 0; i < 4; i++) { const u = (T * 1.5 + i / 4) % 1, d = i % 2 ? 1 : -1; R(X + 142 + d * (17 + u * 9), Y + 112 - Math.sin(u * 3.1) * 9 + u * 12, 2, 2, '#bfe6fa'); } if (n === 3) for (let i = 0; i < 3; i++) { const u = (T * .4 + i / 3) % 1; ptext('z', X + 158 + u * 14, Y + 92 - u * 26, '#dfe6ff'); }
}
function drawHold(X, Y, o) {
  const T = o.t, k = o.k === 'formula' ? o.bad || o.off ? 'r0' : o.shut ? 'f1' : 'f0' : o.shut ? 'b1' : 'b0', s = calmMotion || o.dry ? 0 : Math.sin(T * (k === 'r0' ? 7 : 7.6)) > (k === 'r0' ? 0 : .25) ? 1 : 0, b = IMAP.feed[o.sex + k + s + o.v]; cx.drawImage(chairArt(), X - 46, Y + 26);
  cx.drawImage(IMG.feed, b[0], b[1], b[2], b[3], X - b[4], Y - b[5], b[2], b[3]); if (o.bad) { const x = X + 146, y = Y + 153; for (let i = 0; i < 5; i++) { const u = (T * .9 + i / 5) % 1; R(x - u * 7 + (i % 3) * 2, y + 2 + u * u * 24, i % 2 ? 2 : 3, 2, u > .6 ? '#e6e2d6' : '#fffdf4'); } R(x - 1, y + 1, 5, 2, '#fffdf4'); }
}
