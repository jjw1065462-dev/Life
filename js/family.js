// 가족: 랜덤으로 정해지는 형편, 다달이 들어오는 돈, 살림 사기, 아빠. 금액의 단위는 만원
const FAM = {
  poor: { n: '넉넉하지 않은 집', s: '가난함', p: .3, inc: 200, money: 2000, t: '모아 둔 돈이 많지 않습니다. 꼭 필요한 것부터 골라야 합니다.' },
  mid: { n: '평범한 집', s: '평범함', p: .5, inc: 400, money: 12000, t: '모아 둔 돈이 조금 있습니다. 좋은 물건을 몇 가지 살 수 있습니다.' },
  rich: { n: '유복한 집', s: '유복함', p: .2, inc: 1000, money: 40000, t: '모아 둔 돈이 넉넉합니다. 웬만한 것은 바로 살 수 있습니다.' }
};
const BOOST = [1, 1.3, 1.6], ATHOME = [.6, .8, 1];      // 등급별 효과, 유치원에 들어간 뒤 집 장난감이 가르치는 정도
const BUY = {
  bed: { n: '침대', g: ['나무 침대', '서랍 침대', '커튼 침대'], c: [0, 600, 3500], e: '낮잠의 회복' },
  shelf: { n: '책장', g: ['작은 책장', '그림책 책장', '큰 서재'], c: [0, 300, 1800], e: '책으로 배우는 양' },
  song: { n: '악기', g: ['장난감 건반', '전자 건반', '피아노'], c: [0, 800, 4500], e: '노래로 배우는 양' },
  block: { n: '블록', g: ['블록 상자', '블록 선반', '블록 성'], c: [0, 300, 1800], e: '블록으로 배우는 양' },
  draw: { n: '그림 도구', g: ['그림 책상', '색칠 책상', '화가 이젤'], c: [0, 300, 1800], e: '그림으로 배우는 양' },
  table: { n: '부엌', g: ['작은 부엌', '새 부엌', '고급 부엌'], c: [0, 1200, 7000], e: '밥의 회복' },
  wash: { n: '화장실', g: ['낡은 세면대', '새 세면대', '고급 세면대'], c: [0, 700, 4000], e: '손 씻기의 면역력' }
};
const won = n => { const e = Math.floor(n / 10000), r = n % 10000; return e ? `${e}억${r ? ` ${r}만` : ''}원` : r ? `${r}만원` : '0원'; },   // 12000 → 1억 2000만원
  grade = k => (G.P.fam && G.P.fam.own[k]) || 1;
function newFam(k) { if (!k) { let r = Math.random(); for (k in FAM) if ((r -= FAM[k].p) < 0) break; } return { k, money: FAM[k].money, own: Object.fromEntries(Object.keys(BUY).map(q => [q, 1])) }; }
// 좋은 살림은 좋은 효과를 키운다. 드는 체력은 그대로
function better(k, A) { if (!BUY[k]) return A; const b = BOOST[grade(k) - 1]; if (b === 1) return A; return { ...A, sk: A.sk && Object.fromEntries(Object.entries(A.sk).map(([q, v]) => [q, v * b])), hp: A.hp > 0 ? A.hp * b : A.hp, st: A.st < 0 ? A.st * b : A.st, im: A.im && A.im * b }; }
// 아빠와 하는 일: 퇴근하면 안기기, 그다음부터는 비행기 놀이와 그림책을 번갈아
const DADDO = {
  up: { n: '아빠와 비행기 놀이', t: 3.2, hp: -2, st: -13, sk: { move: 1.2, create: 1.5 }, pose: 'sing', mood: 'happy', cd: 14, beat: 1, by: 'up', far: 29 },
  read: { n: '아빠와 그림책 읽기', t: 3.4, hp: -2, st: -11, sk: { think: 1.3, lang: 1.4 }, pose: 'sit', mood: 'happy', cd: 14, beat: 1, bit: 'book', by: 'read', far: 42, face: 1 },
  squat: { n: '아빠 품에 안기기', t: 1.8, st: -10, pose: 'wave', mood: 'happy', by: 'squat', far: 21, face: 1 }
};
Object.defineProperty(TACT, 'dad', { enumerable: true, configurable: true, get() { const d = Toddler.dad || {}; return DADDO[d.hug > 0 ? 'squat' : d.next || 'up']; } });
const DADSPOT = [283, 411, 516, 614, 722], DADHI = ['"아빠 왔다! 우리 아가 잘 놀았어?"', '"다녀왔습니다. 오늘은 뭐 하고 놀았어?"', '"아빠 보고 싶었지? 이리 와."', '"회사에서 하루 종일 우리 아가 생각만 했어."'];

Object.assign(Toddler, {
  hkey(s) { return 'h' + G.P.sex + Object.values(G.P.fam.own).join('') + s; },
  // ---- 돈: 그림 오른쪽 위에 늘 보이고, 누르면 살림을 산다
  cashOn() {
    let b = $('cash'); if (!b) { b = document.createElement('button'); b.id = 'cash'; b.innerHTML = '<b></b><small>살림 사기</small><i></i>'; $('stage').append(b); b.onclick = () => { audioOn(); if (!G.modal && !this.busy && this.down <= 0) this.shop(); }; } this.shown = null; this.cashPaint(); this.cashPlace();
  },
  cashOff() { const b = $('cash'); if (b) b.remove(); },
  cashPlace() { const b = $('cash'); if (!b) return; const h = $('hud'), w = $('stage').clientWidth; b.style.top = (G.land || h.offsetLeft + h.offsetWidth < w - b.offsetWidth - 24 ? 12 : h.offsetTop + h.offsetHeight + 14) + 'px'; },
  cashPaint() { const b = $('cash'), m = G.P.fam.money; if (b && this.shown !== m) { this.shown = m; b.firstChild.textContent = won(m); b.setAttribute('aria-label', `가족의 돈 ${won(m)}. 살림 사기`); } },
  payday(p0, D) { const n = Math.floor(D * 12 / 365 + 1e-6) - Math.floor(p0 * 12 / 365 + 1e-6); if (n < 1) return; const f = G.P.fam, v = FAM[f.k].inc * n, i = $('cash') && $('cash').lastChild; f.money += v; this.cashPaint(); if (i) { i.textContent = '+' + won(v); i.className = ''; void i.offsetWidth; i.className = 'pop'; } },
  famArt() { const P = G.P, c = document.createElement('canvas'); c.width = 132; c.height = 118; const k = c.getContext('2d'); k.drawImage(homeArt(P.sex, seasonAt(DUE + 365 + this.day), P.fam.own), -384, -(GR - 110)); drawKid(38, 112, { who: 'dad', pose: 'stand', dir: 1, mood: 'happy' }, k); drawKid(98, 112, { who: 'mom', pose: 'stand', dir: -1, mood: 'calm' }, k); drawKid(68, 114, { who: P.sex, u: this.grow(), pose: 'wave', dir: 1, mood: 'happy' }, k); return c; },
  async meetFam() {
    const f = G.P.fam, F = FAM[f.k]; this.busy = 1; await ask({ title: `우리 집은 ${F.n}입니다`, art: this.famArt(), scale: 2, text: ['아빠는 회사에 다니고, 엄마는 집에서 아이를 돌봅니다.', `가진 돈은 ${won(f.money)}, 아빠가 매달 ${won(F.inc)}을 벌어 옵니다.`, F.t + ' 더 좋은 살림을 들이면 더 많이 배우고 더 잘 쉽니다.'] }); if (G.scene !== this) return; f.seen = 1; this.busy = 0; save();
  },
  // ---- 살림 사기
  async shop() {
    const f = G.P.fam, got = []; let note = ''; G.keys = {}; this.v = 0; sfx('click'); this.busy = 1; const L = Object.keys(BUY).filter(k => KBIG || k !== 'desk');
    for (;;) {
      const i = await ask({ title: '우리 집 살림', text: note || `가진 돈 ${won(f.money)}, 매달 ${won(FAM[f.k].inc)}`, choices: [...L.map(k => { const B = BUY[k], g = grade(k); return { t: B.n, sub: g === 3 ? `${B.g[2]}\n가장 좋음` : `${B.g[g - 1]}\n바꾸기 ${won(B.c[g])}부터`, cls: 'ware' + (g < 3 && f.money >= B.c[g] ? '' : ' dim') }; }), { t: '닫기', cls: 'go' }], onOpen: () => this.wares(L.map(k => [k, grade(k)])) }); if (G.scene !== this) return; if (i >= L.length) break;
      const k = L[i], B = BUY[k], g = grade(k), O = [2, 3].filter(q => q > g); if (!O.length) { note = `${J(B.g[2], '은', '는')} 이미 가장 좋은 물건입니다.`; continue; }
      const j = await ask({ title: B.n, text: [`지금은 ${B.g[g - 1]}입니다${g > 1 ? ` (${B.e} +${Math.round((BOOST[g - 1] - 1) * 100)}%)` : ''}.`, `가진 돈 ${won(f.money)}`], choices: [...O.map(q => ({ t: B.g[q - 1], sub: `${won(B.c[q - 1])}\n${B.e} +${Math.round((BOOST[q - 1] - 1) * 100)}%${f.money < B.c[q - 1] ? `\n${won(B.c[q - 1] - f.money)} 모자람` : ''}`, cls: 'ware' + (f.money < B.c[q - 1] ? ' dim' : '') })), { t: '뒤로', cls: 'go' }], onOpen: () => this.wares(O.map(q => [k, q])) }); if (G.scene !== this) return; note = ''; if (j >= O.length) continue;
      const q = O[j], c = B.c[q - 1]; if (f.money < c) { note = `${J(B.g[q - 1], '을', '를')} 사기에는 ${J(won(c - f.money), '이', '가')} 모자랍니다.`; sfx('bad'); continue; } f.money -= c; f.own[k] = q; got.push(k); sfx('level'); note = `${J(B.g[q - 1], '을', '를')} 들여놓았습니다. 남은 돈 ${won(f.money)}`; for (const h in this.bg) if (h[0] === 'h') delete this.bg[h]; this.cashPaint(); save();
    }
    this.busy = 0; if (got.length) { this.mood = 3; vit('stress', -3 * Math.min(3, got.length)); for (const k of got) for (let n = 0; n < 8; n++) this.bits.push({ k: 'spark', x: this.ACT[k].x + rand(-26, 26), y: -rand(16, 70), vy: -8, t: -n * .08, l: 1.1 }); const B = BUY[got[got.length - 1]]; say(got.length > 1 ? `새 살림 ${got.length}가지가 들어왔습니다. 이제 더 많이 배우고 더 잘 쉽니다` : `${J(B.g[grade(got[0]) - 1], '이', '가')} 들어왔습니다. ${B.e} ${Math.round((BOOST[grade(got[0]) - 1] - 1) * 100)}% 늘었습니다`, 3.4); }
  },
  wares(L) { const b = $('box'), C = b.querySelector('.ch'), few = L.length < 3, flat = $('game').classList.contains('flat'), h = few ? Math.max(...L.map(([k, g]) => WAREH[k][g - 1])) : undefined; C.classList.add('shop'); C.classList.toggle('few', few); L.forEach(([k, g], i) => $('ans-' + i).prepend(furnArt(k, g, G.P.sex === 'm', few ? flat ? 1.8 : 1 : flat ? 2.7 : 1.9, h))); },
  // ---- 아빠: 일하러 나갔다가 퇴근해서 놀아 준다
  dadIn() { return this.dad.st === 'home'; },
  dadMove(dt) {
    const d = this.dad, A = this.do && this.do.k === 'dad' && this.do.A; if (d.st === 'away') { if ((d.t -= dt) < 0) { d.st = 'come'; d.x = this.DR + 170; d.tx = pick([411, 516, 614]); } return; } if (A) { d.v = 0; d.did = A.by; return; }
    if (d.did) { if (d.did === 'squat') { d.hug = 0; this.hearts(6, d.x); this.cd.dad = 0; } else d.next = d.did === 'up' ? 'read' : 'up'; d.did = null; }
    const inside = this.x < this.DR; if (d.hail > 0) { d.hail -= dt; d.v = 0; if (d.st === 'come' && d.hail <= 0) d.tx = clamp(this.x + (d.x > this.x ? 56 : -56), 90, this.DR - 40); return; } if (d.hug > 0) { d.hug -= dt; d.v = 0; if (Math.abs(this.x - d.x) > 3) d.dir = this.x > d.x ? 1 : -1; if (!inside) d.hug = 0; return; }
    const out = d.st === 'home' && this.x > this.DR - 40 && this.x < this.GT - 30; if (d.st === 'home') { if ((d.t -= dt) < 0 && !out && !this.do) { d.st = 'go'; d.tx = this.DR + 170; if (inside) { d.hail = 1.3; d.dir = this.x > d.x ? 1 : -1; if (capTimer <= 0) say('"아빠 회사 다녀올게. 이따 또 놀자!"', 2.4); } } else if (out) d.tx = clamp(this.x + 46 * (this.x > d.x ? -1 : 1), this.DR + 20, this.GT - 40); else if (d.x > this.DR) d.tx = 614; }
    if (d.hail > 0) return; const e = d.tx - d.x; if (Math.abs(e) > (out ? 12 : 2)) { const sp = out ? Math.max(40, Math.abs(e)) : d.st === 'home' && d.x < this.DR ? 26 : 46; d.v = Math.sign(e) * Math.min(sp, Math.abs(e) / dt); d.x += d.v * dt; d.dir = Math.sign(e); d.ph += Math.abs(d.v) * dt / 54; } else { d.v = 0; if (d.st === 'come') { d.st = 'home'; d.t = rand(20, 26); d.wait = 3; d.dir = this.x > d.x ? 1 : -1; if (inside) { d.hug = 9; this.cd.dad = 0; if (!this.told.hug) { this.told.hug = 1; if (capTimer <= 0) say('아빠가 팔을 벌리고 기다립니다. 다가가서 안겨 보세요', 3.2); } } } else if (d.st === 'go') { d.st = 'away'; d.t = rand(7, 11); } else if ((d.wait -= dt) < 0) { d.wait = rand(4, 8); d.tx = pick(DADSPOT); } else if (Math.abs(this.x - d.x) < 60) d.dir = this.x > d.x ? 1 : -1; }
    if (d.st === 'come' && !d.hi && d.x < this.DR - 14) { d.hi = 1; if (inside) { d.hail = 1.5; d.v = 0; if (capTimer <= 0) say(pick(DADHI), 3); } } if (d.st === 'go') d.hi = 0;
  },
  dadLift() { const d = this.dad, L = this.limit(), A = this.ACT.dad, z = A.far; let s = this.x > d.x ? 1 : -1; if (d.x + s * z > L) s = -1; if (d.x + s * z < 48) s = 1; d.dir = s; d.v = 0; this.x = d.x + s * z; this.dir = A.face ? -s : s; },
  dadDraw(sx, Y, T) { const d = this.dad; if (d.st === 'away' || sx(d.x) < -60 || sx(d.x) > V.w + 60) return; const a = this.do && this.do.k === 'dad' && this.do.A.by; drawKid(sx(d.x), Y, { who: 'dad', pose: a || (d.hail > 0 ? 'wave' : d.hug > 0 ? 'squat' : d.v ? 'walk' : 'stand'), ph: a ? T * .8 : d.v ? d.ph : 0, dir: d.dir, mood: a || (!d.v && Math.abs(this.x - d.x) < 60) ? 'happy' : 'calm', blink: T % 4.7 < .13, bag: d.st !== 'home' }); }
});

// ---- 프로필: 고퀄 도트와 키, 몸무게, 또래 평균. 그림은 art/tools/profile_bake.py 가 만든다
const PROFH = { m: [148, 162, 177, 194, 212], f: [144, 158, 172, 189, 206] };   // 나이 다섯 단계의 그림 키(도트)
Object.assign(Toddler, {
  meOn() { let b = $('me'); if (!b) { b = document.createElement('button'); b.id = 'me'; b.setAttribute('aria-label', '프로필 보기'); $('stage').append(b); b.onclick = () => { audioOn(); if (!G.modal && !this.busy) this.profile(); }; } const c = document.createElement('canvas'); c.width = 34; c.height = 28; const k = c.getContext('2d'); R(0, 0, 34, 28, '#cfe0ee', k); const u = KBIG ? KU : 1; drawKid(16, 2 - kidPose(G.P.sex, { u }).top, { who: G.P.sex, u, dir: 1, mood: 'calm' }, k); const s = document.createElement('small'); s.textContent = '프로필'; b.replaceChildren(c, s); },
  meOff() { const b = $('me'); if (b) b.remove(); },
  mean(T) { const y = clamp(this.day / 365, 0, 5), i = Math.min(4, Math.floor(y)), L = T[G.P.sex]; return lerp(L[i], L[i + 1], y - i); },
  profArt() {                                            // 키 재는 벽 앞에 선 모습. 눈금은 지금 키에 맞춘다
    const P = G.P, i = Math.round(this.grow() * 4), h = PROFH[P.sex][i], cm = this.height(), z = h / cm, F = 236, c = document.createElement('canvas'); c.width = 166; c.height = 248; const k = c.getContext('2d'); R(0, 0, 166, 248, '#c3d3e6', k); for (let v = 10; v * z < F; v += 10) { const y = Math.round(F - v * z); R(0, y, 166, 1, '#aebfd8', k); R(0, y, 7, 1, '#5b6b8c', k); R(0, Math.round(F - (v - 5) * z), 4, 1, '#5b6b8c', k); ptext(String(v), 9, y + 4, '#5b6b8c', { k, line: null }); }
    R(0, F, 166, 12, '#8c9abd', k); R(0, F, 166, 1, '#a9b6d4', k); for (let y = -5; y <= 5; y++) { const w = Math.round(50 * Math.sqrt(1 - y * y / 30)); R(98 - w, F + 4 + y, w * 2, 1, '#74829f', k); }
    const a = Math.round(F - this.mean(TCM) * z); for (let x = 30; x < 166; x += 6) R(x, a, 3, 1, '#e0475a', k); k.drawImage(IMG['prof-' + P.sex], i * 124, 0, 124, 222, P.sex === 'm' ? 38 : 46, F + 4 - 222, 124, 222); ptext('또래 평균', 164, a < 16 ? a + 14 : a - 4, '#e0475a', { k, align: 'right', line: '#f3f7fc' }); return c;
  },
  async profile() {
    const P = G.P, cm = this.height(), kg = this.weight(), ac = this.mean(TCM), ak = this.mean(TKG), best = ['create', 'think', 'lang'].sort((a, b) => P[b] - P[a])[0], row = (n, v) => `<li><span>${n}</span><b>${v}</b></li>`, dif = (v, a, t, hi, lo) => v > a * (1 + t) ? hi : v < a * (1 - t) ? lo : 0, h = dif(cm, ac, .025, '크', '작'), w = dif(kg, ak, .06, '무거운', '가벼운'), pal = P.done.kinder && this.fr.reduce((a, b) => (P.friends[a.id] || { c: 0 }).c >= (P.friends[b.id] || { c: 0 }).c ? a : b); this.busy = 1; this.v = 0; G.keys = {}; sfx('click');
    await ask({ title: `만 ${this.age()} ${P.sex === 'm' ? '남자아이' : '여자아이'}`, art: this.profArt(), scale: !$('game').classList.contains('flat') && innerHeight / UI >= 780 ? 1.5 : 1, html: `<table class="cmp"><tr><td></td><th>나</th><th>또래 평균</th></tr><tr><td>키</td><td><b>${cm.toFixed(1)}cm</b></td><td>${ac.toFixed(1)}cm</td></tr><tr><td>몸무게</td><td><b>${kg.toFixed(1)}kg</b></td><td>${ak.toFixed(1)}kg</td></tr></table><p>${h ? `또래보다 ${h}${w ? `고 ${w} 편입니다.` : '고, 몸무게는 비슷합니다.'}` : w ? `키는 또래와 비슷하고, 몸은 ${w} 편입니다.` : '키와 몸무게가 또래와 비슷합니다.'}</p><ul class="sum">` + row('걸음', GAIT[gait()][0]) + row('잘하는 것', LABEL[best]) + (pal && (P.friends[pal.id] || { c: 0 }).c >= 1 ? row('친한 친구', FRIENDS[pal.id].n) : '') + (P.love ? row('첫사랑', P.love.n) : '') + row('우리 집', FAM[P.fam.k].s) + row('가족의 돈', won(P.fam.money)).replace('<li', '<li class="wide"') + '</ul>', choices: [{ t: '닫기', cls: 'go' }] }); if (G.scene === this) this.busy = 0;
  }
});
