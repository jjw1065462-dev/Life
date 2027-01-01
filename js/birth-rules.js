// 청년기 분만에 더하는 규칙: 초산과 둘째, 수술 요청과 남편의 부탁, 쌍둥이, 폭설과 폭우의 가정 분만
// 주인공이 태어나던 날의 분만(G.alt 없음)은 예전 그대로다
const HSTEPS = ['진통', '이부자리', '밀어내기', '탄생'];
const HAID = [{ k: 'water', n: '따뜻한 물', s: '체력 회복' }, { k: 'rub', n: '허리 마사지', s: '고통 줄어듦' }, { k: 'call', n: '119 안내', s: '정신력 회복' }];
const MBP = {"c3":[0,0,177,163,24,-33],"c4":[178,0,180,161,21,-31],"c2":[359,0,186,157,15,-27],"r2b":[546,0,192,152,9,-22],"r6b":[0,164,192,152,9,-22],"r1b":[193,164,192,151,9,-21],"r5b":[386,164,193,151,8,-21],"r2":[0,317,193,149,8,-19],"r6":[194,317,193,149,8,-19],"r1":[388,317,193,148,8,-18],"r5":[0,467,193,148,8,-18]};   // 여자 주인공이 누운 모습(me-lie.png). art/tools/birth_me.py
const meBorn = () => !!(G.alt && G.alt.me && IMG['me-lie']), momArt = () => meBorn() ? ['me-up', 'me-face'] : ['mom-up', 'mom-face'];   // 낳는 사람이 여자 주인공이면 그 얼굴을 쓴다
const meLoad = () => { const L = G.alt && G.alt.me ? ['me-up', 'me-face', 'me-lie'].filter(n => !IMG[n]) : []; return L.length ? loadImages(L) : 0; };
function momTop(f, u, x, y, x0, w, h) {                   // 선 상체: 얼굴 칸만 표정 그림으로
  const [a, b] = momArt(), s = (sx, sy, sw, sh) => cx.drawImage(IMG[a], sx, u + sy, sw, sh, x + sx, y + sy, sw, sh); s(x0, 0, 58 - x0, h); s(58, 104, 62, h - 104); s(120, 0, x0 + w - 120, h); cx.drawImage(IMG[b], f * 62, 0, 62, 104, x + 58, y, 62, 104);
}
const HBP = {"body":[0,0,128,145,198,0],"bodyc":[129,0,128,149,198,-4],"arm":[258,0,104,59,100,93],"back":[0,150,319,125,-18,35]};   // 병원 물건이 없는 누운 모습(birth-home.png)
const SAY119 = ['숨을 코로 들이쉬고 입으로 길게. 잘하고 계세요.', '수건을 여러 장 곁에 두세요. 저 여기 있어요.', '전화 끊지 마세요. 끝까지 같이 있을게요.', '지금 몸은 해야 할 일을 하고 있는 거예요.'];
const STORMS = {
  snow: { n: '폭설', t: '눈이 그치지 않는 밤', a: '창밖이 하얗습니다. 눈이 무릎까지 쌓여 차들이 길 위에 멈춰 섰습니다.', b: '제설차를 앞세워 가고 있어요', c: '눈이 그친 아침, 구급차를 타고 병원에서 아기와 함께 진찰을 받았습니다.' },
  rain: { n: '폭우', t: '다리가 잠긴 밤', a: '비가 양동이로 붓듯 쏟아집니다. 병원으로 가는 다리가 물에 잠겼습니다.', b: '물이 빠진 길로 돌아가고 있어요', c: '물이 빠진 아침, 구급차를 타고 병원에서 아기와 함께 진찰을 받았습니다.' }
};
const STORMSAY = {
  talk: { back: ['또 들어갔어… 괜찮아. 숨 쉬고 다시.', '전화기 너머로 목소리만 들려…', '여기서 해내야 해. 여기서.'], near: ['다 왔어… 조금만 더!', '뜨거워… 그래도 멈추면 안 돼!', '아가, 같이 나가자. 하나, 둘!'], long: ['너무 오래 걸려… 무서워.', '구급차는요? 아직이에요?'], out: '나왔어…? 정말 나온 거야?' },
  broken: { ask: [['병원에 보내 주세요… 제발요.', '지금 가고 있어요. 제 목소리만 들으세요.', '…언제 와요. 언제요.'], ['더는 힘이 안 나요. 눈이 자꾸 감겨요.', '주무시면 안 돼요! 저한테 계속 말해 주세요.', '…네. 네, 듣고 있어요.']], after: ['듣고 있어요… 안 잘게요.', '손이 떨려요. 그래도 해야죠…', '아가, 엄마 좀 도와줘.'] }
};
// 쌍둥이인데 강요받은 엄마의 말. 까다로운 아기가 없을 때, 하나일 때, 둘일 때로 나뉜다
const TWINSAY = {
  n0: { ask: ['"한 명도 무서운데 둘을 어떻게 낳아요. 수술하면 안 돼요?"', '"하나 낳고 나서 또 낳아야 한다면서요. 저는 못 하겠어요."', '"둘은 못 해요. 제발 지금 수술해 주세요!"'], back: ['하나 낳고 또 하나라면서요. 벌써 힘이 없어요.', '둘이나 있는데 언제 다 나와요…'], near: ['이걸 한 번 더 해야 한다고요?', '못 해요! 둘은 못 한다고요!'], long: ['아직 첫째도 안 나왔잖아요. 수술해 줘요.', '몇 시간을 더 해야 둘 다 나와요…'], say: ['둘은 못 낳는다고 했잖아요! 수술해요!', '하나도 이렇게 아픈데 둘이라니요!'] },
  n1: { ask: ['"한 아이가 까다롭다면서요. 쌍둥이인데, 그냥 수술하면 안 돼요?"', '"첫째를 낳아도 둘째가 남잖아요. 무서워서 못 해요."', '"둘 중 하나라도 잘못되면 어떡해요. 제발 수술해 줘요!"'], back: ['의사 선생님도 쉽지 않다고 했잖아요.', '이래서 처음부터 수술하자고 한 거예요.'], near: ['이게 쉬운 쪽이라면서요! 그런데 왜 안 나와요!', '너무 아파요! 둘째는 어떡하라고요!'], long: ['이러다 둘 다 위험해요. 수술해 줘요.', '왜 아무도 말리지 않았어요…'], say: ['둘째는 더 힘들다면서요! 수술해요!', '안 밀어요! 아이들을 걸고 이러지 말아요!'] },
  n2: { ask: ['"둘 다 이런데 왜 자연분만이에요? 의사 선생님도 말렸잖아요."', '"하나도 아니고 둘 다예요. 저 정말 못 해요."', '"이러다 셋 다 큰일 나요! 당장 수술해 줘요!"'], back: ['둘 다 어렵다고 했잖아요. 왜 저한테 이래요.', '안 나와요. 처음부터 안 되는 거였어요.'], near: ['살려 주세요! 누가 좀 꺼내 줘요!', '더는 못 해요! 둘 다는 못 한다고요!'], long: ['이건 말이 안 돼요. 지금이라도 수술해요…', '제 말은 아무도 안 듣네요. 둘 다 어렵다는데.'], say: ['둘 다 어렵다는데 왜 시켜요! 수술해요!', '이러다 셋 다 죽어요! 비켜요!'] },
  last: { back: ['방금 낳았는데… 또 들어갔다고요?', '첫째는 안아 보지도 못했어요…'], near: ['한 번 더는 못 한다고 했잖아요!', '제발, 이번이 마지막이라고 해 줘요!'], long: ['둘째는 왜 이렇게 안 나와요…', '이제 정말 힘이 하나도 없어요.'], say: ['하나 낳았으면 됐잖아요! 더는 못 해요!', '둘째는 꺼내 주세요! 못 밀어요!'], out: '……둘 다 나온 거예요? 이제 끝이에요?' }
};
BROKEN.twin = { ask: [['첫째만으로도 끝이에요. 둘째는 수술해 주세요!', '이제는 옮길 수 없어요. 둘째도 이미 내려왔어요.', '……그럼 저는요. 저는 어떡해요.'], ['둘은 못 낳는다고 했잖아요. 꺼내 줘요…', '지금 멈추면 아기들이 위험해요. 조금만요.', '……아무도 제 말은 안 듣는군요.']], after: ['하나든 둘이든, 이제 모르겠어요…', '못 간다면서요. 그럼 아이들이라도 꺼내 줘요…'] };
const BEG = ['"조금만 더 해 보면 안 될까? 여기까지 왔잖아."', '"의사 선생님도 잘하고 있다고 했어. 한 번만 더, 응?"', '"…미안한데, 정말 조금만 더. 거의 다 온 것 같아."'];

Object.assign(Birth, {
  // ---- 판을 시작할 때 정해지는 것. slow: 열리는 빠르기, long: 시계, ease: 나오는 빠르기, drain: 정신력이 깎이는 빠르기, deg: 거부하는 정도
  rules(A, B) {
    const p = B.par || 0, T = B.twin || null, w = T ? T.wk === 35 ? 1 : 2 : 0, hd = T ? T.cp.filter(c => c !== 'none').length : 0; this.two = T; this.slow = [1, .8, 1.3][p] * [1, 1.3, .82][w]; this.long = [1, 1.22, .8][p] * [1, 1.75, 1.3][w] * (A.help ? .74 : 1); this.ease = [1, .86, 1.25][p] * [1, 1.35, .8][w] * (A.help ? 1.25 : 1); this.drain = [1, 1.3, .85][p]; this.deg = T ? 1.1 + hd * .3 + (w === 2 ? .2 : -.1) : 1; this.wx = null;
    Object.assign(this, { mate: A.mate || '', mface: A.face || null, storm: B.storm || '', med: 0, begN: 0, gave: 0, kept: 0, nope: 0, cup: 0, fc: 0, faint: null, away: 0, far: Math.round(rand(14, 26)), eta: Math.random() < .3 ? rand(44, 66) : rand(150, 270), pane: null }); this.km = this.far;
    if (w === 1) { const r = (B.comp === 'macro' ? 1.1 : .86) / (B.comp === 'macro' ? 1.3 : 1); this.S1 *= r; this.S = this.S1; } if (B.hard) this.will -= 10;
    if (B.induce && !B.second) Object.assign(this, { where: 'ward', dil: rand(2.8, 3.6), nc: 2, ready: 1, mins: 40, ph: .9 }); if (w) { this.sEnd = S_OUT + this.S * (this.breech ? 1.16 : 1.13); this.pc = (S_OUT + this.S * (this.breech ? .8 : .08) - this.s0) / (this.sEnd - this.s0); this.pb = (S_OUT + this.S * .08 - this.s0) / (this.sEnd - this.s0); }
  },
  begin(B) {                                             // 첫 안내. 말할 것이 있으면 참을 돌려준다
    if (B.second) { const c = B.comp, me = '의사 '; if (B.twin && B.twin.wk !== 35) this.p = this.pk = .1; say(me + (c === 'breech' ? '"둘째는 엉덩이가 아래에 있어요. 다리부터 받을게요!"' : c === 'macro' ? '"둘째가 더 커요. 이번에는 길게 밀어야 해요!"' : '"둘째도 머리가 아래에 있어요. 한 번만 더 힘내요!"'), 4); return 1; }
    if (this.storm) { say('119와 통화하며 구급차를 기다립니다. 점이 가운데 줄에 닿을 때 호흡하세요', 5); return 1; } if (B.induce) { say('진통을 부르는 약이 들어갑니다. 아기가 작아 빨리 열립니다', 4.6); return 1; } return 0;
  },
  hold2() { return this.help || this.storm && !!this.mate; },
  aids() { return this.storm && !this.med ? HAID : G.alt && !this.help ? [...AID, { k: 'ask', n: '수술 요청', s: this.mate ? '남편도 들음' : '지금 바꿈' }] : AID; },
  worse() {                                              // 우량아, 역아, 쌍둥이인데 강요받으면 말도 저항도 더 심하다
    if (!this.made) return null; const B = G.P.birth, W = WORSE[B.comp]; if (!this.two) return W || null; if (this.wx) return this.wx; const n = this.two.cp.filter(c => c !== 'none').length, T = TWINSAY['n' + n], L = B.second ? TWINSAY.last : T, mix = k => [...L[k], ...(W ? W[k] : [])];
    return this.wx = { ask: W && n < 2 ? T.ask.map((a, i) => i === 1 ? W.ask[1] : a) : T.ask, back: mix('back'), near: mix('near'), long: mix('long'), say: mix('say'), out: L.out || (W ? W.out : '……하나 나왔어요? 아직 하나 더 있잖아요…'), again: W ? W.again : { back: TALK.hate.back, near: TALK.hate.near, long: TALK.hate.long, out: TALK.hate.out } };
  },
  // ---- 수술을 요청하면: 남편이 계속하자고 부탁할 수 있다. 마지막에 정하는 것은 언제나 나다
  async request() {
    if (G.modal || this.busy() || this.faint || this.where !== 'ward') return; sfx('click'); const i = await ask({ title: '수술을 요청할까요?', art: this.face2(), scale: 2, text: ['"더는 못 하겠어요. 수술해 주세요."', '분만실로 들어가기 전까지는 언제든 말할 수 있습니다.'], choices: [{ t: '수술해 달라고 한다', sub: this.mate ? `${this.mate}에게도 말해야 함` : '바로 수술실로 옮김' }, { t: '조금 더 버텨 본다', cls: 'go' }] }); if (G.scene === this && !i) this.cutOr();
  },
  cutOr() { if (this.mate && this.begN < 3 && Math.random() < [.8, .55, .35][this.begN]) return this.beg(); this.surgery(0); },
  async beg() {
    const n = this.begN++; sfx('bad'); const i = await ask({ title: `${J(this.mate, '이', '가')} 부탁합니다`, art: this.mface || this.face2(), scale: this.mface ? 3 : 2, text: [this.two && !n ? '"둘 다 네가 직접 만나게 해 주고 싶어. 조금만 더 해 보면 안 될까?"' : BEG[n], n ? '손을 잡고 있지만, 아픈 것은 나입니다.' : '잡은 손이 떨립니다. 하지만 아픈 것은 나입니다.'], choices: [{ t: '"아니. 지금 수술할래."', sub: '내 몸의 일은 내가 정함' }, { t: '"…조금만 더 해 볼게."', sub: '정신력이 9 줄어듦' }] }); if (G.scene !== this) return; if (i) { this.gave++; this.heart(-9); say('"고마워. 조금만 더 힘내자." 대답할 힘도 없었습니다', 3); } else { this.kept++; this.surgery(0); }
  },
  turnDown(no) { if (this.help && no) this.nope++; },
  tale() { return { gave: this.gave, kept: this.kept, nope: this.nope, fought: this.fought, fc: this.fc, home: this.storm ? 1 : 0 }; },
  // ---- 폭설과 폭우: 구급차가 올 때까지 집에서 버틴다
  lie() { if (!this.ready || this.busy() || this.where !== 'home') return; sfx('good'); this.mins += 10; this.cutTo('이부자리를 깔고 누웠습니다', () => { this.where = 'ward'; this.dil = this.d0; this.known = Math.floor(this.dil); this.ph = Math.floor(this.ph) + 1.02; this.spike = 0; this.lock = 0; this.inset = 0; this.pads(); say(`119 "${STORMS[this.storm].b}. 제 말만 따라오세요."`, 3.6); }, 2); },
  bedside() {
    this.exam = 3; const n = Math.floor(this.dil); if (n > this.known) { this.known = n; this.dirty = 1; } if (this.dil < 9.95) { if (this.toldN !== this.nc && this.nc % 3 === 0) { this.toldN = this.nc; say(`119 "${pick(SAY119)}"`, 2.8); } return; }
    this.dil = this.known = 10; this.dirty = 1; say('119 "힘이 저절로 들어가죠? 이제 밀어도 돼요. 진통이 올 때만이에요."', 4); this.cutTo('이제 나올 때가 됐습니다', () => { this.where = 'room'; this.mode = 'push'; this.ph = Math.floor(this.ph) + 1.12; this.c = 0; this.spike = 0; this.lock = 0; this.B = 14; this.jd = {}; $('g-b').querySelector('span').textContent = '산도 통증'; this.pads(); this.dirty = 1; }, 1.8);
  },
  stormRun(dt) {
    const W = this.where, con = this.c > .2; this.away += dt; if (this.med) return; this.km = Math.max(1, Math.ceil(this.far * (1 - this.away / this.eta))); if (W !== 'home') { this.mst = clamp(this.mst - (con ? .85 : W === 'room' ? .6 : .5) * dt, 0, 100); this.heart(-(con ? .55 : .2) * dt); }
    if (this.away >= this.eta && !con && W !== 'home') return this.arrive(); if (this.mst <= 2 && this.will <= 4) this.swoon();
  },
  arrive() {
    sfx('win'); if (this.where === 'room') { this.med = 1; this.mst = Math.min(100, this.mst + 25); this.heart(28); this.spent = this.zero = 0; say('문이 벌컥 열립니다. 구급대원 "늦어서 죄송합니다! 이제 저희가 할게요."', 4); return; }
    this.cutTo('구급차가 도착했습니다. 병원으로 갑니다', () => { this.storm = G.P.birth.storm = ''; this.moved0 = 1; $('route').innerHTML = STEPS.map(n => `<li><i><s></s></i>${n}</li>`).join(''); this.exam = 0; this.known = 0; this.wt = 0; this.mst = Math.min(100, this.mst + 22); this.heart(24); this.spent = this.zero = 0; this.ph = Math.floor(this.ph) + 1.02; this.pads(); say('진통실에 누웠습니다. 따뜻한 불빛에 눈물이 났습니다', 4); }, 2.6);
  },
  // ---- 체력과 정신력이 모두 바닥나면 정신을 잃어 간다. 시간 안에 숨을 쉬면 돌아온다
  swoon() { this.faint = { t: 0, n: 0, last: -1, need: (this.mate ? 8 : 10) + this.fc * 4, T: 7, end: 0 }; this.lock = 0; sfx('bad'); this.label(); say('눈앞이 하얘집니다. 단추를 눌러 숨을 쉬세요!', 6); },
  gasp() {
    const f = this.faint; if (f.end || f.t - f.last < .1) return; f.last = f.t; f.n++; sfx('breath'); if (f.n < f.need) return; this.faint = null; this.fc++; this.mst = Math.max(30, this.mst); this.will = Math.max(34, this.will); this.spent = this.zero = 0; this.c = 0; this.ph = Math.floor(this.ph) + 1.02; sfx('good'); this.label(); say(this.mate ? `"눈 떠! 나 여기 있어!" ${this.mate}의 목소리에 겨우 눈을 떴습니다` : '수화기 속 목소리가 내 이름을 부릅니다. 겨우 눈을 떴습니다', 3.6);
  },
  faintRun(dt) { const f = this.faint; f.t += dt; this.t += dt * .4; if (!f.end && f.t > f.T) { f.end = f.t; say('', 0); this.label(); } if (f.end && f.t - f.end > 1.8 && !this.gone) { this.gone = 1; G.alt.done({ dead: 1, mins: this.mins }); } },
  dusk() { const f = this.faint; if (!f) return; cx.save(); cx.globalAlpha = f.end ? Math.min(1, .7 + (f.t - f.end) * .3) : Math.round(clamp(.25 + f.t / f.T * .55 - f.n / f.need * .3, .1, .85) * 20) / 20; R(0, 0, V.w, V.h, '#0b0a12'); cx.restore(); if (f.end) return; const w = Math.min(150, V.w - 60), x = Math.round((V.w - w) / 2), y = Math.round(slim() ? hudEnd() + 88 : V.h * .42); ptext('정신을 잃어 갑니다', V.w / 2, y - 8, '#fff4dc', { align: 'center' }); R(x - 2, y - 2, w + 4, 12, '#fff4dc'); R(x - 1, y - 1, w + 2, 10, '#1b1420'); R(x, y, Math.round(w * f.n / f.need), 8, '#8fd0ff'); R(x, y + 14, Math.round(w * clamp(1 - f.t / f.T, 0, 1)), 2, '#ff8a6a'); },
  // ---- 그림: 밤의 우리 집
  nightWall(y) {
    const key = 'n' + this.storm + V.w + '|' + V.h + '|' + y, X = V.w < 330 ? V.w - 74 : Math.round(V.w * .5 - 14), Y = y - 66; this.pane = [X, Y, 86, 72]; if (this.rooms[key]) return this.rooms[key]; const c = document.createElement('canvas'); c.width = V.w + 20; c.height = V.h; const k = c.getContext('2d'), w = c.width, r = (a, b, ww, h, col) => R(a, b, ww, h, col, k);
    r(0, 0, w, V.h, '#8d7a72'); for (let i = 0; i < w; i += 16) { r(i, 0, 7, y + 96, '#867268'); for (let j = y % 22 - 22; j < y + 92; j += 22) r(i + 11, j + 4, 2, 2, '#7a645c'); } r(0, y + 92, w, 4, '#6f5142'); r(0, y + 96, w, V.h, '#6b4a3c'); for (let i = 0; i < w; i += 34) { r(i + 3, y + 102, 28, 46, '#5d3f33'); r(i + 5, y + 104, 24, 42, '#735142'); } r(0, y + 164, w, V.h, '#4f382f'); r(0, y + 164, w, 2, '#3a2922'); for (let i = 0; i < w; i += 40) r(i, y + 174, 26, 2, '#5d4338');
    r(X - 7, Y - 7, 100, 90, '#4a3028'); r(X - 5, Y - 5, 96, 82, '#cdbfa6'); r(X - 8, Y + 75, 102, 5, '#cdbfa6'); r(X - 8, Y + 80, 102, 2, '#4a3028'); for (const e of [0, 1]) for (let i = 0; i < 16; i++) r(e ? X + 80 + i : X - 10 + i, Y - 12, 1, 100 - (e ? i : 15 - i) * .4, ['#8a4038', '#a5554a', '#b56a5a', '#a5554a'][(i / 2 | 0) % 4]); r(X - 16, Y - 16, 118, 4, '#4a3028');
    const lx = Math.max(16, X - 70); for (let j = -46; j < 60; j += 2) { const q = Math.sqrt(1 - (j / 60) ** 2) * 52 | 0; k.fillStyle = 'rgba(255,214,140,.1)'; k.fillRect(lx - q, y + 48 + j, q * 2, 2); } r(lx - 1, y + 52, 3, 46, '#4a3028'); for (let i = 0; i < 20; i++) r(lx - 7 - i * .4, y + 32 + i, 15 + i * .8, 1, i < 2 ? '#fff0c0' : i > 17 ? '#d99a3a' : '#ffd67e'); r(lx - 22, y + 97, 46, 4, '#8d5d3c'); r(lx - 20, y + 101, 42, 30, '#5d3b2a'); r(lx + 8, y + 88, 8, 9, '#cfe6f2'); r(lx + 9, y + 90, 6, 7, '#8ec3dd');
    return this.rooms[key] = c;
  },
  homeNight(L) { const s = Object.assign({}, WIN), ox = L.narrow ? L.x + 42 : L.x + 132; this.pane = [ox + s.x, V.h + 30 + s.y, s.w, s.h]; cx.save(); cx.globalAlpha = .42; R(0, 0, V.w, V.h, '#241a34'); cx.restore(); this.stormPane(); },
  stormPane() {
    const [X, Y, w, h] = this.pane || []; if (!w) return; const snow = this.storm === 'snow', T = this.t, fl = !snow && T % 7 < .12 && !calmMotion; cx.save(); cx.beginPath(); cx.rect(X, Y, w, h); cx.clip(); for (let j = 0; j < h; j += 4) R(X, Y + j, w, 4, fl ? '#8fa0c8' : snow ? ['#2b3357', '#333d63', '#3d4870', '#4a567f'][j * 4 / h | 0] : ['#171d33', '#1c2440', '#232d4b', '#2b3656'][j * 4 / h | 0]);
    for (let i = 0; i < w; i += 12) { const b = 14 + hash(i, 21) * 20 | 0; R(X + i, Y + h - b, 12, b, snow ? '#27304f' : '#141a2c'); if (snow) R(X + i, Y + h - b, 12, 3, '#e8eefb'); if (hash(i, 5) > .5) R(X + i + 4, Y + h - b + 6, 3, 3, '#ffd67e'); } if (snow) R(X, Y + h - 9, w, 9, '#dfe7f6'); else R(X, Y + h - 7, w, 7, '#3a4a6e');
    if (snow) for (let i = 0; i < 46; i++) { const v = .22 + hash(i, 1) * .3, u = (T * v + hash(i, 2)) % 1, x = X + ((hash(i, 3) * w + u * 46 + Math.sin(T * 2 + i) * 3) % w); R(x, Y + u * h, i % 3 ? 1 : 2, i % 3 ? 1 : 2, '#ffffff'); } else for (let i = 0; i < 40; i++) { const u = (T * (1.6 + hash(i, 1)) + hash(i, 2)) % 1, x = X + hash(i, 3) * (w + 20) - u * 14; for (let j = 0; j < 6; j++) R(x - j * .3, Y + u * h + j, 1, 1, '#9db4dc'); } cx.restore(); R(X + (w >> 1) - 2, Y, 4, h, '#cdbfa6'); R(X, Y + (h >> 1) - 1, w, 3, '#cdbfa6');
  },
  homeBed(x, y) {                                        // 집의 이부자리
    const l = -30, w = 570; R(x + l, y + 149, w, 3, '#3a2622'); R(x + l, y + 150, w, 24, '#f2e4cc'); R(x + l, y + 150, w, 3, '#fff6e4'); for (let i = l; i < w + l; i += 17) { const h = 12 + (hash(i, 3) * 10 | 0); R(x + i, y + 155, 1, h, '#dcc7a6'); R(x + i + 1, y + 155, 2, h - 3, '#e8d6b8'); } R(x + l, y + 168, w, 8, '#b8605a'); R(x + l, y + 168, w, 2, '#d58074'); for (let i = l + 6; i < w + l; i += 22) { R(x + i, y + 171, 3, 3, '#f0c59a'); } R(x + l, y + 176, w, 3, '#3a2622'); R(x + l, y + 179, w, 10, '#7d5237'); R(x + l, y + 179, w, 2, '#a5734b'); for (let i = l + 30; i < w + l; i += 130) { R(x + i, y + 189, 9, 60, '#3a2622'); R(x + i + 1, y + 189, 7, 60, '#7d5237'); }
  },
  bareHand(x, y) {                                       // 곁에 있는 사람이 맨손으로 받는다. 혼자면 수건만 있다
    if (!this.mate && !this.med) return; const c = this.palmB ||= (() => { const c = document.createElement('canvas'); c.width = 170; c.height = 160; const s = softRamp(['#8f4a36', '#c98062', '#eab08e', '#fbd3b2', '#ffe9d2']), t = softRamp(['#3a4664', '#546388', '#7485ac', '#9fb0d0']), P = [{ a: [158, 146], b: [56, 46], ra: 14, rb: 9.5, z: 0, m: t, g: 1 }, { a: [55, 45], b: [40, 33], ra: 7.5, rb: 9, z: 2, m: s, g: 2 }]; for (let i = 0; i < 4; i++) P.push({ a: [39 - i * 2, 27 + i * 4.5], b: [22 - i * 1.4, 18 + i * 5.4], ra: 3.2, rb: 2.5, z: 5, m: s, g: 3 + i, gap: .4 }); P.push({ a: [44, 26], b: [38, 13], ra: 3.4, rb: 2.6, z: 7, m: s, g: 9 }); blobs(c.getContext('2d'), 170, 160, P); return c; })(); const h = clamp(Math.round(this.bedY - y + 24), 1, 160); cx.drawImage(c, 0, 0, 170, h, Math.round(x - 34), Math.round(y - 24), 170, h);
  }
});
