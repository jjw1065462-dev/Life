// 로비: 해 질 녘 학교 앞. 고른 성별의 어린이, 청소년, 청년이 나란히 선다
const IMG = {};
const loadImages = names => Promise.all(names.map(n => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = 'img/' + n + '.png'; IMG[n] = i; })));
const AGES = ['child', 'teen', 'adult'];
function face(sex) {                                   // 단추에 넣을 얼굴
  const c = document.createElement('canvas'); c.width = c.height = 32; const s = IMG['teen_' + sex], w = sex === 'm' ? 24 : 30;
  c.getContext('2d').drawImage(s, sex === 'm' ? 7 : 8, 0, 32, 32, 0, 0, 32, 32); return c;
}
const Lobby = {
  sex: 'm', t: 0, hop: 9, leaves: [],
  enter() {
    play('lobby'); $('title').hidden = false; $('hud').hidden = true; $('hint').hidden = true; say('');
    const p = pad('', `<div class="sexes"><button id="sex-m">남자</button><button id="sex-f">여자</button></div><button id="start" class="go">인생 시작</button><div id="more"></div>`);
    const old = load(), more = (t, fn) => { const b = document.createElement('button'); b.className = 'mini'; b.textContent = t; b.onclick = () => { audioOn(); sfx('good'); fn(); }; $('more').append(b); };
    if (old && old.stage === 'womb') more(`태아 ${Math.floor(old.clock / 7)}주 이어하기`, () => { this.sex = old.sex; G.P = old; go(Womb); });
    if (old && old.stage === 'birth') more('이어하기', () => { this.sex = old.sex; G.P = old; go(old.birth.type === 'csec' ? Csec : Birth); });
    if (old && old.stage === 'infant') more(old.clock < 28 ? '신생아 이어하기' : `영아 ${Math.floor(old.clock / 30.4)}개월 이어하기`, () => { this.sex = old.sex; G.P = old; go(Infant); });
    if (old && old.stage === 'toddler') more(`유아 만 ${Math.floor((old.clock + 365) / 365)}세 이어하기`, () => { this.sex = old.sex; G.P = old; go(Toddler); });
    if (old && old.stage === 'child') more(`어린이 ${Math.min(6, Math.floor(old.clock / 365) + 1)}학년 이어하기`, () => { this.sex = old.sex; G.P = old; go(Child); });
    if (old && old.stage === 'teen') more(old.tm >= YMONTHS && old.adm ? '청소년 졸업 기록 보기' : old.tm > 66 && !old.adm ? '청소년 고3 9월 입시부터 이어하기' : `청소년 ${ygrade(old.tm || 0)} ${ycal(old.tm || 0)}월 이어하기`, () => { this.sex = old.sex; G.P = old; go(Teen); });
    more('태아부터', () => { G.P = newLife(this.sex); go(Womb); });
    for (const [n, kind] of [['자연분만부터', 'natural'], ['제왕절개부터', 'csec']]) more(n, () => { const P = G.P = newLife(this.sex), r = Math.random(); P.hp = rand(68, 92); P.stress = rand(12, 26); P.immune = rand(22, 34); P.birth.type = kind; P.birth.comp = r < .2 ? 'macro' : r < .4 ? 'breech' : 'none'; P.kg0 = Math.round((P.birth.comp === 'macro' ? rand(4.1, 4.5) : rand(2.9, 3.6)) * 100) / 100; P.cm0 = Math.round((49.5 + (P.kg0 - 3.3) * 2.6) * 10) / 10; go(kind === 'csec' ? Csec : Birth); });
    more('영아부터', () => { G.P = bornLife(this.sex); go(Infant); }); more('유아부터', () => { G.P = bornToddler(this.sex); go(Toddler); }); more('어린이부터', () => { G.P = bornChild(this.sex); go(Child); }); more('청소년부터', () => { G.P = bornTeen(this.sex); go(Teen); });
    for (const s of ['m', 'f']) { const b = $('sex-' + s); b.prepend(face(s)); b.onclick = () => { audioOn(); sfx('click'); this.choose(s); }; }
    $('start').onclick = () => { audioOn(); sfx('good'); G.P = newLife(this.sex); go(Sperm); };
    this.leaves = Array.from({ length: 16 }, () => ({ x: rand(1), y: rand(1), s: rand(8, 16), p: rand(6), c: pick(['#c46268', '#d67a70', '#ec987e']) }));
    this.choose(this.sex, 1);
  },
  exit() { $('title').hidden = true; pad(); },
  choose(s, quiet) { this.sex = s; for (const k of ['m', 'f']) $('sex-' + k).setAttribute('aria-pressed', k === s); if (!quiet) this.hop = 0; },
  tap() { this.choose(this.sex === 'm' ? 'f' : 'm'); sfx('click'); },
  update(dt) { this.t += dt; this.hop += dt; },
  draw() {
    const bg = IMG.street, W = 480, H = 270, x0 = Math.round((V.w - W) / 2), y0 = V.h - H, t = this.t;
    R(0, 0, V.w, V.h, '#4a5898');
    if (y0 > 0) for (let i = 1; i < 26; i++) { const a = Math.sin(i * 91.7) * 9999, b = Math.sin(i * 47.3) * 9999, sx = (a - Math.floor(a)) * V.w, sy = (b - Math.floor(b)) * (y0 + 20); if (Math.sin(t * 1.5 + i) > -.6) R(sx, sy, i % 5 ? 1 : 2, i % 5 ? 1 : 2, i % 3 ? '#8f9acb' : '#e4e2f2'); }
    for (let x = x0 - W, m = 1; x < V.w; x += W, m ^= 1) {
      if (x + W < 0) continue;
      if (m && x !== x0) { cx.save(); cx.translate(x + W, y0); cx.scale(-1, 1); cx.drawImage(bg, 0, 0); cx.restore(); } else cx.drawImage(bg, x, y0);
    }
    cx.drawImage(bg, x0, y0);
    const base = y0 + 236, gap = Math.min(64, V.w / 3.5);
    AGES.forEach((a, i) => {
      const s = IMG[a + '_' + this.sex], h = clamp((this.hop - i * .09) / .34, 0, 1), up = h < 1 ? Math.round(Math.sin(h * Math.PI) * 12) : 0, x = Math.round(V.w / 2 + (i - 1) * gap);
      cx.fillStyle = '#564a66'; cx.fillRect(x - 17, base - 2, 34, 4); cx.fillRect(x - 13, base - 3, 26, 6);
      cx.drawImage(s, x - (s.width >> 1), base - s.height - up);
    });
    for (const l of this.leaves) {
      const y = (l.y * V.h + t * l.s) % (V.h + 10) - 5, x = (l.x * V.w + Math.sin(t * .9 + l.p) * 12 - t * 5 % V.w + V.w * 2) % V.w, f = Math.floor(t * 3 + l.p) % 2;
      R(x, y, f ? 3 : 2, f ? 2 : 3, l.c);
    }
  }
};
