// 3단계 자연분만: 집에서 진통이 시작되고, 진통실에서 호흡으로 버티며 내진을 받고, 다 열리면 분만실에서 민다
const CANAL = (() => {                                   // 산도 가운데 길(눕힌 좌표)과 한 점마다의 방향
  const k = [[206, 22], [226, 42], [246, 62], [264, 80], [279, 93], [292, 101], [305, 101], [317, 95], [331, 84], [347, 69], [364, 52], [384, 32], [404, 12]], p = [];
  for (let i = 0; i < k.length - 1; i++) { const a = k[Math.max(0, i - 1)], b = k[i], c = k[i + 1], d = k[Math.min(k.length - 1, i + 2)]; for (let t = 0; t < 1; t += .02) p.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); }
  const o = [p[0]]; let need = 1; for (let i = 1; i < p.length; i++) { let a = p[i - 1], l = Math.hypot(p[i][0] - a[0], p[i][1] - a[1]); while (l >= need) { const u = need / l; a = [lerp(a[0], p[i][0], u), lerp(a[1], p[i][1], u)]; o.push(a); l -= need; need = 1; } need -= l; } return o;
})();
const canalAt = s => { const n = CANAL.length - 1, i = clamp(Math.floor(s), 0, n - 1), a = CANAL[i], b = CANAL[i + 1], u = s - i, m = CANAL[Math.max(0, i - 3)], q = CANAL[Math.min(n, i + 4)], l = Math.hypot(q[0] - m[0], q[1] - m[1]); return { x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u), tx: (q[0] - m[0]) / l, ty: (q[1] - m[1]) / l }; };
const nearS = (x, y) => { let b = 1e9, s = 0; CANAL.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - y); if (d < b) { b = d; s = i; } }); return s; };
const S_IN = nearS(268, 84), S_CX = nearS(288, 100), S_OUT = nearS(322, 91);
const STEPS = ['집', '진통실', '분만실', '탄생'];
const AID = [{ k: 'walk', n: '걷기', s: '빨리 열림' }, { k: 'rub', n: '허리 마사지', s: '고통 줄어듦' }, { k: 'epi', n: '무통주사', s: '한 번만' }];
const CRY = ['으윽!', '아아악!', '흐읍!', '아악!'];
const glove = softRamp(['#3c6f8f', '#5c9ab8', '#8cc3d8', '#bfe3ee', '#e6f7fb']), scrub = softRamp(['#1f4b4a', '#2f6b67', '#468c84', '#6fb0a4']);
// 분만실에서 엄마가 하는 말. yes 바라던 자연분만, no 강요받은 자연분만, hate 한 번이라도 저항한 뒤
const TALK = {
  yes: { back: ['조금 들어갔네. 괜찮아, 또 밀면 돼.', '아가, 도로 가지 말고 엄마한테 와.', '후우… 다음 진통에 더 힘낼게.', '그래도 조금씩 나오고 있는 거지?'], near: ['여기만 넘기면 돼. 한 번 더!', '뜨거워… 그래도 다 왔어!', '아가, 같이 힘내자. 하나, 둘!', '걸린 것 같아. 더 세게 해 볼게!'],
    long: ['생각보다 오래 걸리네… 그래도 할래.', '포기 안 해. 조금만 더 해 볼게.', '아기는 괜찮아요? 그럼 더 할 수 있어요.'], out: '나왔어…? 우리 아가 머리야?' },
  no: { back: ['또 들어갔다고요…? 그럼 처음부터잖아요.', '이래서 수술해 달라고 했잖아요.', '쉬기만 하면 들어가는데 어떻게 해요.', '무서워요… 그만하고 싶어요.'], near: ['찢어질 것 같아요. 못 해요!', '안 나와요! 안 나온다고요!', '여기서 더는 못 밀겠어요…', '너무 아파요. 누가 좀 꺼내 줘요!'],
    long: ['몇 시간째예요. 지금이라도 수술해 줘요.', '하기 싫다고 했잖아요. 왜 안 들어 줘요?', '아무도 제 말을 안 듣네요…', '이러다 저 죽겠어요.'], out: '……이제 끝난 거예요?' },
  hate: { back: ['……들어가든 말든 모르겠어.', '마음대로 하세요. 전 몰라요.', '왜 나만 이렇게 아파야 해…'], near: ['싫어, 싫다고! 건드리지 마!', '다 미워… 빨리 끝내 줘.', '내가 왜 이걸 하고 있지…'],
    long: ['이제 대답하기도 싫어요.', '그렇게 하고 싶으면 대신 낳아 보든가!', '다시는 안 해. 절대로.'], out: '……끝났네요.' }
};
// 분만실에서 정신력이 바닥났을 때 주고받는 말. 이미 수술실로 갈 수 없다. after 는 그 뒤로 이어지는 혼잣말
const BROKEN = {
  no: { ask: [['이제 진짜 못 해요. 수술실로 보내 주세요!', '지금은 옮길 수 없어요. 아기가 이미 내려왔어요.', '……그럼 저는 어떡하라고요.'], ['그만할래요. 제발 수술해 주세요…', '여기까지 왔으면 낳는 수밖에 없어요.', '처음부터 싫다고 했잖아요. 왜 이제 와서…'], ['저 좀 여기서 내보내 주세요!', '산모분, 지금 나가시면 둘 다 위험해요.', '……아무도 내 편이 아니네요.']], after: ['못 간다면서요. 그럼 나 좀 어떻게 해 줘요…', '여기서 끝까지 하라는 거잖아요…', '이제 아무 느낌도 없어요.'] },
  macro: { ask: [['너무 커서 안 나온다고요! 지금이라도 수술해요!', '머리가 골반에 들어와서 이제는 못 옮겨요.', '……이렇게 될 줄 알았잖아요. 다들 알고 있었잖아요.'], ['더는 못 밀어요. 배를 열어서 꺼내 줘요!', '늦었어요. 크지만 나올 수 있어요. 밀어야 해요.', '큰 아기라고 할 때 왜 안 들어 줬어요…']], after: ['이 큰 아기를 무슨 힘으로 더 밀어요…', '못 간다면서요. 그럼 대신 꺼내 줘요…'] },
  breech: { ask: [['거꾸로잖아요! 지금이라도 수술해 주세요!', '아기가 내려와서 이제는 옮길 수 없어요.', '……우리 아기 잘못되면 평생 원망할 거예요.'], ['무서워서 더는 못 해요. 수술실로 가요, 네?', '지금 멈추면 아기가 더 위험해요.', '그러니까 처음부터 수술하자고 했잖아요…']], after: ['아기 숨은 쉬고 있어요? 대답 좀 해 줘요…', '못 간다면서요. 그럼 아기만이라도 살려 줘요…'] },
  yes: { ask: [['힘이 하나도 없어요… 어떡하죠.', '이제 옮길 수는 없어요. 저희가 옆에서 도울게요.', '네… 내가 하겠다고 한 거니까, 해 볼게요.']], after: ['힘은 없지만… 그래도 만나야지.', '아가, 엄마 좀 도와줘.'] }
};
// 우량아나 역아인데 강요받은 엄마의 말. again 은 저항한 뒤
const WORSE = {
  macro: {
    ask: ['"아기가 이렇게 큰데, 꼭 자연분만을 해야 해요?"', '"의사 선생님도 크다고 했잖아요. 수술해 주세요."', '"이렇게 큰 아기를 어떻게 낳아요. 제발 수술해 줘요!"'],
    back: ['이렇게 큰데 나올 리가 없잖아요.', '너무 커서 도로 들어가는 거잖아요!', '4킬로가 넘는다면서요. 그런데 왜요…'], near: ['너무 커요! 안 들어맞는다고요!', '머리가 이렇게 큰데 어떻게 나와요!', '몸이 갈라질 것 같아요. 살려 주세요!'], long: ['아기가 커서 안 나오는 거예요. 수술하라니까요!', '큰 아기라고 미리 말했으면 말렸어야죠.'],
    say: ['이렇게 큰 아기를 어떻게 낳아요! 수술해요!', '안 나와요! 너무 크다고 몇 번을 말해요!', '이러다 저도 아기도 큰일 나요! 수술해 줘요!'], out: '……이렇게 큰데, 정말 나온 거예요?',
    again: { back: ['큰 거 알면서 시킨 거잖아요. 용서 안 해요.', '……어차피 안 나와요. 너무 커요.'], near: ['그만! 이제 몸에 감각이 없어요…', '당신들이 시켰으니 당신들이 꺼내요!'], long: ['……처음부터 수술했으면 벌써 끝났어요.'], out: '……이 큰 아기를, 결국 혼자 낳게 했네요.' }
  },
  breech: {
    ask: ['"아기가 거꾸로 있다면서요. 그런데 왜 수술을 안 해요?"', '"역아는 위험하대요. 무서우니까 수술해 주세요."', '"거꾸로 나오다 잘못되면 어떡해요. 제발 수술해 줘요!"'],
    back: ['발이 또 들어갔다고요…? 거꾸로라서 그런 거죠?', '거꾸로 있는데 어떻게 낳으라는 거예요.', '역아면 수술하는 거 아니었어요?'], near: ['머리가 걸렸어요? 우리 아기 어떡해요!', '몸은 나왔는데 왜 머리가 안 나와요!', '빨리 꺼내 줘요! 아기가 위험하잖아요!'], long: ['거꾸로라서 안 나오는 거예요. 수술하라니까요!', '아기가 잘못되면 책임질 거예요?'],
    say: ['거꾸로 있는데 어떻게 밀어요! 수술해요!', '아기 잘못되면 어떡해요! 안 밀 거예요!', '역아라고 했잖아요! 왜 제 말을 안 들어요!'], out: '……숨은 쉬어요? 우리 아기 괜찮아요?',
    again: { back: ['위험한 거 알면서 시킨 거잖아요. 용서 안 해요.', '……거꾸로인데, 될 리가 없죠.'], near: ['그만! 더는 무서워서 못 해요…', '당신들이 시켰으니 당신들이 꺼내요!'], long: ['……처음부터 수술했으면 벌써 안고 있었어요.'], out: '……운이 좋았던 거예요. 다들 잊지 마세요.' }
  }
};
// 강요받은 엄마가 분만실에서 버티는 모습. back: 아기가 도로 들어가는 정도, need: 진정시키는 데 드는 횟수
const FIGHTS = {
  twist: { n: '엄마가 몸을 비틉니다', t: 5.2, back: 1, need: 8, will: -13, say: ['수술해 줘요! 더는 못 해요!', '안 밀어요! 수술시켜 달라고요!'], w: ['싫어!', '못 해!', '수술해 줘!'] },
  shut: { n: '엄마가 다리를 오므립니다', t: 4.4, back: .7, need: 6, will: -9, say: ['만지지 마세요! 안 할 거예요!', '저리 가요! 다 싫어요!'], w: ['하지 마!', '놔요!', '싫다고!'] },
  rise: { n: '엄마가 일어나려 합니다', t: 5.6, back: .85, need: 9, will: -12, mst: -8, say: ['저 집에 갈래요. 비켜 주세요!', '일어날 거예요. 이거 놔요!'], w: ['비켜요!', '갈 거야!', '놔요!'] },
  mute: { n: '엄마가 대답하지 않습니다', t: 4.8, back: .5, need: 7, will: -8, quiet: 1, say: ['…….'], w: ['……', '…'] }
};
const LONG = 90;                                         // 밀어내기가 이만큼(분) 지나도 머리가 안 나오면 오래 걸린 것으로 본다
let lieReady;
function loadLie() {
  return lieReady ||= Promise.all(LIE.map(l => new Promise(r => { const i = new Image(); i.onerror = r; i.onload = () => { l.im = i; try { const c = document.createElement('canvas'); c.width = LIE_W; c.height = LIE_H; const q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(i, 0, 0); l.px = new Uint32Array(q.getImageData(0, 0, LIE_W, LIE_H).data.buffer); } catch (e) { } r(); }; i.src = l.u; })));
}
const inCav = v => (v & 255) < 150 && ((v >> 8) & 255) < 30 && ((v >> 16) & 255) < 32 && (v & 255) > 80;

const Birth = {
  minH: 325, mute: 1,                                    // 분만 중에는 효과음을 내지 않는다
  async enter() {
    const P = G.P, B = P.birth; P.stage = 'birth'; P.clock = DUE; if (B.start) [P.hp, P.stress] = B.start; else B.start = [P.hp, P.stress]; P.immuneB = 0; P.maxHp = 100; B.type = 'natural'; delete B.cs; delete B.sure; play(''); document.body.classList.add('inside'); const h = $('hud'); h.hidden = false; h.dataset.s = 'birth'; $('hint').hidden = true;
    buildStats(['hp', 'stress', 'immune']); $('st-hp').querySelector('span').textContent = '아기 체력'; $('route').innerHTML = (B.storm ? HSTEPS : STEPS).map(n => `<li><i><s></s></i>${n}</li>`).join('');
    $('mom').innerHTML = [['m', bown('체력'), '#ff9d5c'], ['w', bown('정신력'), '#8fd0ff'], ['a', '진통', '#ff5a4a'], ['b', '참는 통증', '#e58ad8']].map(([k, n, c]) => `<div class="st" id="g-${k}" style="--c:${c}"><div><span>${n}</span><span></span></div><u><s></s></u></div>`).join('');
    Object.assign(this, { where: 'home', mode: 'open', t: 0, ph: .12, per: 5, c: 0, hold: 0, after: null, veil: null, jd: {}, nc: 0, mins: 0, pushMins: 0, dil: 0, d0: rand(2.4, 3.6), known: 0, exam: 0, broke: false, early: Math.random() < .12, ready: 0, A: 0, B: 0, spike: 0, bu: 0, mst: 100, will: rand(80, 98) - (against('natural') ? WISH.cost : 0), spent: 0, zero: 0, ex: null, pan: 0, wetT: 0, askN: 0, mutter: 6, last: 0, sore: 0, epi: 0, cared: -1, told: {}, lock: 0, p: 0, pk: 0, turned: 0, inset: 0, insetOn: 0, n: 0, end: 0, drops: [], words: [], face: 0, hp0: P.hp, st0: P.stress, hard: B.comp === 'none' ? 1 : 1.3, dirty: 1, paint: 0, fr: -1, cut: 0, cry: 0, rooms: {}, asked: 0, wet: 0 });
    this.S1 = this.S = 77 * (B.comp === 'macro' ? 1.3 : 1); this.breech = B.comp === 'breech'; this.sEnd = S_OUT + this.S * (this.breech ? 1.16 : 1.13); this.s0 = nearS(this.breech ? 258 : 260, this.breech ? 74 : 76) + (this.breech ? 6 : 4); this.pc = (S_OUT + this.S * (this.breech ? .8 : .08) - this.s0) / (this.sEnd - this.s0);
    this.baby = document.createElement('canvas'); this.baby.width = 240; this.baby.height = 216; this.out = document.createElement('canvas'); this.out.width = LIE_W + 8; this.out.height = LIE_H; this.wide = new Float32Array(CANAL.length); this.fa = this.faceC = this.gx = null; this.tw = 0; this.tp = undefined; this.jt = null; this.pk0 = ''; this.low = 100; this.made = !B.storm && against('natural'); this.fight = null; this.fought = 0; this.fn = -9; this.was = false; this.lastAsk = 0; this.pb = (S_OUT + this.S * .08 - this.s0) / (this.sEnd - this.s0); this.nn = -9; this.held = 0; this.idle = 0; this.hs = -1; this.gone = 0; this.lines = null;   // 창의 아기 그림은 판마다 새로 만든다(앞 판의 역아, 성별이 남지 않게)
    const A = G.alt || {}; this.help = A.help ? 1 : 0; this.solo = A.solo ? 1 : 0; this.rules(A, B); this.grip = this.gripN = this.au = 0; this.chN = -1; this.sos = 0; if (B.second) { Object.assign(this, { where: 'room', mode: 'push', p: .2, pk: .2, dil: 10, known: 10, exam: 3, broke: true, mst: Math.max(38, B.second.mst), will: Math.max(28, B.second.will), mins: B.second.mins, sore: 70, ph: .9, B: 14, low: B.second.low, n: B.second.n, told: { rest: 1, back: 1 } }); $('g-b').querySelector('span').textContent = '산도 통증'; }   // 쌍둥이의 둘째는 바로 이어서
    save(); this.pads(); await Promise.all([loadLie(), loadBaby(), meLoad(), ...(this.storm ? [loadImages(['birth-home'])] : [])]); this.field(); if (this.begin(B)) return; if (this.help) return say(bwho() + '의 손을 잡고 함께 숨을 쉽니다. 점이 가운데 줄에 닿을 때 누르세요', 5); if (this.solo) return say('집에 혼자 있습니다. 점이 가운데 줄에 닿을 때 호흡하며 버팁니다', 5); say('진통이 오면 기록기의 점이 가운데 줄에 닿을 때 호흡하세요', 5);
  },
  exit() { document.body.classList.remove('inside'); $('hud').hidden = true; $('stats').innerHTML = ''; $('mom').innerHTML = ''; $('route').innerHTML = ''; pad(); say(''); },
  pads() {                                               // 장소마다 단추가 다르다
    const W = this.where, big = (id, n) => `<button id="${id}"><span>${n}</span><small></small></button>`, on = (id, f) => { const b = $(id); b.addEventListener('pointerdown', e => { e.preventDefault(); audioOn(); f(); }); b.onclick = e => { if (e.detail === 0) f(); }; };
    if (W === 'room' && this.help) { pad('labor', '<div class="two">' + big('push', '') + big('cheer', '응원하기') + '</div>'); on('push', () => this.tap()); on('cheer', () => this.cheer()); }
    else if (W === 'room') { pad('one', big('push', '')); on('push', () => this.tap()); }
    else {
      pad('labor', '<div class="two">' + big('breath', this.help ? '함께 호흡하기' : '호흡하기') + (W === 'home' ? big('leave', '병원 가기') : W === 'ward' ? this.hold2() ? big('grip', this.storm ? '손 잡기' : '손 꼭 잡기') : big('early', '힘주기') : '') + '</div>' + (W === 'ward' ? `<div class="care"${this.aids().length > 3 ? ' data-n="4"' : ''}>` + this.aids().map(a => `<button id="c-${a.k}">${a.n}<small></small></button>`).join('') + '</div>' : '')); on('breath', () => this.tap());
      if (W === 'home') $('leave').onclick = () => { audioOn(); this.leave(); }; if (W === 'ward') { if (this.hold2()) on('grip', () => this.squeeze()); else on('early', () => this.strain()); for (const a of this.aids()) $('c-' + a.k).onclick = () => { audioOn(); this.aid(a.k); }; }
    } this.label();
  },
  // ---- 진통의 물결: ph가 1 늘면 진통 한 번
  span() { return this.where === 'room' ? [.3, .94] : [.36, .92]; },
  shape(ph) { const u = ph - Math.floor(ph), [a, b] = this.span(); return u < a || u > b ? 0 : Math.sin((u - a) / (b - a) * Math.PI) ** .8; },
  str() { return this.where === 'home' ? .34 + this.nc * .06 : this.where === 'ward' ? lerp(.45, 1, clamp((this.dil - 2) / 7, 0, 1)) : 1; },
  beatAt(n, k) { const [a, b] = this.span(); return n + a + (b - a) * [.26, .5, .74][k]; },
  busy() { return this.hold > 0 || !!this.veil; },
  wait(s, f) { this.hold = s; this.after = f; },
  cutTo(text, f, d = 1.7) { this.veil = { t: 0, d, text, f }; this.hold = d; this.after = null; },
  label() {
    const set = (id, n, s, cls, off) => { const b = $(id); if (!b) return; const a = b.querySelector('span'), q = b.querySelector('small'); if (a && n && a.textContent !== n) a.textContent = n; if (q && q.textContent !== s) q.textContent = s; const k = cls ? 'go' : ''; if (b.className !== k) b.className = k; if (b.disabled !== !!off) b.disabled = !!off; };
    const con = this.c > .2, W = this.where, M = this.mode, z = this.busy(); if (this.faint) { for (const k of ['breath', 'push']) set(k, '숨 쉬기', `${this.faint.n} / ${this.faint.need}`, 1); set('grip', '', '정신을 잃어 갑니다', 0, 1); set('early', '', '정신을 잃어 갑니다', 0, 1); set('leave', '', '정신을 잃어 갑니다', 0, 1); for (const a of W === 'ward' ? this.aids() : []) $('c-' + a.k).disabled = true; return; } if (W === 'home' && this.storm) set('leave', '눕기', '', 0); if (W === 'home' || W === 'ward') set('breath', this.help ? '함께 호흡하기' : '호흡하기', $('breath').lastChild.textContent, $('breath').className === 'go', $('breath').disabled);
    if (W === 'room' && this.help) { const on = this.chN === this.nc; if (M === 'push') { this.fight ? set('push', '달래기', this.fightN(), 1) : set('push', this.lock ? '힘이 풀렸습니다' : z ? '잠깐 힘 빼기' : con ? '손 꼭 잡기' : '땀 닦아 주기', this.lock ? '이번 진통이 지나가야 합니다' : z ? '어깨를 돌리는 중입니다' : con ? '잡아 줄수록 더 힘껏 밉니다' : '다음 진통까지 쉬게 해 줍니다', con && !this.lock && !z, this.lock || z); set('cheer', '응원하기', on ? '방금 했습니다' : '정신력이 오름', !on && con, on || z); } else { M === 'out' ? set('push', '탯줄 자르기', '내 손으로 자릅니다', 1) : set('push', '잠시만요', '아기가 첫 숨을 쉽니다', 0, 1); set('cheer', '응원하기', '고마워, 고생했어', 0, 1); } return; }
    if (W === 'room') { M === 'push' ? this.fight ? set('push', G.alt ? bvoice().label : '달래기', this.fightN(), 1) : set('push', this.lock ? '힘이 풀렸습니다' : z ? '잠깐 힘 빼기' : con ? '밀어내기' : '숨 고르기', this.lock ? '이번 진통이 지나가야 합니다' : z ? '어깨를 돌리는 중입니다' : con ? (this.spent ? '정신력이 바닥나 힘이 약합니다' : this.A > 84 && this.B < 80 ? '진통이 쌓입니다. 지금 미세요' : this.near() ? '여기서는 훨씬 많이 밀어야 합니다' : '산도 통증이 가득 차기 전에 멈추세요') : '지금은 쉬어야 통증이 내려갑니다', con && !this.lock && !z, this.lock || z) : M === 'out' ? set('push', '탯줄 자르기', '아기가 나왔습니다', 1) : set('push', '잠시만요', '아기가 첫 숨을 쉽니다', 0, 1); return; }
    if (this.ex) set('breath', '', '내쉬면 덜 아픕니다', this.ex.t > 1.2 && this.ex.t < 5 && this.ex.br < 3, this.ex.t > 5); else set('breath', '', this.lock ? '호흡을 놓쳤습니다' : con ? '점이 가운데 올 때' : '진통을 기다립니다', con && !this.lock && !z, this.lock || z);
    if (W === 'home' && this.solo) set('leave', '', '혼자서는 움직일 수 없음', 0, 1); else if (W === 'home') set('leave', '', this.storm ? this.ready ? '서 있기 힘듭니다' : '아직 서 있을 만합니다' : this.ready ? '지금 가야 합니다' : '아직 이릅니다', this.ready, !this.ready || z);
    if (W === 'ward') { set('grip', '', this.gripN === this.nc ? '꼭 잡고 있습니다' : con ? '통증을 덜어 줌' : '진통이 올 때', con && this.gripN !== this.nc, !con || this.gripN === this.nc || z); set('early', '', this.B > 40 ? '참기 힘듭니다' : '아직 다 안 열림', 0, z || this.lock); for (const a of this.aids()) { const no = this.aidNo(a.k), b = $('c-' + a.k), off = a.k === 'ask' ? z : !!no || con || z || this.cared === Math.floor(this.ph + .1); b.disabled = off; const s = no || a.s; if (b.lastChild.textContent !== s) b.lastChild.textContent = s; } }
  },
  aidNo(k) { return k === 'water' ? (this.cup > 3 ? '다 마셨습니다' : '') : k === 'walk' ? (this.epi ? '주사 뒤 불가' : this.broke ? '파수 뒤 불가' : '') : k === 'epi' ? (this.epi ? '맞았습니다' : !this.known || this.known < 3 ? '3cm부터' : this.known >= 8 ? '너무 늦음' : '') : ''; },
  // ---- 조작
  tap() {
    if (G.modal || !this.F) return; if (this.faint) return this.gasp(); if (this.where === 'room') return this.help ? this.squeeze() : this.push(); if (this.ex) { const x = this.ex; if (x.t > 1.2 && x.t < 5 && x.br < 3 && x.t - x.last > .55) { x.last = x.t; x.br++; this.heart(1); sfx('breath'); this.words.push({ w: '후우', t: 0, x: 0, c: '#dff6ff' }); } return; } if (this.busy() || this.lock) return;
    const n = Math.floor(this.ph); let best = -1, bd = 9; for (let k = 0; k < 3; k++) { const d = (this.ph - this.beatAt(n, k)) * this.per; if (!this.jd[n * 3 + k] && Math.abs(d) < Math.abs(bd)) { bd = d; best = k; } }
    if (best < 0 || this.c <= .02 && Math.abs(bd) > .3) return; if (Math.abs(bd) < .27) { this.jd[n * 3 + best] = 1; this.hit(); } else if (bd < 0 && bd > -.62) { this.jd[n * 3 + best] = -1; this.miss('너무 빨랐습니다'); }
  },
  hit() { this.spike = Math.max(-22, this.spike - 11); this.B = Math.max(0, this.B - 7); this.heart(1.2); if (this.where === 'ward') this.dil = Math.min(10, this.dil + .15 * this.eff() * this.slow); this.mst = Math.min(100, this.mst + .8); sfx('breath'); this.words.push({ w: '후우', t: 0, x: rand(-6, 6), c: '#dff6ff' }); this.dirty = 1; },
  // ---- 곁에서 돕기: 아내가 스스로 호흡하고 밀고, 나는 손을 잡고 숨을 맞추고 응원한다
  squeeze() {
    if (G.modal || this.faint) return; if (this.where === 'room') { if (this.mode === 'out' || this.fight) return this.push(); if (this.mode !== 'push' || this.busy() || this.lock) return; if (this.c > .2) { this.grip = 1.1; this.B = Math.max(0, this.B - .9); this.heart(.35); } else { this.mst = Math.min(100, this.mst + .7); this.heart(.25); } if (this.t - this.sq > .4 || !this.sq) { this.sq = this.t; sfx('click'); this.words.push({ w: this.c > .2 ? '꼭' : '토닥', t: 0, x: rand(40, 64), c: '#ffe9a8' }); } return; }
    if (this.where !== 'ward' || this.c <= .2 || this.busy() || this.gripN === this.nc) return; this.gripN = this.nc; this.grip = 1.6; this.spike = Math.max(-22, this.spike - 14); this.B = Math.max(0, this.B - 10); this.mst = Math.min(100, this.mst + 3); this.heart(4); sfx('good'); this.words.push({ w: '꼭', t: 0, x: 56, c: '#ffe9a8' }); this.label();
  },
  cheer() { if (G.modal || this.mode !== 'push' || this.chN === this.nc || this.busy()) return; this.chN = this.nc; this.heart(5); this.mst = Math.min(100, this.mst + 2); this.grip = Math.max(this.grip, .8); sfx('breath'); this.words.push({ w: pick(['잘하고 있어!', '거의 다 왔어!', '내가 여기 있어!', '조금만 더!']), t: 0, x: rand(30, 50), c: '#c9f2d8' }); this.label(); },
  // ---- 혼자일 때: 집에서 버티다 체력이나 정신력이 바닥나면 구급차가 온다
  alone(dt, con) {
    this.mst = clamp(this.mst - 2.1 * dt, 0, 100); this.heart(-(con ? 1.5 : .5) * dt); if (this.nc >= 2 && !this.told.one) { this.told.one = 1; say('핸드폰은 거실에 있고, 일어설 수가 없습니다', 3.4); } if (this.mst < 42 && !this.told.two) { this.told.two = 1; say('벽을 짚고 겨우 핸드폰을 잡았습니다. 119를 누릅니다', 3.4); } if (this.sos || this.mst > 12 && this.will > 12) return; this.sos = 1; sfx('bad'); const n = this.nc; this.mins += 40; this.lock = 0;
    this.cutTo('구급차를 타고 병원으로 갑니다', () => { this.where = 'ward'; this.dil = clamp(2.6 + n * .55, 3, 8); this.ph = Math.floor(this.ph) + 1.02; this.spike = 0; this.inset = 0; this.mst = Math.max(this.mst, 46); this.will = Math.max(this.will, 48); this.pads(); say('"여기 있어. 엄마 왔어." 진통실에서 누군가 손을 잡아 줍니다', 4); }, 2.4);
  },
  heart(v) { if (v < 0) v *= this.drain; if (this.help && v < 0) v *= this.grip > 0 ? .5 : .85; this.will = clamp(this.will + v, this.fought ? -100 : 0, 100);   // 한 번 저항하고 나면 0 아래로도 떨어진다
    if (this.will <= 0) this.zero = 1; else if (this.will > 22) this.zero = this.spent = 0; },
  limit() { return against('natural') ? [101, 46, 24] : [50, 34, 18]; },   // 수술 이야기를 꺼내는 정신력. 무서워하는 엄마는 첫 내진 뒤 꼭 한 번 말하고, 바라는 엄마는 더 오래 버틴다
  eff() { return this.spent ? lerp(.65, .5, clamp(-this.will / 80, 0, 1)) : 1; },                 // 정신력이 바닥나면 열리는 것도 미는 것도 더디다
  miss(w) { if (this.storm && !this.med && this.where === 'ward') this.mst = Math.max(0, this.mst - 2.5); this.heart(this.where === 'home' ? -.8 : -2); this.spike = Math.min(38, this.spike + (this.where === 'home' ? 5 : 11)); if (w) this.words.push({ w, t: 0, x: 0, c: '#ffc2a8' }); },
  strain() {                                             // 다 열리기 전에 힘을 주면 체력만 빠진다
    if (this.hold2()) return this.squeeze(); if (G.modal || this.faint || this.busy() || this.lock || this.where !== 'ward') return; this.mst = Math.max(0, this.mst - 9); this.heart(-2); this.B = Math.max(0, this.B - 34); this.face = Math.max(this.face, .5); sfx('push'); if (!calmMotion) G.shake = 1.4; $('g-m').classList.remove('up'); void $('g-m').offsetWidth; $('g-m').classList.add('up'); say(bnar('아직 다 열리지 않아 엄마 체력만 빠집니다'), 2.4);
  },
  aid(k) {
    if (k === 'ask') return this.request(); if (G.modal || this.faint || this.busy() || this.c > .2 || this.aidNo(k) || this.where !== 'ward' || this.cared === Math.floor(this.ph + .1)) return; this.cared = Math.floor(this.ph + .1); sfx('good');
    if (k === 'water') { this.cup++; this.mst = Math.min(100, this.mst + 13); this.heart(2); this.words.push({ w: '꿀꺽', t: 0, x: 60, c: '#dff6ff' }); say(this.mate ? '따뜻한 물을 한 모금씩 넘깁니다' : '머리맡의 물을 천천히 마십니다', 2.2); }
    else if (k === 'call') { this.heart(9); this.mst = Math.min(100, this.mst + 3); say(`119 "${pick(SAY119)}"`, 3); }
    else if (k === 'walk') { this.dil = Math.min(this.broke ? 10 : 7, this.dil + .6); this.mst = Math.max(0, this.mst - 10); this.mins += 25; this.heart(2); this.cutTo('복도를 천천히 걸었습니다', () => sfx('step')); this.dirty = 1; }
    else if (k === 'rub') { this.spike = Math.max(-22, this.spike - 20); this.B = Math.max(0, this.B - 14); this.mst = Math.min(100, this.mst + 6); this.heart(5); this.words.push({ w: '쓱쓱', t: 0, x: 60, c: '#ffe9a8' }, { w: '쓱쓱', t: -.5, x: 70, c: '#ffe9a8' }); say(this.storm && !this.mate ? '벽에 허리를 대고 문지르니 한결 낫습니다' : '허리를 문질러 주니 한결 낫습니다', 2.2); }
    else { this.epi = 1; this.heart(18); this.mins += 20; this.spike = 0; this.cutTo('무통주사: 고통은 줄고 미는 힘은 약해집니다', () => { this.A *= .4; }); }
  },
  leave() { if (this.storm && !this.med) return this.lie(); if (this.solo || !this.ready || this.busy() || this.where !== 'home') return; sfx('good'); this.mins += 30; this.cutTo('병원으로 갑니다', () => { this.where = 'ward'; this.dil = this.d0; this.ph = Math.floor(this.ph) + 1.02; this.spike = 0; this.lock = 0; this.inset = 0; this.pads(); say(this.broke ? '진통실에 누웠습니다. 양수가 터져 걸을 수는 없습니다' : '진통실에 누웠습니다. 먼저 내진을 받습니다', 3); }, 2); },
  zone() {                                               // 어디가 느리고 어디가 빠른지
    const p = this.p, c = this.pc; return this.breech ? (p > c - .2 && p < c + .03 ? .5 : p > c ? 2.2 : 1.05) : (p > c - .16 && p < c + .03 ? .57 : p > c ? 2 : 1.12);
  },
  push() {
    if (this.mode === 'out') { if (this.end > .7) { this.mode = 'cut'; this.end = 0; sfx('click'); this.label(); } return; } if (this.mode !== 'push' || this.busy() || this.faint) return; if (this.fight) return this.soothe(); if (this.lock) { sfx('bad'); return; }
    const con = this.c > .2, tired = this.mst < 30 ? 1.35 : 1, e = this.epi ? .6 : 1; sfx('push'); if (!calmMotion) G.shake = 1.3; this.mst = Math.max(0, this.mst - .28);
    if (con) { this.p += .0062 * this.zone() * this.ease * this.eff() * (this.epi ? .76 : 1) / Math.sqrt(this.hard); this.bu += 2.7 * Math.sqrt(this.hard) * tired * e; this.idle = 0; this.held = Math.max(0, this.held - 2.6); } else { this.bu = Math.min(Math.max(this.bu, 26), this.bu + 5); if (!this.told.rest) { this.told.rest = 1; say('진통이 없을 때 밀면 산도만 아픕니다. 쉬었다가 진통이 올 때 미세요', 3.4); } }
  },
  // ---- 저항: 강요받은 엄마가 지치면 수술을 요구하며 버티고, 그동안 아기가 도로 들어간다
  fightN() { const k = this.fight.k; return G.alt ? bfill(bvoice().fight[k].n) : FIGHTS[k].n; },
  broken() { return this.storm ? STORMSAY.broken : (G.alt ? bvoice().broken : BROKEN)[this.made ? this.two ? 'twin' : this.worse() ? G.P.birth.comp : 'no' : 'yes']; },
  tell(dt) { const q = this.lines; if (!q) return; if (this.turned) { this.lines = null; return; } if (this.fight) { q.t = Math.max(q.t, .8); return; } if (q.i && q.t > .3 && q.again < 3 && !q.hid && $('cap').textContent !== q.L[q.i - 1]) { q.again++; q.i--; q.t = 1.8; q.hid = 1; } if ((q.t -= dt) > 0) return; q.hid = 0; if (q.i >= q.L.length) { this.lines = null; return; } say(q.L[q.i++], 3); q.t = 2.7; },   // 주고받는 말을 차례로 띄운다
  inside() { return !this.turned && this.p < (this.breech ? this.pb : this.pc + .04); },
  near() { return !this.turned && this.p > this.pc - .17 && this.p < this.pc + .04; },
  resist() {                                             // 진통이 시작될 때마다 살핀다
    if (!this.made || this.lines || !this.inside() || this.p < .1 || this.fought > (this.worse() && this.breech || this.deg > 1.5 ? 5 : 3) || this.nc - this.fn < 3) return; const long = this.pushMins > LONG, low = (this.will < 36) + (this.mst < 30), q = (low ? .1 + .16 * low : 0) + (long ? .22 : 0) + (this.worse() ? (low ? .2 : .1) * (this.breech ? 1 : .55) * this.deg : 0); if (Math.random() >= q) return;
    this.startFight(!this.fought ? 'twist' : pick(long ? ['twist', 'shut', 'rise', 'mute'] : ['twist', 'twist', 'shut']));
  },
  startFight(k) {
    const F = { ...FIGHTS[k], ...(G.alt ? bvoice().fight[k] : {}) }, X = this.worse(), z = X ? (this.breech ? 1.35 : 1.1) * (this.two ? .9 + this.deg * .12 : 1) : 1; this.fought++; this.fn = this.nc; this.fight = { k, t: 0, calm: 0, last: -1, w: .2, from: this.p, back: (.05 + .34 * this.p) * F.back * (X ? this.breech ? 1.3 : 1.12 : 1), need: F.need + (X ? 3 : 0) }; this.lock = 0; this.bu = Math.min(this.bu, 12); this.heart(F.will * z); if (F.mst) this.mst = Math.max(0, this.mst + F.mst); vit('stress', 3 * z); if (!F.quiet) { sfx('bad'); if (!calmMotion) G.shake = 2.4; } this.mutter = 6; say(bsay(pick(X && !F.quiet ? X.say : F.say)), 3); this.label();
  },
  soothe() { const f = this.fight; if (f.t - f.last < .28 || f.t < .5) return; f.last = f.t; f.calm++; sfx('breath'); this.words.push({ w: pick(G.alt ? bvoice().calm : ['괜찮아요', '숨 쉬세요', '여기 있어요']), t: 0, x: rand(-14, 14), c: '#c9f2d8' }); },
  fightRun(dt) {
    const f = this.fight, F = { ...FIGHTS[f.k], ...(G.alt ? bvoice().fight[f.k] : {}) }, u = clamp(f.t / F.t, 0, 1); f.t += dt; const v = clamp(f.t / F.t, 0, 1); this.p = Math.max(.02, this.p - f.back * ((1 - (1 - v) ** 2) - (1 - (1 - u) ** 2))); vit('hp', -.25 * dt); if (!F.quiet) this.face = Math.max(this.face, Math.sin(f.t * 5) > -.2 ? .7 : .4);
    if ((f.w -= dt) < 0) { f.w = F.quiet ? 1.3 : .75; this.words.push({ w: pick(F.w), t: 0, x: rand(-16, 16), c: F.quiet ? '#cfd6e6' : '#ffb09a' }); } const ok = f.calm >= f.need; if (!ok && f.t < F.t) return;
    this.fight = null; this.face = 0; this.lock = this.c > .2 ? 1 : 0; this.heart(ok ? 8 : this.worse() ? this.breech ? -10 : -8 : -6); this.fn = this.nc + (ok ? 1 : 0); say(ok ? bsay(pick(G.alt ? bvoice().ok : ['……알았어요. 조금만 더 해 볼게요.', '……소리 질러서 미안해요. 할게요.'])) : this.will < 0 ? bsay(G.alt ? bvoice().no : '……다들 정말 너무해.') : '의사 "산모분, 아기가 도로 들어갔어요. 다시 해 볼게요."', 3); this.label();
  },
  talk(k, q = 1) {                                       // 마음에 따라 다른 말을 한다. 안내문이 떠 있으면 기다린다
    if (capTimer > .5 || this.fight || this.lines || Math.random() > q) return; if (this.spent && k !== 'out' && Math.random() < .5) { say(bsay(pick(this.broken().after)), 2.8); return; } const hate = this.fought || this.will < 0, X = Math.random() < .7 && this.worse(), T = this.storm ? STORMSAY.talk : X ? (hate ? X.again : X) : (G.alt ? bvoice().talk : TALK)[hate ? 'hate' : this.made ? 'no' : 'yes'], v = T[k]; let w = Array.isArray(v) ? pick(v) : v; if (w === this.said && Array.isArray(v)) w = v[(v.indexOf(w) + 1) % v.length]; this.said = w; say(bsay(w), 2.8);
  },
  splash(n, s0) { for (let i = 0; i < n; i++) this.drops.push({ s: s0 + rand(-6, 10), o: rand(-5, 5), v: rand(26, 62), t: -rand(.9), l: rand(1.1, 1.9), z: pick([1, 1, 2]) }); },
  scream(why) {
    const P = G.P, k = this.hard > 1 ? 1.25 : 1; this.n++; this.heart(this.where === 'room' ? -5 : -8); vit('stress', 3.6 * k); vit('hp', -1.5 * k); if (P.hp < 5) P.hp = 5; sfx('scream'); this.face = 1.5; this.words.push({ w: pick(CRY), t: 0, x: rand(-8, 8), c: '#ffe07a' }); flashStat('stress'); if (!calmMotion) G.shake = 3; if (why) say(why, 2.6);
  },
  // ---- 시간이 흐른다
  update(dt) {
    const P = G.P, W = this.where; this.t += dt; this.face -= dt; G.shake = Math.max(0, G.shake - dt * 10); if (!this.F) return;
    if (this.faint) { this.faintRun(dt); if ((this.paint -= dt) < 0) { this.paint = .09; this.hudPaint(); } return; } if (this.storm && !this.busy() && !G.modal && (this.mode === 'open' || this.mode === 'push')) this.stormRun(dt); if (this.faint) return;
    if (this.veil) { const v = this.veil; v.t += dt; if (!v.done && v.t >= v.d / 2) { v.done = 1; v.f && v.f(); } if (v.t >= v.d) this.veil = null; }
    if (this.ex) this.examRun(dt); else if (this.hold > 0) { this.hold -= dt; if (this.hold <= 0) { this.hold = 0; const f = this.after; this.after = null; f && f(); } }
    else if (this.mode === 'open' || this.mode === 'push') {
      const want = W === 'home' ? 5 : W === 'ward' ? lerp(6.2, 4.9, clamp((this.dil - 2) / 8, 0, 1)) : W === 'move' ? 4.6 : 6.2; this.per += (want - this.per) * Math.min(1, dt); const n0 = Math.floor(this.ph); this.ph += dt / this.per; if (Math.floor(this.ph) > n0) { this.nc++; if (W === 'home') this.ready ||= this.nc >= 2; }
      this.mins += dt * (W === 'home' ? 14 : W === 'ward' ? 7.5 : W === 'move' ? .5 : 1.1) * this.long; if (W === 'room') this.pushMins += dt * 1.1 * Math.min(1.3, this.long); this.live(dt, W);
    }
    const see = this.where === 'ward' && (this.ex ? this.ex.t < 6.4 : this.insetOn === 2) ? 1 : 0; this.pan += clamp(see - this.pan, -dt * 2.4, dt * 2.4); if (this.wetT > 0) this.wetT = Math.max(.001, this.wetT - dt); this.inset += ((this.insetOn ? 1 : 0) - this.inset) * Math.min(1, dt * 9);
    if (this.mode === 'out') { this.end += dt; this.A += (30 - this.A) * dt * 2; this.B += (18 - this.B) * dt * 2; }
    else if (this.mode === 'cut') { const e = this.end; this.end += dt; this.A += (12 - this.A) * dt * 2; this.B += (8 - this.B) * dt * 2; if (e < .5 && this.end >= .5) { this.cut = 1; sfx('hit'); } if (e < 1.1 && this.end >= 1.1) { this.cry = 1; sfx('cry'); say('"응애, 응애!"', 3); } if (e < 2.6 && this.end >= 2.6) sfx('cry'); if (this.end > 4.2 && !this.asked) { this.asked = 1; this.finish(); } }
    for (const d of this.drops) { d.t += dt; if (d.t > 0) d.s += d.v * dt; } this.drops = this.drops.filter(d => d.t < d.l); for (const w of this.words) w.t += dt; this.words = this.words.filter(w => w.t < 1.2);
    if ((this.paint -= dt) < 0) { this.paint = .09; this.hudPaint(); }
  },
  live(dt, W) { this.low = Math.min(this.low, this.mst);
    if (this.grip > 0) this.grip -= dt; if (this.help && W === 'room' && this.c > .2 && !this.lock && !this.fight && !this.busy() && this.mode === 'push' && (this.au += dt) > (this.grip > 0 ? .17 : .27) && this.B < (this.grip > 0 ? 84 : 76)) { this.au = 0; this.push(); }
    const P = G.P, c = this.c = this.shape(this.ph), con = c > .2, n = Math.floor(this.ph), e = this.epi ? .48 : 1; if (this.lock && !con) { this.lock = 0; this.label(); }
    this.spike *= 1 - dt * .3;
    if (W !== 'room') {
      for (let k = 0; k < 3; k++) if (!this.jd[n * 3 + k] && (this.ph - this.beatAt(n, k)) * this.per > .27) { this.jd[n * 3 + k] = -1; if (!this.lock && !(this.help && Math.random() < .55)) this.miss(); }
      const D = W === 'home' ? this.solo ? Math.min(7, 1.6 + this.nc * .6) : 1.6 : this.dil, top = lerp(30, 88, clamp((D - 1) / 8.5, 0, 1)), base = lerp(0, 34, clamp((D - 2.5) / 7, 0, 1)); this.A += (clamp((base + (top - base) * c + this.spike * (con ? 1 : .35)) * e, 0, 110) - this.A) * Math.min(1, dt * 4.5);
      if (this.A >= 99 && !this.lock) { this.lock = 1; this.spike = 6; this.scream('호흡을 놓쳤습니다. 다음 진통까지 버팁니다'); }
      if (W !== 'home') {
        const u = clamp((D - 6.4) / 3.4, 0, 1); this.B = clamp(this.B + (con ? 36 * u * c * (this.epi ? .6 : 1) : -5) * dt, 0, 100); if (this.B > 25 && !this.told.urge) { this.told.urge = 1; say('힘주고 싶어집니다. 다 열릴 때까지 호흡으로 참으세요', 3.6); }
        if (this.B >= 100) { this.B = 45; this.mst = Math.max(0, this.mst - 15); this.scream('참지 못하고 힘이 들어갔습니다'); }
      }
      this.mst = clamp(this.mst + (con ? -.7 * this.str() : .9) * dt, 0, 100); vit('stress', .12 * c * dt);
      if (W === 'home') { if (this.t > 7.4 && !this.told.pref) { this.told.pref = 1; if (this.storm) say('수화기 너머의 목소리가 하나, 둘, 숨을 세어 줍니다', 3); else { const no = against('natural'), t = G.alt ? bvoice().pref[no ? 'csec' : 'natural'].slice(1, -1) : no ? '수술로 낳고 싶었는데… 무서워요.' : '내 힘으로 낳을 거야. 할 수 있어.'; say(bsay(t) + (no ? ' 정신력이 낮게 시작합니다' : ''), 3.4); } } if (this.nc >= 1 && !this.told.gap && this.t < 7) { this.told.gap = 1; say('진통 간격이 점점 짧아집니다', 2.6); } if (this.early && this.nc >= 1 && c > .7 && !this.broke) { this.broke = true; this.ready = 1; sfx('swim'); this.puddle = 1; say(this.storm ? '진통보다 양수가 먼저 터졌습니다. 이제 누워야 합니다' : '진통보다 양수가 먼저 터졌습니다. 바로 병원으로 가야 합니다', 4); } if (this.ready && !this.told.go) { this.told.go = 1; sfx('level'); if (!this.broke && !this.solo && !this.storm) say('5분 간격이 됐습니다. 이제 병원에 갈 때입니다', 4); } if (this.solo) this.alone(dt, con); else if (this.nc >= 4 && !con) this.leave(); }
      if (W === 'ward') this.ward(dt, c, con); if (W === 'move' && (this.moved += dt) > 4.4) this.toRoom();
    } else this.room2(dt, c, con);
    this.sore = Math.max(this.sore, this.A, this.B); const pain = Math.max(this.A, this.B) / 100; this.heart((con ? -(W === 'home' ? 1.2 : W === 'room' ? (this.worse() ? this.breech ? 3 : 2.6 : 2.5) : 8.5) * pain * pain * (this.will < 0 ? .6 : 1) : W === 'room' ? (this.made ? .5 : .8) : .3) * dt); this.plead(dt, W, con);
  },
  plead(dt, W, con) {                                    // 정신력이 떨어질수록 수술을 바란다
    if (this.zero && !this.spent && W !== 'home') { if (W === 'room' || this.storm && !this.med) { this.spent = 1; sfx('bad'); const L = pick(this.broken().ask); this.lines = { t: 0, i: 0, again: 0, hid: 0, L: [this.storm ? '정신력이 바닥났습니다. 체력까지 바닥나면 목숨이 위험합니다' : '정신력이 바닥났지만, 분만실에서는 수술로 바꿀 수 없습니다', bsay(L[0]), `${this.storm ? this.med ? '구급대원' : '119' : '의사'} "${L[1]}"`, bsay(L[2])] }; } else if (!con && !this.busy()) this.collapse(); }
    if (W !== 'home' && !con && (this.mutter -= dt) < 0 && this.will < 72) { this.mutter = rand(5, 8); if (!this.fight) this.words.push({ w: pick(this.storm ? this.will < 30 ? ['더는 못 하겠어', '빨리 와 주세요', '눈앞이 흐려'] : ['무서워', '아직이에요?', '아프다', '할 수 있어'] : this.fought ? ['……', '다 싫어', '말 걸지 마', '언제 끝나'] : this.will < 30 ? ['더는 못 하겠어', '수술해 주세요', '제발 그만'] : against('natural') ? (this.will < 52 ? ['수술하면 안 돼요?', '너무 아파', '무서워요'] : ['무서워요', '수술하고 싶었는데', '아프다']) : this.will < 52 ? ['너무 아파', '버틸 수 있어', '언제 끝나요'] : ['할 수 있어', '조금만 더', '아프다']), t: 0, x: 14, c: '#cfe6ff' }); }
  },
  face2(n) { const c = document.createElement('canvas'), f = { r1: 0, r2: 1, c2: 1, c3: 2, c4: 3, r5: 4, r6: 5 }[n || this.look()]; c.width = 62; c.height = 62; const k = c.getContext('2d'); R(0, 0, 62, 62, '#8fb5aa', k); const [m, a, b] = faceAt(f); k.drawImage(m, a, b + 38, 62, 62, 0, 0, 62, 62); return c; },
  async want(n, last) {                                  // 분만실로 들어가기 전: 들어줄지, 계속할지
    const no = against('natural'), T = (no ? [['"역시 무서워요. 지금이라도 수술하면 안 될까요?"', '처음부터 자연분만을 바라지 않았습니다. 계속하자고 하면 정신력이 떨어집니다.'], ['"더는 못 버티겠어요. 수술해 주세요."', '많이 지쳤습니다. 계속하려면 고통을 줄여 줘야 합니다.'], ['"제발요. 지금 바로 수술해 주세요!"', '한계가 가깝습니다. 정신력이 바닥나면 바로 수술로 넘어갑니다.']]
      : [['"내 힘으로 낳고 싶었는데… 수술해야 할까요?"', '흔들리고 있지만, 응원해 주면 버틸 수 있습니다.'], ['"정말 하고 싶은데, 몸이 안 따라 줘요."', '많이 지쳤습니다. 계속하려면 고통을 줄여 줘야 합니다.'], ['"이제 못 하겠어요. 미안해, 아가…"', '한계가 가깝습니다. 정신력이 바닥나면 바로 수술로 넘어갑니다.']])[n], X = no && this.worse(), go1 = WISH.go + Math.round((X ? 6 : 0) * this.deg), up = no ? -go1 : [7, 0, -5][n]; sfx('bad');
    const Z = bvoice(), R9 = Z && Z.re[no ? 'no' : 'yes'], i = await ask({ title: `${this.who()} ${no ? '수술을 원합니다' : '흔들리고 있습니다'}`, art: this.face2(), scale: 2, text: [Z ? bfill(X ? X.ask[n] : Z.want[no ? 'no' : 'yes'][n]) : X ? X.ask[n] : T[0], T[1], last ? '이제 분만실로 갑니다. 들어가고 나면 수술로 바꿀 수 없습니다.' : '분만실로 들어가기 전까지만 바꿀 수 있습니다.'], choices: [{ t: '자연분만 계속하기', sub: no ? `그만하고 싶은 뜻을 꺾어 정신력이 ${go1} 줄어듦` : ['정신력이 조금 회복됨', '정신력 변화 없음', '정신력이 더 떨어짐'][n] }, { t: '제왕절개로 바꾸기', sub: G.alt ? this.mate ? `${this.mate}에게도 말해야 함` : '바로 수술실로 옮김' : `아기 체력은 그대로, 면역력 보너스 없음, 스트레스 증가. ${wishSub('csec')}` }] });
    if (G.scene !== this) return; if (i) return this.cutOr(); this.turnDown(no); { this.heart(up); if (n > 1) this.made = true; say(R9 ? bfill(R9[n]) : no ? ['"……알았어요."', '"왜 제 말은 안 들어 줘요…"', '"……."'][n] : ['"그래, 조금만 더 해 볼게."', '"알았어요. 조금만, 조금만 더."', '"……."'][n], 2.6); }
  },
  who() { return !G.alt ? '엄마가' : this.help ? J(bwho(), '이', '가') : '내 마음이'; },
  async collapse() { if (this.gone) return; this.gone = 1; sfx('bad'); await ask({ title: G.alt && !this.help ? '더는 버틸 수 없습니다' : `${this.who()} 더는 버티지 못합니다`, art: this.face2('r5'), scale: 2, text: ['정신력이 바닥났습니다.', '아직 분만실로 들어가기 전이라 바로 제왕절개를 하기로 합니다.'], choices: [{ t: '수술실로 옮기기', cls: 'go' }] }); if (G.scene === this) this.surgery(1); },
  surgery(forced) { this.gone = 1; this.ex = null; this.lock = 0; this.insetOn = 0; this.forced = forced; this.cutTo('수술실로 옮깁니다', () => { this.mode = 'gone'; this.c = 0; }, 2.2); this.wait(2.3, () => this.finishCut()); },
  finishCut() {                                          // 진통하던 만큼의 스트레스와 시간을 가지고 수술실로 간다
    const P = G.P, f = this.forced ? 6 : 0; vit('stress', f); if (G.alt) G.alt.tale = this.tale(1); go(Csec, { will: Math.max(0, this.will - (against('csec') ? WISH.cost : 0)), st: P.stress, st0: this.st0, forced: f, mins: this.mins, n: this.n, broke: this.broke });
  },
  ward(dt, c, con) {
    if (con) { this.dil = Math.min(10, this.dil + .17 * c * dt * this.eff() * this.slow); this.dirty = 1; }
    if (!this.broke && this.dil >= 7 && c > .6) { this.dil = Math.max(7, this.dil); this.insetOn = 2; this.wait(3.2, () => { this.insetOn = 0; }); this.broke = true; this.splash(80, S_CX); this.wetT = 3; sfx('swim'); say('양막이 터지고 양수가 쏟아집니다', 3); this.dirty = 1; return; }
    if (con || c > 0) return; if (this.storm && !this.med) return this.bedside(); if (this.made && this.dil >= 9.95 && this.exam && !this.lastAsk && this.askN < 3 && !this.zero) { this.lastAsk = 1; const n = Math.max(1, this.askN); this.askN = 3; this.want(n, 1); return; } if (this.exam && this.askN < 3 && !this.zero && this.will < this.limit()[this.askN]) { const L = this.limit(), n = this.will < L[2] ? 2 : this.will < L[1] ? Math.max(1, this.askN) : this.askN; this.askN = n + 1; this.want(n); return; } const next = this.exam === 0 || (this.exam === 1 && this.dil >= 5.2) || this.dil >= 9.95; if (!next || (this.exam === 1 && this.broke && this.dil < 9.95)) { if (this.exam === 1 && this.broke && !this.told.few) { this.told.few = 1; say('양수가 터진 뒤에는 감염 위험이 있어 내진을 줄입니다', 3); } return; }
    if (this.exam === 0 && this.t - (this.wt ||= this.t) < 1.2) return; const all = this.dil >= 9.95; if (all) this.dil = 10; this.exam++; this.mins += 5; this.dirty = 1; const cm = Math.floor(this.dil + .05);
    this.startExam(cm, all);
  },
  startExam(cm, all) {                                   // 내진: 장갑 낀 손이 들어가 손가락 너비로 재는 동안 아프다
    const n = this.exam, low = this.will < 45, D = t => `의사 "${t}"`, E = G.alt ? bvoice().exam : null, M = t => E ? bsay(t).replace('{c}', cm) : `엄마 "${t}"`, L = all ? [D('힘주고 싶으시죠? 마지막으로 볼게요.'), M(E ? E.a[low ? 0 : 1] : low ? '으으, 제발 빨리요!' : '으윽, 빨리요!'), D(this.breech ? '아기 엉덩이가 바로 만져져요.' : '아기 머리가 바로 만져져요.'), D('10cm, 다 열렸어요! 분만실로 갈게요.'), M(E ? E.a[low ? 2 : 3] : low ? '이제… 끝나는 거죠?' : '드디어… 네, 갈게요!')]
      : n < 2 ? [D(this.broke ? '양수가 터졌으니 한 번만 짧게 볼게요.' : '내진할게요. 무릎 벌리고 힘 빼세요.'), M(E ? E.f[0] : '읏… 차가워요.'), D('숨을 천천히 내쉬세요. 거의 다 봤어요.'), D(`${cm}cm 열렸어요. 아직 시간이 좀 걸려요.`), M(E ? E.f[1].replace('{c}', cm) : `이렇게 아픈데 이제 ${cm}cm예요?`)]
      : [D('얼마나 열렸는지 다시 볼게요.'), M(E ? E.s[low ? 0 : 1] : low ? '또요? 그만하고 싶어요…' : '아, 아파요. 살살요…'), D('조금 뻐근해요. 어깨에 힘 빼시고요.'), D(`${cm}cm 열렸어요. 잘하고 계세요.`), M(E ? E.s[low ? 2 : 3] : low ? '아직도요…? 못 하겠어요.' : '절반은 왔네요. 조금만 더.')];
    this.ex = { t: 0, i: -1, cm, all, L, br: 0, last: -1, peak: (all ? 84 : n < 2 ? 50 : 66) * (this.epi ? .45 : 1), pain: 0, a0: this.A }; this.hold = 99; this.after = null; sfx('click'); this.hudPaint();
  },
  examRun(dt) {
    const x = this.ex, T = [0, 1.5, 3, 4.5, 6.2], t0 = x.t; x.t += dt; const t = x.t, at = v => t0 < v && t >= v;
    if (x.i < 4 && t >= T[x.i + 1]) { x.i++; say(x.L[x.i], 2.4); if (x.i === 1) { sfx('bad'); this.heart(-x.peak * .06); this.words.push({ w: x.peak > 60 ? '아야!' : '읏!', t: 0, x: 8, c: '#ffc2a8' }); } if (x.i === 3) { if (this.known) this.heart(x.cm - this.known >= 2 ? 6 : -4); this.known = x.cm; sfx('level'); } }
    if (at(1.3)) this.insetOn = 1; if (at(5.9)) this.insetOn = 0; if (at(2.2) && !calmMotion) G.shake = 1.2; if (at(3.4)) vit('stress', x.peak * .012);
    const k = sm(clamp((t - 1.3) / .5, 0, 1)) * (1 - sm(clamp((t - 5) / .8, 0, 1))), stir = t > 2 && t < 4.6 ? Math.sin(t * 5) * 6 : 0; x.k = sm(clamp((t - .5) / .9, 0, 1)) * (1 - sm(clamp((t - 5) / .9, 0, 1))); x.open = sm(clamp((t - 2.1) / 1.6, 0, 1)); x.pain = Math.max(0, (x.peak - x.br * 9 + stir) * k); this.A += (Math.max(x.pain, 8) - this.A) * Math.min(1, dt * 8); this.sore = Math.max(this.sore, this.A);
    if (t > 7.6) { this.ex = null; this.hold = 0; if (x.all) this.cutTo('', () => { this.where = 'move'; this.moved = 0; this.B = Math.max(this.B, 38); this.pads(); say('간호사 "힘주지 말고 호흡하세요. 거의 다 왔어요."', 3.4); }, .9); }
  },
  toRoom() { this.cutTo('분만실', () => { this.where = 'room'; this.mode = 'push'; this.ph = Math.floor(this.ph) + 1.12; this.c = 0; this.spike = 0; this.lock = 0; this.B = 14; this.jd = {}; $('g-b').querySelector('span').textContent = '산도 통증'; this.pads(); this.dirty = 1; say(this.breech ? '"다리부터 내려와요. 진통이 올 때 힘주세요!"' : '"진통이 올 때만 힘주세요!"', 3.6); }, 1.6); },
  stretch() { const d = (this.p - this.pc) / (this.p < this.pc ? .24 : .1), k = 16 + 12 * clamp(this.p / .2, 0, 1); let v = k + (66 - k) * Math.exp(-d * d); if (!this.breech && this.p > this.pc + .1) v = Math.max(v, 46 * Math.exp(-(((this.p - this.pc - .2) / .13) ** 2))); return Math.min(76, v * (this.S1 > 80 ? 1.06 : 1)); },
  room2(dt, c, con) {                                    // 진통은 물결대로 오르내리고, 밀면 산도가 아프다. 쉬는 동안 아기는 도로 들어간다
    const P = G.P, e = this.epi ? .6 : 1, late = 1 + clamp((this.pushMins - 95) / 25, 0, 2.6), inn = this.inside(), near = this.near(); if (late > 1 && !this.told.late) { this.told.late = 1; say(this.storm && !this.med ? '119 "오래 걸려도 괜찮아요. 아기는 내려오고 있어요."' : '의사 "오래 걸리네요. 진통에 맞춰 저희도 같이 도울게요."', 3); }
    if (con && !this.was) { this.resist(); if (!this.fight) { if (near && this.nn !== this.nc) { this.nn = this.nc; this.talk('near', .75); } } } else if (!con && this.was && this.p > .08 && inn) { if (!this.told.back) { this.told.back = 1; say('머리가 나오기 전에는 쉬는 동안 아기가 조금씩 도로 들어갑니다', 3.2); } else this.talk(this.pushMins > LONG ? 'long' : 'back', .7); } this.was = con;
    this.tell(dt); if (this.fight) this.fightRun(dt); else if (con) this.p = Math.min(1, this.p + .02 * late * c * dt * this.zone() * Math.sqrt(this.eff())); else this.p = inn ? Math.max(.02, this.p - (near ? .021 : .034) / late * Math.min(1, this.p * 8) * dt) : Math.max(this.pk - .02, this.p - .012 * dt); this.pk = inn ? this.p : Math.max(this.pk, this.p);
    this.idle += dt; if (!con) this.held = Math.max(0, this.held - 24 * dt); else if (this.idle > .5) this.held += (this.lock || this.fight ? 5 : 13) * e * dt;   // 진통이 왔는데 힘을 주지 않으면 진통이 쌓이고, 밀면 풀린다
    if (con && this.A >= 99.5 && this.hs !== this.nc) { this.hs = this.nc; this.held = 10; if (!this.fight) this.scream(this.told.hold ? '' : '진통이 왔을 때 힘을 주지 않으면 진통이 쌓입니다'); this.told.hold = 1; } this.held = Math.min(this.held, 34);
    this.bu = Math.max(0, this.bu - (con ? 5 : 16) * dt); const goal = (28 + 46 * Math.min(1, c * 1.7)) * e + this.held, g2 = this.stretch() * (con ? 1 : .72) * (this.epi ? .8 : 1) + this.bu; this.A += (goal - this.A) * Math.min(1, dt * 7); this.B += (g2 - this.B) * Math.min(1, dt * 8);
    this.mst = clamp(this.mst + (con ? -.35 : 1.6) * dt, 0, 100); vit('hp', -.2 * this.hard * dt); vit('stress', .06 * dt); if (P.hp < 5) P.hp = 5; this.dirty = 1;
    if (!this.lock && !this.fight && con && this.B >= 99.5) { this.lock = 1; this.bu = 0; this.p = Math.max(0, this.p - .006); this.scream('산도가 찢어질 듯 아파 힘이 풀렸습니다'); this.label(); }
    if (this.p > this.pc - .13 && !this.told.crown) { this.told.crown = 1; this.heart(this.made ? 5 : 12); say(this.breech ? '몸이 나왔습니다. 마지막 머리는 훨씬 많이 밀어야 합니다' : '머리가 보입니다! 여기서부터는 훨씬 많이 밀어야 합니다', 3.4); }
    if (this.p > this.pc + .04 && !this.turned) { this.turned = 1; sfx('good'); if (!this.breech) { this.wait(1.5); say('"머리가 나왔어요! 힘 빼세요, 어깨 돌릴게요."', 2.6); } else say('"머리까지 나왔어요!"', 2.2); this.label(); }
    if (this.turned && !this.told.out && capTimer <= .5) { this.told.out = 1; this.talk('out'); }
    if (this.p > .28 && this.p - this.wet > .1) { this.wet = this.p; this.splash(7, S_OUT - 6); }
    if (this.p >= 1) { this.mode = 'out'; this.end = 0; this.c = 0; sfx('good'); say('아기가 나왔습니다', 2.6); this.face = 0; this.label(); }
  },
  look() {                                               // 지금 얼굴: 아픈 뒤로는 쉬는 동안에도 편해지지 않는다
    if (this.mode === 'cut' && this.cry) return 'r6'; if (this.mode === 'out' || this.mode === 'cut') return 'r5'; if (this.face > 0) return this.face > .55 ? 'c4' : 'c3'; const v = Math.max(this.A, this.B * .9);
    if (this.c > .15 || (this.ex && this.ex.pain > 12)) return v >= 56 ? 'c3' : v >= 24 ? 'c2' : 'r1'; return this.sore < 40 ? 'r1' : this.mst < 45 || this.will < 35 || (this.where === 'room' && this.p > .3) || this.sore > 92 ? 'r5' : 'r2';
  },
  clock(m) { const h = Math.floor(m / 60), q = Math.floor(m % 60 / 10) * 10; return h ? `${h}시간${q ? ' ' + q + '분' : ''}` : `${Math.max(1, Math.floor(m))}분`; },
  hudPaint() {
    if (G.scene !== this) return;                        // 수술실로 넘어간 뒤에는 그리지 않는다
    const W = this.where, M = this.mode, st = W === 'home' ? 0 : W !== 'room' ? 1 : M === 'push' ? 2 : 3, v = [this.ready ? 1 : clamp((this.ph) / 2, 0, 1), W === 'home' ? 0 : W === 'ward' ? this.known / 10 : 1, W === 'room' ? this.p : 0, M === 'cut' ? 1 : M === 'out' ? .4 : 0]; $('stname').textContent = '분만'; $('age').textContent = '진통 ' + this.clock(this.mins); paintStats();
    for (const [k, x] of [['m', this.mst], ['w', this.will], ['a', this.A], ['b', this.B]]) { const e = $('g-' + k); e.firstChild.lastChild.textContent = Math.round(clamp(x, -100, 100)); e.lastChild.firstChild.style.width = clamp(Math.abs(x), 0, 100) + '%'; e.classList.toggle('neg', x < 0); e.classList.toggle('hot', k === 'm' || k === 'w' ? x >= 0 && x < 25 : x > 84); }
    const g = $('g-a').querySelector('span'), t = this.ex ? '내진 통증' : this.epi ? '진통(무통)' : '진통'; if (g.textContent !== t) g.textContent = t; [...$('route').children].forEach((l, i) => { l.className = i === st ? 'on' : i < st ? 'ok' : ''; l.querySelector('s').style.width = v[i] * 100 + '%'; }); this.label();
  },
  hurt() { return clamp((1 - this.low / 100) * .5 + clamp((this.mins - 420) / 900, 0, 1) * .25 + clamp((this.pushMins - 30) / 120, 0, 1) * .15 + Math.min(.2, this.n * .025) + (G.P.birth.comp !== 'none' ? .12 : 0) + (this.storm ? .12 : 0), 0, 1); },   // 분만으로 엄마 몸이 상한 정도: 가장 지쳤을 때의 체력, 걸린 시간, 비명
  async finish() {
    const P = G.P, B = P.birth, m = P.sex === 'm'; B.hpLoss = Math.max(0, Math.round((this.hp0 - P.hp) * 10) / 10); B.stressGain = Math.max(0, Math.round((P.stress - this.st0) * 10) / 10); P.immuneB = 30; P.momWill = Math.round(this.will); delete P.milk; delete P.know; delete P.special; delete P.meal; delete P.fed; P.momHurt = this.hurt(); { const n = -this.will; P.cold = P.cold0 = n > 3 ? Math.round(clamp((.12 + n / 70) * rand(.7, 1.15) * (this.worse() ? 1.25 : 1), .12, 1) * 100) / 100 : 0; } if (B.comp === 'macro') P.maxHp = 125; P.stage = 'infant'; P.clock = 0; save(); this.hudPaint(); sfx('win');
    const row = (n, v) => `<li><span>${n}</span><b>${v}</b></li>`, i = await ask({
      title: B.twin ? `${J(B.twin.nm[B.twin.i], '이', '가')} 태어났습니다` : m ? '남자아이가 태어났습니다' : '여자아이가 태어났습니다', art: this.portrait(), scale: 2,
      html: '<ul class="sum">' + (B.twin ? row('성별', m ? '아들' : '딸') : '') + row('몸무게', (P.kg0 || 3.3).toFixed(2) + 'kg') + row('키', (P.cm0 || 50).toFixed(1) + 'cm') + row('진통', this.clock(this.mins - this.pushMins)) + row('밀어내기', this.clock(this.pushMins)) + row('비명', this.n + '번') + (this.fought ? row(G.alt && !this.help ? '그만두고 싶던 순간' : bnar('엄마의 저항'), this.fought + '번') : '') + row('아기 체력', '-' + Math.round(B.hpLoss)) + row('스트레스', '+' + Math.round(B.stressGain)) + row(bown('정신력'), P.momWill) + row(bown('몸'), hurtWord(P.momHurt)) + '</ul>' + `<p>총 ${this.clock(this.mins)} 걸렸습니다. ${this.storm ? this.med ? '구급대원이 지켜보는 가운데, 집에서 낳았습니다.' : '구급차보다 먼저, 집에서 낳았습니다.' : this.fought ? bnar('엄마는 수술을 원하며 버텼지만, 끝내 자연분만으로 낳았습니다.') : against('natural') ? bnar('엄마는 무서워하던 자연분만을 끝까지 해냈습니다.') : bnar('엄마는 바라던 대로 자기 힘으로 낳았습니다.')}${P.cold ? ' 마음이 많이 상해, 한동안 모성애가 낮아집니다.' : ''}</p><p>영아 단계가 끝날 때까지 면역력이 30 높습니다. 잃은 체력과 스트레스는 영아 단계 중반까지 사라집니다. ${hurtNote(P.momHurt)}${B.comp === 'macro' ? ' 크게 태어나 유아기까지 최대 체력이 125입니다.' : ''}</p>`.replace(G.alt ? /<\/p><p>영아 단계가.*$/s : /$^/, '</p>'),
      choices: G.alt ? [{ t: '계속', cls: 'go' }] : [{ t: '영아 단계로', cls: 'go' }, '분만 다시 하기', '로비로 나가기']
    });
    if (G.scene !== this) return; if (G.alt) return G.alt.done({ way: 'natural', mst: this.mst, will: this.will, low: this.low, n: this.n, mins: this.mins, hurt: P.momHurt, fought: this.fought, ...this.tale() }); go([Infant, Birth, Lobby][i]);
  },
  portrait() {                                           // 속싸개에 싸여 누운 아기
    const c = document.createElement('canvas'); c.width = 156; c.height = 88; const k = c.getContext('2d'), b = document.createElement('canvas'); b.width = 156; b.height = 88; R(0, 0, 156, 88, '#a9cfc8', k); R(0, 66, 156, 22, '#dfe8e2', k); R(0, 66, 156, 2, '#ffffff', k); for (let i = 6; i < 156; i += 15) R(i, 74, 1, 9, '#c3d2cb', k);
    for (let y = -9; y <= 9; y++) { const w = 24 - Math.round((y / 9) ** 4 * 4); R(32 - w, 62 + y, w * 2, 1, y < -7 || y > 7 ? '#8fa9a4' : y > 3 ? '#dcd2bf' : '#f6f0e2', k); }
    const two = G.scene === Csec && Csec.two; if (two) two.sx.forEach((sex, i) => { b.getContext('2d').clearRect(0, 0, 156, 88); drawBaby(b, { S: 82, day: 280, frame: 'wrap', ang: -Math.PI / 2 + .06, at: [i ? 96 : 66, i ? 58 : 34], sex }); k.drawImage(b, 0, 0); }); else { drawBaby(b, { S: 108, day: 280, frame: 'wrap', ang: -Math.PI / 2 + .06, at: [78, 45], sex: G.P.sex }); k.drawImage(b, 0, 0); } return c;
  },
  part(y) { return this.breech ? this.sL + (y - .63) * this.S : this.sL - (y + .25) * this.S; },   // 아기 몸의 한 높이가 산도의 어디쯤인지,
  tube() {                                               // 산도 너비
    const W = this.wide, S = this.S, o = this.dil / 10; W.fill(0); const parts = [[-.27, .2], [-.1, .15], [.05, .165], [.2, .155], [.36, .155], [.54, .11], [.7, .09]];
    for (let s = S_IN; s < W.length; s++) {
      let w = 0; const g = s < S_CX + 1 ? 1 : Math.exp(-(((s - S_CX - 1) / 10) ** 2)); w = Math.max(w, o * (this.mode === 'open' ? 15 : lerp(15, 9, this.p)) * g, o * 3.5); if (this.p > .35 && s > S_CX) w = Math.max(w, 4.5);
      for (const [y, r] of parts) { const c = this.part(y); if (c < S_CX - 14) continue; const R0 = r * S + 1.5, u = Math.abs(s - c) / (R0 * 2); if (u < 1) w = Math.max(w, R0 * (1 - sm(u))); } W[s] = w;
    }
  },
  flesh() {                                              // 산도를 벌리고 둘레의 장기를 민다
    const L = LIE[this.mode === 'open' ? 0 : this.p < .42 ? 0 : this.p < .56 ? 1 : this.p < .7 ? 2 : this.p < .86 ? 3 : 4], q = this.out.getContext('2d'), w = LIE_W + 8; this.L = L; if (!L.px) { q.clearRect(0, 0, w, LIE_H); L.im && q.drawImage(L.im, 0, 0); return; }
    const im = this.im ||= q.createImageData(w, LIE_H), D = this.buf ||= new Uint32Array(im.data.buffer), B = L.px, F = this.F, W = this.wide, at = (x, y) => x < 0 || y < 0 || x >= LIE_W || y >= LIE_H ? 0 : B[y * LIE_W + x], C = this.col ||= ['#4a0509', '#720a0e', '#8c1214', '#ffa296', '#e87e78', '#6e322e'].map(px);
    for (let y = 0; y < LIE_H; y++) for (let x = 0; x < w; x++) {
      const k = y * w + x, b = at(x, y), s = F.s[k]; if (s < 0) { D[k] = b; continue; } const r = W[s], d = F.d[k], R1 = r * 1.75 + 12; if (r < 1.2 || d > R1 || inCav(b)) { D[k] = b; continue; }
      if (d < r) { D[k] = b || x < LIE_W - 7 ? (s > S_OUT + 2 && !b ? 0 : d > r - 1.3 ? C[0] : d > r - 4 ? C[1] : C[2]) : 0; continue; }
      const e = 1.4 + (d - r) * (R1 - 1.4) / (R1 - r), f = e / d, p = CANAL[s], v = at(Math.round(p[0] - LIE_X + (x - p[0] + LIE_X) * f), Math.round(p[1] + (y - p[1]) * f)); D[k] = !v ? 0 : inCav(v) ? C[4] : d < r + 1.6 ? C[3] : d < r + 4 ? C[4] : d < r + 5 ? C[5] : v;
    }
    q.putImageData(im, 0, 0);
  },
  field() {                                              // 점마다 산도에서 얼마나 떨어져 있는지
    if (this.F) return; const w = LIE_W + 8, F = this.F = { s: new Int16Array(w * LIE_H).fill(-1), d: new Float32Array(w * LIE_H) };
    for (let y = 30; y < LIE_H; y++) for (let x = 60; x < w; x++) { let b = 60, s = -1; for (let i = S_IN; i < CANAL.length; i++) { const d = Math.hypot(CANAL[i][0] - x - LIE_X, CANAL[i][1] - y); if (d < b) { b = d; s = i; } } if (s > S_IN) { F.s[y * w + x] = s; F.d[y * w + x] = Math.max(.01, b); } }
  },
  room({ x, y, narrow }) {
    const key = V.w + '|' + V.h + '|' + y; if (this.rooms[key]) return this.rooms[key]; const w = V.w + 260, c = document.createElement('canvas'); c.width = w; c.height = V.h; const k = c.getContext('2d'), r = (a, b, ww, h, col) => R(a, b, ww, h, col, k);
    r(0, 0, w, V.h, '#c9ddd6'); for (let i = 0; i < w; i += 26) r(i, 0, 1, y + 150, '#b7cfc7'); for (let j = (y + 150) % 26; j < y + 150; j += 26) r(0, j, w, 1, '#b7cfc7'); r(0, y + 96, w, 5, '#8fb5aa'); r(0, y + 101, w, V.h, '#a9c7be'); for (let i = 0; i < w; i += 26) r(i, y + 101, 1, 60, '#9ab9b0');
    r(0, y + 164, w, V.h, '#7f9c98'); r(0, y + 164, w, 2, '#6a8783'); return this.rooms[key] = c;
  },
  layout() {
    const W = this.where, narrow = slim(), mid = !narrow && V.w < 490, cam = narrow || mid, hb = hudEnd(); if (W === 'home') return { narrow, mid, cam, hb, x: narrow ? Math.round((V.w - 178) / 2) - 16 : Math.round(V.w * .5 - (mid ? 104 : 60)), y: Math.round(Math.max(V.h - 398, Math.min(narrow ? hb + 4 : 8, V.h - (G.land ? 345 : 290)))) };
    const y = Math.round(Math.min(V.h - 172, Math.max(V.h * .74 - (bwOn() && !G.land ? 134 : 150), narrow ? hb + (W === 'room' ? 116 : 104) : V.w > 420 || G.land ? 119 : hb + 34))), f = this.mode === 'open' ? 0 : sm(clamp(this.p * 1.6, 0, 1)); return { narrow, mid, cam, hb, y, x: mid ? Math.round(lerp(18, V.w - 492, W === 'room' ? f : W === 'ward' ? sm(this.pan) : 0)) : narrow ? (W === 'room' ? Math.round(lerp(-(296 - V.w * .62), -(422 - V.w), f)) : Math.round(lerp(2, V.w * .5 - 318, sm(this.pan)))) : Math.round(Math.max(18, V.w * .5 - 240)) };
  },
  resize() { this.rooms = {}; },
  piece(n, x, y) { const z = this.storm && HBP[n] && IMG['birth-home'], q = bwOn(), m = q && (this.storm && n === 'arm' ? BWP[q].armh : BWP[q][n]), [a, b, w, h, u, v] = m || (z ? HBP[n] : BP[n]); cx.drawImage(m ? IMG['bw-' + q] : z || IMG.birth, a, b, w, h, x + u, y + v, w, h); },
  mother(x, y) { let n = this.look(); if (n[0] === 'r' && Math.sin(this.t * (this.sore > 60 ? 3.4 : 2)) > 0) n += 'b'; this.piece(n, x, y); },
  bed(x, y) { if (this.storm) this.homeBed(x, y - 5); else this.bedTop(x, y - 5); },
  bedTop(x, y) {
    const l = -30, w = 570; R(x + l, y + 149, w, 3, '#2c3d4a'); R(x + l, y + 150, w, 24, '#eef1ea'); R(x + l, y + 150, w, 3, '#ffffff'); for (let i = l; i < w + l; i += 17) { const h = 12 + (hash(i, 3) * 10 | 0); R(x + i, y + 155, 1, h, '#cfd8d2'); R(x + i + 1, y + 155, 2, h - 3, '#dfe6df'); } R(x + l, y + 174, w, 3, '#2c3d4a'); R(x + l, y + 177, w, 7, '#8ba4ad'); R(x + l, y + 177, w, 2, '#b5cad0'); R(x + l, y + 184, w, 2, '#2c3d4a'); for (let i = l + 30; i < w + l; i += 130) { R(x + i, y + 186, 6, 60, '#2c3d4a'); R(x + i + 1, y + 186, 4, 60, '#8ba4ad'); }
  },
  palmArt() {                                            // 받아 주는 장갑 낀 손
    if (!this.palm) { const c = this.palm = document.createElement('canvas'); c.width = 170; c.height = 160; const P = [{ a: [158, 146], b: [56, 46], ra: 14, rb: 9.5, z: 0, m: scrub, g: 1 }, { a: [55, 45], b: [40, 33], ra: 7.5, rb: 9, z: 2, m: glove, g: 2 }]; for (let i = 0; i < 4; i++) P.push({ a: [39 - i * 2, 27 + i * 4.5], b: [22 - i * 1.4, 18 + i * 5.4], ra: 3.2, rb: 2.5, z: 5, m: glove, g: 3 + i, gap: .4 }); P.push({ a: [44, 26], b: [38, 13], ra: 3.4, rb: 2.6, z: 7, m: glove, g: 9 }); blobs(c.getContext('2d'), 170, 160, P); } return this.palm;
  },
  hand(x, y) { if (this.storm) return this.bareHand(x, y); this.palmArt(); const h = clamp(Math.round(this.bedY - y + 24), 1, 160); cx.drawImage(this.palm, 0, 0, 170, h, Math.round(x - 34), Math.round(y - 24), 170, h); },
  strand(P) { for (const [o, c] of [[1, '#210a0a'], [0, '#eebfa9']]) for (const p of P) if (p) R(p[0] - 1 - o, p[1] - 1 - o, 3 + o * 2, 3 + o * 2, c); P.forEach((p, i) => { if (p) R(p[0] - 1 + (i >> 2) % 3, p[1] - 1, 1, 1, i % 12 < 6 ? '#ffe9da' : '#a9bdd0'); }); },
  cord(x, y) {                                           // 태반에서 산도를 지나 배꼽까지. 자르면 가운데가 끊기고 집게가 남는다
    const n = this.info && this.info.navel; this.mid = null; if (!n || this.mode === 'open') return; const a = this.L ? this.L.p : [226, 82], e = [n[0] + 190, n[1] - 50], sn = this.part(this.breech ? .3 : .27), K = [[a[0], a[1]]], put = (s, d) => { const q = canalAt(s); K.push([q.x - q.ty * d, q.y + q.tx * d]); };
    if (sn <= S_CX) K.push([lerp(a[0], e[0], .5), Math.min(a[1], e[1]) - 7 + Math.sin(this.t * 1.3) * 2]); if (sn > S_IN + 14) { put(S_IN - 4, 3); if (sn > S_CX) put(Math.min(S_CX + 4, sn - 6), 4); } if (sn > S_OUT + 6) { put(S_OUT - 2, 3); put(lerp(S_OUT, sn, .5), 15 + Math.sin(this.t * 2)); } K.push(e);
    const P = [], L = K.length; for (let i = 0; i < L - 1; i++) { const p = K[Math.max(0, i - 1)], b = K[i], c = K[i + 1], d = K[Math.min(L - 1, i + 2)], m = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) * 1.2) + 1; for (let k = 0; k < m; k++) { const t = k / m; P.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - p[j]) * t + (2 * p[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - p[j] - 3 * c[j] + d[j]) * t ** 3) + (j ? y : x))); } }
    const g = P.length - 13; if (this.mode === 'cut') { this.mid = P[g]; if (this.cut) for (let i = g - 5 - Math.round(Math.min(8, (this.end - .5) * 10)); i < g + 5; i++) P[i] = null; } this.strand(P); if (this.cut) { const p = P[g + 5]; R(p[0] - 4, p[1] - 3, 9, 6, '#210a0a'); R(p[0] - 3, p[1] - 2, 7, 4, '#ffcf4a'); R(p[0] - 3, p[1] - 2, 7, 1, '#fff2cf'); }
  },
  pose(dt) {                                             // 관절 각도: 자궁 안에서는 웅크리고, 산도로 내려온 만큼 펴진다. 많이 꺾이는 곳은 막는다
    const S = this.S, br = this.breech, D = Math.PI / 180, dir = (a, b) => { const p = canalAt(a), q = canalAt(b), l = Math.hypot(q.x - p.x, q.y - p.y) || 1; return [(q.x - p.x) / l, (q.y - p.y) / l]; }, pt = s => { const q = canalAt(s); return [q.x - 190, q.y + 50]; };
    const g = br ? 1 : -1, way = s => dir(s - g * 9, s + g * 9), diff = (a, b) => { let d = Math.atan2(b[1], b[0]) - Math.atan2(a[1], a[0]); d = Math.atan2(Math.sin(d), Math.cos(d)); return d * g; };
    const lead = this.sL + S * (br ? .17 : .2), go = br ? lead > S_OUT - 12 : this.turned || this.mode !== 'push'; this.tw = clamp((this.tw || 0) + (go ? dt : 0) / .9, 0, 1); const tw = this.tw, kind = tw < .5 ? 'birth' : 'down', wide = 1 - .42 * Math.sin(Math.PI * tw);
    const h0 = this.part(.36), f = br ? 1 - sm(clamp((this.sL - this.s0) / 34, 0, 1)) : 1 - sm(clamp((h0 - S_IN + 42) / 44, 0, 1)), sh = br ? h0 + S * .3 * f : h0, sH = this.part(-.27), L = S * .45, turn = (e, a) => rot(e, a * g);
    // 몸통과 목이 산도 가운데에서 가장 덜 벗어나는 각도를 찾는다
    const off = p => { let b = 1e9; for (let i = -4; i < 19; i++) { const q = pt(Math.min(sH, sh) - 12 + i * (Math.abs(sH - sh) + 24) / 15); b = Math.min(b, (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2); } return b; }, step = (o, e, a, l) => { const d = turn(e, a / 2), n = l * (1 - a * a / 24); return [o[0] + d[0] * n, o[1] + d[1] * n]; };
    let best = 1e9, nk = 0, bd = 0; const A = br ? pt(sh) : pt(sH), E = br ? way(sh) : way(sH); for (let a = -28; a <= 20; a += 4) for (let b = -44; b <= 40; b += 4) {
      let v = (a * a + b * b) * .006; if (br) { const e = turn(E, -b * D), back = [-E[0], -E[1]], m = step(A, back, -b * D / 2, L / 2), n = step(A, back, -b * D, L), h = turn(e, -a * D); v += off(m) + off(n) + off([n[0] - h[0] * S * .18, n[1] - h[1] * S * .18]) * 1.4; } else { const n = [A[0] + E[0] * S * .18, A[1] + E[1] * S * .18], e = turn(E, a * D); v += off(n) + off(step(n, e, b * D / 2, L / 2)) + off(step(n, e, b * D, L)) * 1.2; } if (v < best) { best = v; nk = a; bd = b; }
    }
    const J = this.jt ||= [nk, bd]; J[0] += (nk - J[0]) * .4; J[1] += (bd - J[1]) * .4; const P = { neck: lerp(J[0], 12, f) * D, bend: lerp(J[1], 50, f) * D, wide }, e1 = br ? E : turn(E, (J[0] + J[1]) * D), lim = (a, lo, hi, c) => lerp(clamp(a, lo * D, hi * D), c * D, f);
    P.hip = lim(diff(e1, way(sh + g * S * .16)), kind === 'down' ? -34 : -16, 24, 104); P.knee = lim(P.hip - diff(e1, way(sh + g * S * .34)), 4, 50, 108); if (br) { P.hp = A; P.te = turn(E, 40 * D * f); } else { P.hd = A; P.td = turn(E, -30 * D * f); } return { kind, g, pose: P };
  },
  drawBody() {                                           // 안에서는 웅크리고 있다가, 내려오면서 다리가 펴진다. 어깨를 돌린 뒤에는 오른쪽 위 창과 같은 모습이다
    const S = this.S, sex = G.P.sex; if (this.mode === 'open') {
      const q = canalAt(this.breech ? this.sL - S * .25 : this.sL), g = this.breech ? -1 : 1, ang = Math.atan2(q.tx * g, -q.ty * g), ca = Math.cos(ang), sa = Math.sin(ang), hx = this.breech ? 0 : -.055 * S, hy = this.breech ? 0 : -.23 * S; this.info = drawBaby(this.baby, { S, day: 280, frame: 'g6', ang, sex, at: [q.x - 190 - hx * ca + hy * sa, q.y + 50 - hx * sa - hy * ca] }); return;
    }
    if (this.cry && this.mode === 'cut') { const g = this.breech ? -1 : 1, q = canalAt(this.part(-.45)), m = canalAt(this.part(.1)), frame = this.end < 1.5 || Math.sin(this.end * 5) < -.55 ? 'cry1' : 'cry2'; this.info = drawBaby(this.baby, { S, day: 280, frame, sex, face: g, ang: Math.atan2(m.tx * g, -m.ty * g), at: [q.x - 190, q.y + 50] }); return; }
    const dt = clamp(this.t - (this.tp ?? this.t), 0, .1); this.tp = this.t; const o = this.pose(dt), q = o.pose, key = [S, o.kind, ...(q.hd || q.hp), ...(q.td || q.te).map(v => v * 60), q.neck * 60, q.bend * 60, q.hip * 40, q.knee * 40, q.wide * 40].map(v => typeof v === 'number' ? Math.round(v * 2) : v).join(); if (key !== this.pk0) { this.pk0 = key; this.info = rigBaby(this.baby, { S, sex, ...o }); }   // 자세가 그대로면 다시 그리지 않는다
  },
  seen() {                                               // 머리가 보이는 정도(0~1)와 밖으로 나온 정도(0~1)
    const S = this.S, L = this.sL, lead = L + S * (this.breech ? .17 : .2), done = this.mode !== 'push'; return { v: done ? 1 : clamp((lead - S_OUT) / (S * .4), 0, 1), out: done ? 1 : clamp((lead - S_OUT) / (S * 1.25), 0, 1) };
  },
  frontArt(w) {                                          // 발치에서 본 산모는 img/front.png. 여기서는 벽과, 나오는 아기 그림을 준비한다
    const mk = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }), wall = mk(w, 135), r = (a, b, c, d, q) => R(a, b, c, d, q, wall.getContext('2d')), sex = G.P.sex, S = 45.7;
    r(0, 0, w, 135, '#b7d3cc'); for (let i = 8; i < w; i += 24) r(i, 0, 1, 135, '#a5c5be'); for (let j = 10; j < 135; j += 22) r(0, j, w, 1, '#a5c5be');
    const put = (frame, W, H, at, ang = 0) => { const c = mk(W, H); drawBaby(c, { S, day: 280, frame, sex, at, ang }); return c; };
    const baby = this.breech ? put('down', 40, 70, [20, 8], Math.PI) : put('down', 40, 70, [20, 62]);
    const d = baby.getContext('2d').getImageData(0, 0, 40, 70).data, span = Array.from({ length: 70 }, (_, j) => { let a = 40, b = -1; for (let i = 0; i < 40; i++) if (d[(j * 40 + i) * 4 + 3]) { a = Math.min(a, i); b = i; } return b < 0 ? null : [(a + b + 1) / 2 - 20, (b - a + 1) / 2]; });   // 높이마다 몸의 가운데와 반너비
    return this.fa = { w, wall, baby, span, top: put('top', 30, 30, [15, 15]), neck: put('neck', 30, 34, [15, 18]) };
  },
  gate(k, X, top, o) {                                   // 모자이크: 닫힌 타일이 아기가 지나가는 만큼 열린다. 타일 한 칸의 색은 열린 틀과 겹친 정도
    const B = 4, base = [[217, 222, 221], [200, 208, 208], [183, 194, 195], [207, 215, 214]], rim = [231, 150, 130], lit = [250, 222, 204], deep = [112, 66, 70];
    for (let j = 0; j < 9; j++) for (let i = 0; i < 8; i++) {
      const c = [0, 0, 0], g = base[Math.floor(hash(i + 40, j) * 4)]; for (let b = .5; b < B; b++) for (let a = .5; a < B; a++) { const x = i * B - 16 + a - o.x, y = 66 + j * B + b - o.y, e = Math.hypot(x / o.a, y / o.b), d = e < .01 ? -o.a : (e - 1) * Math.hypot(x, y) / e, t = d < 0 ? deep : d < 2.6 ? rim : d < 2.6 + o.s ? lit : g; for (let q = 0; q < 3; q++) c[q] += t[q] / 16; }
      R(X - 16 + i * B, 66 + j * B - top, B, B, `rgb(${c.map(Math.round)})`, k);
    }
  },
  front(x, y, w, h) {                                    // 오른쪽 위 창: 아기가 나온 만큼 그림으로 보인다. 모자이크는 가릴 곳에만 있고, 나오는 몸의 너비만큼 열린다
    const A = this.fa && this.fa.w === w ? this.fa : this.frontArt(w), fr = Math.floor(this.t * 12), cry = this.cry && this.mode === 'cut'; if (!this.fc || this.fc.width !== w || this.fc.height !== h) { this.fc = Object.assign(document.createElement('canvas'), { width: w, height: h }); this.fr3 = -1; this.faceC = null; }
    if (fr !== this.fr3) {
      this.fr3 = fr; const k = this.fc.getContext('2d'), X = w / 2, z = w / 104;
      if (cry) { this.faceC ||= ['cry1', 'cry2'].map(n => { const c = document.createElement('canvas'); c.width = w; c.height = Math.round(290 * z); drawBaby(c, { S: 204 * z, day: 280, frame: n, sex: G.P.sex, at: [44 * z, 14 * z] }); return c; }); R(0, 0, w, h, '#a9cfc8', k); R(0, h * .65, w, h, '#f3eee2', k); R(0, h * .65, w, 1, '#ffffff', k); k.drawImage(this.faceC[this.end < 1.5 || Math.sin(this.end * 5) < -.55 ? 0 : 1], 0, 0, w, h, 0, calmMotion ? 0 : Math.round(Math.sin(this.end * 14)), w, h); }
      else {
        const { v, out } = this.seen(), len = Math.round(out * 54), y0 = 135 - h, top = Math.round(lerp(Math.min(y0, 26), y0, sm(clamp((len - 14) / 26, 0, 1)))), body = this.breech ? len > 1 : v >= .995 && (this.turned || this.mode !== 'push');
        k.drawImage(A.wall, 0, 0); k.drawImage(IMG.front, 120 - X, top, w, h, 0, 0, w, h);
        const S = this.S, ahead = clamp((this.sL + S * (this.breech ? .17 : .2) - S_OUT + 42) / 42, 0, 1), push = this.mode === 'push' ? this.c * (this.hold ? 1 : .5) : 0, q = v ** .6, full = !this.breech && v >= .97, a = 1 + 7.8 * q, b = 1.5 + 8.5 * q, o = { x: 0, y: 84, a: .5 + 1.8 * ahead + push * .7, b: 4 + ahead * 1.5, s: 1 + ahead * 2 };
        if (body) { const y1 = 20 + len + (this.breech ? 2 : 0), n = A.span[clamp(80 - y1, 0, 69)] || [0, 3]; this.gx = lerp(this.gx === null ? n[1] : this.gx, n[1], .5); Object.assign(o, { x: n[0], y: 82, a: this.gx + 1.5, b: 4 + this.gx * .35, s: 1 + this.gx * .3 }); }
        else if (!this.breech && v > .012) Object.assign(o, { y: 84 + v * 2, a: a + 1.2 + push * .5, b: b + 1.2 + push * .5, s: 3 + q });
        this.gate(k, X, top, o);
        if (body) { const y1 = 20 + len + (this.breech ? 2 : 0); for (let i = 0; i < 40; i++) { const e = 1 - ((i - 19.5 - o.x) / (o.a + .5)) ** 2, y = 82 - Math.round(e > 0 ? (o.b - 1) * Math.sqrt(e) : 0), sy = Math.max(0, y - y1); if (sy < 70) k.drawImage(A.baby, i, sy, 1, 70 - sy, X - 20 + i, y1 + sy - top, 1, 70 - sy); } }
        else if (!this.breech && v > .012) {
          const Y = Math.round(84 + v * 2) - top, oval = (a, b, f) => { for (let j = -Math.ceil(b); j <= b; j++) { const e = 1 - ((j + .5) / b) ** 2, w = e > 0 ? Math.round(a * Math.sqrt(e)) : 0; if (w) f(j, w); } };
          if (full) k.drawImage(A.neck, X - 15, Y - 18); else { oval(a + 1, b + 1, (j, q) => R(X - q, Y + j, q * 2, 1, '#210a0a', k)); oval(a, b, (j, q) => k.drawImage(A.top, 15 - q, clamp(15 + j, 0, 29), q * 2, 1, X - q, Y + j, q * 2, 1)); }
          oval(a - (full ? 1.5 : 0), b - (full ? 3 : 0), (j, q) => { for (let i = -q; i < q; i++) { const u = (i + .5) / a, t = (j + .5) / b, m = -u * .5 - t * .62 + Math.sqrt(Math.max(0, 1 - u * u - t * t)) * .6; if (m > .9) R(X + i, Y + j, 1, 1, 'rgba(255,236,224,.42)', k); else if (m > .74) R(X + i, Y + j, 1, 1, 'rgba(255,226,212,.2)', k); } });
        }
        const near = sm(clamp((this.breech ? out * 3 : v * 1.4) - .3, 0, 1)); if (near > 0) { const hy = Math.round(98 - top + (this.breech ? Math.min(len, 40) * .4 : v * 3 + Math.max(0, len - 20) * .8) + (1 - near) * 60), P = this.palmArt(); for (const e of [1, -1]) { k.save(); k.translate(X, hy); k.scale(e, 1); k.drawImage(P, -5, -28); k.restore(); } }
      }
    }
    R(x - 3, y - 3, w + 6, h + 6, '#2c0f0f'); R(x - 2, y - 2, w + 4, h + 4, '#fff4dc'); cx.drawImage(this.fc, x, y);
  },
  towel(x, y, far) {                                     // 산도 끝에서 기다리는 수건
    const s0 = S_OUT + 12, s1 = this.sEnd + this.S * .2 + 12, r = 19, put = (s, k, c, z = 2) => { const q = canalAt(s), o = 7 + far * 60 + k; R(x + q.x - q.ty * o - 1, y + q.y + q.tx * o - 1, z, z, c); };
    for (let s = s0 - 2; s <= s1 + 2; s += .7) for (const k of [-r - 1, r + 3 + Math.sin(s * .3) * 1.5]) put(s, k, '#3a3440'); for (const s of [s0 - 2, s1 + 2]) for (let k = -r; k < r + 3; k++) put(s, k, '#3a3440');
    for (let s = s0; s <= s1; s += .8) { const e = Math.min(s - s0, s1 - s), band = (e > 5 && e < 8) || (e > 10 && e < 12); for (let k = -r; k <= r + 2 + Math.sin(s * .3) * 1.5; k += 1) { const f = Math.sin(s * .34 + k * .1); put(s, k, band ? (f > -.2 ? '#7fb4cc' : '#5f97b4') : k > r - 3 ? '#d8d0c0' : f > .55 ? '#ffffff' : f > -.55 ? '#f3eee2' : '#e2dac9'); } }
  },
  scissors(x, y, e) {                                    // 아래에서 올라와 탯줄을 자른다
    const o = .5 * (e < .3 ? 1 : clamp((.5 - e) / .2, .08, 1)), d = (1 - sm(clamp(e / .3, 0, 1))) * 30 + sm(clamp((e - .65) / .35, 0, 1)) * 40, X = x, Y = y + 6 + d, P = [];
    for (const s of [-1, 1]) { const a = -Math.PI / 2 + s * o; for (let i = 0; i < 13; i++) P.push([X + Math.cos(a) * i, Y + Math.sin(a) * i, '#f4f8f8']); for (let i = 1; i < 6; i++) P.push([X - Math.cos(a) * i, Y - Math.sin(a) * i, '#a8bcc4']); const hx = X - Math.cos(a) * 9 - s * 1.5, hy = Y - Math.sin(a) * 9; for (let g = 0; g < 6.3; g += .4) P.push([hx + Math.cos(g) * 3.4, hy + Math.sin(g) * 3.4, '#5c9ab8']); }
    for (const p of P) R(p[0] - 1, p[1] - 1, 3, 3, '#26323a'); for (const p of P) R(p[0], p[1], 1, 1, p[2]);
  },
  draw() {
    const W = this.where, L = this.layout(), sx = G.shake ? Math.round(rand(-G.shake, G.shake)) : 0, x = L.x + sx, y = L.y; this.bedY = y + 147; this.c2 = this.c;
    if (W === 'home') this.drawHome(L, x, y); else if (W === 'room') this.drawRoom(L, x, y); else this.drawWard(L, x, y);
    const near = L.narrow ? W === 'room' || this.pan > .4 : L.mid && L.x < -30; if (!(L.cam && this.pan > .4)) this.monitor(L); this.lens(L); if (W === 'room') { const w = L.narrow ? 104 : V.w > 620 ? 128 : 112; this.front(V.w - w - (L.narrow ? 9 : 8), L.narrow ? Math.round(L.hb) : 12, w, L.narrow ? 96 : w > 112 ? 109 : 100); } if (near) this.mug(L);
    for (const w of this.words) if (w.t > 0) { const [a, b] = W === 'home' ? [x + 128, y + 62] : near ? [74, L.hb + 32] : [x + 128, y + 4]; ptext(w.w, clamp(a + w.x, 30, V.w - 40), b - w.t * 12, w.c || '#ffe07a', { align: 'center' }); }
    if (this.storm) this.dusk(); const v = this.veil; if (v) { cx.save(); cx.globalAlpha = Math.round(clamp(Math.min(v.t, v.d - v.t) * 4.5, 0, 1) * 5) / 5; R(0, 0, V.w, V.h, '#160606'); if (v.text) ptext(v.text, V.w / 2, V.h * .56, '#fff4dc', { align: 'center', line: null }); cx.restore(); }
  },
  drawHome(L, x, y) {                                    // 집: 서서 허리를 짚고 버틴다
    const M = MOM[10], bk = bwOn(), up = IMG[bk ? bwUp(bk) : 'mom-up'], s = this.storm ? this.storm === 'snow' ? 3 : 1 : seasonAt(DUE), key = 'h' + V.w + '|' + V.h, f = +{ r1: 0, r2: 1, c2: 1, c3: 2, c4: 3, r5: 4, r6: 5 }[this.look()]; if (!this.rooms[key]) this.rooms[key] = roomCanvas(V.w, V.h + 120, L.narrow ? L.x + 42 : L.x + 132, V.h + 30, s); cx.drawImage(this.rooms[key], 0, 0); if (this.storm) this.homeNight(L);
    cx.drawImage(up, bk ? WUP[bk].x : 0, MOM_ROWS * UPH, 172, 100, x, y + SEAM, 172, 100); { const [b, o] = bk ? wbody(bk, 10) : [IMG.mom10, 0]; cx.drawImage(b, x - o, y + SEAM); } const S = M.r * 2.24 * (this.S1 > 80 ? 1.07 : 1), fr = Math.floor(this.t * 10); if (fr !== this.fr) { this.fr = fr; this.hb ||= Object.assign(document.createElement('canvas'), { width: 150, height: 150 }); this.hi = drawBaby(this.hb, { S, day: 279, ang: this.breech ? .12 : Math.PI - .25, act: this.c > .3 ? 'sleep' : 'idle', sex: G.P.sex }); }
    if (!M.path) { M.path = new Path2D(); for (let i = 0; i < M.s.length; i += 2) M.path.rect(M.s[i], M.y + i / 2, M.s[i + 1], 1); M.h = M.s.length / 2; } cx.save(); cx.translate(x, y); cx.clip(M.path); const a = M.c[0], b = M.c[1] + Math.sin(this.t * .8); if (this.hi.navel) drawCord(M.p, [a - 75 + this.hi.navel[0], b - 75 + this.hi.navel[1]], this.t, 280); cx.drawImage(this.hb, Math.round(a - 75), Math.round(b - 75)); cx.restore();
    momTop(f, M.u * UPH, x, y, 0, UPW, UPH);
    if (this.puddle) for (let i = 0; i < 26; i++) { const u = (this.t * 1.3 + hash(i, 5)) % 1; R(x + 66 + hash(i, 6) * 22 + Math.sin(i) * u * 6, y + 318 + u * 80, i % 3 ? 1 : 2, 3, '#fff0c4'); }
  },
  sky() { const h = (21 + this.mins / 60) % 24; return h < 5 || h >= 20 ? 0 : h < 7 ? 1 : h < 17 ? 2 : 3; },
  wardWall(y) {
    if (this.storm) return this.nightWall(y); const s = this.sky(), key = 'w' + s + '|' + V.w + '|' + V.h + '|' + y; if (this.rooms[key]) return this.rooms[key]; const c = document.createElement('canvas'); c.width = V.w + 20; c.height = V.h; const k = c.getContext('2d'), w = c.width, r = (a, b, ww, h, col) => R(a, b, ww, h, col, k), S = [['#27305c', '#3a4678', '#f4e9b8'], ['#8a7fb4', '#f0b08a', '#ffe2a8'], ['#8ec3e6', '#c4e2ee', '#ffffff'], ['#d9785c', '#f2b26a', '#ffe2a8']][s];
    r(0, 0, w, V.h, '#ead9bb'); for (let i = 0; i < w; i += 20) r(i, 0, 9, y + 96, '#e5d2b1'); r(0, y + 92, w, 4, '#b98f66'); r(0, y + 96, w, V.h, '#cfae84'); for (let i = 0; i < w; i += 40) { r(i + 4, y + 102, 32, 44, '#c19f76'); r(i + 6, y + 104, 28, 40, '#d6b78e'); } r(0, y + 164, w, V.h, '#8d6f58'); r(0, y + 164, w, 2, '#6d5342');
    const X = V.w < 330 ? V.w - 74 : Math.round(V.w * .5 - 14), Y = y - 66; r(X - 5, Y - 5, 96, 82, '#7a5a42'); r(X - 3, Y - 3, 92, 78, '#f6ecd6'); for (let j = 0; j < 72; j++) r(X, Y + j, 86, 1, j + (j % 3) < 40 ? S[0] : S[1]); if (!s) { for (let i = 0; i < 12; i++) r(X + hash(i, 1) * 84, Y + hash(i, 2) * 44, 1, 1, S[2]); r(X + 60, Y + 10, 9, 9, S[2]); r(X + 57, Y + 9, 7, 8, S[0]); } else r(X + 16, Y + (s === 2 ? 8 : 34), 12, 12, S[2]);
    for (let i = 0; i < 86; i += 1) { const h = 12 + hash(i >> 3, 8) * 22 | 0; r(X + i, Y + 72 - h, 1, h, s ? '#7f8fa6' : '#1c2346'); if (!(i % 4) && hash(i, 9) > .4) r(X + i, Y + 74 - h + (hash(i, 3) * 8 | 0), 1, 2, '#ffdf8a'); } r(X + 41, Y, 4, 72, '#f6ecd6'); r(X, Y + 34, 86, 3, '#f6ecd6'); r(X - 8, Y + 75, 102, 5, '#f6ecd6');
    for (let i = 0; i < 46; i++) { const f = Math.sin(i * .55); r(i, 0, 1, y + 130 + f * 2, f > .4 ? '#a8cfc4' : f > -.4 ? '#8dbcb0' : '#74a69a'); } return this.rooms[key] = c;
  },
  hall(L, x, y) {                                        // 분만실로 가는 복도
    const o = this.t * 150; R(0, 0, V.w, V.h, '#dbe4de'); R(0, y + 82, V.w, 5, '#7fa79c'); R(0, y + 87, V.w, V.h, '#b9d0c8'); R(0, y + 164, V.w, V.h, '#8fa6a4'); R(0, y + 164, V.w, 2, '#6a8783');
    for (let i = -1; i < V.w / 190 + 1; i++) { const X = Math.round(i * 190 + o % 190); R(X, y - 34, 66, 198, '#6f8f8c'); R(X + 3, y - 31, 60, 195, '#a9c3c6'); R(X + 38, y - 18, 16, 46, '#e8f4f2'); R(X + 8, y + 62, 4, 14, '#5b7476'); R(X + 82, y - 20, 34, 22, '#6a8783'); R(X + 84, y - 18, 30, 18, '#f3efe0'); R(X + 130, 0, 44, 6, '#ffffff'); R(X + 126, 0, 52, 3, '#fff8d8'); for (let j = 0; j < 12; j++) R(X + 6 + (j * 37 + 11) % 180, y + 172 + j * 5 % 40, 14, 1, '#7f9794'); }
  },
  drawWard(L, x, y) {
    const move = this.where === 'move'; if (move) { this.hall(L, x, y); y += Math.round(Math.sin(this.t * 22) * .6); } else cx.drawImage(this.wardWall(y), 0, 0); if (this.storm) this.stormPane(); const up = this.c > .35 ? 'bodyc' : 'body', tr = this.c > .5 && !calmMotion ? Math.round(Math.sin(this.t * 30) * .5) : 0; this.piece('back', x, y); this.piece('legb', x + tr, y); this.mother(x, y); this.piece(up, x, y); if (bwOn()) this.piece('hem', x, y); if (this.ex && this.ex.k > .01) this.probe(x, y, this.ex);
    if (!move && !this.storm && !(L.cam && this.pan > .4)) { const mx = L.narrow ? V.w - 30 : V.w - 90, my = L.narrow ? L.hb + 66 : 86, sx_ = x + 252, sy_ = y + BP[up][5] + 1; for (let i = 0; i <= 46; i++) { const u = i / 46; R(lerp(sx_, mx, u), lerp(sy_, my, u) + Math.sin(u * Math.PI) * 14, 1, 1, '#3a4a56'); } } this.piece('legf', x - tr, y);
    if (this.wetT > 0) { const u = clamp((3 - this.wetT) * 1.6, 0, 1); for (let i = 0; i < 64 && this.wetT > .8; i++) { const v = (this.t * 1.6 + hash(i, 4)) % 1; R(x + 316 + v * (18 + hash(i, 7) * 40), y + 128 + v * v * 15 - Math.sin(v * 3) * 6, i % 3 ? 1 : 2, 2, i % 2 ? '#f7e3b4' : '#fff4d6'); } this.damp = u; }
    this.bed(x, y); this.piece('arm', x + (this.c > .3 && !calmMotion ? Math.round(Math.sin(this.t * 34) * .5) : 0), y);
    if (this.broke && !move && this.damp) { const w = Math.round(74 * this.damp); for (let j = 0; j < 7; j++) R(x + 322 - w * .3 + j * 2, y + 145 + j, w - j * 5, 1, j % 3 ? '#e4dcc0' : '#d8cda8'); } if (move) { for (const i of [30, 230, 430]) for (const [q, c] of [[9, '#2c3d4a'], [7, '#5c6f78'], [3, '#cfd8d8']]) for (let j = -q; j <= q; j++) { const w = Math.sqrt(q * q - j * j + 1) | 0; R(x + i - w, y + 208 + j, w * 2, 1, c); } const b = (this.t * 150 * 1 % 190) / 190; cx.save(); cx.globalAlpha = .16; for (let i = -1; i < V.w / 190 + 1; i++) R(i * 190 + b * 190 + 110, 0, 84, V.h, '#fffbe0'); cx.restore(); }
  },
  drawRoom(L, x, y) {
    const T = this.t, M = this.mode; this.S = this.S1 * lerp(1.07, 1, sm(clamp(this.p * 3, 0, 1))); this.sL = lerp(this.s0, this.sEnd, this.p) + (M === 'cut' ? 5 : M === 'out' ? 5 * sm(clamp(this.end / .8, 0, 1)) : 0);
    if (this.storm) { cx.drawImage(this.nightWall(y), 0, 0); this.stormPane(); } else cx.drawImage(this.room(L), L.narrow ? Math.round(L.x * .35) - 20 : 0, 0); if (!L.narrow && !this.storm) { const a = x + 262, b = y - 66; R(a - 2, 0, 4, b, '#6a8783'); for (let j = -9; j <= 9; j++) { const w = Math.sqrt(1 - (j / 9.5) ** 2) * 40 | 0; R(a - w - 1, b + j, w * 2 + 2, 1, '#2c3d4a'); R(a - w, b + j, w * 2, 1, j < 0 ? '#dfe9e6' : '#b5cad0'); } for (const i of [-22, 0, 22]) R(a + i - 6, b + 3, 12, 5, '#fff6c8'); }
    this.piece('back', x, y); const f = this.fight && !FIGHTS[this.fight.k].quiet && !calmMotion, j = f ? Math.round(Math.sin(T * 15) * 2) : this.c > .3 && !calmMotion ? Math.round(Math.sin(T * 30) * .5) : 0; this.piece('legb', x + j, y); this.mother(x + (f ? Math.round(Math.sin(T * 11) * 1.6) : 0), y);
    const fr = Math.floor(T * 15); if (fr !== this.fr) { this.fr = fr; this.tube(); if (this.dirty) { this.flesh(); this.dirty = 0; } this.drawBody(); }
    if (this.p > .45) this.towel(x, y, 1 - clamp((this.p - .45) / .25, 0, 1)); if (this.p > .3) { const q = canalAt(Math.max(S_OUT + 20, this.sL - 2)), e = clamp((this.p - .3) / .16, 0, 1), r = this.S * .2 + 5 + (1 - e) * 70; this.hand(x + q.x - q.ty * r + 10, y + q.y + q.tx * r + 6); }
    this.section(x, y); if (bwOn()) this.piece('hem', x, y); if (M === 'cut' && this.mid && this.end < 1) this.scissors(this.mid[0], this.mid[1], this.end); this.bed(x, y); this.piece('arm', x - j, y);
  },
  section(x, y) {                                        // 단면, 탯줄, 아기, 양막, 양수
    cx.drawImage(this.out, 14, 0, this.out.width - 14, LIE_H, x + LIE_X + 14, y, this.out.width - 14, LIE_H);
    const out = this.mode === 'out' || this.mode === 'cut'; if (!out) this.cord(x, y); cx.drawImage(this.baby, x + 190, y - 50); if (out) this.cord(x, y);
    if (!this.broke && this.dil > .8) { const q = canalAt(S_CX + this.dil * .9), r = Math.min(13, 1 + this.dil * 1.7) + this.c; cx.save(); cx.globalAlpha *= .38; cx.fillStyle = '#ffe2b0'; for (let j = -r | 0; j <= r; j++) { const w = Math.sqrt(r * r - j * j) | 0; cx.fillRect(Math.round(x + q.x - w), Math.round(y + q.y + j), w * 2, 1); } cx.restore(); for (let g = -1.5; g < 1.5; g += .09) { const h = Math.atan2(q.ty, q.tx) + g; R(x + q.x + Math.cos(h) * r, y + q.y + Math.sin(h) * r, 1, 1, '#fff2cf'); } }
    for (const d of this.drops) if (d.t > 0) { const q = canalAt(Math.min(d.s, S_OUT + 6)), o = Math.max(0, d.s - S_OUT - 6); R(x + q.x - q.ty * d.o + o * .55, y + Math.min(141, q.y + q.tx * d.o + o * o * .035), d.z, d.z, d.z > 1 ? '#f7e3b4' : '#fff4d6'); }
  },
  probe(x, y, e) {                                       // 진찰하는 팔: 앞쪽 다리 뒤로 들어간다
    if (!this.armC) { const c = this.armC = document.createElement('canvas'); c.width = 230; c.height = 90; const P = [{ a: [222, 26], b: [92, 46], ra: 17, rb: 12.5, z: 0, m: scrub, g: 1 }, { a: [90, 46], b: [52, 51], ra: 9, rb: 9.5, z: 2, m: glove, g: 2 }, { a: [50, 45], b: [28, 47], ra: 4, rb: 3.2, z: 4, m: glove, g: 3, gap: .4 }, { a: [49, 53], b: [27, 53], ra: 4, rb: 3.2, z: 4, m: glove, g: 4, gap: .4 }, { a: [58, 42], b: [44, 33], ra: 4, rb: 3, z: 6, m: glove, g: 5 }]; blobs(c.getContext('2d'), 230, 90, P); }
    const w = e.k > .95 ? Math.sin(e.t * 5) * 1.5 : 0; cx.drawImage(this.armC, Math.round(x + lerp(470, 272, e.k) + w), Math.round(y + lerp(34, 60, e.k)));
  },
  fingers(x, y, e) {                                     // 확대 창 속 두 손가락: 벌어진 만큼이 cm
    const k = clamp(e.k * 1.15, 0, 1), end = lerp(S_OUT + 26, S_CX - 3, k), w = Math.max(2.6, (this.dil * 1.5 - 2) * e.open * k); for (const [o, c] of [[1, '#234a60'], [0, 0]]) for (const s of [1, -1]) for (let i = S_OUT + 34; i >= end; i--) { const q = canalAt(i), u = clamp((S_OUT - i) / (S_OUT - S_CX), 0, 1), d = s * lerp(3.2, w, u), r = (i - end < 2 ? 2 : 3.1) + o; R(x + q.x - q.ty * d - r, y + q.y + q.tx * d - r, r * 2, r * 2, c || (i % 9 ? '#8cc3d8' : '#5c9ab8')); if (!c) R(x + q.x - q.ty * d - 2, y + q.y + q.tx * d - 3, 3, 1, '#e6f7fb'); }
  },
  lens(L) {                                              // 내진과 파수를 보여 주는 동그란 창
    const k = this.inset; if (k < .04 || this.where !== 'ward') return; const wideHud = !G.land && $('hud').offsetWidth > $('stage').clientWidth * .7, r = Math.round((L.narrow ? 46 : 48) * k), X = L.narrow || (L.mid && G.land) ? V.w - 60 : wideHud ? L.x + 214 : Math.round(clamp(L.x + 246, 262, V.w - 262)), Y = wideHud ? Math.round(L.hb) + 50 : 54, tx = L.x + 330, ty = L.y + 104; for (let i = 0; i < 40; i += 2) R(lerp(X, tx, i / 40), lerp(Y, ty, i / 40), 2, 2, '#fff4dc'); this.S = this.S1 * 1.07; this.sL = this.s0 + this.c * 2; const fr = Math.floor(this.t * 12); if (fr !== this.fr2) { this.fr2 = fr; this.tube(); this.flesh(); this.drawBody(); }
    for (const [q, c] of [[r + 4, '#2c0f0f'], [r + 3, '#fff4dc'], [r, '#2c0f0f'], [r - 1, '#5a1a1a']]) { cx.fillStyle = c; for (let j = -q; j <= q; j++) { const w = Math.round(Math.sqrt(q * q - j * j)); cx.fillRect(X - w, Y + j, w * 2 + 1, 1); } }
    cx.save(); cx.beginPath(); cx.arc(X + .5, Y + .5, r - 1, 0, 7); cx.clip(); const q = canalAt(S_CX), x = Math.round(X - q.x - 8), y = Math.round(Y - q.y + 4); this.section(x, y); if (this.ex) this.fingers(x, y, this.ex);
    if (this.ex && this.ex.i >= 3) { const w = this.dil * 1.5 + 1, a = [x + q.x + q.ty * w, y + q.y - q.tx * w], b = [x + q.x - q.ty * w, y + q.y + q.tx * w]; for (let i = 0; i <= 20; i++) R(lerp(a[0], b[0], i / 20), lerp(a[1], b[1], i / 20), 2, 2, i % 2 ? '#2c0f0f' : '#ffcf4a'); for (const e of [a, b]) R(e[0] - 3, e[1] - 1, 7, 2, '#ffcf4a'); } cx.restore();
    if (k > .8) { const t = this.insetOn === 2 ? '파수' : this.ex && this.ex.i >= 3 ? `${this.known}cm` : '내진'; R(X - 20, Y + r - 2, 40, 17, '#2c0f0f'); R(X - 19, Y + r - 1, 38, 15, '#fff4dc'); ptext(t, X, Y + r + 11, '#2c0f0f', { align: 'center', line: null }); }
  },
  mug(L) {
    const x = 7, y = Math.round(L.hb), n = this.look(), f = { r1: 0, r2: 1, c2: 1, c3: 2, c4: 3, r5: 4, r6: 5 }[n], hot = n[0] === 'c' && f > 1, s = 58, j = hot && !calmMotion ? Math.round(Math.sin(this.t * 40)) : 0; R(x - 3, y - 3, s + 6, s + 6, '#2c0f0f'); R(x - 2, y - 2, s + 4, s + 4, '#fff4dc'); R(x, y, s, s, hot ? '#d98a78' : '#8fb5aa'); cx.save(); cx.beginPath(); cx.rect(x, y, s, s); cx.clip(); const [m, a, b] = faceAt(f); cx.drawImage(m, a + 2, b + 40, s, s, x + j, y, s, s); cx.restore();
  },
  monitor(L) {                                           // 진통 기록기: 가운데 줄이 지금, 점은 호흡할 때
    const W = this.where, w = L.narrow ? (W === 'room' ? V.w - 130 : W === 'home' ? 88 : V.w - 18) : L.mid && W === 'home' ? 112 : 176, h = W === 'home' ? 40 : L.narrow && W === 'room' ? 32 : 46, x = W === 'room' ? (L.narrow ? 9 : V.w - w - (V.w > 620 ? 128 : 112) - 22) : V.w - w - (L.narrow ? 9 : 24), on = this.mode === 'open' || this.mode === 'push' || this.mode === 'gone', y = Math.round(L.narrow ? L.hb + (W === 'room' ? 70 : 0) : 18), px = 26, str = this.str(), base = y + h - 5, H = h - 13; R(x - 5, y - 5, w + 10, h + 22, '#2c3d4a'); R(x - 4, y - 4, w + 8, h + 20, '#e3e9e2'); R(x - 1, y - 1, w + 2, h + 2, '#2c3d4a'); R(x, y, w, h, '#10261f'); for (let i = 0; i < w; i += 10) R(x + i, y, 1, h, '#1b3a30'); for (let j = 6; j < h; j += 10) R(x, y + j, w, 1, '#1b3a30');
    for (let i = 0; i < w; i++) { const u = this.ph + (i - w / 2) / px / this.per, v = on ? this.shape(u) * str : 0, Y = base - v * H + Math.sin((this.t * px + i) * 1.3) * .6, k = v > .06; if (k) R(x + i, Y, 1, y + h - Y, i < w / 2 ? '#4a3a14' : '#7a5c16'); R(x + i, Y, 1, 2, k ? '#ffcf4a' : '#6fd6a0'); }
    R(x + (w >> 1), y, 1, h, '#fff4dc'); R(x + (w >> 1) - 2, y, 5, 2, '#fff4dc');
    if (on && W !== 'room') for (let n = Math.floor(this.ph) - 1; n < this.ph + 2; n++) for (let k = 0; k < 3; k++) { const b = this.beatAt(n, k), X = x + w / 2 + (b - this.ph) * this.per * px, s = this.jd[n * 3 + k], Y = base - this.shape(b) * str * H; if (X < x + 3 || X > x + w - 4 || n < 0) continue; const c = s === 1 ? '#8dffb5' : s === -1 ? '#8a4a3c' : '#ffffff', z = !s && Math.abs(X - x - w / 2) < 7 ? 3 : 2; R(X - z - 1, Y - z - 1, z * 2 + 2, z * 2 + 2, '#2c0f0f'); R(X - z, Y - z, z * 2, z * 2, c); }
    const con = this.c > .2, gap = ['12분', '8분', '5분', '5분', '4분', '4분'][Math.min(5, this.nc)], t = !on ? '분만 끝' : W === 'home' && this.storm && !con ? `구급차 ${this.km}km` : W === 'home' ? `진통 간격 ${this.ready ? '5분' : gap}` : con ? '진통이 왔습니다' : this.storm && !this.med && W !== 'home' ? `구급차 ${this.km}km` : W === 'ward' && this.known ? `마지막 내진 ${this.known}cm` : '진통 사이'; ptext(t, x + w / 2, y + h + 13, on && con ? '#a8321f' : '#2c3d4a', { align: 'center', line: null });
  }
};
