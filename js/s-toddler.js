// 5단계 유아: 첫돌부터 만 6세까지. 옆에서 본 집과 놀이터와 유치원을 직접 걸어 다니며 배운다
const TDAYS = 1825, TPACE = 5.6;
const GAIT = [['엉거주춤', 26], ['아장아장', 38], ['잘 걷기', 50], ['빨리 걷기', 68], ['달리기', 92]];   // 이동 레벨 다섯 단계와 빠르기(1초에 도트)
const gait = () => clamp(Math.floor(G.P.move), 0, 4);
// x: 물건의 자리, ax: 할 때 서는 자리, d: 보는 쪽, sk: 배우는 것, beat: 박자에 맞춰 누를 수 있는지
const TACT = {
  bed: { n: '낮잠 자기', x: 92, t: 3.4, hp: 20, st: -16, cd: 18, pose: 'stand', mood: 'closed', lie: 1 },
  shelf: { n: '그림책 읽기', x: 214, t: 3.4, hp: -3, sk: { think: 6, lang: 1.5 }, pose: 'sit', beat: 1, bit: 'book', like: 'book' },
  song: { n: '노래 부르기', x: 352, ax: 314, d: 1, t: 3.4, hp: -3, st: -3, sk: { create: 5, lang: 2 }, pose: 'sing', mood: 'sing', beat: 1, bit: 'song', like: 'music' },
  block: { n: '블록 쌓기', x: 470, ax: 506, d: -1, t: 3.4, hp: -3, sk: { think: 4, create: 3 }, pose: 'write', beat: 1, like: 'block' },
  draw: { n: '그림 그리기', x: 560, ax: 520, d: 1, t: 3.4, hp: -3, sk: { create: 6 }, pose: 'draw', beat: 1, like: 'draw' },
  table: { n: '밥 먹기', x: 668, ax: 636, d: 1, t: 3, hp: 32, im: 1, st: -3, cd: 20, pose: 'chair' },
  wash: { n: '손 씻기', x: 776, ax: 760, d: 1, t: 2, im: 3, cd: 24, pose: 'hold' },
  mom: { n: '엄마와 이야기하기', t: 3, hp: -1, st: -5, sk: { lang: 6 }, pose: 'wave', mood: 'happy', beat: 1, bit: 'talk' },
  flower: { n: '꽃 관찰하기', x: 896, ax: 878, d: 1, t: 3, hp: -2, st: -5, sk: { think: 4, lang: 1 }, pose: 'squat', beat: 1, like: 'out' },
  dog: { n: '강아지 쓰다듬기', x: 1018, ax: 1000, d: 1, t: 2.6, hp: -1, st: -12, sk: { lang: 1.5 }, pose: 'squat', mood: 'happy', cd: 10, like: 'out' },
  sand: { n: '모래놀이', x: 1095, ax: 1072, d: 1, t: 3.4, hp: -4, im: .8, sk: { create: 5, move: 1 }, pose: 'squat', mood: 'happy', beat: 1, like: 'out' },
  swing: { n: '그네 타기', x: 1251, t: 3.8, hp: -3, st: -11, sk: { move: 3 }, pose: 'swing', mood: 'happy', beat: 1, like: 'out' },
  slide: { n: '미끄럼틀 타기', x: 1372, t: 4, hp: -5, st: -8, sk: { move: 4 }, pose: 'walk', mood: 'happy', cd: 5, like: 'out' },
  kbook: { n: '유치원 책 읽기', x: 1749, t: 3.4, hp: -3, sk: { think: 8, lang: 2 }, pose: 'sit', beat: 1, bit: 'book', like: 'book' },
  kblock: { n: '블록 마을 만들기', x: 1924, ax: 1948, d: -1, t: 3.4, hp: -3, sk: { think: 5, create: 4 }, pose: 'write', beat: 1, like: 'block' },
  kdraw: { n: '물감 그림 그리기', x: 2017, ax: 1984, d: 1, t: 3.4, hp: -3, sk: { create: 8 }, pose: 'draw', beat: 1, like: 'draw' },
  kpiano: { n: '노래 배우기', x: 2164, ax: 2126, d: 1, t: 3.4, hp: -3, st: -3, sk: { create: 6, lang: 3 }, pose: 'sing', mood: 'sing', beat: 1, bit: 'song', like: 'music' },
  ksnack: { n: '간식 먹기', x: 2357, ax: 2322, d: 1, t: 2.6, hp: 27, st: -4, cd: 16, pose: 'chair', like: 'snack' }
};
// 유치원 친구: 겉모습이 서로 다르다. 첫사랑에서 고른 점이 청소년기 이상형의 밑거름이 되고, 정반대(OPP)는 고를 수 없게 된다
const FRIENDS = {
  g0: { n: '서연', x: 1812, body: '통통한 몸', hair: '짧은 머리', eyes: '순한 눈매', mood: '잘 웃는 성격', like: 'snack', hi: '같이 간식 먹자!' }, g1: { n: '하린', x: 1968, body: '마른 몸', hair: '긴 머리', eyes: '또렷한 눈매', mood: '차분한 성격', like: 'book', hi: '이 책 읽어 봤어?' },
  g2: { n: '지우', x: 2080, body: '큰 키', hair: '묶은 머리', eyes: '또렷한 눈매', mood: '씩씩한 성격', like: 'out', hi: '밖에 나가서 놀자!' }, g3: { n: '나은', x: 2264, body: '작은 키', hair: '곱슬머리', eyes: '순한 눈매', mood: '수줍은 성격', like: 'music', hi: '노래… 좋아해?' },
  b0: { n: '민준', x: 1812, body: '통통한 몸', hair: '짧은 머리', eyes: '순한 눈매', mood: '잘 웃는 성격', like: 'snack', hi: '간식 나눠 줄까?' }, b1: { n: '도윤', x: 1968, body: '마른 몸', hair: '덮은 머리', eyes: '또렷한 눈매', mood: '차분한 성격', like: 'book', hi: '이건 공룡 책이야.' },
  b2: { n: '지호', x: 2080, body: '큰 키', hair: '세운 머리', eyes: '또렷한 눈매', mood: '씩씩한 성격', like: 'out', hi: '달리기 시합하자!' }, b3: { n: '하준', x: 2264, body: '작은 키', hair: '곱슬머리', eyes: '순한 눈매', mood: '수줍은 성격', like: 'draw', hi: '내 그림… 볼래?' }
};
const has = w => (w.charCodeAt(w.length - 1) - 44032) % 28 > 0, J = (w, a, b) => w + (has(w) ? a : b);   // 받침에 맞는 조사
const LIKES = { snack: '간식', book: '책', out: '바깥 놀이', music: '노래', draw: '그림', block: '블록' };
const OPP = { '통통한 몸': '마른 몸', '마른 몸': '통통한 몸', '큰 키': '작은 키', '작은 키': '큰 키', '짧은 머리': '긴 머리', '긴 머리': '짧은 머리', '덮은 머리': '짧은 머리', '곱슬머리': '생머리', '순한 눈매': '또렷한 눈매', '또렷한 눈매': '순한 눈매', '차분한 성격': '활발한 성격', '씩씩한 성격': '수줍은 성격', '수줍은 성격': '씩씩한 성격', '잘 웃는 성격': '무뚝뚝한 성격' };
const TEVENT = [{ t: '할머니가 맛있는 간식을 가져오셨습니다', hp: 8, st: -4 }, { t: '아빠와 목욕하며 놀았습니다', st: -7, im: 1 }, { t: '가족과 소풍을 다녀왔습니다', st: -9, hp: 4, sk: 'think' }, { t: '무서운 꿈을 꿨습니다', st: 7 }, { t: '큰 천둥소리에 놀랐습니다', st: 6 }, { t: '친척 동생에게 장난감을 양보했습니다', st: 3, sk: 'lang' }, { t: '텔레비전 만화 노래를 외웠습니다', st: -3, sk: 'create' }, { t: '편식해서 엄마에게 혼났습니다', st: 6, hp: -3 }];
const TKG = { m: [9.6, 12.2, 14.7, 16.8, 19, 21.3], f: [8.9, 11.5, 14.2, 16.3, 18.4, 20.7] }, TCM = { m: [75.7, 87.1, 96.5, 103.1, 109.6, 115.9], f: [74, 85.7, 95.4, 101.9, 108.4, 114.7] };   // 만 1~6세 가운데 값
const TCOLD = [130, 430, 790, 930, 1250, 1610], TSHOT = [170, 1120];
Object.assign(GLYPH, {
  left: '..............|........KK....|.......KwK....|......KwwK....|.....KwwwK....|....KwwwwK....|...KwwwwwK....|....KwwwwK....|.....KwwwK....|......KwwK....|.......KwK....|........KK....|..............', right: '..............|....KK........|....KwK.......|....KwwK......|....KwwwK.....|....KwwwwK....|....KwwwwwK...|....KwwwwK....|....KwwwK.....|....KwwK......|....KwK.......|....KK........|..............'
});
function bornToddler(sex) { const P = bornLife(sex); P.immuneB = 0; for (const k of ['think', 'create', 'lang']) P[k] = rand(4.5, 7); P.hp = rand(65, 85); P.stress = rand(8, 25); P.immune = rand(40, 62); P.momWill = rand(50, 85); P.cold = 0; P.kg1 = Math.round(TKG[sex][0] * rand(.92, 1.1) * 10) / 10; P.cm1 = Math.round(TCM[sex][0] * rand(.97, 1.03) * 10) / 10; P.stage = 'toddler'; P.clock = 0; return P; }

const Toddler = {
  minH: 262,
  enter() {
    const P = G.P; P.stage = 'toddler'; if (!(P.clock > 0 && P.clock < TDAYS)) P.clock = 0; P.done ||= {}; P.bored ||= {}; P.friends ||= {}; if (P.momWill === undefined) P.momWill = 70; if (P.birth.comp === 'macro') P.maxHp = 125;
    if (!P.clock || !P.tod0) { P.move = 0; P.walked = 0; P.done = {}; P.bored = {}; P.friends = {}; P.love = null; delete P.taste; delete P.tasteNo; P.tod0 = { hp: P.hp, stress: P.stress, immune: P.immune, think: P.think, create: P.create, lang: P.lang, momWill: P.momWill, mom: { ...P.mom } }; }
    play('toddler'); const h = $('hud'); h.hidden = false; h.dataset.s = 'womb'; $('hint').hidden = true; document.body.classList.add('playroom'); buildStats(['hp', 'stress', 'immune', 'think', 'create', 'lang', 'move']); $('stats').className = 'n7';
    $('mom').innerHTML = '<span id="gait"></span><div id="pips">' + '<i></i>'.repeat(5) + '</div><span id="where"></span>';
    pad('walk', '<button id="t-l" aria-label="왼쪽"></button><button id="t-r" aria-label="오른쪽"></button><button id="t-a" class="go"><span></span><small></small></button>'); for (const [i, k, g] of [['t-l', 'l', 'left'], ['t-r', 'r', 'right']]) { $(i).prepend(glyph(g)); hold($(i), k); } $('t-a').onclick = () => { audioOn(); if (!G.modal) this.act(); };
    Object.assign(this, { day: P.clock, t: 0, x: P.tx || 400, dir: 1, v: 0, ph: 0, cam: 0, cam0: 1, wob: 0, down: 0, do: null, near: null, cd: {}, sick: 0, busy: 0, bits: [], mood: 0, blink: 3, paint: 0, saved: 0, evt: rand(12, 18), potty: null, pot: rand(20, 30), call: null, callT: 6, last: null, veil: 0, vd: 0, warn: 0, sum: 0, dur: 0, told: {}, lab: '', press0: 0, bg: this.bg || {}, bgq: 0 });
    this.gl ||= { book: glyph('book'), song: glyph('song'), talk: glyph('talk') }; this.mom = { x: 470, dir: -1, tx: 470, wait: 2, ph: 0, out: 0 }; this.fr = (P.sex === 'm' ? ['g0', 'g1', 'g2', 'g3'] : ['b0', 'b1', 'b2', 'b3']).map(id => ({ id, x: FRIENDS[id].x, dir: 1, wait: rand(2, 5), tx: FRIENDS[id].x, ph: 0, cd: 0, hop: 0 })); if (P.done.kinder) for (const f of this.fr) P.friends[f.id] ||= { c: 0 };
    this.up = () => { G.keys.tl = G.keys.tr = false; }; this.mv = e => { if (G.keys.tl || G.keys.tr) this.aim(e); }; for (const n of ['pointerup', 'pointercancel']) addEventListener(n, this.up); addEventListener('pointermove', this.mv); this.hudPaint(); save();
    if (!P.clock) say('이제 직접 걸어 다닙니다. 아래 화살표를 누르거나 화면을 누르고 있으면 걷습니다', 6); else say(`만 ${this.age()}부터 이어서 자랍니다`, 3);
  },
  exit() { for (const n of ['pointerup', 'pointercancel']) removeEventListener(n, this.up); removeEventListener('pointermove', this.mv); G.keys = {}; document.body.classList.remove('playroom'); $('hud').hidden = true; $('mom').innerHTML = ''; $('stats').innerHTML = ''; $('stats').className = ''; pad(); say(''); },
  reset() { const P = G.P; if (P.tod0) Object.assign(P, P.tod0, { mom: { ...P.tod0.mom } }); P.clock = 0; delete P.tod0; delete P.tx; },
  resize() { this.cam0 = 1; },
  age() { const m = Math.floor((this.day + 365) / 30.4167), y = Math.floor(m / 12); return `${y}세${m % 12 ? ` ${m % 12}개월` : ''}`; },
  grow() { return clamp(this.day / TDAYS, 0, 1); },
  body(T, k) { const y = clamp(this.day / 365, 0, 5), i = Math.min(4, Math.floor(y)), P = G.P, r = (P[k] || T[P.sex][0]) / T[P.sex][0]; return lerp(T[P.sex][i], T[P.sex][i + 1], y - i) * lerp(r, k === 'cm1' ? P.gene.h : lerp(1, r, .5), Math.min(1, y / 3)); },
  weight() { return this.body(TKG, 'kg1') * lerp(1, lerp(.94, 1.05, clamp((this.dur > 5 ? this.sum / this.dur : 65) / 90, 0, 1)), this.grow()); }, height() { return this.body(TCM, 'cm1'); },
  limit() { return this.day < 183 ? DOOR - 16 : !G.P.done.kinder ? GATE - 22 : WORLD - 48; },
  place() { const x = this.x; return x < 290 ? '집 침실' : x < 610 ? '집 거실' : x < 735 ? '집 부엌' : x < DOOR ? '집 화장실' : x < 1040 ? '집 앞' : x < GATE ? '놀이터' : '유치원'; },
  face() { return this.down > 0 ? 'cry' : this.do ? this.do.A.mood || (this.do.hit > 1 ? 'happy' : 'calm') : this.sick > 0 ? 'sick' : this.mood > 0 ? 'happy' : G.P.stress > 65 || G.P.hp < 18 || this.potty ? 'sad' : 'calm'; },
  // ---- 조작
  aim(e) { const r = $('stage').getBoundingClientRect(), x = (e.clientX - r.left) / r.width * V.w; const d = x - (this.x - this.cam); G.keys.tl = d < -4; G.keys.tr = d > 4; },
  press(e) { if (this.do && this.do.A.beat) this.act(); else this.aim(e); },
  tap() { this.act(); },
  find() {                                               // 지금 할 수 있는 것 가운데 가장 가까운 것
    const P = G.P, x = this.x, O = []; for (const k in TACT) { const A = TACT[k]; if (k === 'mom') continue; if (k === 'wash' && this.potty) { O.push([k, Math.abs(x - 756) - 10]); continue; } O.push([k, Math.abs(x - A.x)]); } O.push(['mom', Math.abs(x - this.mom.x) - (this.call ? 14 : -2)]); if (P.done.kinder) for (const f of this.fr) O.push([f.id, Math.abs(x - f.x) - 2]);
    O.sort((a, b) => a[1] - b[1]); return O[0][1] < 25 ? O[0][0] : null;
  },
  act() {
    const P = G.P; if (G.modal || this.busy || this.down > 0) return; if (this.do) return this.beat(); const k = this.near; if (!k) { if (!this.told.near) { this.told.near = 1; say('책장이나 장난감 앞으로 가면 할 수 있는 일이 나옵니다', 3); } return; }
    if (FRIENDS[k]) return this.meet(k); let A = TACT[k]; if (k === 'wash' && this.potty) { this.potty = null; this.pot = rand(26, 40); this.start('pee', { n: '화장실', t: 1.8, ax: 757, d: 1, pose: 'squat', st: -8, sk: { think: 1.5 }, mood: 'calm' }); return; }
    if (this.cd[k] > 0) { say(k === 'bed' ? '아직 졸리지 않습니다' : k === 'table' || k === 'ksnack' ? '아직 배가 부릅니다' : k === 'dog' ? '강아지가 쉬고 싶어 합니다' : k === 'wash' ? '손이 이미 깨끗합니다' : '조금 쉬었다가 다시 합니다', 1.8); return; }
    if ((A.hp || 0) < 0 && P.hp < 9) { sfx('bad'); say('기운이 없습니다. 밥을 먹거나 낮잠을 자야 합니다', 2.4); return; }
    if (k === 'mom' && this.call) { const c = ICARE[this.call.k]; A = { ...A, n: c.n, sk: { [c.k]: 9 }, pose: this.call.k === 'book' ? 'sit' : this.call.k === 'song' ? 'sing' : 'wave', mood: this.call.k === 'song' ? 'sing' : 'happy', bit: this.call.k, care: this.call.k }; say(`"${pick(ICARE[this.call.k].lines)}"`, 3); this.call = null; this.callT = rand(16, 24); P.momWill = clamp(P.momWill + 2, 0, 100); } else if (k === 'mom') say(pick(['"오늘은 뭐 하고 놀았어?"', '"엄마도 우리 아가가 제일 좋아."', '"그건 뭐야? 엄마한테도 알려 줘."', '"천천히 말해도 돼. 듣고 있어."']), 2.8);
    this.start(k, A);
  },
  start(k, A) {
    const b = G.P.bored[k] || 0; if (A.ax) this.x = A.ax; if (A.d) this.dir = A.d; if (k === 'mom') this.dir = this.mom.x > this.x ? 1 : -1; this.v = 0; this.wob = 0; if (G.P.done.kinder && 'shelf song block draw'.includes(k)) { A = { ...A, sk: Object.fromEntries(Object.entries(A.sk).map(([q, v]) => [q, v * .6])) }; if (!this.told.home) { this.told.home = 1; say('집 장난감은 이제 쉽습니다. 유치원에서 더 많이 배웁니다', 3); } } this.do = { k, A, t: 0, m: A.beat ? [.3, .58, .86].map(u => ({ at: u * A.t, s: 0 })) : [], hit: 0, b, n: 0 }; sfx('click'); this.hudPaint();
    if (A.beat && !this.told.beat) { this.told.beat = 1; say('금색 칸에 왔을 때 누르면 더 많이 배웁니다', 3.6); } if (b > .75 && A.sk) say('같은 놀이만 해서 조금 지루합니다', 2);
  },
  beat() {
    const d = this.do, m = d.m.find(m => !m.s); if (!m) return; const e = Math.abs(d.t - m.at); if (e < .2) { m.s = 1; d.hit++; sfx('good'); this.bits.push({ k: 'word', w: d.hit === 3 ? '최고!' : d.hit === 2 ? '좋아!' : '잘했다!', c: '#ffe28a', t: 0, l: .9, x: this.x, y: -(this.tall() + 14) }); for (const s in d.A.sk || {}) addSk(s, d.A.sk[s] * .22 * (1 - .6 * d.b)); if (d.f) G.P.friends[d.f].c += .12; } else if (e < .55) { m.s = -1; sfx('click'); }
  },
  end(done) {
    const d = this.do, P = G.P, A = d.A; this.do = null; if (d.k === 'slide') this.x = 1470; if (!done) return; if (A.cd) this.cd[d.k] = A.cd; if (A.sk) P.bored[d.k] = Math.min(1, d.b + .3); if (A.like) this.last = { k: A.like, t: this.t }; if (d.hit > 1) this.mood = 2;
    if (A.care) { const m = P.mom; m[A.care] = Math.min(4, m[A.care] * 1.2); this.hearts(5, this.x); } if (d.k === 'pee') { say('혼자서 화장실에 다녀왔습니다', 2.6); sfx('level'); this.mood = 2.5; } if (d.f) this.played(d); save();
  },
  // ---- 친구
  meet(k) {
    const f = this.fr.find(f => f.id === k), F = FRIENDS[k], P = G.P; if (f.cd > 0) { say(`${F.n} "조금 이따가 또 놀자!"`, 2); return; } const same = this.last && this.last.k === F.like && this.t - this.last.t < 30; f.dir = this.x > f.x ? 1 : -1; this.dir = -f.dir; if (Math.abs(this.x - f.x) < 20) this.x = clamp(f.x - this.dir * 24, GATE + 10, WORLD - 48);
    this.start(k, { n: `${J(F.n, '과', '와')} 놀기`, t: 3.2, hp: -3, st: P.love && P.love.id === k ? -11 : -6, sk: { lang: 6, create: 1 }, pose: 'wave', mood: 'happy', beat: 1 }); this.do.f = k; this.do.same = same; say(`${F.n} "${same ? `너도 ${LIKES[F.like]} 좋아하는구나!` : pick([F.hi, F.hi, '우리 뭐 하고 놀까?'])}"`, 3);
  },
  played(d) {
    const P = G.P, f = this.fr.find(f => f.id === d.f), F = FRIENDS[d.f], q = P.friends[d.f] ||= { c: 0 }, b = q.c; q.c = Math.min(5, q.c + (.55 + (d.same ? .6 : 0)) * (1 - .5 * d.b)); f.cd = 7; this.hearts(d.same ? 6 : 3, f.x); if (Math.floor(q.c) > Math.floor(b)) sfx('level'); if (!d.same && !this.told['l' + d.f]) { this.told['l' + d.f] = 1; say(`${J(F.n, '은', '는')} ${J(LIKES[F.like], '을', '를')} 좋아합니다. 먼저 하고 오면 더 빨리 친해집니다`, 3.6); }
    if (!P.love && !q.no && q.c >= 3 && this.day >= 1000) this.wantLove = d.f;
  },
  async crush(id) {                                      // 첫사랑
    const P = G.P, F = FRIENDS[id]; this.busy = 1; this.wantLove = null; say(''); play('womb'); const i = await ask({ title: '자꾸 눈이 갑니다', art: bustArt(id, 'happy', '#ffd9de'), scale: 3, text: [`${J(F.n, '이', '가')} 웃으면 나도 모르게 따라 웃게 됩니다.`, `${J(F.n, '은', '는')} ${F.body}에 ${F.hair}, ${F.eyes}를 가졌고 ${F.mood}입니다.`], choices: [{ t: '좋아하는 마음이 생겼다', cls: 'go' }, '그냥 친한 친구다'] }); if (G.scene !== this) return;
    if (i) { (P.friends[id] ||= { c: 3 }).no = 1; play('toddler'); this.busy = 0; save(); return; } await this.taste(id);
  },
  async taste(id) {
    const P = G.P, F = FRIENDS[id], A = [['body', F.body], ['hair', F.hair], ['eyes', F.eyes], ['mood', F.mood]], T = {}, one = async (t, L) => { const i = await ask({ title: t, art: bustArt(id, 'calm', '#ffd9de'), scale: 3, choices: L.map(([, n]) => n) }); T[L[i][0]] = L[i][1]; return L.filter((_, j) => j !== i); };
    this.busy = 1; const L = await one(`${F.n}의 어디가 가장 좋았나요?`, A); if (G.scene !== this) return; await one('하나 더 고른다면?', L); if (G.scene !== this) return; const no = Object.values(T).map(v => OPP[v]).filter(Boolean);
    P.love = { id, n: F.n, body: F.body, hair: F.hair, eyes: F.eyes, mood: F.mood, age: this.age() }; P.taste = T; P.tasteNo = no; sfx('win');
    await ask({ title: `첫사랑, ${F.n}`, art: bustArt(id, 'happy', '#ffd9de'), scale: 3, text: [`${J(Object.values(T)[0], '과', '와')} ${J(Object.values(T)[1], '이', '가')} 마음에 남았습니다.`, '이 마음은 청소년기 이상형의 밑거름이 됩니다.', ...(no.length ? [`정반대인 ${J(no.join(', '), '은', '는')} 그때 고를 수 없습니다.`] : [])] }); if (G.scene !== this) return;
    vit('stress', -15); this.mood = 4; const f = this.fr.find(f => f.id === id); this.hearts(12, f.x); play('toddler'); this.busy = 0; save();
  },
  // ---- 큰일
  async pickOne(o, L) { this.busy = 1; this.v = 0; say(''); this.hudPaint(); const i = await ask({ ...o, choices: L.map(l => l.t ? { t: l.t, sub: l.sub } : l) }); if (G.scene !== this) return -1; const l = L[i]; if (l.st) vit('stress', l.st); if (l.hp) vit('hp', l.hp); if (l.im) vit('immune', l.im); if (l.will) G.P.momWill = clamp(G.P.momWill + l.will, 0, 100); for (const k in l.sk || {}) addSk(k, l.sk[k]); if (l.say) say(l.say, 3.4); this.busy = 0; save(); return i; },
  big() {                                                // 나이에 맞춰 한 번씩 일어나는 일
    const P = G.P, D = this.day, X = P.done, me = P.sex; if (this.do || this.down > 0) return false; if (this.wantLove) { this.crush(this.wantLove); return true; }
    if (D >= 183 && !X.door) { X.door = 1; say('이제 집 밖으로 나갈 수 있습니다. 오른쪽 끝이 현관입니다', 4); sfx('level'); return false; }
    for (const y of [1, 2, 3, 4]) if (D >= y * 365 && !X['y' + y]) { X['y' + y] = 1; if (y !== 2) { say(`만 ${y + 1}세 생일입니다. 키 ${this.height().toFixed(0)}cm, 몸무게 ${this.weight().toFixed(1)}kg`, 3.6); sfx('win'); this.mood = 3; vit('stress', -6); this.hearts(6, this.x); } }
    if (D >= 540 && !X.no) { X.no = 1; this.pickOne({ title: '"싫어!"', art: bustArt(me, 'sad'), text: ['엄마가 외투를 입히려고 합니다.', '요즘은 뭐든지 "싫어!"라는 말이 먼저 나옵니다.'] }, [{ t: '"싫어! 내가 할 거야!"', sub: '창의력이 오르고 스트레스가 줄지만, 엄마가 지침', st: -8, will: -8, sk: { create: 5 }, say: '단추를 하나씩 어긋나게 끼웠지만, 혼자 해냈습니다' }, { t: '얌전히 입는다', sub: '언어가 오르지만 스트레스가 조금 늘어남', st: 4, will: 6, sk: { lang: 5 }, say: '"고마워. 우리 아가 다 컸네."' }]); return true; }
    if (D >= 730 && !X.kinder) { this.enroll(); return true; }
    if (D >= 1010 && !X.fight) { X.fight = 1; const f = pick(this.fr), F = FRIENDS[f.id], q = P.friends[f.id]; this.pickOne({ title: '장난감이 하나뿐입니다', art: bustArt(f.id, 'sad', '#cfe3ec'), scale: 3, text: [`${J(F.n, '과', '와')} 같은 장난감을 잡았습니다.`] }, [{ t: '먼저 가지고 놀라고 한다', sub: '친해지고 언어가 오르지만 스트레스가 늘어남', st: 6, sk: { lang: 5 }, say: `${F.n} "고마워! 다음엔 네가 먼저 해."` }, { t: '번갈아 놀자고 규칙을 정한다', sub: '사고력이 오름', sk: { think: 6 }, say: '열까지 세고 바꾸기로 했습니다' }, { t: '꼭 쥐고 놓지 않는다', sub: '스트레스가 줄지만 사이가 멀어짐', st: -7, say: `${J(F.n, '이', '가')} 토라졌습니다` }]).then(i => { if (i === 0) q.c = Math.min(5, q.c + .8); if (i === 2) q.c = Math.max(0, q.c - .8); }); return true; }
    if (D >= 1530 && !X.show) { X.show = 1; const a = P.create + P.lang * .5, b = P.move * 2.2, good = (v, n) => v + rand(-2, 2) > n; this.pickOne({ title: '유치원 재롱잔치', art: bustArt(me, 'happy', '#ffd98a'), scale: 3, text: ['무대에 불이 켜졌습니다. 엄마와 아빠가 맨 앞줄에서 손을 흔듭니다.'] }, [{ t: '큰 소리로 노래한다', sub: `창의력 Lv${Math.floor(P.create)}, 언어 Lv${Math.floor(P.lang)}` }, { t: '신나게 춤춘다', sub: `이동 Lv${Math.floor(P.move)}` }, { t: '엄마를 부른다', sub: '스트레스가 줄어듦' }]).then(i => { if (i < 0) return; const ok = i === 0 ? good(a, 12) : i === 1 ? good(b, 11) : 0; if (i === 2) { vit('stress', -12); say('엄마가 달려와 꼭 안아 줬습니다', 3.4); } else if (ok) { vit('stress', -10); addSk(i ? 'move' : 'create', 8); this.mood = 4; this.hearts(10, this.x); sfx('win'); P.momWill = clamp(P.momWill + 15, 0, 100); say('박수가 쏟아졌습니다. 엄마가 눈물을 닦습니다', 3.6); } else { vit('stress', 6); addSk(i ? 'move' : 'create', 3); say('중간에 까먹었지만, 끝까지 무대에 서 있었습니다', 3.6); } }); return true; }
    if (D >= TDAYS - 24 && !P.love && !X.last && X.kinder) { X.last = 1; this.busy = 1; const S = [...this.fr].sort((a, b) => P.friends[b.id].c - P.friends[a.id].c); ask({ title: '유치원 졸업을 앞두고', art: bustArt(me, 'calm', '#ffd9de'), scale: 3, text: ['가장 자주 떠오르는 친구가 있나요?'], choices: [...S.map(f => ({ t: FRIENDS[f.id].n, sub: `${FRIENDS[f.id].body}, ${FRIENDS[f.id].hair}, ${FRIENDS[f.id].mood}` })), '아직 잘 모르겠다'] }).then(i => { if (G.scene !== this) return; if (i < S.length) this.taste(S[i].id); else this.busy = 0; }); return true; }
    return false;
  },
  async enroll() {
    const P = G.P; P.done.kinder = 1; P.done.y2 = 1; for (const f of this.fr) P.friends[f.id] = { c: 0 }; this.potty = null;
    const i = await this.pickOne({ title: '유치원에 들어갑니다', art: bustArt(P.sex, 'sad', '#a6d2ea'), scale: 3, text: [`만 3세가 되었습니다. 키 ${this.height().toFixed(0)}cm, 몸무게 ${this.weight().toFixed(1)}kg.`, '유치원 문 앞에서 엄마가 손을 놓습니다.'] }, [{ t: '씩씩하게 들어간다', sub: '이동과 언어가 오르지만 스트레스가 늘어남', st: 7, sk: { move: 2, lang: 3 } }, { t: '엄마를 꼭 안고 운다', sub: '스트레스가 줄지만 엄마가 마음 아파함', st: -5, will: -6 }]); if (i < 0) return; this.busy = 1; this.vd = 1; await new Promise(r => setTimeout(r, 350)); if (G.scene !== this) return; this.x = GATE + 30; this.dir = 1; this.cam0 = 1; this.vd = -1;
    await ask({ title: '새 친구 네 명', art: this.fourArt(), scale: 2, html: '<ul class="sum pals">' + this.fr.map(f => { const F = FRIENDS[f.id]; return `<li><b>${F.n}</b><span>${F.body}, ${F.hair}, ${F.mood}</span></li>`; }).join('') + '</ul><p>자주 놀면 친해집니다. 유치원에서는 집보다 더 많이 배웁니다.</p>' }); if (G.scene !== this) return; this.busy = 0; say('유치원은 놀이터 오른쪽에 있습니다. 언제든 집으로 돌아갈 수 있습니다', 4.4); save();
  },
  fourArt() { const c = document.createElement('canvas'); c.width = 176; c.height = 84; const k = c.getContext('2d'); R(0, 0, 176, 84, '#fbeecb', k); R(0, 58, 176, 26, '#a8d8c0', k); R(0, 78, 176, 6, '#d9ab74', k); this.fr.forEach((f, i) => { drawKid(24 + i * 43, 81, { who: f.id, u: .8, dir: 1, mood: 'calm' }, k); }); return c; },
  hearts(n, x) { for (let i = 0; i < n; i++) this.bits.push({ k: 'heart', x: x + rand(-14, 14), y: -rand(46, 62), vx: rand(-5, 5), vy: rand(-18, -9), t: -i * .1, l: 1.4 }); },
  tall() { return lerp(46, 64, this.grow()); },
  // ---- 시간
  update(dt) {
    const P = G.P; this.t += dt; this.veil = clamp(this.veil + this.vd * dt / .3, 0, 1); for (const b of this.bits) b.t += dt; this.bits = this.bits.filter(b => b.t < b.l); if ((this.paint -= dt) < 0) { this.paint = .1; this.hudPaint(); } this.camera(dt); this.scenery(dt); this.people(dt); if (this.busy) return;
    const p0 = this.day, D = this.day = Math.min(TDAYS, p0 + TPACE * dt); P.clock = D; P.tx = Math.round(this.x); for (const k in this.cd) this.cd[k] -= dt; for (const k in P.bored) P.bored[k] = Math.max(0, P.bored[k] - dt * .022); this.mood -= dt; if ((this.blink -= dt) < -.13) this.blink = rand(2, 4.5); this.sum += P.hp / P.maxHp * 100 * dt; this.dur += dt; P.momWill = clamp(P.momWill + .12 * dt, 0, 100);
    this.walk(dt); if (this.do) this.doing(dt); else this.near = this.down > 0 ? null : this.find();
    vit('hp', -.42 * dt); vit('stress', (P.hp < 20 ? .75 : .3) * dt); vit('immune', .03 * dt); if (this.sick > 0 && (this.sick -= dt) <= 0) { vit('immune', 4); say('열이 내렸습니다. 앓고 나서 면역력이 조금 올랐습니다', 3); }
    if (P.hp < 18 && !this.warn) { this.warn = 1; say('배가 고프고 기운이 없습니다. 부엌에서 밥을 먹거나 침실에서 쉬세요', 3.4); sfx('bad'); } else if (P.hp > 35) this.warn = 0;
    if (P.hp <= 2 && !this.do) { this.carry(); return; } if (P.stress >= 92 && !this.do && this.down <= 0) { this.down = 3.4; vit('stress', -34); P.momWill = clamp(P.momWill - 5, 0, 100); sfx('cry'); say('스트레스가 가득 차 바닥에 주저앉아 떼를 썼습니다', 3.4); }
    for (const d of TSHOT) if (p0 < d && D >= d) { vit('stress', 5); vit('immune', 6); say('예방접종을 했습니다. 따끔하지만 면역력이 올랐습니다', 3); flashStat('immune'); }
    for (const d of TCOLD) if (p0 < d && D >= d) { if (Math.random() < clamp(1.1 - P.immune / 80 + (P.hp < 25 ? .2 : 0), .06, .8)) { this.sick = 9; vit('hp', -12); vit('stress', 7); sfx('hit'); say('감기에 걸려 열이 납니다. 손을 자주 씻으면 면역력이 오릅니다', 3.6); } else { say('감기가 돌았지만 면역력으로 이겨 냈습니다', 2.8); flashStat('immune'); } }
    if (!this.big()) this.small(dt); if (D >= TDAYS && !this.do && !this.busy) this.finish(); if ((this.saved += dt) > 6) { this.saved = 0; save(); }
  },
  small(dt) {                                            // 자잘한 일: 바깥일, 화장실, 엄마가 부르는 일
    const P = G.P, D = this.day; if ((this.evt -= dt) < 0 && !this.do && capTimer <= 0) { this.evt = rand(17, 25); const e = pick(TEVENT); say(e.t, 2.8); if (e.st) vit('stress', e.st); if (e.hp) vit('hp', e.hp); if (e.im) vit('immune', e.im); if (e.sk) addSk(e.sk, 1.5); if (e.st < 0) this.mood = 2; }
    if (this.potty) { if ((this.potty.t -= dt) <= 0 && !this.do) { this.potty = null; this.pot = rand(26, 40); vit('stress', 9); P.momWill = clamp(P.momWill - 4, 0, 100); this.down = 1.8; sfx('bad'); say(this.x < GATE ? '바지에 실수했습니다. "괜찮아, 다음엔 엄마한테 말해 줘."' : '바지에 실수했습니다. 선생님이 옷을 갈아입혀 주셨습니다', 3.2); } } else if (D > 330 && D < 720 && !this.do && (this.pot -= dt) < 0 && this.x < 1100) { this.potty = { t: 14, d: 14 }; sfx('bad'); say('화장실에 가고 싶습니다. 부엌 옆 화장실로 가세요', 3.2); }
    if (this.call) { if ((this.call.t -= dt) <= 0) { P.mom[this.call.k] = Math.max(.35, P.mom[this.call.k] * .9); this.call = null; this.callT = rand(14, 22); } } else if ((this.callT -= dt) < 0 && !this.do && Math.abs(this.mom.x - this.x) < 330) { const m = P.mom; let r = rand(m.book + m.song + m.talk), k = 'talk'; for (const q in m) if ((r -= m[q]) < 0) { k = q; break; } this.call = { k, t: 11, d: 11 }; if (capTimer <= 0) say({ book: '"책 읽어 줄까? 엄마한테 와."', song: '"같이 노래하자. 이리 와."', talk: '"아가, 엄마랑 이야기하자."' }[k], 2.8); }
  },
  walk(dt) {
    const P = G.P, K = G.keys, g = gait(), dir = (K.r || K.tr ? 1 : 0) - (K.l || K.tl ? 1 : 0); if (this.down > 0) { this.down -= dt; this.v = 0; return; } if (this.do) { if (K.l || K.r) { if ((this.press0 += dt) > .4 && this.do.k !== 'slide') { this.end(0); this.press0 = 0; } } else this.press0 = 0; return; } this.press0 = 0;
    const top = GAIT[g][1] * (this.sick > 0 ? .6 : 1) * (P.hp < 10 ? .6 : 1); this.v += (dir * top - this.v) * Math.min(1, dt * (g > 2 ? 7 : 10)); if (Math.abs(this.v) < 1 && !dir) this.v = 0; if (dir) this.dir = dir; const x0 = this.x, lim = this.limit(); this.x = clamp(this.x + this.v * dt, 48, lim); const s = Math.abs(this.x - x0);
    if (dir > 0 && this.x >= lim - .5 && !this.do) { if (capTimer <= 0) say(this.day < 183 ? '현관문은 아직 혼자 열 수 없습니다. 18개월이 되면 나갈 수 있습니다' : !P.done.kinder ? '유치원은 만 3세부터 다닙니다' : '유치원 끝입니다', 2.6); }
    if (s) { P.walked += s; this.ph += s / (g === 0 ? 15 : g < 3 ? lerp(22, 32, this.grow()) : lerp(32, 48, this.grow())); const b = Math.floor(P.move); addSk('move', s / 85); if (g > 2) vit('hp', -.012 * s / 1.6); if (Math.floor(P.move) > b && b < 4) { say(['', '이제 아장아장 걸을 수 있습니다', '이제 잘 걷습니다. 더는 넘어지지 않습니다', '이제 빨리 걸을 수 있습니다', '이제 달릴 수 있습니다!'][b + 1], 3); this.mood = 2.4; this.hearts(4, this.x); } if (!P.done.step && P.walked > 30) { P.done.step = 1; say('첫걸음을 뗐습니다! 엄마가 손뼉을 칩니다', 3.4); sfx('win'); this.mood = 3; this.hearts(8, this.x); P.momWill = clamp(P.momWill + 10, 0, 100); } }
    if (g < 2) { this.wob = clamp(this.wob + (s ? (g ? .2 : .4) : -1.3) * dt, 0, 1); if (this.wob >= 1) { this.wob = 0; this.down = 1.7; this.v = 0; vit('hp', -2); vit('stress', 4); sfx('hit'); say(this.told.fall ? pick(['엉덩방아를 찧었습니다', '"아야!"', '"괜찮아, 다시 일어나 보자."']) : '중심을 잃고 넘어졌습니다. 머리 위 막대가 차기 전에 잠깐 멈추세요', this.told.fall ? 1.8 : 3.6); this.told.fall = 1; } } else this.wob = 0;
  },
  doing(dt) {
    const d = this.do, A = d.A, P = G.P, q = Math.min(dt, A.t - d.t) / A.t; d.t += dt; for (const k in A.sk || {}) addSk(k, A.sk[k] * q * (1 - .6 * d.b) * (P.stress > 65 ? .7 : 1) * (this.sick > 0 ? .5 : 1)); if (A.hp) vit('hp', A.hp * q); if (A.st) vit('stress', A.st * q * (A.sk ? 1 - .5 * d.b : 1)); if (A.im) vit('immune', A.im * q); for (const m of d.m) if (!m.s && d.t > m.at + .2) m.s = -1;
    if ((d.n -= dt) < 0) { d.n = .5; if (A.bit) this.bits.push({ k: A.bit, x: this.x + rand(-10, 10) + this.dir * 8, y: -this.tall() * .8, vx: rand(-8, 8), vy: -16, t: 0, l: 1.2 }); else if (d.k === 'wash') this.bits.push({ k: 'drop', x: this.x + 18, y: -30, vx: rand(-10, 10), vy: -8, t: 0, l: .7 }); }
    if (d.t >= A.t) this.end(1);
  },
  async carry() { const P = G.P; this.busy = 1; this.vd = 1; say('기운이 다 떨어져 주저앉았습니다. 엄마가 안아서 집으로 데려갑니다', 3.4); sfx('cry'); await new Promise(r => setTimeout(r, 700)); if (G.scene !== this) return; this.x = 636; this.cam0 = 1; this.vd = -1; P.hp = 24; vit('stress', 10); P.momWill = clamp(P.momWill - 6, 0, 100); this.potty = null; this.busy = 0; this.start('table', TACT.table); },
  // ---- 엄마와 친구들
  people(dt) {
    const m = this.mom, P = G.P, follow = this.x > DOOR - 40 && !P.done.kinder; if (follow) { m.out = 1; m.tx = clamp(this.x - this.dir * 34, 700, GATE - 40); } else if (m.out && this.x < DOOR) { m.out = 0; m.tx = 560; } const talk = this.do && this.do.k === 'mom'; if (talk) { m.dir = this.x > m.x ? 1 : -1; m.v = 0; } else { const e = m.tx - m.x, sp = follow || m.x > DOOR ? Math.max(34, Math.abs(e) * 1.2) : 24; if (Math.abs(e) > (follow ? 10 : 2)) { m.v = Math.sign(e) * Math.min(sp, Math.abs(e) / dt); m.x += m.v * dt; m.dir = Math.sign(e); m.ph += Math.abs(m.v) * dt / 46; } else { m.v = 0; if ((m.wait -= dt) < 0 && !this.call) { m.wait = rand(4, 9); m.tx = rand(330, 700); } if (this.call) m.dir = this.x > m.x ? 1 : -1; } if (this.call && !follow) m.tx = m.x; }
    if (P.done.kinder) for (const f of this.fr) { f.cd -= dt; f.hop = Math.max(0, f.hop - dt); if (this.do && this.do.f === f.id) { f.v = 0; f.hop = .3; continue; } const e = f.tx - f.x; if (Math.abs(e) > 1) { f.v = Math.sign(e) * 20; f.x += f.v * dt; f.dir = Math.sign(e); f.ph += 20 * dt / 26; } else { f.v = 0; if ((f.wait -= dt) < 0) { f.wait = rand(3, 7); f.tx = FRIENDS[f.id].x + rand(-14, 14); } else if (Math.abs(this.x - f.x) < 40) f.dir = this.x > f.x ? 1 : -1; } }
  },
  camera(dt) { const t = clamp(this.x - V.w / 2 + this.dir * Math.min(24, V.w * .08), 0, WORLD - V.w); if (this.cam0) { this.cam = t; this.cam0 = 0; } else this.cam += (t - this.cam) * Math.min(1, dt * 3.4); },
  scenery(dt) { const s = seasonAt(DUE + 365 + this.day), sex = G.P.sex; this.season = s; const need = (k, f) => this.bg[k] ||= f(); need('h' + sex + s, () => homeArt(sex, s)); need('o' + s, () => outArt(s)); need('k' + s, () => kinderArt(s)); if ((this.bgq += dt) > .7) { this.bgq = 0; const n = (s + 1) % 4; for (const [k, f] of [['h' + sex + n, () => homeArt(sex, n)], ['o' + n, () => outArt(n)], ['k' + n, () => kinderArt(n)]]) if (!this.bg[k]) { this.bg[k] = f(); break; } } },
  hudPaint() {
    if (G.scene !== this) return; hud('유아', `만 ${this.age()} · ${this.weight().toFixed(1)}kg`, this.grow()); paintStats(); const g = gait(), set = (e, t) => { if (e.textContent !== t) e.textContent = t; }; set($('gait'), GAIT[g][0]); set($('where'), this.place()); [...$('pips').children].forEach((e, i) => { e.className = i <= g ? 'on' : ''; });
    const d = this.do, k = this.near, b = $('t-a'); let t, s, on = 1; if (d) { const m = d.m.find(m => !m.s), hot = m && Math.abs(d.t - m.at) < .24; t = hot ? '지금!' : d.A.n; s = d.m.length ? `${d.hit}번 맞춤` : ''; b.classList.toggle('hot', !!hot); on = d.m.length; } else { b.classList.remove('hot'); if (k) { const A = TACT[k]; t = FRIENDS[k] ? `${J(FRIENDS[k].n, '과', '와')} 놀기` : k === 'wash' && this.potty ? '화장실 가기' : k === 'mom' && this.call ? ICARE[this.call.k].n : k === 'flower' && this.season === 3 ? '눈 관찰하기' : A.n; s = FRIENDS[k] ? '언어' : k === 'mom' && this.call ? LABEL[ICARE[this.call.k].k] + ' 많이' : k === 'wash' && this.potty ? '' : [...Object.keys(A.sk || {}).slice(0, 2).map(q => LABEL[q]), ...(A.hp > 0 ? ['체력'] : []), ...(A.im > 1 ? ['면역력'] : []), ...(A.st < -9 ? ['스트레스 줄임'] : [])].join(', '); on = !(this.cd[k] > 0) && !(FRIENDS[k] && this.fr.find(f => f.id === k).cd > 0); } else { t = '하기'; s = this.down > 0 ? '일어나는 중' : '물건 앞에서 눌러요'; on = 0; } } const key = t + s + on; if (key !== this.lab) { this.lab = key; b.firstChild.textContent = t; b.lastChild.textContent = s; b.classList.toggle('off', !on); }
  },
  async finish() {
    const P = G.P, kg = this.weight(), cm = this.height(), row = (n, v) => `<li><span>${n}</span><b>${v}</b></li>`, best = this.fr.reduce((a, b) => (P.friends[a.id] || { c: 0 }).c >= (P.friends[b.id] || { c: 0 }).c ? a : b); this.busy = 1; say(''); this.hudPaint(); sfx('win'); P.kg6 = Math.round(kg * 10) / 10; P.cm6 = Math.round(cm * 10) / 10; P.maxHp = 100; P.hp = Math.min(100, P.hp); P.stage = 'child'; P.clock = 0; save(); const L = P.love;
    const i = await ask({ title: '유치원을 졸업했습니다', art: L ? this.pairArt(L.id) : bustArt(P.sex, 'happy', '#ffd98a'), scale: 3, html: '<ul class="sum">' + row('키', cm.toFixed(1) + 'cm') + row('몸무게', kg.toFixed(1) + 'kg') + row('체력', Math.round(P.hp)) + row('스트레스', Math.round(P.stress)) + row('면역력', Math.round(P.immune)) + row('걸은 거리', (P.walked / 60).toFixed(0) + 'm') + row('창의력', 'Lv' + Math.floor(P.create)) + row('사고력', 'Lv' + Math.floor(P.think)) + row('언어', 'Lv' + Math.floor(P.lang)) + row('이동', 'Lv' + Math.floor(P.move)) + row('친한 친구', FRIENDS[best.id].n) + row('첫사랑', L ? L.n : '아직 모름') + `</ul><p>${L ? `${J(L.n, '과', '와')}는 다른 초등학교에 갑니다. 좋았던 점은 ${Object.values(P.taste).join(', ')}입니다. ` : ''}${P.birth.comp === 'macro' ? '크게 태어나 얻은 체력 125는 여기서 100으로 돌아갑니다. ' : ''}초등학생이 되면 사고력은 추론, 언어는 사교성, 이동은 운동신경으로 바뀝니다.</p><p>다음 어린이 단계는 아직 만드는 중입니다.</p>`, choices: [{ t: '유아 단계 다시 하기', cls: 'go' }, '로비로 나가기'] });
    if (i) go(Lobby); else { this.reset(); go(Toddler); }
  },
  pairArt(id) { const c = document.createElement('canvas'); c.width = 110; c.height = 84; const k = c.getContext('2d'); R(0, 0, 110, 84, '#ffd9de', k); for (let i = 0; i < 30; i++) R(hash(i, 4) * 110, hash(i, 8) * 74, 2, 2, ['#fff4dc', '#ffc3cc', '#ff9bb5'][i % 3], k); R(0, 78, 110, 6, '#d9ab74', k); [[G.P.sex, 36, 1], [id, 76, -1]].forEach(([w, x, d]) => { drawKid(x, 81, { who: w, u: 1, pose: w.length > 1 ? 'stand' : 'wave', dir: d, mood: 'happy' }, k); }); return c; },
  // ---- 그리기
  draw() {
    const T = this.t, P = G.P, narrow = V.w < 330, Y = V.h - (G.land ? 44 : narrow ? 70 : 56), oy = Y - GR, cam = Math.round(this.cam), s = this.season ?? 0, S = SEASON[s], sx = x => Math.round(x - cam); R(0, 0, V.w, V.h, S.sky[0]); const H = [[this.bg['h' + P.sex + s], 0], [this.bg['o' + s], DOOR], [this.bg['k' + s], GATE]]; for (const [c, x] of H) if (c && sx(x) < V.w && sx(x) + c.width > 0) cx.drawImage(c, sx(x), oy);
    if (S.fall && sx(DOOR) < V.w && sx(GATE) > 0) for (let i = 0; i < 26; i++) { const y = (hash(i, 1) * 220 + T * (14 + hash(i, 5) * 10)) % 220, x = DOOR + 8 + (hash(i, 3) * 820 + Math.sin(T + i) * 10) % 820; R(sx(x), Y - 220 + y, 2, 2, S.fall); }
    const door = (x, open) => { if (sx(x) < -60 || sx(x) > V.w + 20) return; if (open) { R(sx(x) - 1, Y - 78, 6, 78, ink); R(sx(x), Y - 77, 4, 77, '#c98f5e'); } else { R(sx(x) - 5, Y - 142, 9, 142, ink); R(sx(x) - 4, Y - 142, 7, 142, '#e9d8b8'); R(sx(x) - 4, Y - 78, 7, 78, '#c98f5e'); R(sx(x) - 3, Y - 40, 2, 4, '#ffcf4a'); } }; door(DOOR, this.day >= 183);
    const d = this.do, u = d ? clamp(d.t / d.A.t, 0, 1) : 0, g = gait(), g01 = this.grow(); this.swing(sx, Y, T, d && d.k === 'swing' ? 1 : 0); if (sx(1024) > -40 && sx(1024) < V.w + 40) dogArt(sx(1024), Y, T, d && d.k === 'dog');
    // 어른과 친구
    const m = this.mom, ma = d && d.k === 'mom'; drawKid(sx(m.x), Y, { who: 'mom', pose: ma ? d.A.care === 'book' ? 'read' : 'squat' : m.v ? 'walk' : this.call ? 'wave' : 'stand', ph: ma ? T * .5 : m.v ? m.ph : T * .4, dir: m.dir, mood: ma || this.call ? 'happy' : 'calm', t: T, blink: T % 4.1 < .13 }); if (P.done.kinder) { drawKid(sx(2214), Y, { who: 'teacher', pose: d && d.k === 'kpiano' ? 'sing' : Math.abs(this.x - 2214) < 90 && !d ? 'wave' : 'stand', ph: T * .5, dir: -1, mood: d && d.k === 'kpiano' ? 'sing' : 'calm', t: T, blink: T % 3.7 < .13 }); for (const f of this.fr) if (sx(f.x) > -40 && sx(f.x) < V.w + 40) drawKid(sx(f.x), Y + 1 - (f.hop > 0 ? Math.abs(Math.sin(T * 7)) * 3 : 0), { who: f.id, u: g01 * .95, pose: f.hop > 0 ? 'wave' : f.v ? 'walk' : 'stand', ph: f.v ? f.ph : T * .5 + f.x, dir: f.dir, mood: f.hop > 0 ? 'happy' : 'calm', t: T, blink: (T + f.x) % 3.9 < .13 }); }
    // 주인공
    let X = this.x, Z = 0, pose = 'stand', ph = T * .45, dir = this.dir, lie = 0; if (this.down > 0) { pose = 'fall'; ph = T * 1.6; } else if (d) { pose = d.A.pose; ph = T * (pose === 'sing' ? 1 : pose === 'swing' ? .9 : 1.3); if (d.k === 'swing') { const a = Math.sin(T * 2.6) * .62; X = 1251 + Math.sin(a) * 60; Z = -82 + Math.cos(a) * 62 + 9; dir = 1; } else if (d.k === 'slide') { dir = 1; if (u < .36) { X = 1370; Z = -62 * u / .36; pose = 'walk'; ph = u * 9; } else if (u < .46) { X = lerp(1374, 1392, (u - .36) / .1); Z = -62; pose = 'walk'; } else if (u < .82) { const w = ((u - .46) / .36) ** 1.5; X = lerp(1394, 1452, w); Z = lerp(-60, -5, w); pose = 'swing'; } else { X = lerp(1458, 1470, (u - .82) / .18); pose = 'wave'; } } else if (d.k === 'bed') { lie = 1; X = 103; Z = -29; dir = 1; } else if (d.k === 'pee') Z = -13; } else if (this.v) { pose = g === 0 ? 'waddle' : g < 3 ? 'walk' : 'run'; ph = this.ph; if (g === 1 && this.wob > .55) pose = 'waddle'; }
    const f = drawKid(sx(X), Y + Z + (d && !d.A.lie && !['swing', 'slide'].includes(d.k) ? 1 : 0), { who: P.sex, u: g01, pose, ph, dir, mood: this.face(), t: T, blink: this.blink < 0, lie }), top = Z + f.top; if (d) this.prop(d, sx, Y, X, dir, u, T);
    this.over(sx, Y, X, top, d, T); this.drawBits(sx, Y); if (this.veil > 0) { cx.globalAlpha = Math.ceil(this.veil * 5) / 5; R(0, 0, V.w, V.h, '#fff4dc'); cx.globalAlpha = 1; }
  },
  swing(sx, Y, T, on) { const a = calmMotion && !on ? 0 : Math.sin(T * 2.6) * (on ? .62 : .05), x = 1251 + Math.sin(a) * 60, y = Y - 82 + Math.cos(a) * 62; if (sx(x) < -60 || sx(x) > V.w + 60) return; for (const o of [-9, 9]) for (let i = 0; i < 62; i += 2) R(sx(lerp(1251 + o, x + o, i / 62)), lerp(Y - 81, y, i / 62), 1, 2, i % 4 ? '#8f8aa0' : '#d8d5e2'); R(sx(x) - 13, y - 1, 26, 5, ink); R(sx(x) - 12, y, 24, 3, '#ffb14a'); },
  prop(d, sx, Y, X, dir, u, T) {
    if (d.k === 'bed') { const c = G.P.sex === 'm' ? ['#4d82b3', '#74aad3', '#a3cdea'] : ['#cc7391', '#e898b1', '#f7bfd0'], a = sx(X + 3), b = sx(137); R(a - 1, Y - 49, b - a + 2, 24, ink); R(a, Y - 48, b - a, 22, c[1]); R(a, Y - 48, 5, 22, '#fff4dc'); for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2 && a + 5 + i * 8 < b) R(a + 5 + i * 8, Y - 48 + j * 11, Math.min(8, b - a - 5 - i * 8), 11, c[2]); R(a, Y - 28, b - a, 2, c[0]); for (let i = 0; i < 3; i++) { const v = (T * .5 + i / 3) % 1; ptext('z', sx(76) + v * 18, Y - 62 - v * 26, '#dfe6ff'); } }
    else if (d.k === 'sand') for (let i = 0; i < 4; i++) { const v = (T * 1.6 + i / 4) % 1; R(sx(X) + dir * (20 + i * 3), Y - 4 - Math.sin(v * 3.1) * 9, 2, 2, '#ecd08f'); }
  },
  over(sx, Y, X, top, d, T) {                            // 머리 위 표시: 할 수 있는 일, 박자 막대, 균형, 말풍선
    const k = this.near, y0 = Y + top - 8; if (this.potty) { const p = this.potty, x = sx(X); R(x - 13, y0 - 21, 26, 20, ink); R(x - 12, y0 - 20, 24, 18, '#fff8e6'); R(x - 4, y0 - 17, 8, 5, '#ffffff'); R(x - 4, y0 - 17, 8, 1, '#8fa3b5'); R(x - 3, y0 - 12, 6, 5, '#c4d3da'); R(x - 12, y0 - 3, 24 * clamp(p.t / p.d, 0, 1), 2, '#e0475a'); }
    if (d && d.m.length) { const w = 56, x = sx(X) - w / 2, y = Math.max(20, y0 - 12); R(x - 2, y - 2, w + 4, 11, ink); R(x - 1, y - 1, w + 2, 9, '#fff4dc'); R(x, y, w, 7, '#5a4356'); for (const m of d.m) R(x + m.at / d.A.t * w - 3, y, 7, 7, m.s === 1 ? '#7fd6a2' : m.s < 0 ? '#8d7686' : '#ffcf4a'); R(x + clamp(d.t / d.A.t, 0, 1) * w - 1, y - 3, 3, 13, ink); R(x + clamp(d.t / d.A.t, 0, 1) * w, y - 2, 1, 11, '#ffffff'); }
    else if (this.wob > .12 && !d) { const x = sx(X) - 13, y = y0 - 6; R(x - 1, y - 1, 28, 6, ink); R(x, y, 26, 4, '#5a4356'); R(x, y, 26 * this.wob, 4, this.wob > .65 ? '#e0475a' : '#ffcf4a'); }
    const arrow = (x, y, c) => { const b = calmMotion ? 0 : Math.round(Math.abs(Math.sin(T * 4)) * 3); for (let i = 0; i < 5; i++) { R(x - 5 + i, y - 6 + i - b, 11 - i * 2, 1, i === 0 ? ink : c); R(x - 6 + i, y - 6 + i - b, 1, 1, ink); R(x + 6 - i, y - 6 + i - b, 1, 1, ink); } }; if (k && !d && this.down <= 0) { const f = this.fr.find(f => f.id === k), A = TACT[k]; arrow(sx(f ? f.x : k === 'mom' ? this.mom.x : A.x), Y - (f ? 82 : k === 'mom' ? 100 : { shelf: 94, kpiano: 68, swing: 92, slide: 84, bed: 60 }[k] || 48), this.cd[k] > 0 ? '#b9a98c' : '#ffcf4a'); }
    if (this.call) { const c = this.call, x = sx(this.mom.x), y = Y - 112; R(x - 13, y - 14, 26, 22, ink); R(x - 12, y - 13, 24, 20, '#fff8e6'); R(x - 2, y + 8, 5, 3, ink); cx.drawImage(this.gl[c.k], x - 7, y - 11); R(x - 12, y + 5, 24 * clamp(c.t / c.d, 0, 1), 2, '#ff9bb5'); }
    if (G.P.done.kinder) for (const f of this.fr) { const x = sx(f.x); if (d && d.f !== f.id || Math.abs(this.x - f.x) > 70 || x < -30 || x > V.w + 30) continue; const c = (G.P.friends[f.id] || { c: 0 }).c, love = G.P.love && G.P.love.id === f.id, y = Y - (FRIENDS[f.id].body === '큰 키' ? 76 : 72) - (d ? 26 : 0); ptext(FRIENDS[f.id].n, x, y - 3, love ? '#ffb3c4' : '#fff8e6', { align: 'center' }); for (let i = 0; i < 5; i++) { const hx = x - 14 + i * 6, q = i < Math.floor(c + .001) ? '#ff6f93' : '#5a4356'; R(hx, y, 2, 1, q); R(hx + 3, y, 2, 1, q); R(hx, y + 1, 5, 1, q); R(hx + 1, y + 2, 3, 1, q); R(hx + 2, y + 3, 1, 1, q); } }
  },
  drawBits(sx, Y) { for (const b of this.bits) { if (b.t < 0) continue; const x = sx(b.x + (b.vx || 0) * b.t), y = Math.round(Y + b.y + (b.vy || 0) * b.t); if (b.k === 'word') ptext(b.w, x, y - b.t * 14, b.c, { align: 'center' }); else if (b.k === 'heart') { const c = b.t / b.l > .75 ? '#d9587c' : '#ff7f9a'; R(x, y, 2, 1, c); R(x + 3, y, 2, 1, c); R(x, y + 1, 5, 1, c); R(x + 1, y + 2, 3, 1, c); R(x + 2, y + 3, 1, 1, c); } else if (b.k === 'drop') R(x, y + b.t * b.t * 40, 2, 2, '#7ec4ee'); else if (tiny[b.k]) cx.drawImage(tiny[b.k], x - 2, y - 2); } }
};
