// 4단계 영아: 태어나서 첫돌까지. 태교와 같은 방식이지만 엄마가 더 자주, 더 크게 가르친다. 오른쪽 위에 지금 기분이 보인다
const YEAR = 365, PACE = 3.3;
const ICARE = {
  book: { n: '그림책 읽기', k: 'think', lines: ['이건 사과, 빨간 사과!', '멍멍이가 뭐라고 할까? 멍멍!', '곰돌이가 이불을 덮고 자네.', '달님 어디 있지? 여기 있네!'] },
  song: { n: '노래 불러 주기', k: 'create', lines: ['반짝반짝 작은 별.', '자장자장, 우리 아가.', '곰 세 마리가 한 집에 있어.', '짝짜꿍, 짝짜꿍.'] },
  talk: { n: '말 걸기', k: 'lang', lines: ['까꿍! 엄마 여기 있지.', '엄마 해 봐, 엄-마.', '우리 아가, 기분이 좋아?', '아이 예뻐라. 누구 닮았지?'] }
};
const IACT = {                                           // u: 할 수 있게 되는 날, t: 걸리는 시간, cd: 다시 누를 때까지, m: 엄마가 가르칠 때 배우는 정도
  smile: { n: '웃기', u: 50, t: 1.8, cd: 3, m: 1.3, hp: -2, face: 'happy', arm: 'up', kick: 1 },
  babble: { n: '옹알이', u: 90, t: 2.6, cd: 3, m: 2.2, hp: -4, face: 'babble', arm: 'mouth' },
  toy: { n: '딸랑이', u: 120, t: 3, cd: 4, m: 1, hp: -5, face: 'happy', arm: 'toy', kick: 1 },
  feed: { n: '맘마', u: 0, t: 1.6, cd: 7, m: .8, hp: 0, face: 'hungry', arm: 'up' },
  cry: { n: '울기', u: 0, t: 2, cd: 5, m: .4, hp: -3, face: 'cry' },
  sleep: { n: '잠자기', u: 0, t: 3.6, cd: 6, m: .4, hp: 12, st: -6, face: 'sleep', arm: 'rest' }
};
const IORDER = ['smile', 'babble', 'toy', 'feed', 'cry', 'sleep'];
const NEED = {                                           // 바라는 것: by로 풀리고, 울면 엄마가 대신 풀어 주지만 지친다
  hungry: { n: '배고픔', by: 'feed', ok: '배가 불러 기분이 좋아졌습니다', tip: '배가 고픕니다. 맘마를 달라고 하거나, 울어서 엄마를 부를 수 있습니다', cry: '"배고팠구나. 금방 줄게."' },
  sleepy: { n: '졸림', by: 'sleep', ok: '푹 자고 일어났습니다', tip: '졸립니다. 잠을 자거나, 울어서 엄마를 부를 수 있습니다', cry: '"졸린가 보다. 토닥토닥."' },
  wet: { n: '축축함', by: 'cry', tip: '기저귀가 축축합니다. 울어서 엄마를 불러야 합니다', cry: '"기저귀 갈자. 뽀송뽀송하지?"' },
  bored: { n: '심심함', by: 'toy', ok: '한참 놀아 심심하지 않습니다', tip: '심심합니다. 딸랑이를 흔들거나, 울어서 엄마를 부를 수 있습니다', cry: '"놀아 달라고? 엄마 간다!"' },
  scared: { n: '무서움', by: 'cry', tip: '', cry: '"깜짝 놀랐지? 엄마 여기 있어."' }
};
const MOOD = { calm: ['편안함', '#a9cfc8'], happy: ['기쁨', '#ffd98a'], hungry: ['배고픔', '#f2b98a'], sleepy: ['졸림', '#b3b0dd'], wet: ['축축함', '#a8c8e0'], bored: ['심심함', '#cfc3ae'], scared: ['무서움', '#9aa3c4'], cry: ['울음', '#e2938a'], sick: ['아픔', '#e58c7c'], sleep: ['잠', '#8f93c9'], feed: ['먹는 중', '#f6cf9a'], yuck: ['거북함', '#c9b98a'], babble: ['신남', '#ffc9a0'] };
const IEVENT = [
  { t: '할머니가 오셔서 안아 주셨습니다', st: -8, hp: 4 }, { t: '유모차를 타고 산책했습니다', st: -7, hp: 5, think: .8 }, { t: '따뜻한 물에 목욕했습니다', st: -8, im: 1 }, { t: '아빠가 높이 안아 올려 줬습니다', st: -5, create: .8 },
  { t: '천둥이 쾅 칩니다', st: 6, need: 'scared' }, { t: '초인종 소리에 깜짝 놀랐습니다', st: 5, need: 'scared' }, { t: '밤새 자주 깼습니다', st: 5, hp: -6, will: -6 }, { t: '엄마가 낮잠을 푹 잤습니다', will: 10 }
];
const INEWS = [[28, '엄마와 눈을 맞춥니다. 이제 신생아 티를 벗었습니다'], [50, '엄마를 보고 웃을 수 있게 됐습니다'], [90, '목을 가누고 옹알이를 시작합니다'], [120, '손에 쥔 것을 흔들 수 있습니다'], [150, '혼자 몸을 뒤집었습니다'], [210, '혼자 앉을 수 있습니다'], [262, '기어서 엄마를 따라다닙니다'], [318, '난간을 잡고 일어섰습니다'], [345, '두 발로 서서 엄마에게 팔을 뻗습니다']];
const SHOTS = [32, 62, 124, 186], COLDS = [98, 176, 246, 306];
const KG = { m: [3.3, 4.5, 5.6, 6.4, 7, 7.5, 7.9, 8.3, 8.6, 8.9, 9.2, 9.4, 9.6], f: [3.2, 4.2, 5.1, 5.8, 6.4, 6.9, 7.3, 7.6, 7.9, 8.2, 8.5, 8.7, 8.9] };                 // 0~12개월 가운데 값
const CM = { m: [49.9, 54.7, 58.4, 61.4, 63.9, 65.9, 67.6, 69.2, 70.6, 72, 73.3, 74.5, 75.7], f: [49.1, 53.7, 57.1, 59.8, 62.1, 64, 65.7, 67.3, 68.7, 70.1, 71.5, 72.8, 74] };

// 맘마: 엄마가 모유와 분유 가운데 골라 준다. 다 먹은 뒤의 반응을 보고 다음에 무엇을 줄지 정한다
const MEAL = {
  breast: { n: '모유', hp: 22, im: 3, st: -6, will: -2.5, t: 4.4, lines: ['"배고팠구나. 엄마 젖 먹자."', '"이리 와, 안아 줄게."', '"젖 먹을 시간이네."'] },
  formula: { n: '분유', hp: 28, im: .6, st: -3, will: -1, t: 3.8, lines: ['"분유 타 올게. 조금만 기다려."', '"따뜻하게 타 왔어."', '"분유 먹자, 아가."'] }
};
// 분만에서 마음이 상한 만큼(P.cold 0~1) 모성애가 낮다. 밉지는 않지만 힘에 부쳐, 가끔 못 들은 척하고 놀아 주는 일도 뜸하다. 날이 가고 아기가 웃을수록 풀린다
const WEARY = {
  book: ['……그래, 이건 사과야. 빨간 사과.', '오늘은 한 장만 읽자. 엄마가 조금 힘들어.', '곰돌이가 자네…. 엄마도 자고 싶다.'], song: ['반짝반짝…. 미안, 가사가 생각이 안 나네.', '자장자장…. 엄마가 목이 좀 잠겼네.', '곰 세 마리가…. 그다음이 뭐였더라.'], talk: ['엄마가 오늘은 말이 잘 안 나오네.', '네 잘못은 아니야. 엄마가 좀 힘들 뿐이야.', '……응, 엄마 여기 있어.'],
  breast: ['"또 배고파…? 그래, 이리 와."', '"잠깐만…. 엄마 일어날게."'], formula: ['"분유…. 그래, 타 올게."', '"잠깐만 기다려. 금방…… 갈게."'],
  sleepy: '"그래…. 우리 같이 좀 자자."', wet: '"기저귀…. 그래, 갈아야지. 잠깐만."', bored: '"조금만…. 조금만 놀자."', scared: '"괜찮아. ……엄마도 놀랐어."', why: '"왜 울어…. 엄마도 잘 모르겠어."',
  smile: ['"웃네…. 엄마도 웃어야 하는데."', '"그래, 네가 웃으니까 조금 낫다."'], babble: ['"응, 듣고 있어. ……듣고 있어."', '"무슨 말이야…? 엄마가 못 알아들어서 미안해."'], cry: ['"이것도 싫구나…. 알았어, 그만할게."'], sleep: ['"그래, 자. 엄마도 잠깐만."'],
  ate: { feed: n => `"더…? 그래, ${n} 더 줄게."`, smile: n => `"${n}, 괜찮았어? ……다행이다."`, babble: n => `"${n}가 좋다는 거지…? 알았어."`, sleep: n => `"${n} 먹고 자는구나. 엄마도 좀 쉴게."`, cry: n => `"${n}도 싫어…? 그럼 뭘 줘야 할까."` }
};
function feeding(P) {                                    // 젖의 양은 분만 때 엄마 몸이 상한 정도와 운으로, 분유 거부는 타고난 운으로 정해진다
  const h = P.momHurt ??= .4, r = Math.random(), none = .03 + .2 * h, low = .12 + .45 * h; if (P.milk === undefined) { P.milk = r < none ? 0 : r < none + low ? Math.round(rand(.35, .55) * 100) / 100 : 1; P.noFm = Math.random() < .14; }
  P.meal ||= { breast: rand(.8, 1.4), formula: rand(.8, 1.4) }; P.fed ||= { breast: 0, formula: 0 }; P.know ||= {};
}
function bornLife(sex) {                                 // 로비에서 영아부터 시작할 때: 평범하게 태어난 아기
  const P = newLife(sex), B = P.birth, cs = B.type === 'csec'; P.kg0 = Math.round((B.comp === 'macro' ? rand(4.1, 4.5) : rand(2.9, 3.6)) * 100) / 100; P.cm0 = Math.round((49.5 + (P.kg0 - 3.3) * 2.6) * 10) / 10; if (B.comp === 'macro') P.maxHp = 125;
  B.hpLoss = cs ? 0 : rand(12, 30); B.stressGain = cs ? rand(4, 9) : rand(10, 24); P.hp = rand(74, 92) - B.hpLoss; P.stress = rand(10, 20) + B.stressGain; P.immune = rand(22, 34); P.immuneB = cs ? 0 : 30; P.momWill = rand(38, 78); if (!cs && B.pref === 'csec' && Math.random() < .4) { P.cold = P.cold0 = Math.round(rand(.25, .8) * 100) / 100; P.momWill = rand(15, 35); } P.momHurt = cs ? rand(.45, .75) : rand(.15, .75);
  for (const k of ['think', 'create', 'lang']) P[k] = rand(1.5, 3); P[{ book: 'think', song: 'create', talk: 'lang' }[P.fav]] += 1.5; P.stage = 'infant'; return P;
}

const Infant = {
  minH: 325,
  enter() {
    const P = G.P; P.stage = 'infant'; if (!(P.clock > 0 && P.clock < YEAR)) P.clock = 0; if (P.momWill === undefined) P.momWill = 70; P.momWill = Math.max(P.clock ? 0 : 15, P.momWill); P.cold ||= 0; feeding(P);
    if (!P.clock || !P.inf0) P.inf0 = { hp: P.hp, stress: P.stress, immune: P.immune, immuneB: P.immuneB, think: P.think, create: P.create, lang: P.lang, momWill: P.momWill, cold: P.cold, mom: { ...P.mom }, meal: { ...P.meal } };
    play('infant'); const h = $('hud'); h.hidden = false; h.dataset.s = 'womb'; $('hint').hidden = true; $('b-speed').hidden = false; document.body.classList.add('nursery');
    buildStats(['hp', 'stress', 'immune', 'think', 'create', 'lang']);
    $('mom').innerHTML = '<span>엄마가 자주 하는 놀이</span>' + Object.keys(ICARE).map(k => `<i id="mm-${k}" title="${ICARE[k].n}"><u><s></s></u></i>`).join('') + '<div class="st" id="st-w" style="--c:#8fd0ff"><div><span>엄마 정신력</span><span></span></div><u><s></s></u></div><div id="meal"><span>분유</span><u><s></s></u><span>모유</span></div>'; for (const k in ICARE) $('mm-' + k).prepend(glyph(k)); if (P.cold0) { const h = document.createElement('canvas'); h.id = 'love'; h.width = 9; h.height = 8; h.title = '모성애'; $('st-w').firstChild.firstChild.append(h); this.lv = -1; }
    pad('acts', IORDER.map(k => `<button id="a-${k}"><span>${IACT[k].n}</span><small></small><s></s></button>`).join('')); for (const k of IORDER) { const b = $('a-' + k); b.prepend(glyph(k)); b.onclick = () => { audioOn(); this.act(k); }; }
    Object.assign(this, { day: P.clock, t: 0, cur: null, left: 0, cd: {}, care: null, gap: 2, evt: rand(7, 11), need: null, nd: rand(4, 7), sick: 0, mood: 0, deaf: 0, warm: P.cold > .1 ? 0 : 1, bits: [], look: 0, gaze: 0, blink: 3, paint: 0, saved: 0, busy: 0, help: 0, helpK: '', fr: -1, bg: null, tired: P.momWill < 30 ? 1 : 0, sum: 0, dur: 0, fav: this.top(), quilt: 0, told: {}, meal: null, veil: 0, vd: -1, ev0: P.clock, spit: 0, mealFav: this.mealTop(), room: null, done: P.clock >= 182 ? 1 : 0 });
    this.baby = document.createElement('canvas'); this.baby.width = IW; this.baby.height = IH; this.pillow ||= pillowArt(); this.cover = blanketArt(P.sex); this.lock(); save();
    if (this.day < 1) say(P.cold > .1 ? '힘든 분만으로 엄마의 모성애가 낮아져 있습니다. 웃어 주고 시간이 지나면 조금씩 돌아옵니다' : P.birth.type === 'csec' ? '집에 왔습니다. 배고프거나 불편하면 오른쪽 위에 기분이 나옵니다' : '집에 왔습니다. 엄마에게 받은 면역력이 지켜 줍니다. 오른쪽 위에 기분이 나옵니다', 5); else say(`${Math.floor(this.day / 30.4)}개월부터 이어서 자랍니다`, 3);
  },
  exit() { document.body.classList.remove('nursery'); $('hud').hidden = true; $('b-speed').hidden = true; $('mom').innerHTML = ''; $('stats').innerHTML = ''; pad(); say(''); },
  reset() { const P = G.P; if (P.inf0) Object.assign(P, P.inf0, { mom: { ...P.inf0.mom }, meal: { ...(P.inf0.meal || P.meal) } }); P.clock = 0; P.fed = { breast: 0, formula: 0 }; P.know = {}; delete P.special; delete P.first; },
  top() { const m = G.P.mom; return Object.keys(m).reduce((a, b) => m[a] >= m[b] ? a : b); },
  numb(q = .6) { const P = G.P; if (P.cold < .1 || this.deaf || Math.random() > P.cold * q + .06) { this.deaf = 0; return false; } this.deaf = 1; say('엄마 "……"', 2.4); this.bits.push({ k: 'word', w: '……', c: '#cfd6e6', t: 0, l: 1.8, x: 0, y: -66 }); return true; },   // 못 들은 척한다. 두 번 잇따르지는 않는다
  tone(a, b) { const c = G.P.cold; return c > .1 && Math.random() < .3 + c * .6 ? Array.isArray(b) ? pick(b) : b : a; },
  thaw(n) { const P = G.P; if (P.cold > 0) P.cold = Math.max(0, P.cold - n); if (!this.warm && P.cold < .1) { this.warm = 1; this.will(8); this.hearts(6); this.mood = 2; say('엄마가 아기를 한참 바라보다 웃었습니다. 이제 마음이 많이 풀렸습니다', 4); sfx('level'); } },
  mealTop() { const m = G.P.meal; return m.breast >= m.formula ? 'breast' : 'formula'; },
  lock() { const M = this.meal, eat = M && (M.ph !== 'react' || M.done); for (const k of IORDER) { const b = $('a-' + k), late = this.day < IACT[k].u, off = !!(late || eat || (M && k === 'toy')); if (b.disabled !== off) b.disabled = off; b.children[2].textContent = late ? Math.round(IACT[k].u / 30.4) + '개월' : ''; } },
  tap() { if (this.busy) return; this.gaze = 1.6; this.look = 0; sfx('click'); },
  will(n) { const P = G.P; P.momWill = clamp(P.momWill + n, 0, 100); },
  act(k) {
    const a = IACT[k], P = G.P; if (G.modal || this.busy || this.day < a.u) return; if (this.meal) return this.answer(k); if (this.cd[k] > 0) return;
    if (k === 'feed') { if (P.hp > P.maxHp - 7 && !(this.need && this.need.k === 'hungry')) { say('아직 배가 부릅니다', 1.8); return; } if (this.numb(.35)) { this.cur = k; this.left = 1.4; this.cd[k] = 3.5; vit('stress', 2); return; } return this.askMeal('ask'); }
    if (a.hp < 0 && k !== 'cry' && P.hp < 8 - a.hp) { sfx('bad'); say('기운이 없습니다. 맘마를 먹거나 잠을 자야 합니다', 2.4); return; }
    this.cur = k; this.left = a.t; this.cd[k] = a.cd; vit('hp', a.hp); if (P.hp < 5) P.hp = 5; if (a.st) vit('stress', a.st); if (a.im) vit('immune', a.im); sfx(k === 'cry' ? 'cry' : k === 'smile' || k === 'babble' ? 'good' : 'click');
    const n = this.need, N = n && NEED[n.k]; if (k === 'cry' && this.numb()) { vit('stress', 2); if (n) n.t = Math.max(n.t, 3); this.cd.cry = 3; return; }
    if (n && k === 'cry' && n.k === 'hungry') { vit('stress', -4); this.will(-3); return this.askMeal('cry'); }
    if (n && k === 'cry') { this.need = null; this.help = 2.4; this.helpK = n.k; vit('stress', -4); this.will(N.by === 'cry' ? -2 : -5); say(this.tone(N.cry, WEARY[n.k]), 2.8); this.nd = rand(6, 10); if (n.k === 'sleepy') vit('hp', 6); }
    else if (n && k === N.by) { this.need = null; vit('stress', -6); vit('hp', 3); this.will(2); this.mood = 2.4; say(N.ok, 2.6); this.nd = rand(6, 10); this.hearts(4); }
    else if (k === 'cry') { vit('stress', -5); this.will(-4); if (!this.care) say(this.tone('"왜 울까? 어디가 불편하지?"', WEARY.why), 2.4); }
    if (k === 'toy') { addSk('create', .7); addSk('think', .7); } if (k === 'babble' && !this.care) addSk('lang', .8); if (k === 'smile') { this.will(this.care ? 3 : 1.5); this.thaw(this.care ? .03 : .015); }
    const c = this.care; if (c && !c.seen && !n) this.judge(k, c);
  },
  judge(k, c) {                                          // 엄마가 반응을 보고 다음에 무엇을 할지 정한다
    const m = G.P.mom, n = ICARE[c.k].n; if (k === 'feed') return; c.seen = 1; if (k !== 'cry' && this.numb(.4)) return;
    if (k === 'smile' || k === 'babble') { m[c.k] = Math.min(4, m[c.k] * (k === 'smile' ? 1.36 : 1.24)); this.mood = 2.4; vit('stress', -2); say(this.tone(k === 'smile' ? `"웃었다! ${n}, 정말 좋아하네."` : `"대답하는 거야? ${n}, 또 해 줄게."`, WEARY[k]), 2.8); this.hearts(5); }
    else if (k === 'cry') { m[c.k] = Math.max(.35, m[c.k] * .68); say(this.tone(`"싫어? ${n}, 이제 그만할게."`, WEARY.cry), 2.8); c.t = Math.min(c.t, .8); }
    else if (k === 'sleep') { m[c.k] = Math.max(.35, m[c.k] * .94); say(this.tone('"졸렸구나. 잘 자, 아가."', WEARY.sleep), 2.4); }
    else { m[c.k] = Math.max(.35, m[c.k] * .96); say('"딸랑이가 더 재미있나 봐."', 2.4); }
    const f = this.top(); if (f !== this.fav) { this.fav = f; setTimeout(() => G.scene === this && !G.modal && say(`엄마가 이제 ${ICARE[f].n}를 가장 자주 합니다`, 3), 2600); flashStat(ICARE[f].k); }
  },
  // ---- 맘마
  askMeal(from) {
    const P = G.P, k = this.pickMeal(); if (this.need && this.need.k === 'hungry') { this.need = null; if (from === 'ask') { vit('stress', -6); this.will(2); } } this.care = null; this.cur = from === 'ask' ? 'feed' : 'cry'; this.left = 1.4; this.help = 0; this.meal = { k, ph: 'come', t: 1.5, u: 0, amt: 0 }; sfx(from === 'ask' ? 'click' : 'cry'); say(P.special && k === 'formula' ? '"특수 분유 타 올게. 이건 괜찮지?"' : this.tone(pick(MEAL[k].lines), WEARY[k]), 2.4); this.lock(); this.hudPaint();
  },
  pickMeal() { const { meal: m, know: w, special } = G.P, b = w.milk === 'none' ? 0 : m.breast ** 2, f = w.fm && !special ? 0 : m.formula ** 2; return rand(b + f) < b ? 'breast' : 'formula'; },
  eatStart(k, amt) {                                     // amt: 이번에 먹을 수 있는 만큼(1이면 배부르게)
    const P = G.P, m = this.meal, bad = k === 'formula' && P.noFm && !P.special, dry = k === 'breast' && !P.milk; Object.assign(m, { k, ph: 'eat', u: 0, bad, dry, amt: dry ? 0 : bad ? Math.min(amt, .35) : k === 'breast' ? Math.min(amt, P.milk) : amt, gulp: .5 }); m.d = m.t = dry ? 2.2 : MEAL[k].t * lerp(.45, 1, bad ? .5 : m.amt); this.cur = null; this.lock(); this.hudPaint();
    if (!this.told.eat) { this.told.eat = 1; say('먹는 동안에는 반응할 수 없습니다', 3); } else if (!dry && !bad) say('');
  },
  mealRun(dt) {
    const P = G.P, m = this.meal, w = P.know, E = MEAL[m.k]; m.t -= dt; if (m.ph === 'come') { if (m.t < .3) this.vd = 1; if (m.t <= 0) { this.vd = -1; this.bits = []; this.eatStart(m.k, 1); } return; }
    if (m.ph === 'swap') { if (m.k2 && m.t < 1.1) { m.k = m.k2; m.k2 = null; m.dry = 0; } if (m.t <= 0) this.eatStart(m.k, m.next); return; }
    if (m.ph === 'eat') {
      m.u = clamp(1 - m.t / m.d, 0, 1); const q = m.amt * dt / m.d; if (q) { vit('hp', E.hp * q); vit('immune', E.im * q); vit('stress', E.st * q); }
      if ((m.gulp -= dt) < 0 && !m.dry) { m.gulp = m.bad ? 1 : .85; this.bits.push({ k: 'word', w: m.bad ? '웩' : '꿀꺽', c: m.bad ? '#ffe2a0' : '#fff8e6', t: 0, l: 1, x: rand(14, 30), y: rand(-34, -24) }); } if (m.t > 0) return;
      if (m.dry) {                                       // 젖이 나오지 않는다: 처음 알게 되고, 분유로 바꾼다
        w.milk = 'none'; this.will(-8); vit('stress', 6); sfx('bad'); if (w.fm) P.special = 1; say('"젖이 나오지 않아… 미안해, 아가. 분유를 타 올게."', 3); Object.assign(m, { ph: 'swap', t: 2, next: 1, k2: 'formula' }); this.lock(); return;
      }
      m.ph = 'lay'; m.t = .3; this.vd = 1; return;   // 침대에 내려놓는다
    }
    if (m.ph === 'lay') {
      if (m.t > 0) return; this.vd = -1; this.bits = []; P.fed[m.k]++; this.will(E.will); this.cd = {}; Object.assign(m, { ph: 'react', t: 6, d: 6, done: 0 }); let s = '';
      if (m.bad) { vit('stress', 7); sfx('bad'); this.spit++; s = '분유를 게워 냈습니다'; if (this.spit > 1 && !w.fm) { w.fm = 1; if (w.milk === 'none' || w.milk === 'low') P.special = 1; s = P.special ? '"분유가 몸에 안 맞나 봐. 의사가 권한 특수 분유로 바꿔 볼게."' : '"분유가 몸에 안 맞나 봐. 이제 젖을 먹일게."'; } }
      else { this.bits.push({ k: 'word', w: '끄윽', c: '#fff8e6', t: -.2, l: 1.3, x: 44, y: -52 }); if (m.k === 'breast' && P.milk < 1 && !w.milk) { w.milk = 'low'; this.will(-3); if (w.fm) P.special = 1; s = '"벌써 비었네. 젖이 적은가 봐. 더 먹고 싶으면 알려 줘."'; } }
      say(s || (!this.told.ans ? this.day < 50 ? '다 먹었습니다. 좋으면 잠자기, 싫으면 울기, 모자라면 맘마' : '다 먹었습니다. 좋으면 웃기, 싫으면 울기, 모자라면 맘마' : m.amt < .7 && !m.more ? '"더 먹고 싶어?"' : '"다 먹었네. 어땠어?"'), 5); if (!s) this.told.ans = 1; this.lock(); return;
    }
    if (m.ph === 'react') { if (m.t > 0) return; if (!m.done) say('"무슨 생각을 하는 걸까?"', 2); m.ph = 'go'; m.t = .1; return; }
    if (m.ph === 'lift') { if (m.t > 0) return; this.vd = -1; this.bits = []; m.ph = 'swap'; m.t = 1.1; return; }
    if (m.t <= 0) { this.meal = null; this.vd = -1; this.cur = null; this.bits = []; this.cd = { feed: IACT.feed.cd }; this.nd = Math.max(this.nd, rand(5, 8)); this.gap = 1.1; this.evt = Math.max(this.evt, 2.5); this.lock(); save(); }
  },
  answer(k) {                                            // 다 먹은 뒤의 반응: 엄마가 무엇을 좋아하는지 알아 간다
    const m = this.meal, P = G.P, p = P.meal, w = P.know; if (m.ph !== 'react' || m.done || k === 'toy') return; const n = m.k === 'formula' && P.special ? '특수 분유' : MEAL[m.k].n, set = v => { p[m.k] = clamp(p[m.k] * v, .3, 4); }; this.cur = k; this.left = 2.2; sfx(k === 'cry' ? 'cry' : k === 'sleep' ? 'click' : 'good');
    if (k === 'feed') {
      if (m.amt < .8 && !m.more) { const o = m.k === 'breast' ? 'formula' : 'breast', can = o === 'formula' ? !w.fm || P.special : w.milk !== 'none', left = 1 - m.amt; say(can && o === 'formula' ? '"모자랐구나. 분유로 더 채워 줄게."' : can ? '"그럼 젖을 줄게. 이리 와."' : '"조금 더 줄게."', 2.4); set(m.bad ? .8 : 1.08); m.more = 1; m.ph = 'lift'; m.t = .3; this.vd = 1; m.next = Math.max(.4, left); if (can) m.k = o; this.cur = null; this.lock(); return; }
      set(1.12); vit('hp', 4); say(this.tone(`"더 먹고 싶어? ${n}, 참 잘 먹네."`, WEARY.ate.feed(n)), 2.6);
    } else if (k === 'smile') { set(1.42); this.will(3); this.thaw(.04); vit('stress', -3); this.hearts(6); say(this.tone(`"맛있었어? ${n}, 좋아하는구나."`, WEARY.ate.smile(n)), 2.6); }
    else if (k === 'babble') { set(1.28); addSk('lang', .8); this.will(1.5); this.hearts(3); say(this.tone(`"맛있다고? ${n}, 또 줄게."`, WEARY.ate.babble(n)), 2.6); }
    else if (k === 'sleep') { set(1.2); vit('hp', 6); vit('stress', -5); this.thaw(.02); say(this.tone(`"배부르니 졸리구나. ${n}, 잘 맞나 봐."`, WEARY.ate.sleep(n)), 2.6); }
    else { set(.6); this.will(-3); vit('stress', -2); say(this.tone(`"${n}가 싫었어? 다음엔 다른 걸로 줄게."`, WEARY.ate.cry(n)), 2.6); }
    m.done = 1; m.t = 2.2; const f = this.mealTop(); if (f !== this.mealFav) { this.mealFav = f; setTimeout(() => G.scene === this && !G.modal && !this.meal && say(`엄마가 이제 ${MEAL[f].n}를 더 자주 줍니다`, 3), 3000 / G.speed); } this.lock(); this.hudPaint();
  },
  hearts(n) { for (let i = 0; i < n; i++) this.bits.push({ k: 'heart', x: rand(-34, 34), y: rand(-70, -40), vx: rand(-5, 5), vy: rand(-20, -10), t: -i * .12, l: 1.5 }); },
  startCare() {
    const m = G.P.mom, s = m.book + m.song + m.talk; let r = rand(s), k = 'talk'; for (const q in m) if ((r -= m[q]) < 0) { k = q; break; }
    this.care = { k, t: rand(5.4, 6.8), line: this.tone(pick(ICARE[k].lines), WEARY[k]), seen: 0, n: 0, in: 0 }; say(`${ICARE[k].n}: "${this.care.line}"`, 3);
  },
  weight() { const m = clamp(this.day / 30.4, 0, 12), i = Math.min(11, Math.floor(m)), T = KG[G.P.sex], b = lerp(T[i], T[i + 1], m - i), k = (G.P.kg0 || T[0]) / T[0]; return b * lerp(k, lerp(k, 1, .72), Math.min(1, m / 7)) * lerp(1, lerp(.93, 1.05, clamp((this.dur ? this.sum / this.dur : 70) / 90, 0, 1)), m / 12); },
  height() { const m = clamp(this.day / 30.4, 0, 12), i = Math.min(11, Math.floor(m)), T = CM[G.P.sex], b = lerp(T[i], T[i + 1], m - i); return b * lerp((G.P.cm0 || T[0]) / T[0], G.P.gene.h, Math.min(1, m / 9)); },
  update(dt) {
    dt *= G.speed; const P = G.P; this.t += dt; if (this.busy) return; const M = this.meal, p0 = this.day, D = this.day = Math.min(YEAR - (M ? .1 : 0), p0 + PACE * (M && M.ph !== 'come' ? .35 : 1) * dt), dd = D - p0, d0 = this.ev0; P.clock = D; this.veil = clamp(this.veil + this.vd * dt / .28, 0, 1); if (!M) this.ev0 = D;   // 먹는 동안은 바깥일이 기다린다
    if (!M) for (const [d, s] of INEWS) if (d0 < d && D >= d) { say(s, 3.2); sfx('level'); this.lock(); this.mood = 2; this.gap = Math.max(this.gap, 1.6); }
    for (const k in this.cd) this.cd[k] -= dt; if ((this.left -= dt) <= 0) this.cur = null; this.help -= dt; this.mood -= dt; this.gaze -= dt;
    // 분만 때 잃은 체력과 받은 스트레스는 다섯 달에 걸쳐 돌아온다
    if (D < 150) { vit('hp', P.birth.hpLoss * dd / 150); vit('stress', -P.birth.stressGain * dd / 150); } if (P.cold > 0) this.thaw(dd / 230);
    vit('hp', -.95 * dt * (P.hp > 25 ? 1 : .4) * (M ? .4 : 1)); vit('immune', .07 * dt); if (P.stress > 8) vit('stress', -.05 * dt); if (P.stress > 70) vit('hp', -.5 * dt); if (P.hp < 5) P.hp = 5; this.sum += P.hp * dt; this.dur += dt; this.will((D < 100 ? -.45 : P.momWill < 55 ? .4 : .05) * dt);   // 백일까지는 밤잠을 설쳐 지쳐 간다
    if (P.momWill < 25 && !this.tired) { this.tired = 1; say('엄마가 많이 지쳤습니다. 웃어 주면 다시 힘을 냅니다', 3.4); sfx('bad'); } else if (P.momWill > 45) this.tired = 0;
    // 엄마의 놀이: 정신력이 높을수록 자주, 정성껏 한다
    const W = P.momWill / 100; if (M) this.mealRun(dt); else this.life(dt, d0, D, W);
    if (this.gaze <= 0 && Math.random() < dt * .4) { this.look = pick([-1, -.5, 0, 0, .5, 1]); this.gaze = rand(1, 2.4); } if ((this.blink -= dt) < -.13) this.blink = rand(2, 4.5); this.quilt += ((this.cur === 'sleep' && (!this.meal || this.meal.ph === 'react') ? 1 : 0) - this.quilt) * Math.min(1, dt * 5);
    if (P.hp < 5) P.hp = 5; for (const b of this.bits) b.t += dt; this.bits = this.bits.filter(b => b.t < b.l); if ((this.paint -= dt) < 0) { this.paint = .12; this.hudPaint(); } if ((this.saved += dt) > 6) { this.saved = 0; save(); }
    if (this.meal) return; if (!this.done && D >= 182) { this.done = 1; this.check(); } else if (D >= YEAR) this.finish();
  },
  life(dt, d0, D, W) {                                   // 엄마의 놀이, 바라는 것, 바깥일
    const P = G.P;
    if (this.care) {
      const c = this.care, C = ICARE[c.k], a = this.cur ? IACT[this.cur].m : .8; c.t -= dt; c.in = Math.min(1, c.in + dt * 3); addSk(C.k, dt * 2.5 * a * lerp(.7, 1.15, W) * (this.need || this.sick > 0 ? .5 : 1) * (P.stress > 60 ? .6 : 1)); if (c.k === 'song') vit('stress', -.8 * dt);
      if ((c.n -= dt) < 0) { c.n = .22; this.bits.push({ k: c.k, t: 0, l: 1.3, x: rand(-30, 30), y: 96, p: rand(6), s: rand(-24, 24) }); }
      if (c.t <= 0) { if (!c.seen) P.mom[c.k] = Math.max(.35, P.mom[c.k] * .97); this.care = null; this.gap = (lerp(3.4, 1.2, W) + rand(.8)) * (1 + 1.6 * P.cold); }
    } else if ((this.gap -= dt) < 0 && D > 5 && D < YEAR - 8 && this.help <= 0) this.startCare();
    // 바라는 것
    if (this.need) { const n = this.need; n.t -= dt; if (n.t <= 0) { this.need = null; this.nd = rand(6, 10); this.cur = 'cry'; this.left = 2; this.cd.cry = 2; vit('stress', 9); vit('hp', -4); if (P.hp < 5) P.hp = 5; this.will(-4); if (n.k === 'hungry') { this.askMeal('burst'); say('참다가 울음이 터졌습니다. 엄마가 달려와 안아 줍니다', 2.4); return; } this.help = 2.4; this.helpK = n.k; if (n.k === 'sleepy') vit('hp', 7); sfx('cry'); say(P.cold > .3 ? '참다가 울음이 터졌습니다. 한참 뒤에야 엄마가 옵니다' : '참다가 울음이 터졌습니다. 엄마가 달려옵니다', 2.8); } }
    else if (this.sick <= 0 && (this.nd -= dt) < 0 && D > 6 && D < YEAR - 10) { const O = { hungry: 8 + Math.max(0, 88 - P.hp) * 1.1, sleepy: 24, wet: 28, bored: D >= 120 ? 24 : 0 }; let r = rand(Object.values(O).reduce((a, b) => a + b)), k = 'wet'; for (const q in O) if ((r -= O[q]) < 0) { k = q; break; } this.need = { k, t: 9, d: 9 }; vit('stress', 3); sfx('bad'); if (!this.told[k]) { this.told[k] = 1; say(NEED[k].tip, 3.6); } }
    // 바깥일, 예방접종, 감기
    if ((this.evt -= dt) < 0 && !this.care && !this.need && D < YEAR - 14) { this.evt = rand(10, 16); const e = pick(IEVENT); say(e.t, 2.8); if (e.st) vit('stress', e.st); if (e.hp) vit('hp', e.hp); if (e.im) vit('immune', e.im); if (e.will) this.will(e.will); for (const k of ['think', 'create']) if (e[k]) addSk(k, e[k]); if (e.need) { this.need = { k: e.need, t: 7, d: 7 }; sfx('hit'); } else if (e.st < 0) this.mood = 2.4; this.gap = Math.max(this.gap, 1.6); }
    for (const d of SHOTS) if (d0 < d && D >= d) { vit('stress', 6); vit('immune', 5); say('예방접종을 했습니다. 따끔하지만 면역력이 올랐습니다', 3); flashStat('immune'); this.cur = 'cry'; this.left = 1.6; }
    for (const d of COLDS) if (d0 < d && D >= d) { const im = P.immune + P.immuneB; if (Math.random() < clamp(1.15 - im / 75 + (P.hp < 30 ? .2 : 0), .08, .85)) { this.sick = 7; vit('hp', -14); vit('stress', 9); this.will(-6); if (P.hp < 5) P.hp = 5; this.need = null; sfx('hit'); say('감기에 걸려 열이 납니다. 면역력이 높으면 이겨 낼 수 있습니다', 3.6); } else { say('감기가 돌았지만 면역력으로 이겨 냈습니다', 3); flashStat('immune'); sfx('good'); } }
    if (this.sick > 0 && (this.sick -= dt) <= 0) { vit('immune', 4); say('열이 내렸습니다. 앓고 나서 면역력이 조금 올랐습니다', 3); }
    // 첫 말
    if (!P.first && D >= clamp(350 - P.lang * 7, 258, 352)) { P.first = { d: Math.round(D), w: { talk: '엄마', song: '라라', book: '멍멍' }[this.top()] }; say(`"${P.first.w}!" 처음으로 말을 했습니다`, 4); sfx('win'); this.will(15); this.mood = 3; this.hearts(8); addSk('lang', 3); this.gap = Math.max(this.gap, 2.6); }
  },
  feel() { const m = this.meal; if (m && m.ph !== 'come' && m.ph !== 'go' && !(m.ph === 'react' && this.cur)) return m.ph === 'eat' ? m.dry ? m.u > .35 ? 'cry' : 'feed' : m.bad ? 'yuck' : 'feed' : m.ph === 'swap' ? m.dry ? 'cry' : 'hungry' : m.bad ? 'yuck' : m.amt < .7 && !m.more ? 'hungry' : 'calm'; return this.cur ? IACT[this.cur].face : this.sick > 0 ? 'sick' : this.need ? this.need.k : this.mood > 0 ? 'happy' : 'calm'; },
  hudPaint() {
    if (G.scene !== this) return; const D = this.day, P = G.P, s = P.mom.book + P.mom.song + P.mom.talk, w = Math.round(P.momWill); hud(D < 28 ? '신생아' : '영아', D < 28 ? `${Math.floor(D) + 1}일 · ${this.weight().toFixed(1)}kg` : `${Math.floor(D / 30.4)}개월 · ${this.weight().toFixed(1)}kg`, D / YEAR); paintStats();
    for (const k in ICARE) { const e = $('mm-' + k); e.classList.toggle('on', !!this.care && this.care.k === k); e.querySelector('s').style.width = Math.round(P.mom[k] / s * 100) + '%'; } const e = $('st-w'); e.firstChild.lastChild.textContent = w; e.lastChild.firstChild.style.width = w + '%'; e.classList.toggle('hot', w < 25); this.heartPaint(); const q = $('meal'), K = P.know, no = [K.fm && !P.special, K.milk === 'none'], fw = no[0] ? 0 : no[1] ? 1 : P.meal.formula / (P.meal.formula + P.meal.breast); q.children[1].firstChild.style.width = Math.round(fw * 100) + '%'; q.children[0].className = no[0] ? 'no' : this.meal && this.meal.k === 'formula' ? 'on' : ''; q.children[2].className = no[1] ? 'no' : this.meal && this.meal.k === 'breast' ? 'on' : '';
    for (const k of IORDER) { const b = $('a-' + k); b.children[3].style.width = clamp((this.cd[k] || 0) / IACT[k].cd, 0, 1) * 100 + '%'; b.classList.toggle('on', this.cur === k); }
  },
  heartPaint() {                                         // 정신력 옆의 하트: 모성애가 낮으면 비어 있다가 차오른다
    const h = $('love'); if (!h) return; const v = Math.round((1 - G.P.cold) * 6); if (v === this.lv) return; this.lv = v; const k = h.getContext('2d'), M = ['.oo...oo.', 'oxxo.oxxo', 'oxxxoxxxo', 'oxxxxxxxo', '.oxxxxxo.', '..oxxxo..', '...oxo...', '....o....']; k.clearRect(0, 0, 9, 8); M.forEach((r, y) => [...r].forEach((c, x) => { if (c !== '.') R(x, y, 1, 1, c === 'o' ? '#ffd9e2' : y > 6 - v ? '#ff6f93' : '#5a4650', k); }));
  },
  portrait(face = 'happy') { const c = document.createElement('canvas'), b = document.createElement('canvas'); c.width = 150; c.height = 96; b.width = IW; b.height = IH; const k = c.getContext('2d'); R(0, 0, 150, 96, '#f7dfb0', k); for (let i = 0; i < 26; i++) R(hash(i, 2) * 150, hash(i, 5) * 80, 2, 2, ['#e0475a', '#7ec4ee', '#ffcf4a', '#9fd3c4'][i % 4], k); R(0, 78, 150, 18, '#e2b27c', k); R(0, 78, 150, 2, '#fff4dc', k); drawInfant(b, { sex: G.P.sex, i: isize(clamp(this.day / YEAR, 0, 1), this.big()), pose: 'sit', face, t: 1.4 }); k.drawImage(b, 75 - NX, 80 - NY); return c; },
  async check() {
    const P = G.P, kg = this.weight(), cm = this.height(); this.busy = 1; this.care = null; this.need = null; this.cur = null; say(''); sfx('good'); this.hudPaint(); const M = KG[P.sex][6], T = CM[P.sex][6], cmp = (a, b, u) => Math.abs(a - b) < b * .02 ? '또래와 비슷합니다' : a > b ? `또래보다 ${(a - b).toFixed(1)}${u} 큽니다` : `또래보다 ${(b - a).toFixed(1)}${u} 작습니다`;
    await ask({ title: '6개월 건강검진', art: this.portrait('calm'), scale: 2, text: [`키는 ${cm.toFixed(1)}cm로 ${cmp(cm, T, 'cm')}.`, `몸무게는 ${kg.toFixed(1)}kg로 ${cmp(kg, M, 'kg')}.`, P.stress > 50 ? '의사가 아기가 조금 예민하다고 합니다. 바라는 것을 빨리 풀어 주세요.' : '의사가 아주 건강하게 자라고 있다고 합니다.'] });
    if (G.scene !== this) return; this.busy = 0; this.gap = 1.5; save();
  },
  async finish() {
    const P = G.P, kg = this.weight(), cm = this.height(), f = this.top(), had = P.immuneB, row = (n, v) => `<li><span>${n}</span><b>${v}</b></li>`; this.busy = 1; this.care = null; this.need = null; this.cur = null; this.sick = 0; say(''); this.hudPaint(); sfx('win'); P.kg1 = Math.round(kg * 10) / 10; P.cm1 = Math.round(cm * 10) / 10; P.immuneB = 0; P.stage = 'toddler'; P.clock = 0; save();
    const i = await ask({
      title: '첫돌을 맞았습니다', art: this.portrait(), scale: 2,
      html: '<ul class="sum">' + row('몸무게', kg.toFixed(1) + 'kg') + row('키', cm.toFixed(1) + 'cm') + row('체력', Math.round(P.hp)) + row('스트레스', Math.round(P.stress)) + row('면역력', Math.round(P.immune)) + row('사고력', 'Lv' + Math.floor(P.think)) + row('창의력', 'Lv' + Math.floor(P.create)) + row('언어', 'Lv' + Math.floor(P.lang)) + row('첫 말', P.first ? `${P.first.w} (${Math.floor(P.first.d / 30.4)}개월)` : '아직') + row('엄마 정신력', Math.round(P.momWill)) + row('모유', P.fed.breast + '번') + row('분유', P.fed.formula + '번') + `</ul><p>${P.know.milk === 'none' ? '엄마는 젖이 나오지 않아 분유로 키웠습니다. ' : P.know.milk === 'low' ? '엄마는 젖이 적어 분유로 채워 주었습니다. ' : ''}${P.know.fm ? P.special ? '분유가 맞지 않아 특수 분유를 먹었습니다. ' : '분유가 몸에 맞지 않았습니다. ' : ''}${P.cold0 ? '분만이 힘들어 엄마는 한동안 지쳐 있었지만, 조금씩 마음을 열었습니다. ' : ''}엄마가 가장 자주 한 놀이는 ${ICARE[f].n}입니다.${had ? ' 태어날 때 엄마에게 받은 면역력 30은 여기서 끝납니다.' : ''}</p>`,
      choices: [{ t: '유아 단계로', cls: 'go' }, '영아 단계 다시 하기', '로비로 나가기']
    });
    if (i === 0) go(Toddler); else if (i === 1) { this.reset(); go(Infant); } else go(Lobby);
  },
  pose(k, a) {                                           // 지금 보여 줄 자세: 하는 행동, 바라는 것, 자란 정도에 따라
    const D = this.day; if (this.cur === 'sleep' || k === 'sleep') return D < 45 ? 'wrap' : 'sleep'; if (a && a.arm && k !== 'cry') return D < 45 && a.arm === 'up' ? 'base' : a.arm; if (k === 'cry') return 'cry'; if (k !== 'calm' && k !== 'happy') return D >= 210 && this.sick <= 0 ? 'sit' : 'base';
    if (D < 45) return k === 'happy' ? 'base' : 'wrap'; const L = D >= 345 ? ['walk', 345] : D >= 318 ? ['stand', 318] : D >= 262 ? ['crawl', 262] : D >= 210 ? ['sit', 210] : D >= 150 ? ['tummy', 150] : ['base', 45]; if (this.care && this.care.k === 'song') return D >= 210 ? 'sit' : 'base'; return D - L[1] < 16 || Math.floor((D - L[1]) / 20) % 2 === 0 ? L[0] : D >= 210 ? 'sit' : 'base';
  },
  big() { return G.P.birth.comp === 'macro'; },
  layout() {
    const narrow = V.w < 330, hb = narrow || G.land ? hudEnd() : 8, room = V.h - 30 - hb, top = Math.round(hb + (narrow ? 0 : 12)); return { narrow, hb, X: Math.round(V.w / 2) - (narrow ? 12 : 0), Y: Math.round(hb + Math.max(66, room * .42)), top };
  },
  resize() { this.bg = this.room = null; },
  draw() {
    const L = this.layout(), { X, Y } = L, T = this.t, P = G.P, D = this.day; if (this.meal && ['eat', 'swap', 'lay'].includes(this.meal.ph)) { this.drawMeal(L, T); this.fade(); return; } const key = [V.w, V.h, X, Y].join(); if (!this.bg || this.bg.key !== key) { this.bg = cribCanvas(V.w, V.h, X, Math.max(4, Y - 84)); this.bg.key = key; } cx.drawImage(this.bg, 0, 0);
    const k = this.feel(), a = this.cur && IACT[this.cur], p = this.pose(k, a), lie = !['tummy', 'sit', 'crawl', 'stand', 'walk'].includes(p); if (lie) cx.drawImage(this.pillow, X - 56 + (p === 'wrap' ? 18 : 0), Y - 54);
    const fr = Math.floor(T * 12) + p + k; if (fr !== this.fr) { this.fr = fr; this.o = drawInfant(this.baby, { sex: P.sex, i: isize(D / YEAR, this.big()), pose: p, face: k, t: T, blink: this.blink < 0 }); }
    const z = this.o.k / 58, low = p === 'tummy' ? 27 : p === 'crawl' ? 42 : p === 'sit' ? 54 : p === 'wrap' ? 60 : p === 'stand' || p === 'walk' ? 80 : 66, wide = p === 'tummy' ? 58 : p === 'crawl' ? 54 : p === 'stand' || p === 'walk' ? 28 : 44; for (let i = -5; i <= 5; i++) { const w = Math.round(Math.sqrt(1 - (i / 6) ** 2) * wide * z); R(X - w + (p === 'tummy' ? 14 : 0), Y + low * z + i * 2, w * 2, 2, 'rgba(120,90,60,.13)'); }
    cx.drawImage(this.baby, X - NX, Y - NY);
    if (this.quilt > .04) { const y = Math.round(lerp(V.h, Y + 22, sm(clamp(this.quilt, 0, 1)))); cx.drawImage(this.cover, X - 75, y); R(X - 75, y + 218, 150, V.h, P.sex === 'm' ? '#74aad3' : '#e898b1'); }
    this.mother(L, T); this.drawBits(X, Y); if (this.quilt > .3) { cx.globalAlpha = .22 * this.quilt; R(0, 0, V.w, V.h, '#1a1a4a'); cx.globalAlpha = 1; for (let i = 0; i < 3; i++) { const u = (T * .45 + i / 3) % 1; ptext('z', X + 34 + u * 16 + i * 3, Y - 40 - u * 34, '#dfe6ff'); } }
    this.window(L, k, T); this.fade();
  },
  fade() { if (this.veil > 0) { cx.globalAlpha = Math.ceil(this.veil * 5) / 5; R(0, 0, V.w, V.h, '#fff4dc'); cx.globalAlpha = 1; } },
  drawMeal(L, T) {                                     // 의자에 앉은 엄마가 아기를 안아 올려 먹인다
    const m = this.meal, P = G.P, D = this.day, k = this.feel(), x0 = Math.round(V.w / 2) - (L.narrow ? 92 : 78), y0 = Math.min(Math.max(V.h - FEEDH, L.narrow ? L.hb + 2 : 0), V.h - 212), s = seasonAt(DUE + D), key = [V.w, V.h, s].join(); if (!this.room || this.room.key !== key) { this.room = roomCanvas(V.w, V.h + 120, L.narrow ? x0 + 30 : x0 + 124, V.h + 30, s); this.room.key = key; } cx.drawImage(this.room, 0, 0); Womb.weather.call({ t: T }, { x0, narrow: L.narrow }, s);
    const fr = 'm' + Math.floor(T * 12) + k; if (fr !== this.fr) { this.fr = fr; this.o = drawInfant(this.baby, { sex: P.sex, i: isize(D / YEAR, this.big()), pose: 'base', face: k, t: T, blink: false }); }
    drawHold(x0, y0, { k: m.k, t: T, v: this.big() ? 2 : D > 120 ? 1 : 0, sex: P.sex, bad: m.bad && m.ph === 'eat' && m.u > .3, off: m.ph === 'swap', dry: m.dry || m.ph === 'swap', shut: !m.dry && (T % 5.2 > 4 || this.blink < 0) }); this.drawBits(x0 + 150, y0 + 146); this.window(L, k, T);
  },
  mother({ X, Y }, T) {                                  // 아래에서 들어오는 엄마 손
    const c = this.care, sw = (f, a) => calmMotion ? 0 : Math.sin(T * f) * a, H = this.o ? this.o.at : [NX, NY - 24], hx = X - NX + H[0], hy = Y - NY + H[1];
    if (this.meal && this.meal.ph === 'react') { putHand('pat', X + 48, Y + 62 + sw(2.2, 2)); putHand('pat', X - 48, Y + 62 - sw(2.2, 2), 1); return; } if (this.meal && this.meal.ph !== 'come' && this.meal.ph !== 'lift') return;   // 다 먹은 아기를 두 손으로 받치고 본다
    if (this.meal) { const u = this.meal.ph === 'lift' ? 1 : sm(clamp((1.1 - this.meal.t) * 2.2, 0, 1)), y = lerp(130, 0, u); putHand('pat', X + 27, Y + 44 + y); putHand('pat', X - 27, Y + 44 + y, 1); return; }   // 안아 올리려고 두 손이 들어온다
    if (this.help > 0) { const u = sm(clamp(Math.min(2.4 - this.help, this.help) * 4, 0, 1)), k = this.helpK, y = lerp(120, 0, u); if (k === 'wet') { putHand('pat', X + 34, Y + 74 + y + sw(9, 2)); putHand('pat', X - 34, Y + 74 + y - sw(9, 2), 1); } else { putHand('pat', X + 14, Y + 34 + y + sw(5, 3)); putHand('pat', hx - 26, hy + 22 + y, 1); } if (k === 'wet') for (let i = 0; i < 5; i++) { const q = (T * 1.5 + i * .2) % 1; R(X - 30 + i * 15, Y + 62 - q * 26, 2, 2, q > .6 ? '#fff' : '#bfe3ee'); } return; }
    if (!c) return; const u = sm(clamp(Math.min(c.in, c.t * 3), 0, 1)), y = (1 - u) * 130;
    if (c.k === 'book') { const b = propArt('book'), by = Math.min(V.h - 96, Y + 74) + y + sw(1.6, 1.2); putHand('grip', X + 62, by + 40); putHand('grip', X - 62, by + 40, 1); cx.drawImage(b, X - 67, Math.round(by)); for (const d of [1, -1]) for (let i = 0; i < 2; i++) { R(X + d * 62 - (d > 0 ? 9 : 0), by + 36 + i * 8, 10, 6, '#3a1a16'); R(X + d * 62 - (d > 0 ? 8 : -1), by + 37 + i * 8, 8, 4, '#f6c9ae'); R(X + d * 62 - (d > 0 ? 8 : -1), by + 37 + i * 8, 8, 1, '#ffe0c4'); } }
    else if (c.k === 'song') { putHand('pat', X + 8, Y + 38 + y + Math.abs(sw(3.2, 6))); mobile(X, Math.max(20, Y - 78) - Math.round((1 - u) * 60), T); }
    else { putHand('pat', hx + 35 + sw(2.6, 2), hy + 14 + y + sw(2.6, 4)); }
  },
  drawBits(X, Y) {
    for (const b of this.bits) { if (b.t < 0) continue; const u = b.t / b.l; if (b.k === 'word') { ptext(b.w, X + b.x, Y + b.y - b.t * 12, b.c, { align: 'center', line: '#3a2a22' }); continue; } if (b.k === 'heart') { const x = Math.round(X + b.x + b.vx * b.t), y = Math.round(Y + b.y + b.vy * b.t), c = u > .75 ? '#d9587c' : '#ff7f9a'; R(x, y, 2, 1, c); R(x + 3, y, 2, 1, c); R(x, y + 1, 5, 1, c); R(x + 1, y + 2, 3, 1, c); R(x + 2, y + 3, 1, 1, c); continue; }
      const q = 1 - u, x = q * q * b.x + 2 * q * u * (b.x + b.s) , y = q * q * b.y + 2 * q * u * 20 + u * u * -34 + Math.sin(b.t * 7 + b.p) * 2; cx.drawImage(tiny[b.k], Math.round(X + x - 2), Math.round(Y + y - 2)); }
  },
  window({ narrow, hb }, k, T) {                         // 오른쪽 위: 지금 기분
    const s = 58, x = V.w - s - 7, y = Math.round(narrow ? hb + 2 : 11), M = MOOD[k] || MOOD.calm, n = this.need, H = this.o ? this.o.at : [NX, NY - 24]; R(x - 3, y - 3, s + 6, s + 24, '#3a2a22'); R(x - 2, y - 2, s + 4, s + 22, '#fff4dc'); R(x, y, s, s, M[1]);
    const bad = n || this.sick > 0 || k === 'cry' || k === 'yuck'; for (let i = 0; i < 6; i++) R(x + (i * 11 + (calmMotion ? 0 : T * 4)) % s, y + hash(i, 4) * s, 1, 1, '#ffffff88'); cx.drawImage(this.baby, H[0] - 29, H[1] - 27, s, s, x, y, s, s); if (bad && !calmMotion && Math.sin(T * 7) > 0) { R(x, y, s, 2, '#e0475a'); R(x, y + s - 2, s, 2, '#e0475a'); R(x, y, 2, s, '#e0475a'); R(x + s - 2, y, 2, s, '#e0475a'); }
    R(x, y + s + 2, s, 16, bad ? '#e0475a' : '#3a2a22'); ptext(M[0], x + s / 2, y + s + 15, '#fff8e6', { align: 'center', line: 0 }); const m = this.meal, bar = n ? n.t / n.d : m && m.ph === 'eat' ? m.u : m && m.ph === 'react' && !m.done ? m.t / m.d : -1; if (bar >= 0) { R(x, y + s + 1, s, 2, '#3a2a22'); R(x, y + s + 1, s * clamp(bar, 0, 1), 2, m && m.ph === 'eat' ? '#7fd6a2' : '#ffcf4a'); }
  }
};
