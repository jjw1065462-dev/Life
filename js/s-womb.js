// 2단계 태아: 엄마 뱃속에서 280일. 태교에 반응해 능력을 키우고 엄마의 취향도 바꾼다
const DAY0 = 35, DUE = 280, RATE = 1.5;
const CARE = {
  book: { n: '동화책 읽기', k: 'think', pose: 1, lines: ['옛날 옛적, 숲속에 작은 곰이 살았어요.', '토끼는 달까지 가 보기로 했답니다.', '문을 열자 바다가 펼쳐졌어요.', '그래서 셋은 오래오래 친구로 지냈대요.'] },
  song: { n: '잔잔한 노래', k: 'create', pose: 2, lines: ['자장자장, 우리 아가.', '반짝반짝 작은 별.', '흠흠, 라라라.', '달님도 자고 별님도 자고.'] },
  talk: { n: '말 걸기', k: 'lang', pose: 3, lines: ['오늘은 뭐 하고 놀았어?', '엄마는 지금 귤을 먹고 있어.', '밖에 바람이 많이 분다. 들려?', '빨리 만나고 싶다.'] }
};
const ACT = {                                            // u: 할 수 있게 되는 날, t: 걸리는 시간, cd: 다시 누를 때까지, m: 태교 중 배우는 정도
  kick: { n: '발차기', u: 56, t: 1.8, cd: 2.6, m: 1.3, hp: -6, pose: 'kick', eye: 1 },
  sleep: { n: '잠자기', u: 56, t: 4, cd: 5, m: .4, hp: 13, st: -4, pose: 'sleep', eye: 0 },
  turn: { n: '빙글 돌기', u: 70, t: 2, cd: 3, m: .6, hp: -5, pose: 'idle', eye: 1 },
  drink: { n: '양수 마시기', u: 84, t: 2.2, cd: 6, m: .8, hp: 7, im: 1.5, pose: 'drink', eye: 0, mouth: 1 },
  suck: { n: '손가락 빨기', u: 98, t: 2.6, cd: 4, m: 1, hp: 0, st: -8, pose: 'suck', eye: 0 },
  listen: { n: '귀 기울이기', u: 126, t: 3, cd: 3, m: 2.3, hp: -2, pose: 'listen', eye: 1 }
};
const ORDER = ['kick', 'listen', 'suck', 'drink', 'turn', 'sleep'];
const EVENTS = [
  { t: '엄마가 매운 떡볶이를 먹었습니다', st: 8, hp: 4 }, { t: '공사장 소리가 크게 들립니다', st: 15, p: 'fright' }, { t: '엄마가 밤늦게까지 일했습니다', st: 12, hp: -6 },
  { t: '엄마가 천천히 산책을 합니다', st: -8, hp: 5, p: 'happy' }, { t: '엄마가 철분제를 챙겨 먹었습니다', hp: 6, im: 3 }, { t: '엄마가 푹 잤습니다', st: -6, hp: 8 },
  { t: '아빠가 배에 대고 인사합니다', st: -4, lang: .5, p: 'happy' }, { t: '버스가 덜컹거립니다', st: 7, p: 'fright' }, { t: '엄마가 제철 과일을 먹었습니다', hp: 5, im: 2, p: 'happy' }
];
const NEWS = [[42, '심장이 뛰기 시작했습니다'], [56, '팔다리가 생겨 꼼지락거릴 수 있습니다'], [84, '손가락과 발가락이 모두 나뉘었습니다'], [98, '엄지를 입에 넣을 수 있게 됐습니다'], [126, '바깥 소리가 들리기 시작합니다'], [182, '눈을 뜰 수 있게 됐습니다'], [259, '언제 나와도 괜찮은 만삭이 됐습니다']];
const CHECK = [84, 154, 224];
const FACE = [                                           // 엄마 얼굴에 덧그리는 점: 감은 눈, 바뀐 입 [x, y, 너비, 높이, 색]
  { shut: [[82, 55, 14, 12, 0], [83, 61, 11, 1, 1], [87, 62, 6, 1, 1]] },
  { shut: [[83, 59, 15, 11, 0], [84, 65, 11, 1, 1], [88, 66, 6, 1, 1]], mouth: [[94, 85, 5, 3, 2], [95, 87, 3, 1, 3]] },
  { mouth: [[92, 79, 9, 8, 0], [94, 83, 7, 1, 4]] },
  { shut: [[88, 63, 14, 12, 0], [89, 69, 11, 1, 1], [93, 70, 6, 1, 1]], mouth: [[92, 90, 8, 5, 0], [94, 92, 6, 1, 4]] }
];
const INK = ['#ffe0c2', '#3a2020', '#7a3428', '#e08074', '#be645c'];
const seasonAt = d => Math.floor(((d + 40) / 91) % 4);

const Womb = {
  minH: 325,
  enter() {
    const P = G.P; P.stage = 'womb'; if (!(P.clock >= DAY0 && P.clock < DUE)) P.clock = DAY0;
    play('womb'); document.body.classList.add('inside'); const h = $('hud'); h.hidden = false; h.dataset.s = 'womb'; $('hint').hidden = true; $('b-speed').hidden = false;
    buildStats(['hp', 'stress', 'immune', 'think', 'create', 'lang']);
    $('mom').innerHTML = '<span>엄마가 자주 하는 태교</span>' + Object.keys(CARE).map(k => `<i id="mm-${k}" title="${CARE[k].n}"><u><s></s></u></i>`).join('');
    for (const k in CARE) $('mm-' + k).prepend(glyph(k));
    const p = pad('acts', ORDER.map((k, i) => `<button id="a-${k}"><span>${ACT[k].n}</span><small></small><s></s></button>`).join(''));
    for (const k of ORDER) { const b = $('a-' + k); b.prepend(glyph(k)); b.onclick = () => { audioOn(); this.act(k); }; }
    this.day = P.clock; this.t = 0; this.show = 'idle'; this.cur = null; this.left = 0; this.cd = {}; this.face = 1; this.eye = 0; this.ang = this.day < 238 ? rand(-1, 1) : this.goal(); this.bob = rand(6); this.beat = 0; this.care = null; this.gap = 3; this.evt = rand(9, 15); this.react = ''; this.bits = []; this.motes = Array.from({ length: 16 }, () => [rand(1), rand(1), rand(6)]);
    this.fav = this.top(); this.paint = 0; this.baby = document.createElement('canvas'); this.baby.width = this.baby.height = 150; this.big = document.createElement('canvas'); this.big.width = this.big.height = 110; this.info = {}; this.blink = 3; this.kickT = 0; this.busy = 0; this.done = CHECK.filter(d => d <= this.day).length; this.rooms = {}; this.lock(); this.mood = 0; this.saved = 0; save();
    if (this.day <= DAY0 + 1) say('엄마 뱃속에 자리를 잡았습니다. 화면을 탭하면 심장이 뜁니다', 5); else say(`${Math.floor(this.day / 7)}주부터 이어서 자랍니다`, 3);
  },
  exit() { document.body.classList.remove('inside'); $('hud').hidden = true; $('b-speed').hidden = true; $('mom').innerHTML = ''; $('stats').innerHTML = ''; pad(); say(''); },
  goal() { return G.P.birth.comp === 'breech' ? .12 : Math.PI - .25; },     // 만삭의 자세: 거꾸로, 역아는 그대로
  top() { const m = G.P.mom; return Object.keys(m).reduce((a, b) => m[a] >= m[b] ? a : b); },
  lock() { for (const k of ORDER) { const b = $('a-' + k), off = this.day < ACT[k].u; if (b.disabled !== off) { b.disabled = off; } b.children[2].textContent = off ? Math.ceil(ACT[k].u / 7) + '주부터' : ''; } },
  tap() { if (this.busy) return; this.beat = 1; sfx('kick'); if (this.day < 56 && G.P.hp < 100) vit('hp', .8); },
  act(k) {
    const a = ACT[k], P = G.P; if (G.modal || this.busy || this.day < a.u || this.cd[k] > 0) return;
    if (a.hp < 0 && P.hp < 8 - a.hp) { sfx('bad'); say('기운이 없습니다. 양수를 마시거나 잠을 자야 합니다', 2.4); return; }
    this.cur = k; this.left = a.t; this.cd[k] = a.cd; if (a.hp) vit('hp', a.hp); if (a.st) vit('stress', a.st); if (a.im) vit('immune', a.im);
    if (k === 'kick') { sfx('kick'); this.kickT = .5; if (!calmMotion && this.day > 120) G.shake = 1.6; } else if (k === 'turn') { sfx('swim'); this.spin = { a: this.ang, t: 0 }; } else sfx('click');
    const c = this.care; if (c && !c.seen) this.judge(k, c);
  },
  judge(k, c) {                                          // 엄마가 반응을 보고 다음 태교를 정한다
    const m = G.P.mom, n = CARE[c.k].n; if (k === 'suck' || k === 'drink') return; c.seen = 1;
    if (k === 'kick' || k === 'listen') { m[c.k] = Math.min(4, m[c.k] * (k === 'kick' ? 1.32 : 1.22)); this.mood = 2.2; vit('stress', -2); sfx('good'); say(k === 'kick' ? `"어, 찼다! ${n}, 좋아하나 봐."` : `"조용히 듣고 있나 봐. ${n}, 또 해 줘야지."`, 2.8); this.hearts(5); }
    else if (k === 'turn') { m[c.k] = Math.max(.35, m[c.k] * .7); sfx('bad'); say(`"불편한가? ${n}, 좀 줄여야겠다."`, 2.8); c.t = Math.min(c.t, 1.2); }
    else { m[c.k] = Math.max(.35, m[c.k] * .94); say('"자는구나. 조금만 하고 쉬자."', 2.4); }
    const f = this.top(); if (f !== this.fav) { this.fav = f; setTimeout(() => G.scene === this && say(`엄마가 이제 ${CARE[f].n}를 가장 자주 합니다`, 3), 2600); flashStat(CARE[f].k); }
  },
  hearts(n) { for (let i = 0; i < n; i++) this.bits.push({ k: 'heart', x: 108 + rand(24), y: 78 + rand(-10, 14), vx: rand(-4, 8), vy: rand(-20, -10), t: -i * .12, l: 1.5 }); },
  startCare() {
    const m = G.P.mom, s = m.book + m.song + m.talk; let r = rand(s), k = 'talk'; for (const q in m) { if ((r -= m[q]) < 0) { k = q; break; } }
    this.care = { k, t: rand(6, 7.5), line: pick(CARE[k].lines), seen: 0, n: 0 }; say(`${CARE[k].n}: "${this.care.line}"`, 3.4);
  },
  update(dt) {
    dt *= G.speed; const P = G.P; this.t += dt; if (this.busy) return;
    const d0 = this.day; this.day = Math.min(DUE, this.day + RATE * dt); const D = this.day; P.clock = D;
    for (const [d, s] of NEWS) if (d0 < d && D >= d) { say(s, 3.4); sfx('level'); this.lock(); this.hush = 1.5; }
    if (Math.floor(d0 / 7) !== Math.floor(D / 7)) this.lock();
    for (const k in this.cd) this.cd[k] -= dt; this.left -= dt; if (this.left <= 0) this.cur = null;
    // 하루하루 자란다
    vit('hp', -.55 * dt * (P.hp > 25 ? 1 : .4)); vit('immune', .05 * dt); if (P.stress > 8) vit('stress', -.04 * dt); if (P.stress > 70) vit('hp', -.5 * dt);
    this.sum = (this.sum || 0) + P.hp * dt; this.dur = (this.dur || 0) + dt;
    // 태교
    if (this.care) {
      const c = this.care, C = CARE[c.k], hear = D < 126 ? .45 : 1, a = this.cur ? ACT[this.cur].m : .8; c.t -= dt; addSk(C.k, dt * 1.12 * hear * a * (P.stress > 60 ? .55 : 1)); if (c.k === 'song') vit('stress', -.5 * dt);
      if ((c.n -= dt) < 0) { c.n = .34; this.bits.push({ k: c.k, t: 0, l: 1.7, x: 100, y: c.k === 'talk' ? 92 : 84, p: rand(6), s: rand(-10, 10) }); }
      if (c.t <= 0) { if (!c.seen) P.mom[c.k] = Math.max(.35, P.mom[c.k] * .97); this.care = null; this.gap = rand(2.6, 4.6); }
    } else if (D > 63 && (this.gap -= dt) < 0 && D < DUE - 6 && !CHECK.some(c => c > D && c - D < 9)) this.startCare();
    // 바깥일
    if ((this.evt -= dt) < 0 && !this.care && this.gap > .8 && D < 268) { this.evt = rand(13, 21); const e = pick(EVENTS); say(e.t, 3); if (e.st) vit('stress', e.st); if (e.hp) vit('hp', e.hp); if (e.im) vit('immune', e.im); if (e.lang) addSk('lang', e.lang); if (e.p && !this.cur) { this.react = e.p; this.reactT = 1.8; } if (e.p === 'fright') sfx('hit'); this.gap = Math.max(this.gap, 2.2); }
    if ((this.reactT = (this.reactT || 0) - dt) < 0) this.react = '';
    // 자세
    this.show = this.cur ? ACT[this.cur].pose : this.react || (P.hp < 15 ? 'sleep' : this.mood > 1 && Math.sin(this.t * .45) > .35 ? 'happy' : 'idle');
    this.eye = D > 182 && (this.cur ? ACT[this.cur].eye : this.react || Math.sin(this.t * .35) > .55) ? 1 : 0;
    if (this.spin) { const s = this.spin; s.t += dt / 1.9; if (s.t >= 1) { this.ang = s.a; this.spin = null; } else this.ang = s.a + sm(s.t) * Math.PI * 2; }
    else { const w = clamp((D - 210) / 28, 0, 1), g = this.goal(); if (w > 0) this.ang += (g - this.ang) * (1 - Math.exp(-dt * w * .8)); else this.ang += Math.sin(this.t * .23 + 1) * .1 * dt; }
    this.beat = Math.max(0, this.beat - dt * 3); this.mood -= dt; this.kickT -= dt; G.shake = Math.max(0, G.shake - dt * 9); if ((this.blink -= dt) < -.13) this.blink = rand(2, 5);
    if (D < 70 && Math.floor(this.t * 2.2) !== Math.floor((this.t - dt) * 2.2)) this.beat = Math.max(this.beat, .6);
    for (const b of this.bits) b.t += dt; this.bits = this.bits.filter(b => b.t < b.l);
    if ((this.paint -= dt) < 0) { this.paint = .12; this.hudPaint(); }
    if ((this.saved += dt) > 6) { this.saved = 0; save(); }
    if (this.done < 3 && D >= CHECK[this.done]) this.check(this.done++); else if (D >= DUE) this.labor();
  },
  hudPaint() {
    const D = this.day, P = G.P, s = P.mom.book + P.mom.song + P.mom.talk; hud('태아', `${Math.floor(D)}일째 · ${Math.floor(D / 7)}주`, D / DUE); paintStats();
    for (const k in CARE) { const e = $('mm-' + k); e.classList.toggle('on', !!this.care && this.care.k === k); e.querySelector('s').style.width = Math.round(P.mom[k] / s * 100) + '%'; }
    for (const k of ORDER) { const b = $('a-' + k); b.children[3].style.width = clamp((this.cd[k] || 0) / ACT[k].cd, 0, 1) * 100 + '%'; b.classList.toggle('on', this.cur === k); }
  },
  weight() { const w = this.day / 7, b = Math.exp(.578 + .332 * w - .00354 * w * w) / 1000; return b * (G.P.birth.comp === 'macro' ? lerp(1, 1.24, clamp((w - 20) / 16, 0, 1)) : 1) * lerp(.86, .97, clamp((this.sum / this.dur || 60) / 90, 0, 1)); },
  async check(i) {
    const P = G.P, B = P.birth, w = Math.floor(this.day / 7), kg = this.weight(); this.busy = 1; this.care = null; say(''); sfx('good'); this.hudPaint();
    const art = sonogram(this.day, P.sex, i === 2 ? this.goal() : -.3), size = kg < 1 ? Math.round(kg * 1000 / 5) * 5 + 'g' : kg.toFixed(1) + 'kg';
    if (i === 0) await ask({ title: `${w}주 첫 검진`, art, scale: 2, text: ['심장 소리가 힘차게 들립니다.', `몸무게는 ${size}쯤 됩니다. 이제부터 엄마가 태교를 더 자주 합니다.`, `의사가 어떻게 낳고 싶은지 물었습니다. ${WISH[wish()].join(' ')}`] });
    else if (i === 1) await ask({ title: `${w}주 정밀 검진`, art, scale: 2, text: [P.sex === 'm' ? '의사가 파란 옷을 준비하라고 합니다. 남자아이입니다.' : '의사가 분홍 옷을 준비하라고 합니다. 여자아이입니다.', `몸무게는 ${size}, 손발과 심장 모두 잘 자라고 있습니다.`] });
    else {
      const odd = B.comp !== 'none', found = odd && Math.random() < .62;
      if (found) {
        B.known = true; const r = await ask({
          title: B.comp === 'breech' ? '아기가 거꾸로 있습니다' : '아기가 많이 큽니다', art, scale: 2,
          text: [B.comp === 'breech' ? '머리가 위를 향한 역아입니다. 자연분만을 하면 아기의 체력이 더 많이 줄고 스트레스도 더 받습니다.' : `벌써 ${size}입니다. 자연분만을 하면 더 힘들지만, 유아기까지 최대 체력이 높아집니다.`, `어떻게 낳을지 정해야 합니다. ${WISH[wish()][0]}`],
          choices: [{ t: '제왕절개로 낳기', sub: `체력은 그대로, 면역력 보너스는 없음. ${wishSub('csec')}` }, { t: '그래도 자연분만', sub: `더 많이 힘을 줘야 함. ${wishSub('natural')}` }]
        }); B.type = r ? 'natural' : 'csec'; say(r ? (against('natural') ? '"무섭지만… 해 볼게."' : '"할 수 있어. 같이 힘내 보자."') : against('csec') ? '"내 힘으로 낳고 싶었는데… 네가 안전한 게 먼저지."' : '"안전하게 만나자, 아가."', 3);
      } else await ask({ title: `${w}주 검진`, art, scale: 2, text: [`몸무게는 ${size}쯤 됩니다.`, odd ? '아기가 등을 돌리고 있어 자세가 잘 보이지 않습니다. 의사는 큰 문제는 없어 보인다고 합니다.' : '머리를 아래로 돌리고 나올 준비를 하고 있습니다.'] });
    }
    this.busy = 0; this.gap = 2.5; save();
  },
  async labor() {
    const P = G.P; this.busy = 1; this.care = null; say(''); P.kg0 = Math.round(this.weight() * 100) / 100; P.cm0 = Math.round((49.5 + (P.kg0 - 3.3) * 2.6) * 10) / 10; P.stage = 'birth'; P.clock = DUE; save(); this.hudPaint(); sfx('win');
    const cs = P.birth.type === 'csec', f = this.top(), row = (n, v) => `<li><span>${n}</span><b>${v}</b></li>`, i = await ask({
      title: cs ? '280일, 수술하는 날입니다' : '280일, 진통이 시작됐습니다', text: `${P.name}, 이제 세상으로 나갈 시간입니다.`,
      html: '<ul class="sum">' + row('몸무게', P.kg0.toFixed(2) + 'kg') + row('키', P.cm0.toFixed(1) + 'cm') + row('체력', Math.round(P.hp)) + row('스트레스', Math.round(P.stress)) + row('면역력', Math.round(P.immune)) + row('사고력', 'Lv' + Math.floor(P.think)) + row('창의력', 'Lv' + Math.floor(P.create)) + row('언어', 'Lv' + Math.floor(P.lang)) + `</ul><p>엄마가 가장 자주 한 태교는 ${CARE[f].n}입니다${f !== P.bornFav ? `. 처음에는 ${CARE[P.bornFav].n}였지만 반응을 보고 바뀌었습니다` : ''}.</p><p>${WISH[wish()][0]} ${cs ? (against('csec') ? '하지만 의사의 권유로 제왕절개를 하기로 되어 있습니다. 지금이라도 바꿀 수 있습니다.' : '바라던 대로 제왕절개를 하기로 했습니다.') : against('natural') ? '하지만 자연분만으로 낳기로 되어 있어, 정신력이 ' + WISH.cost + ' 줄어든 채 시작합니다.' : '바라던 대로 자연분만을 합니다.'}</p>`,
      choices: [cs ? { t: '제왕절개 시작', sub: wishSub('csec'), cls: 'go' } : { t: '분만 시작', cls: 'go' }, ...(cs ? [{ t: '자연분만으로 바꾸기', sub: wishSub('natural') }] : []), '태아 단계 다시 하기', '로비로 나가기']
    });
    const k = [...(cs ? ['csec', 'natural'] : ['natural']), 'again', 'lobby'][i]; if (k === 'lobby') go(Lobby); else if (k === 'again') { G.P = newLife(P.sex); go(Womb); } else { P.birth.type = k; P.birth.sure = 1; go(k === 'csec' ? Csec : Birth); }
  },
  frame() { const w = this.day / 7; let n = 0; for (let i = 1; i < MOM.length; i++) if (w >= (MOM[i - 1].w + MOM[i].w) / 2) n = i; return n; },
  spot() {                                               // 아기 크기와 자리
    const w = clamp(this.day / 7, 8, 40); let i = 0; while (i < MOM.length - 2 && w > MOM[i + 1].w) i++; const a = MOM[i], b = MOM[i + 1], u = (w - a.w) / (b.w - a.w), r = lerp(a.r, b.r, u), D = this.day, k = keyed([[35, .75], [56, 1.35], [84, 1.75], [140, 2.05], [210, 2.2], [280, 2.24]])(D), sway = keyed([[35, .15], [84, .32], [168, .16], [230, .05], [280, .02]])(D) * r;
    return { S: r * k * ((this.comp || G.P.birth.comp) === 'macro' ? lerp(1, 1.17, clamp((D - 140) / 90, 0, 1)) : 1), x: lerp(a.c[0], b.c[0], u) + Math.sin(this.t * .5 + this.bob) * sway, y: lerp(a.c[1], b.c[1], u) + Math.sin(this.t * .8) * sway * .8 };
  },
  layout() {
    const narrow = slim(), hb = narrow ? hudEnd() : 8, base = V.h - 398, want = this.care ? hb : Math.min(hb, V.h - (G.land ? 345 : 302));
    this.y0 = this.y0 === undefined || this.vh !== V.h ? Math.max(base, want) : lerp(this.y0, Math.max(base, want), .08); this.vh = V.h; return { x0: narrow ? Math.round((V.w - 178) / 2) - 2 : Math.round(V.w * .54 - 90), y0: Math.round(this.y0), narrow };
  },
  resize() { this.rooms = {}; this.y0 = undefined; },
  draw() {
    const D = this.day, L = this.layout(), { x0, y0 } = L, n = this.frame(), M = MOM[n], T = this.t, P = G.P, s = this.sea ?? seasonAt(D), sx = G.shake ? Math.round(rand(-G.shake, G.shake)) : 0;
    const key = s + '|' + V.w + '|' + V.h; if (!this.rooms[key]) this.rooms[key] = roomCanvas(V.w, V.h + 120, L.narrow ? x0 + 42 : x0 + 132, V.h + 30, s); this.room = this.rooms[key]; cx.drawImage(this.room, 0, 0);
    this.weather(L, s);
    const up = IMG[this.upk || 'mom-up'], body = IMG['mom' + n], pose = this.care && !this.still ? CARE[this.care.k].pose : 0, X = x0 + sx, U = this.ux | 0, W = UPW + U;
    if (pose === 1 || pose === 2) cx.drawImage(up, pose * W, MOM_ROWS * UPH, W, UPH - SEAM + 2, X - U + (pose === 2 ? M.d : 0), y0 + SEAM - 2, W, UPH - SEAM + 2);
    if (pose !== 1) cx.drawImage(up, U, MOM_ROWS * UPH, 172, 100, X, y0 + SEAM, 172, 100);
    { const [b, o] = this.key ? wbody(this.key, n) : [body, 0]; cx.drawImage(b, X - o, y0 + SEAM); }
    this.inside(M, X, y0, T);
    cx.drawImage(up, pose * W, M.u * UPH, W, UPH, X - U, y0, W, UPH);
    this.mimic(pose, X, y0, T);
    if (D < 150) this.lens(L, M, T);
    this.drawBits(X, y0, M);
    if (this.kickT > 0 && this.info.toe) { const [a, b] = this.info.toe, k = 1 - this.kickT / .5, S = this.at; for (let i = 0; i < 5; i++) { const g = -1.2 + i * .6 + this.ang, r = 3 + k * 7; R(X + S.x - 75 + a + Math.cos(g) * r, y0 + S.y - 75 + b + Math.sin(g) * r, 2, 2, k > .6 ? '#ffcf4a' : '#fff4dc'); } }
  },
  weather({ x0, narrow }, s) {                           // 창밖에 날리는 것
    const f = SEASON[s].fall; if (!f) return; const wx = (narrow ? x0 + 42 : x0 + 132) + WIN.x, wy = V.h + 30 + WIN.y;
    for (let i = 0; i < 12; i++) { const y = (hash(i, 1) * WIN.h + this.t * (6 + hash(i, 2) * 7)) % WIN.h, x = (hash(i, 3) * WIN.w + Math.sin(this.t + i) * 5 + WIN.w) % WIN.w; if (Math.abs(x - WIN.w / 2) > 4 && Math.abs(y - WIN.h / 2) > 4) R(wx + x, wy + y, i % 3 ? 1 : 2, 1, f); }
  },
  inside(M, X, y0, T) {
    const S = this.at = this.spot(), D = this.day, c = this.baby, fr = Math.floor(T * 14); if (fr !== this.fr) { this.fr = fr; this.info = drawBaby(c, { S: S.S, day: D, ang: this.ang, face: this.face, act: this.show, sex: G.P.sex }); }
    if (!M.path) { M.path = new Path2D(); for (let i = 0; i < M.s.length; i += 2) M.path.rect(M.s[i], M.y + i / 2, M.s[i + 1], 1); M.h = M.s.length / 2; }
    cx.save(); cx.translate(X, y0); cx.clip(M.path);
    for (const [a, b, p] of this.motes) { const y = M.y + ((b + T * .012) % 1) * M.h, i = clamp(Math.floor(y - M.y), 0, M.h - 1) * 2; R(M.s[i] + a * M.s[i + 1] + Math.sin(T * .7 + p) * 2, y, 1, 1, '#c24a3c'); }
    const nv = this.info.navel; if (nv) drawCord(M.p, [S.x - 75 + nv[0], S.y - 75 + nv[1]], T, D);
    cx.drawImage(c, Math.round(S.x - 75), Math.round(S.y - 75)); cx.restore();
  },
  mimic(pose, X, y0, T) {                                // 눈 깜빡임과 말하는 입
    const f = FACE[pose], put = a => { for (const [x, y, w, h, c] of a) R(X + x, y0 + y, w, h, INK[c]); }; if (f.shut && this.blink < 0) put(f.shut); if (f.mouth && this.care && Math.sin(T * 9) + Math.sin(T * 5.3) > .1) put(f.mouth);
  },
  lens({ x0, y0, narrow }, M, T) {                       // 아직 작을 때 보여 주는 돋보기
    const r = 33, k = clamp((150 - this.day) / 12, 0, 1), X = narrow ? V.w - r - 5 : x0 + 178, Y = y0 + 246 - (narrow ? 22 : 0), S = this.at, fx = x0 + S.x, fy = y0 + S.y; if (k <= 0) return;
    cx.save(); cx.globalAlpha = k < 1 ? Math.round(k * 4) / 4 : 1; for (let i = 0; i < 12; i++) { const u = (i + .5) / 12; R(lerp(fx + 4, X - r, u), lerp(fy, Y, u), 2, 2, i % 2 ? '#fff4dc' : '#2c0f0f'); }
    for (const [q, c] of [[r + 3, '#2c0f0f'], [r + 2, '#fff4dc'], [r, '#2c0f0f'], [r - 1, '#720a0e']]) { cx.fillStyle = c; for (let j = -q; j <= q; j++) { const w = Math.round(Math.sqrt(q * q - j * j)); cx.fillRect(X - w, Y + j, w * 2 + 1, 1); } }
    if (this.fr !== this.fr2) { this.fr2 = this.fr; drawBaby(this.big, { S: keyed([[35, 34], [56, 46], [84, 56], [150, 58]])(this.day), day: this.day, ang: this.ang, face: 1, act: this.show, sex: G.P.sex }); }
    cx.beginPath(); cx.arc(X + .5, Y + .5, r - 1, 0, 7); cx.clip(); for (let i = 0; i < 7; i++) R(X - r + (hash(i, 7) * 66 + T * 3) % 66, Y - r + hash(i, 9) * 66, 1, 1, '#c24a3c'); cx.drawImage(this.big, X - 55, Y - 55); cx.restore();
  },
  drawBits(X, y0, M) {
    for (const b of this.bits) {
      if (b.t < 0) continue; const u = b.t / b.l; if (b.k === 'heart') { const x = Math.round(X + b.x + b.vx * b.t), y = Math.round(y0 + b.y + b.vy * b.t), c = u > .75 ? '#d9587c' : '#ff7f9a'; R(x, y, 2, 1, c); R(x + 3, y, 2, 1, c); R(x, y + 1, 5, 1, c); R(x + 1, y + 2, 3, 1, c); R(x + 2, y + 3, 1, 1, c); continue; }
      const e = this.at, q = 1 - u, mx = (b.mx || 138) + b.s, my = b.my || 150, x = q * q * b.x + 2 * q * u * mx + u * u * e.x, y = q * q * b.y + 2 * q * u * my + u * u * e.y + Math.sin(b.t * 7 + b.p) * 2; cx.drawImage(tiny[b.k], Math.round(X + x - 2), Math.round(y0 + y - 2));
    }
  }
};
