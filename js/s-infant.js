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
  feed: { n: '맘마', u: 0, t: 2.8, cd: 6, m: .8, hp: 16, im: 1.2, face: 'feed', arm: 'hold' },
  cry: { n: '울기', u: 0, t: 2, cd: 5, m: .4, hp: -3, face: 'cry' },
  sleep: { n: '잠자기', u: 0, t: 3.6, cd: 6, m: .4, hp: 12, st: -6, face: 'sleep', arm: 'rest' }
};
const IORDER = ['smile', 'babble', 'toy', 'feed', 'cry', 'sleep'];
const NEED = {                                           // 바라는 것: by로 풀리고, 울면 엄마가 대신 풀어 주지만 지친다
  hungry: { n: '배고픔', by: 'feed', ok: '배가 불러 기분이 좋아졌습니다', tip: '배가 고픕니다. 맘마를 먹거나, 울어서 엄마를 부를 수 있습니다', cry: '"배고팠구나. 금방 줄게."' },
  sleepy: { n: '졸림', by: 'sleep', ok: '푹 자고 일어났습니다', tip: '졸립니다. 잠을 자거나, 울어서 엄마를 부를 수 있습니다', cry: '"졸린가 보다. 토닥토닥."' },
  wet: { n: '축축함', by: 'cry', tip: '기저귀가 축축합니다. 울어서 엄마를 불러야 합니다', cry: '"기저귀 갈자. 뽀송뽀송하지?"' },
  bored: { n: '심심함', by: 'toy', ok: '한참 놀아 심심하지 않습니다', tip: '심심합니다. 딸랑이를 흔들거나, 울어서 엄마를 부를 수 있습니다', cry: '"놀아 달라고? 엄마 간다!"' },
  scared: { n: '무서움', by: 'cry', tip: '', cry: '"깜짝 놀랐지? 엄마 여기 있어."' }
};
const MOOD = { calm: ['편안함', '#a9cfc8'], happy: ['기쁨', '#ffd98a'], hungry: ['배고픔', '#f2b98a'], sleepy: ['졸림', '#b3b0dd'], wet: ['축축함', '#a8c8e0'], bored: ['심심함', '#cfc3ae'], scared: ['무서움', '#9aa3c4'], cry: ['울음', '#e2938a'], sick: ['아픔', '#e58c7c'], sleep: ['잠', '#8f93c9'], feed: ['맛있음', '#f6cf9a'], babble: ['신남', '#ffc9a0'] };
const IEVENT = [
  { t: '할머니가 오셔서 안아 주셨습니다', st: -8, hp: 4 }, { t: '유모차를 타고 산책했습니다', st: -7, hp: 5, think: .8 }, { t: '따뜻한 물에 목욕했습니다', st: -8, im: 1 }, { t: '아빠가 높이 안아 올려 줬습니다', st: -5, create: .8 },
  { t: '천둥이 쾅 칩니다', st: 6, need: 'scared' }, { t: '초인종 소리에 깜짝 놀랐습니다', st: 5, need: 'scared' }, { t: '밤새 자주 깼습니다', st: 5, hp: -6, will: -6 }, { t: '엄마가 낮잠을 푹 잤습니다', will: 10 }
];
const INEWS = [[28, '엄마와 눈을 맞춥니다. 이제 신생아 티를 벗었습니다'], [50, '엄마를 보고 웃을 수 있게 됐습니다'], [90, '목을 가누고 옹알이를 시작합니다'], [120, '손에 쥔 것을 흔들 수 있습니다'], [150, '혼자 몸을 뒤집었습니다'], [210, '혼자 앉을 수 있습니다'], [262, '기어서 엄마를 따라다닙니다'], [318, '난간을 잡고 일어섰습니다']];
const SHOTS = [32, 62, 124, 186], COLDS = [98, 176, 246, 306];
const KG = { m: [3.3, 4.5, 5.6, 6.4, 7, 7.5, 7.9, 8.3, 8.6, 8.9, 9.2, 9.4, 9.6], f: [3.2, 4.2, 5.1, 5.8, 6.4, 6.9, 7.3, 7.6, 7.9, 8.2, 8.5, 8.7, 8.9] };                 // 0~12개월 가운데 값
const CM = { m: [49.9, 54.7, 58.4, 61.4, 63.9, 65.9, 67.6, 69.2, 70.6, 72, 73.3, 74.5, 75.7], f: [49.1, 53.7, 57.1, 59.8, 62.1, 64, 65.7, 67.3, 68.7, 70.1, 71.5, 72.8, 74] };

function bornLife(sex) {                                 // 로비에서 영아부터 시작할 때: 평범하게 태어난 아기
  const P = newLife(sex), B = P.birth, cs = B.type === 'csec'; P.kg0 = Math.round((B.comp === 'macro' ? rand(4.1, 4.5) : rand(2.9, 3.6)) * 100) / 100; P.cm0 = Math.round((49.5 + (P.kg0 - 3.3) * 2.6) * 10) / 10; if (B.comp === 'macro') P.maxHp = 125;
  B.hpLoss = cs ? 0 : rand(12, 30); B.stressGain = cs ? rand(4, 9) : rand(10, 24); P.hp = rand(74, 92) - B.hpLoss; P.stress = rand(10, 20) + B.stressGain; P.immune = rand(22, 34); P.immuneB = cs ? 0 : 30; P.momWill = rand(38, 78);
  for (const k of ['think', 'create', 'lang']) P[k] = rand(1.5, 3); P[{ book: 'think', song: 'create', talk: 'lang' }[P.fav]] += 1.5; P.stage = 'infant'; return P;
}

const Infant = {
  minH: 325,
  enter() {
    const P = G.P; P.stage = 'infant'; if (!(P.clock > 0 && P.clock < YEAR)) P.clock = 0; if (P.momWill === undefined) P.momWill = 70;
    if (!P.clock || !P.inf0) P.inf0 = { hp: P.hp, stress: P.stress, immune: P.immune, immuneB: P.immuneB, think: P.think, create: P.create, lang: P.lang, momWill: P.momWill, mom: { ...P.mom } };
    play('infant'); const h = $('hud'); h.hidden = false; h.dataset.s = 'womb'; $('hint').hidden = true; $('b-speed').hidden = false; document.body.classList.add('nursery');
    buildStats(['hp', 'stress', 'immune', 'think', 'create', 'lang']);
    $('mom').innerHTML = '<span>엄마가 자주 하는 놀이</span>' + Object.keys(ICARE).map(k => `<i id="mm-${k}" title="${ICARE[k].n}"><u><s></s></u></i>`).join('') + '<div class="st" id="st-w" style="--c:#8fd0ff"><div><span>엄마 정신력</span><span></span></div><u><s></s></u></div>'; for (const k in ICARE) $('mm-' + k).prepend(glyph(k));
    pad('acts', IORDER.map(k => `<button id="a-${k}"><span>${IACT[k].n}</span><small></small><s></s></button>`).join('')); for (const k of IORDER) { const b = $('a-' + k); b.prepend(glyph(k)); b.onclick = () => { audioOn(); this.act(k); }; }
    Object.assign(this, { day: P.clock, t: 0, cur: null, left: 0, cd: {}, care: null, gap: 2, evt: rand(7, 11), need: null, nd: rand(4, 7), sick: 0, mood: 0, bits: [], look: 0, gaze: 0, blink: 3, paint: 0, saved: 0, busy: 0, help: 0, helpK: '', fr: -1, bg: null, tired: 0, sum: 0, dur: 0, fav: this.top(), quilt: 0, told: {}, done: P.clock >= 182 ? 1 : 0 });
    this.baby = document.createElement('canvas'); this.baby.width = IW; this.baby.height = IH; this.pillow ||= pillowArt(); this.cover = blanketArt(P.sex); this.lock(); save();
    if (this.day < 1) say(P.birth.type === 'csec' ? '집에 왔습니다. 배고프거나 불편하면 오른쪽 위에 기분이 나옵니다' : '집에 왔습니다. 엄마에게 받은 면역력이 지켜 줍니다. 오른쪽 위에 기분이 나옵니다', 5); else say(`${Math.floor(this.day / 30.4)}개월부터 이어서 자랍니다`, 3);
  },
  exit() { document.body.classList.remove('nursery'); $('hud').hidden = true; $('b-speed').hidden = true; $('mom').innerHTML = ''; $('stats').innerHTML = ''; pad(); say(''); },
  reset() { const P = G.P; if (P.inf0) Object.assign(P, P.inf0, { mom: { ...P.inf0.mom } }); P.clock = 0; delete P.first; },
  top() { const m = G.P.mom; return Object.keys(m).reduce((a, b) => m[a] >= m[b] ? a : b); },
  lock() { for (const k of IORDER) { const b = $('a-' + k), off = this.day < IACT[k].u; if (b.disabled !== off) b.disabled = off; b.children[2].textContent = off ? Math.round(IACT[k].u / 30.4) + '개월' : ''; } },
  tap() { if (this.busy) return; this.gaze = 1.6; this.look = 0; sfx('click'); },
  will(n) { const P = G.P; P.momWill = clamp(P.momWill + n, 0, 100); },
  act(k) {
    const a = IACT[k], P = G.P; if (G.modal || this.busy || this.day < a.u || this.cd[k] > 0) return;
    if (a.hp < 0 && k !== 'cry' && P.hp < 8 - a.hp) { sfx('bad'); say('기운이 없습니다. 맘마를 먹거나 잠을 자야 합니다', 2.4); return; }
    this.cur = k; this.left = a.t; this.cd[k] = a.cd; vit('hp', a.hp); if (P.hp < 5) P.hp = 5; if (a.st) vit('stress', a.st); if (a.im) vit('immune', a.im); sfx(k === 'cry' ? 'cry' : k === 'smile' || k === 'babble' ? 'good' : 'click');
    const n = this.need, N = n && NEED[n.k];
    if (n && k === 'cry') { this.need = null; this.help = 2.4; this.helpK = n.k; vit('stress', -4); this.will(N.by === 'cry' ? -2 : -5); say(N.cry, 2.8); this.nd = rand(6, 10); if (n.k === 'hungry') vit('hp', 12); if (n.k === 'sleepy') vit('hp', 6); }
    else if (n && k === N.by) { this.need = null; vit('stress', -6); vit('hp', 3); this.will(2); this.mood = 2.4; say(N.ok, 2.6); this.nd = rand(6, 10); this.hearts(4); }
    else if (k === 'cry') { vit('stress', -5); this.will(-4); if (!this.care) say('"왜 울까? 어디가 불편하지?"', 2.4); }
    if (k === 'toy') { addSk('create', .7); addSk('think', .7); } if (k === 'babble' && !this.care) addSk('lang', .8); if (k === 'smile') this.will(this.care ? 3 : 1.5);
    const c = this.care; if (c && !c.seen && !n) this.judge(k, c);
  },
  judge(k, c) {                                          // 엄마가 반응을 보고 다음에 무엇을 할지 정한다
    const m = G.P.mom, n = ICARE[c.k].n; if (k === 'feed') return; c.seen = 1;
    if (k === 'smile' || k === 'babble') { m[c.k] = Math.min(4, m[c.k] * (k === 'smile' ? 1.36 : 1.24)); this.mood = 2.4; vit('stress', -2); say(k === 'smile' ? `"웃었다! ${n}, 정말 좋아하네."` : `"대답하는 거야? ${n}, 또 해 줄게."`, 2.8); this.hearts(5); }
    else if (k === 'cry') { m[c.k] = Math.max(.35, m[c.k] * .68); say(`"싫어? ${n}, 이제 그만할게."`, 2.8); c.t = Math.min(c.t, .8); }
    else if (k === 'sleep') { m[c.k] = Math.max(.35, m[c.k] * .94); say('"졸렸구나. 잘 자, 아가."', 2.4); }
    else { m[c.k] = Math.max(.35, m[c.k] * .96); say('"딸랑이가 더 재미있나 봐."', 2.4); }
    const f = this.top(); if (f !== this.fav) { this.fav = f; setTimeout(() => G.scene === this && !G.modal && say(`엄마가 이제 ${ICARE[f].n}를 가장 자주 합니다`, 3), 2600); flashStat(ICARE[f].k); }
  },
  hearts(n) { for (let i = 0; i < n; i++) this.bits.push({ k: 'heart', x: rand(-34, 34), y: rand(-70, -40), vx: rand(-5, 5), vy: rand(-20, -10), t: -i * .12, l: 1.5 }); },
  startCare() {
    const m = G.P.mom, s = m.book + m.song + m.talk; let r = rand(s), k = 'talk'; for (const q in m) if ((r -= m[q]) < 0) { k = q; break; }
    this.care = { k, t: rand(5.4, 6.8), line: pick(ICARE[k].lines), seen: 0, n: 0, in: 0 }; say(`${ICARE[k].n}: "${this.care.line}"`, 3);
  },
  weight() { const m = clamp(this.day / 30.4, 0, 12), i = Math.min(11, Math.floor(m)), T = KG[G.P.sex], b = lerp(T[i], T[i + 1], m - i), k = (G.P.kg0 || T[0]) / T[0]; return b * lerp(k, lerp(k, 1, .72), Math.min(1, m / 7)) * lerp(1, lerp(.93, 1.05, clamp((this.dur ? this.sum / this.dur : 70) / 90, 0, 1)), m / 12); },
  height() { const m = clamp(this.day / 30.4, 0, 12), i = Math.min(11, Math.floor(m)), T = CM[G.P.sex], b = lerp(T[i], T[i + 1], m - i); return b * lerp((G.P.cm0 || T[0]) / T[0], G.P.gene.h, Math.min(1, m / 9)); },
  update(dt) {
    dt *= G.speed; const P = G.P; this.t += dt; if (this.busy) return; const d0 = this.day, D = this.day = Math.min(YEAR, d0 + PACE * dt), dd = D - d0; P.clock = D;
    for (const [d, s] of INEWS) if (d0 < d && D >= d) { say(s, 3.2); sfx('level'); this.lock(); this.mood = 2; this.gap = Math.max(this.gap, 1.6); }
    for (const k in this.cd) this.cd[k] -= dt; if ((this.left -= dt) <= 0) this.cur = null; this.help -= dt; this.mood -= dt; this.gaze -= dt;
    // 분만 때 잃은 체력과 받은 스트레스는 다섯 달에 걸쳐 돌아온다
    if (D < 150) { vit('hp', P.birth.hpLoss * dd / 150); vit('stress', -P.birth.stressGain * dd / 150); }
    vit('hp', -.95 * dt * (P.hp > 25 ? 1 : .4)); vit('immune', .07 * dt); if (P.stress > 8) vit('stress', -.05 * dt); if (P.stress > 70) vit('hp', -.5 * dt); if (P.hp < 5) P.hp = 5; this.sum += P.hp * dt; this.dur += dt; this.will((D < 100 ? -.45 : P.momWill < 55 ? .4 : .05) * dt);   // 백일까지는 밤잠을 설쳐 지쳐 간다
    if (P.momWill < 25 && !this.tired) { this.tired = 1; say('엄마가 많이 지쳤습니다. 웃어 주면 다시 힘을 냅니다', 3.4); sfx('bad'); } else if (P.momWill > 45) this.tired = 0;
    // 엄마의 놀이: 정신력이 높을수록 자주, 정성껏 한다
    const W = P.momWill / 100;
    if (this.care) {
      const c = this.care, C = ICARE[c.k], a = this.cur ? IACT[this.cur].m : .8; c.t -= dt; c.in = Math.min(1, c.in + dt * 3); addSk(C.k, dt * 2.5 * a * lerp(.7, 1.15, W) * (this.need || this.sick > 0 ? .5 : 1) * (P.stress > 60 ? .6 : 1)); if (c.k === 'song') vit('stress', -.8 * dt);
      if ((c.n -= dt) < 0) { c.n = .22; this.bits.push({ k: c.k, t: 0, l: 1.3, x: rand(-30, 30), y: 96, p: rand(6), s: rand(-24, 24) }); }
      if (c.t <= 0) { if (!c.seen) P.mom[c.k] = Math.max(.35, P.mom[c.k] * .97); this.care = null; this.gap = lerp(3.4, 1.2, W) + rand(.8); }
    } else if ((this.gap -= dt) < 0 && D > 5 && D < YEAR - 8 && this.help <= 0) this.startCare();
    // 바라는 것
    if (this.need) { const n = this.need; n.t -= dt; if (n.t <= 0) { this.need = null; this.nd = rand(6, 10); this.cur = 'cry'; this.left = 2; this.cd.cry = 2; vit('stress', 9); vit('hp', -4); if (P.hp < 5) P.hp = 5; this.will(-4); this.help = 2.4; this.helpK = n.k; if (n.k === 'hungry') vit('hp', 14); if (n.k === 'sleepy') vit('hp', 7); sfx('cry'); say('참다가 울음이 터졌습니다. 엄마가 달려옵니다', 2.8); } }
    else if (this.sick <= 0 && (this.nd -= dt) < 0 && D > 6 && D < YEAR - 10) { const O = { hungry: 8 + Math.max(0, 88 - P.hp) * 1.1, sleepy: 24, wet: 28, bored: D >= 120 ? 24 : 0 }; let r = rand(Object.values(O).reduce((a, b) => a + b)), k = 'wet'; for (const q in O) if ((r -= O[q]) < 0) { k = q; break; } this.need = { k, t: 9, d: 9 }; vit('stress', 3); sfx('bad'); if (!this.told[k]) { this.told[k] = 1; say(NEED[k].tip, 3.6); } }
    // 바깥일, 예방접종, 감기
    if ((this.evt -= dt) < 0 && !this.care && !this.need && D < YEAR - 14) { this.evt = rand(10, 16); const e = pick(IEVENT); say(e.t, 2.8); if (e.st) vit('stress', e.st); if (e.hp) vit('hp', e.hp); if (e.im) vit('immune', e.im); if (e.will) this.will(e.will); for (const k of ['think', 'create']) if (e[k]) addSk(k, e[k]); if (e.need) { this.need = { k: e.need, t: 7, d: 7 }; sfx('hit'); } else if (e.st < 0) this.mood = 2.4; this.gap = Math.max(this.gap, 1.6); }
    for (const d of SHOTS) if (d0 < d && D >= d) { vit('stress', 6); vit('immune', 5); say('예방접종을 했습니다. 따끔하지만 면역력이 올랐습니다', 3); flashStat('immune'); this.cur = 'cry'; this.left = 1.6; }
    for (const d of COLDS) if (d0 < d && D >= d) { const im = P.immune + P.immuneB; if (Math.random() < clamp(1.15 - im / 75 + (P.hp < 30 ? .2 : 0), .08, .85)) { this.sick = 7; vit('hp', -14); vit('stress', 9); this.will(-6); if (P.hp < 5) P.hp = 5; this.need = null; sfx('hit'); say('감기에 걸려 열이 납니다. 면역력이 높으면 이겨 낼 수 있습니다', 3.6); } else { say('감기가 돌았지만 면역력으로 이겨 냈습니다', 3); flashStat('immune'); sfx('good'); } }
    if (this.sick > 0 && (this.sick -= dt) <= 0) { vit('immune', 4); say('열이 내렸습니다. 앓고 나서 면역력이 조금 올랐습니다', 3); }
    // 첫 말
    if (!P.first && D >= clamp(350 - P.lang * 7, 258, 352)) { P.first = { d: Math.round(D), w: { talk: '엄마', song: '라라', book: '멍멍' }[this.top()] }; say(`"${P.first.w}!" 처음으로 말을 했습니다`, 4); sfx('win'); this.will(15); this.mood = 3; this.hearts(8); addSk('lang', 3); this.gap = Math.max(this.gap, 2.6); }
    if (this.gaze <= 0 && Math.random() < dt * .4) { this.look = pick([-1, -.5, 0, 0, .5, 1]); this.gaze = rand(1, 2.4); } if ((this.blink -= dt) < -.13) this.blink = rand(2, 4.5); this.quilt += ((this.cur === 'sleep' ? 1 : 0) - this.quilt) * Math.min(1, dt * 5);
    if (P.hp < 5) P.hp = 5; for (const b of this.bits) b.t += dt; this.bits = this.bits.filter(b => b.t < b.l); if ((this.paint -= dt) < 0) { this.paint = .12; this.hudPaint(); } if ((this.saved += dt) > 6) { this.saved = 0; save(); }
    if (!this.done && D >= 182) { this.done = 1; this.check(); } else if (D >= YEAR) this.finish();
  },
  feel() { return this.cur ? IACT[this.cur].face : this.sick > 0 ? 'sick' : this.need ? this.need.k : this.mood > 0 ? 'happy' : 'calm'; },
  hudPaint() {
    if (G.scene !== this) return; const D = this.day, P = G.P, s = P.mom.book + P.mom.song + P.mom.talk, w = Math.round(P.momWill); hud(D < 28 ? '신생아' : '영아', D < 28 ? `${Math.floor(D) + 1}일 · ${this.weight().toFixed(1)}kg` : `${Math.floor(D / 30.4)}개월 · ${this.weight().toFixed(1)}kg`, D / YEAR); paintStats();
    for (const k in ICARE) { const e = $('mm-' + k); e.classList.toggle('on', !!this.care && this.care.k === k); e.querySelector('s').style.width = Math.round(P.mom[k] / s * 100) + '%'; } const e = $('st-w'); e.firstChild.lastChild.textContent = w; e.lastChild.firstChild.style.width = w + '%'; e.classList.toggle('hot', w < 25);
    for (const k of IORDER) { const b = $('a-' + k); b.children[3].style.width = clamp((this.cd[k] || 0) / IACT[k].cd, 0, 1) * 100 + '%'; b.classList.toggle('on', this.cur === k); }
  },
  portrait(face = 'happy') { const c = document.createElement('canvas'), b = document.createElement('canvas'); c.width = 150; c.height = 96; b.width = IW; b.height = IH; const k = c.getContext('2d'); R(0, 0, 150, 96, '#f7dfb0', k); for (let i = 0; i < 26; i++) R(hash(i, 2) * 150, hash(i, 5) * 80, 2, 2, ['#e0475a', '#7ec4ee', '#ffcf4a', '#9fd3c4'][i % 4], k); R(0, 78, 150, 18, '#e2b27c', k); R(0, 78, 150, 2, '#fff4dc', k); drawInfant(b, { sex: G.P.sex, g: clamp(this.day / YEAR, 0, 1), face, t: 1.4, sit: this.day >= 210 }); k.drawImage(b, 75 - NX, 63 - NY); return c; },
  async check() {
    const P = G.P, kg = this.weight(), cm = this.height(); this.busy = 1; this.care = null; this.need = null; this.cur = null; say(''); sfx('good'); this.hudPaint(); const M = KG[P.sex][6], T = CM[P.sex][6], cmp = (a, b, u) => Math.abs(a - b) < b * .02 ? '또래와 비슷합니다' : a > b ? `또래보다 ${(a - b).toFixed(1)}${u} 큽니다` : `또래보다 ${(b - a).toFixed(1)}${u} 작습니다`;
    await ask({ title: '6개월 건강검진', art: this.portrait('calm'), scale: 2, text: [`키는 ${cm.toFixed(1)}cm로 ${cmp(cm, T, 'cm')}.`, `몸무게는 ${kg.toFixed(1)}kg로 ${cmp(kg, M, 'kg')}.`, P.stress > 50 ? '의사가 아기가 조금 예민하다고 합니다. 바라는 것을 빨리 풀어 주세요.' : '의사가 아주 건강하게 자라고 있다고 합니다.'] });
    if (G.scene !== this) return; this.busy = 0; this.gap = 1.5; save();
  },
  async finish() {
    const P = G.P, kg = this.weight(), cm = this.height(), f = this.top(), had = P.immuneB, row = (n, v) => `<li><span>${n}</span><b>${v}</b></li>`; this.busy = 1; this.care = null; this.need = null; this.cur = null; this.sick = 0; say(''); this.hudPaint(); sfx('win'); P.kg1 = Math.round(kg * 10) / 10; P.cm1 = Math.round(cm * 10) / 10; P.immuneB = 0; P.stage = 'toddler'; P.clock = 0; save();
    const i = await ask({
      title: '첫돌을 맞았습니다', art: this.portrait(), scale: 2,
      html: '<ul class="sum">' + row('몸무게', kg.toFixed(1) + 'kg') + row('키', cm.toFixed(1) + 'cm') + row('체력', Math.round(P.hp)) + row('스트레스', Math.round(P.stress)) + row('면역력', Math.round(P.immune)) + row('사고력', 'Lv' + Math.floor(P.think)) + row('창의력', 'Lv' + Math.floor(P.create)) + row('언어', 'Lv' + Math.floor(P.lang)) + row('첫 말', P.first ? `${P.first.w} (${Math.floor(P.first.d / 30.4)}개월)` : '아직') + row('엄마 정신력', Math.round(P.momWill)) + `</ul><p>엄마가 가장 자주 한 놀이는 ${ICARE[f].n}입니다.${had ? ' 태어날 때 엄마에게 받은 면역력 30은 여기서 끝납니다.' : ''}</p><p>다음 유아 단계는 아직 만드는 중입니다.</p>`,
      choices: [{ t: '영아 단계 다시 하기', cls: 'go' }, '로비로 나가기']
    });
    if (i) go(Lobby); else { this.reset(); go(Infant); }
  },
  layout() {
    const narrow = V.w < 330, hb = narrow || G.land ? hudEnd() : 8, room = V.h - 30 - hb, top = Math.round(hb + (narrow ? 0 : 12)); return { narrow, hb, X: Math.round(V.w / 2) - (narrow ? 12 : 0), Y: Math.round(hb + Math.max(66, room * .42)), top };
  },
  resize() { this.bg = null; },
  draw() {
    const L = this.layout(), { X, Y } = L, T = this.t, P = G.P, D = this.day, key = [V.w, V.h, X, Y].join(); if (!this.bg || this.bg.key !== key) { this.bg = cribCanvas(V.w, V.h, X, Math.max(4, Y - 84)); this.bg.key = key; } cx.drawImage(this.bg, 0, 0);
    const k = this.feel(), a = this.cur && IACT[this.cur], c = this.care, nap = this.cur === 'sleep', up = this.help > 0 ? 1 : 0; cx.drawImage(this.pillow, X - 56, Y - 54);
    const fr = Math.floor(T * 12); if (fr !== this.fr) { this.fr = fr; this.sitting = D >= 210; this.o = drawInfant(this.baby, { sex: P.sex, g: D / YEAR, wrap: D < 45 && !(a && a.arm === 'up'), face: k, arm: a && a.arm, kick: a && a.kick, sit: D >= 210 && !nap && this.sick <= 0, t: T, look: nap ? 0 : this.look, blink: this.blink < 0 }); }
    for (let i = -7; i <= 7; i++) { const w = Math.round(Math.sqrt(1 - (i / 8) ** 2) * (this.sitting ? 46 : 38)); R(X - w, Y + 58 + i * 3, w * 2, 3, 'rgba(120,90,60,.12)'); }
    cx.drawImage(this.baby, X - NX, Y - NY);
    if (this.cur === 'toy' && this.o.hand) { const h = this.o.hand, r = propArt('rattle'); cx.drawImage(r, Math.round(X - NX + h[0] - 17), Math.round(Y - NY + h[1] - 36)); if (!calmMotion) for (let i = 0; i < 3; i++) R(X - NX + h[0] + 12 + i * 4 + Math.sin(T * 13) * 2, Y - NY + h[1] - 34 + i * 5, 3, 1, '#fff4dc'); }
    if (this.quilt > .04) { const y = Math.round(lerp(V.h, Y + 22, sm(clamp(this.quilt, 0, 1)))); cx.drawImage(this.cover, X - 75, y); R(X - 75, y + 218, 150, V.h, P.sex === 'm' ? '#74aad3' : '#e898b1'); }
    this.mother(L, T); this.drawBits(X, Y); if (this.quilt > .3) { cx.globalAlpha = .22 * this.quilt; R(0, 0, V.w, V.h, '#1a1a4a'); cx.globalAlpha = 1; for (let i = 0; i < 3; i++) { const u = (T * .45 + i / 3) % 1; ptext('z', X + 34 + u * 16 + i * 3, Y - 40 - u * 34, '#dfe6ff'); } }
    this.window(L, k, T);
  },
  mother({ X, Y }, T) {                                  // 아래에서 들어오는 엄마 손
    const c = this.care, sw = (f, a) => calmMotion ? 0 : Math.sin(T * f) * a, H = this.o ? this.o.at : [NX, NY - 24], hx = X - NX + H[0], hy = Y - NY + H[1];
    if (this.cur === 'feed') { const b = propArt('bottle'), x = hx - 3 + sw(3, .8), y = hy + 18 + sw(3, .6); cx.drawImage(b, Math.round(x), Math.round(y)); putHand('grip', x + 37, y + 36); return; }
    if (this.help > 0) { const u = sm(clamp(Math.min(2.4 - this.help, this.help) * 4, 0, 1)), k = this.helpK, y = lerp(120, 0, u); if (k === 'wet') { putHand('pat', X + 34, Y + 74 + y + sw(9, 2)); putHand('pat', X - 34, Y + 74 + y - sw(9, 2), 1); } else { putHand('pat', X + 14, Y + 34 + y + sw(5, 3)); putHand('pat', hx - 26, hy + 22 + y, 1); } if (k === 'wet') for (let i = 0; i < 5; i++) { const q = (T * 1.5 + i * .2) % 1; R(X - 30 + i * 15, Y + 62 - q * 26, 2, 2, q > .6 ? '#fff' : '#bfe3ee'); } return; }
    if (!c) return; const u = sm(clamp(Math.min(c.in, c.t * 3), 0, 1)), y = (1 - u) * 130;
    if (c.k === 'book') { const b = propArt('book'), by = Math.min(V.h - 96, Y + 74) + y + sw(1.6, 1.2); putHand('grip', X + 62, by + 40); putHand('grip', X - 62, by + 40, 1); cx.drawImage(b, X - 67, Math.round(by)); for (const d of [1, -1]) for (let i = 0; i < 2; i++) { R(X + d * 62 - (d > 0 ? 9 : 0), by + 36 + i * 8, 10, 6, '#3a1a16'); R(X + d * 62 - (d > 0 ? 8 : -1), by + 37 + i * 8, 8, 4, '#f6c9ae'); R(X + d * 62 - (d > 0 ? 8 : -1), by + 37 + i * 8, 8, 1, '#ffe0c4'); } }
    else if (c.k === 'song') { putHand('pat', X + 8, Y + 38 + y + Math.abs(sw(3.2, 6))); mobile(X, Math.max(20, Y - 78) - Math.round((1 - u) * 60), T); }
    else { putHand('pat', hx + 35 + sw(2.6, 2), hy + 14 + y + sw(2.6, 4)); }
  },
  drawBits(X, Y) {
    for (const b of this.bits) { if (b.t < 0) continue; const u = b.t / b.l; if (b.k === 'heart') { const x = Math.round(X + b.x + b.vx * b.t), y = Math.round(Y + b.y + b.vy * b.t), c = u > .75 ? '#d9587c' : '#ff7f9a'; R(x, y, 2, 1, c); R(x + 3, y, 2, 1, c); R(x, y + 1, 5, 1, c); R(x + 1, y + 2, 3, 1, c); R(x + 2, y + 3, 1, 1, c); continue; }
      const q = 1 - u, x = q * q * b.x + 2 * q * u * (b.x + b.s) , y = q * q * b.y + 2 * q * u * 20 + u * u * -34 + Math.sin(b.t * 7 + b.p) * 2; cx.drawImage(tiny[b.k], Math.round(X + x - 2), Math.round(Y + y - 2)); }
  },
  window({ narrow, hb }, k, T) {                         // 오른쪽 위: 지금 기분
    const s = 58, x = V.w - s - 7, y = Math.round(narrow ? hb + 2 : 11), M = MOOD[k] || MOOD.calm, n = this.need, H = this.o ? this.o.at : [NX, NY - 24]; R(x - 3, y - 3, s + 6, s + 24, '#3a2a22'); R(x - 2, y - 2, s + 4, s + 22, '#fff4dc'); R(x, y, s, s, M[1]);
    const bad = n || this.sick > 0 || k === 'cry'; for (let i = 0; i < 6; i++) R(x + (i * 11 + (calmMotion ? 0 : T * 4)) % s, y + hash(i, 4) * s, 1, 1, '#ffffff88'); cx.drawImage(this.baby, H[0] - 29, H[1] - 29, s, s, x, y, s, s); if (bad && !calmMotion && Math.sin(T * 7) > 0) { R(x, y, s, 2, '#e0475a'); R(x, y + s - 2, s, 2, '#e0475a'); R(x, y, 2, s, '#e0475a'); R(x + s - 2, y, 2, s, '#e0475a'); }
    R(x, y + s + 2, s, 16, bad ? '#e0475a' : '#3a2a22'); ptext(M[0], x + s / 2, y + s + 15, '#fff8e6', { align: 'center', line: 0 }); if (n) { R(x, y + s + 1, s, 2, '#3a2a22'); R(x, y + s + 1, s * clamp(n.t / n.d, 0, 1), 2, '#ffcf4a'); }
  }
};
