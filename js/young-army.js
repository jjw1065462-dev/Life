// 청년 2단계: 청년 장면 쪽의 병역. 신체검사, 입대 시기, 가는 곳 고르기, 사회복무, 복학, 졸업한 뒤의 병역
// P.mil: g 신체검사 등급, go 입대하는 달(0 정하지 않음, -1 졸업한 뒤), defer 미룸, soc 사회복무 중, done 마침, back 막 돌아옴, ret 복학하는 달. 나머지는 s-army.js
const ylen = n => n < 24 ? `${n}달` : `${Math.floor(n / 12)}년${n % 12 ? ` ${n % 12}개월` : ''}`, ASOCLEN = 21;
YWORK.soc = { n: '사회복무요원', pay: 100, tire: -4, x: '', mind: 1.5, sk: { lang: 5, think: 2 }, ok: () => false };
{ const Y0 = { turn: Young.turn, yearTurn: Young.yearTurn, apps: Young.apps, app: Young.app, jobBox: Young.jobBox, apply: Young.apply, plook: Young.plook };
Object.assign(Young, {
  svc() { return G.P.mil ||= {}; }, served() { const M = this.svc(); return !!(M.done || M.on || M.soc); }, fitAvg() { return (G.P.power + G.P.move) / 2; }, bmi() { return this.weight() / (G.P.cm / 100) ** 2; },
  plook(id) { return YPAL[id] && YPAL[id].mil ? TEENLOOK[id + 'c'] ? id + 'c' : id : Y0.plook.call(this, id); },
  apps() { const M = this.svc(), L = Y0.apps.call(this), P = G.P; if (P.sex === 'f' && (this.uni() || M.done)) return L; const s = M.soc ? `${Math.max(0, ASOCLEN - (P.tm - M.at))}달 남음` : M.done ? '마침' : M.go > 0 ? `${ycal(M.go)}월 입대` : ''; L.splice(L.findIndex(a => a[1] === 'house') + 1, 0, [P.sex === 'm' ? '병역' : '군인 지원', 'mil', 'mil', s]); return L; },
  app(v) { return v === 'mil' ? this.milBox() : Y0.app.call(this, v); },
  apply(o) { Y0.apply.call(this, o); if (o.wait && G.P.lover) G.P.wait = { id: G.P.lover.id, m: G.P.tm }; },
  async jobBox(must) { if (this.svc().soc) { await ask({ title: '사회복무요원', art: ybust([this.look()], '#d3dcea'), scale: 3, text: ['월요일부터 수요일까지는 주민센터에서 일합니다. 끝날 때까지 다른 일자리는 가질 수 없습니다.', `${ylen(Math.max(1, ASOCLEN - (G.P.tm - this.svc().at)))} 남았습니다.`], choices: [{ t: '닫기', cls: 'go' }] }); return 0; } return Y0.jobBox.call(this, must); },
  async yearTurn() { const P = G.P; if (P.yg.off || this.svc().soc) { P.yg.yt = P.tm; return; } return Y0.yearTurn.call(this); },
  // ---- 달이 시작될 때: 복학, 신체검사, 입대가 먼저다
  async turn() {
    const P = G.P, Y = P.yg, M = this.svc(), i = this.idx(); let any = 0; const run = async (f, a) => { any = 1; this.busy = 1; await this[f](a); return G.scene === this && !Y.end; };
    if (M.soc && P.tm - M.at >= ASOCLEN && !await run('socEnd')) return 1; if (M.back && !await run('homecoming')) return 1; if (Y.off && M.ret && P.tm >= M.ret && !await run('rejoin')) return 1;
    if (P.sex === 'm' && Y.d !== 'mil' && !this.served()) {
      if (M.go > 0 && P.tm >= M.go) { if (Y.next) { M.go = 0; say('입학을 앞두고 있어 입대를 미뤘습니다', 3); } else if (!await run('enlist')) return 1; } if (i === 2 && !M.g) { if (!await run('physical')) return 1; if (!M.done && !await run('whenGo')) return 1; } else if (i === 2 && M.g && !M.done && !(M.go > 0) && !(M.go === -1 && this.uni()) && M.ask !== P.tm && !Y.next && !await run('whenGo')) return 1; }
    return await Y0.turn.call(this) || any;
  },
  // ---- 신체검사
  async physical() {
    const P = G.P, M = this.svc(), b = this.bmi(), eye = Math.random() < .04, odd = !eye && Math.random() < .015; let g = b >= 20 && b < 25 ? 1 : b >= 18.5 && b < 30 ? 2 : b >= 16 && b < 35 ? 3 : 4; if (g < 4 && (eye || P.immune < 24)) g = 4; if (odd) g = 5; M.g = g; const why = odd ? '검사에서 오래 치료해야 하는 병이 발견되었습니다. "지금 알아서 정말 다행입니다."' : eye ? '시력이 많이 나쁩니다. 렌즈 도수를 다시 재고 또 재었습니다.' : P.immune < 24 ? '면역력이 많이 떨어져 있습니다. "평소에도 자주 아프지요?"' : g === 1 ? '"건강하네요. 1급입니다." 도장 찍는 소리가 경쾌합니다.' : g < 4 ? `몸무게 때문에 ${g}급입니다. 갈 수 있는 곳은 같습니다.` : '몸무게가 기준을 벗어났습니다.'; sfx('level');
    await ask({ title: `병역 판정 검사 ${AGRADE[g]}`, art: ybust(['doc', this.look()], '#d3dcea'), scale: 2, html: `<ul class="sum"><li><span>키</span><b>${P.cm.toFixed(1)}cm</b></li><li><span>몸무게</span><b>${this.weight().toFixed(1)}kg</b></li><li><span>체질량 지수</span><b>${b.toFixed(1)}</b></li><li><span>시력</span><b>${eye ? '0.1 아래' : pick(['0.8', '1.0', '1.2'])}</b></li><li class="wide"><span>판정</span><b>${g < 4 ? `${AGRADE[g]}, 현역` : g === 4 ? '4급, 사회복무요원' : '5급, 전시근로역'}</b></li></ul>`, text: ['스무 살 무렵의 남자라면 누구나 받는 검사입니다. 얇은 검사복을 입고 줄을 섰습니다.', why] }); if (G.scene !== this) return;
    if (g === 5) { Object.assign(M, { done: 1, k: 'free', end: P.tm }); this.feel('sad', 14, '병역이 면제되었습니다'); vit('immune', 10); await ask({ title: '병역이 면제되었습니다', art: ybust(['mom', this.look()], '#cfdbe8'), scale: 2, text: ['군대에 가지 않습니다. 대신 꾸준히 병원에 다니며 치료를 받습니다.', '"엄마는 네가 건강하기만 하면 돼."'] }); } save();
  },
  // 언제 갈까
  async whenGo() {
    const P = G.P, Y = P.yg, M = this.svc(), i = this.idx(), t = P.tm, uni = this.uni(), dad = 'dad' + P.sex; M.ask = P.tm; const a = i < 4 ? 4 - i : 16 - i, b = i < 10 ? 10 - i : 22 - i, L = uni ? [...(Y.next ? [] : [{ t: `1학기를 마치고 (${ycal(t + a)}월)`, sub: '휴학하고 다녀와서 이어서 다님', go: t + a }, { t: `이번 학년을 마치고 (${ycal(t + b)}월)`, sub: '가장 많이 고르는 때', go: t + b }]), { t: '졸업한 뒤에', sub: Y.d === 'med' ? '의사 면허를 따면 군의관으로 갈 수 있음' : '졸업하면 장교로 갈 수도 있음', go: -1 }] : [{ t: '다음 달', sub: `${ycal(t + 1)}월에 입대`, go: t + 1 }, { t: '반년 뒤', sub: `${ycal(t + 6)}월에 입대. 그동안 몸을 만들 수 있음`, go: t + 6 }]; L.push({ t: '나중에 정한다', sub: '핸드폰의 병역에서 언제든 바꿀 수 있음', go: 0 });
    const j = await ask({ title: M.g === 4 ? '언제 시작할까요?' : '언제 갈까요?', art: ybust([dad, this.look()], '#d3dcc6'), scale: 2, text: [M.g === 4 ? '집에서 다니며 스물한 달 동안 주민센터 같은 곳에서 일합니다.' : '"아빠 때는 삼십 개월이었는데." 아빠가 갑자기 말이 많아졌습니다.', M.g === 4 ? '' : '육군과 해병대는 18달, 해군은 20달, 공군은 21달입니다.'].filter(Boolean), choices: L.map(l => ({ t: l.t, sub: l.sub })) }); if (G.scene !== this) return; M.go = L[j].go; sfx('good'); if (M.go > 0) say(`${ycal(M.go)}월에 ${M.g === 4 ? '사회복무를 시작합니다' : '입대합니다'}. 그때 가는 곳을 고릅니다`, 3.4); save();
  },
  // 어디로 갈까. 고른 것의 이름, 미루면 null
  async kindBox(only, late) {
    const P = G.P, Y = P.yg, M = this.svc(), v = this.fitAvg(), D = P.deg ? P.deg.d : Y.d, K = only || (M.g === 4 ? ['soc'] : ['army', 'marine', 'navy', 'air', ...(['med', 'nur'].includes(D) ? ['medic'] : []), ...(D === 'med' && P.deg ? ['doc'] : []), 'nco', ...(P.deg ? ['off'] : [])]); while (1) {
      const i = await ask({ title: M.g === 4 ? '사회복무' : '어디로 갈까요?', art: ybust(['ka', this.look()], '#d3dcc6'), scale: 2, text: M.g === 4 ? '4급이라 집에서 다니며 일합니다. 훈련소에는 세 주만 다녀옵니다.' : `지금 힘과 운동신경의 평균은 ${Math.round(v)}입니다. 곳마다 하는 일과 기간이 다릅니다.`, choices: [...K.map(k => { const q = AKIND[k], ok = !q.ok || q.ok(P, v); return { t: `${q.n}, ${ylen(q.len)}`, sub: ok ? q.x : `필요한 것: ${q.need}`, cls: ok ? '' : 'no' }; }), late || '반년 미룬다'] }); if (G.scene !== this) return; if (i >= K.length) return null; const q = AKIND[K[i]]; if (!q.ok || q.ok(P, v)) return K[i]; sfx('bad'); say(`${J(q.need, '이', '가')} 있어야 합니다`, 2.6);
    }
  },
  async enlist() { const M = this.svc(), k = await this.kindBox(); if (G.scene !== this) return; if (!k) { M.go = G.P.tm + 6; say(`입대를 ${ycal(M.go)}월로 미뤘습니다`, 3); save(); return; } return this.startMil(k); },
  async startMil(k) {
    const P = G.P, Y = P.yg, M = this.svc(), K = AKIND[k]; let f = K.f; if (k === 'soc') return this.startSoc(); if (k === 'acad') f = { 해군: 'navy', 공군: 'air' }[P.deg.arm] || 'army'; else if (K.role && k !== 'doc') { const F = Object.keys(AFORCE), i = await ask({ title: '어느 군으로 갈까요?', art: ybust(['ka', this.look()], '#d3dcc6'), scale: 2, text: `${JR(K.n)} 지원합니다. 지내는 곳이 달라집니다.`, choices: F.map(q => ({ t: AFORCE[q], sub: { army: '산과 들의 부대', marine: '바닷가의 부대, 훈련이 고됨', navy: '바다로 나가는 배', air: '활주로가 있는 비행단' }[q] })) }); if (G.scene !== this) return; f = F[i]; }
    if (Y.hold) { Y.hold = 0; Y.ok = Math.max(0, Y.ok - 2); } Object.assign(M, { k, f, role: K.role || 'sol', at: P.tm, n: 0, len: K.len, rk: 0, job: null, rep: 45, jb: 0, leave: 0, savem: 0, save: 0, plan: ['train', 'call', 'rest'], hop: 1, on: 1, civ: 1, trained: 0, bad: 0, go: 0, defer: 0, out: 0, back: 0, was: P.path || '' });
    Object.assign(Y, { off: Y.d && !Y.done ? 1 : 0, work: null, job: null, home: 'home', end: 0 }); P.gym = null; P.place = 'home'; P.tx = 0; save(); go(Army);
  },
  // ---- 사회복무: 집에서 다닌다. 계획표의 세 칸이 일로 채워진다
  async startSoc() {
    const P = G.P, Y = P.yg, M = this.svc(); if (Y.hold) { Y.hold = 0; Y.ok = Math.max(0, Y.ok - 2); } Object.assign(M, { k: 'soc', at: P.tm, soc: 1, go: 0, defer: 0, was: Y.work ? 'work' : P.path || '', wm: Y.wm }); Object.assign(Y, { off: Y.d && !Y.done ? 1 : 0, work: 'soc', wm: 0, job: null, end: 0 }); if (Y.home === 'dorm') Y.home = 'home'; this.world(); this.place(this.nest(), 1);
    const i = await ask({ title: '훈련소의 세 주', art: ascene([['a2', 'd'], [this.look(), 'd', this.cut()], ['a4', 'd']], { sign: '신병 훈련소' }), scale: 2, text: ['사회복무요원도 세 주 동안은 똑같이 뛰고 구릅니다. 사격을 하고, 화생방의 매운 연기도 마셨습니다.', '마지막 날 밤, 모두가 전화번호를 나눕니다.'], choices: ['한 사람도 빼놓지 않고 적는다', '조용히 짐을 싼다'] }); if (G.scene !== this) return; for (const s of ['power', 'move']) addSk(s, 26); this.tired(8); if (!i) addSk('lang', 12);
    await ask({ title: '주민센터 첫 출근', art: ybust(['clerk', this.look()], '#d3dcea'), scale: 2, text: ['"어르신들이 많이 오세요. 천천히, 크게 말씀드리면 돼요."', `월요일부터 수요일까지 일하고 한 달에 ${won(YWORK.soc.pay)}쯤 받습니다. 스물한 달 뒤에 끝납니다.`] }); if (G.scene !== this) return; this.hudPaint(); save();
  },
  async socEnd() { const P = G.P, Y = P.yg, M = this.svc(); Object.assign(M, { soc: 0, done: 1, end: P.tm, n: ASOCLEN, back: 1, rank: '사회복무요원', jobn: '주민센터', rep: 60 }); Y.work = null; Y.wm = M.wm || 0; Y.spec = Math.min(100, Y.spec + 8); this.good(4); sfx('win'); this.feel('happy', 30, '사회복무를 마쳤습니다'); await ask({ title: '소집 해제', art: ybust(['clerk', this.look()], '#ffe0b0'), scale: 2, text: ['마지막 날, 창구의 할머니가 고구마 봉지를 쥐여 줍니다. "이제 안 오는 겨? 섭섭해서 어쩐다."', '스물한 달의 병역을 마쳤습니다. 스펙이 조금 올랐습니다.'] }); if (G.scene === this) save(); },
  // ---- 돌아온 뒤: 복학하거나, 새 길을 고르거나, 이 단계를 마친다
  async homecoming() {
    const P = G.P, Y = P.yg, M = this.svc(); M.back = 0; for (const id in YPAL) if (YPAL[id].mil && P.pals[id] && (id === 'ka' || P.pals[id].c < 34)) P.pals[id].met = 0; if (M.stay || Y.done || !Y.d && P.tm >= YEND) { Y.yt = P.tm; return this.finish(); }
    if (!Y.d) { Y.yt = P.tm; P.path ||= 'rest'; return this.choosePath(M.k === 'soc' ? '병역을 마쳤습니다. 앞으로는 어떻게 지낼까요?' : `${this.isMom() ? '"이제 뭐 하고 싶니?" 엄마가 묻습니다.' : '전역한 지 일주일, 늦잠도 지겨워졌습니다.'} 앞으로는 어떻게 지낼까요?`); }
    if (Y.ok >= this.years() * 2) { Y.off = 0; Y.yt = P.tm; return this.graduate(); } const i = this.idx(), n = i === 0 ? 0 : i <= 6 ? 6 - i : 12 - i, at = (i + n) % 12, need = Y.ok % 2 ? 6 : 0, term = k => `${Math.floor(k / 2) + 1}학년 ${k % 2 + 1}학기`, mon = m => `${ycal(P.tm + m)}월`;
    if (at === need) { M.ret = P.tm + n; if (n) await ask({ title: '복학 신청', art: this.crest(Y.u, Y.d), scale: 3, text: [`${mon(n)}에 ${JR(term(Y.ok))} 돌아갑니다.`, `그때까지 ${n}달은 일하거나 쉬면서 보냅니다. 핸드폰에서 일자리를 구할 수 있습니다.`] }); }
    else { const late = n + 6, last = Y.ok + 1 >= this.years() * 2, j = await ask({ title: '언제 복학할까요?', art: this.crest(Y.u, Y.d), scale: 3, text: [`다음에 들을 차례는 ${term(Y.ok)}입니다.`, last ? '계절학기로 채우면 바로 졸업할 수 있습니다.' : `계절학기로 한 학기를 채우면 ${mon(n)}에 바로 돌아갈 수 있습니다.`], choices: [{ t: last ? '계절학기로 마저 채운다' : `한 학기를 채우고 ${mon(n)}에 복학한다`, sub: `${won(60)}${P.wallet < 60 ? ', 학자금 대출' : ''}. 조금 지침`, cls: 'go' }, { t: `${mon(late)}에 복학한다`, sub: `${late}달 동안 일하거나 쉼` }] }); if (G.scene !== this) return; if (j) M.ret = P.tm + late; else { if (P.wallet >= 60) P.wallet -= 60; else Y.loan += 60; Y.ok++; this.tired(12); this.skill(2); M.ret = P.tm + n; if (last) { Y.off = 0; Y.yt = P.tm; return this.graduate(); } } }
    this.hudPaint(); save();
  },
  isMom() { return G.P.rel.mom >= G.P.rel.dad; },
  async rejoin() { const P = G.P, Y = P.yg, M = this.svc(); Object.assign(Y, { off: 0, yr: Math.floor(Y.ok / 2) + 1, yt: P.tm, reg: -1, cls: -1, vac: -1, eff: 0, b: 0 }); M.ret = 0; if (Y.work) { Y.work = null; P.path = null; } this.world(); this.hudPaint(); this.feel('happy', 16, '학교로 돌아왔습니다'); sfx('win'); const u = ['u0', 'u1', 'u2', 'u3'].filter(id => P.pals[id] && P.pals[id].met).sort((a, b) => P.pals[b].c - P.pals[a].c)[0]; await ask({ title: `${Y.yr}학년으로 복학`, art: ybust(u ? [u, this.look()] : [this.look()], '#a6d2ea'), scale: 2, text: ['오랜만에 걷는 교정입니다. 처음 보는 얼굴들이 "선배님"이라고 부릅니다.', u ? `${this.pn(u)} "야! 진짜 왔네. 밥부터 먹자."` : '강의실을 찾는 데 십 분이 걸렸습니다.'] }); if (G.scene !== this) return; if (u) { this.bond(u, 6, 1); P.pals[u].t = P.tm; } if (Y.home === 'home') await this.houseBox(1); if (G.scene === this) save(); },
  // ---- 졸업하거나 스물두 살 봄이 되면: 병역이 남았으면 여기서 정한다
  async gate() {
    const P = G.P, Y = P.yg, M = this.svc(); this.busy = 1; if (this.served() || M.no) return this.finish(); if (P.deg && P.deg.d === 'mil') { await ask({ title: '임관하는 날', art: ascene([['mom', 'd'], [P.sex + '9s', 'd', this.cut()], ['dad' + P.sex, 'd']], { sign: '사관학교' }), scale: 2, text: ['사 년 전에 울면서 들어온 문을 웃으면서 나섭니다. 어깨에 소위 계급장이 놓입니다.', `${P.deg.arm || '육군'} 소위로 ${ylen(AKIND.acad.len)} 동안 의무 복무를 합니다.`] }); if (G.scene !== this) return; return this.startMil('acad'); }
    if (P.sex === 'f') { const K = P.deg ? ['off', 'nco'] : ['nco'], i = await ask({ title: '다음 길', art: ybust(['dad' + P.sex, this.look()], '#d3e6d6'), scale: 2, text: ['"무엇을 하든 아빠는 응원한다."', '여자는 병역 의무가 없지만, 원하면 군인이 될 수 있습니다.'], choices: [{ t: '취업을 준비한다', cls: 'go' }, { t: '군인의 길에 도전한다', sub: P.deg ? '장교나 부사관' : '부사관' }] }); if (G.scene !== this) return; if (i) { const k = await this.kindBox(K, '그만둔다'); if (G.scene !== this) return; if (k) return this.startMil(k); } M.no = 1; return this.finish(); }
    if (!M.g) { await this.physical(); if (G.scene !== this) return; if (M.done) return this.finish(); } const k = await this.kindBox(null, '나중에 간다'); if (G.scene !== this) return; if (!k) { M.defer = 1; return this.finish(); } if (k === 'soc') { Y.end = 0; Y.yt = P.tm; await this.startSoc(); if (G.scene === this) this.busy = 0; return; } return this.startMil(k);
  },
  // ---- 핸드폰의 병역
  async milBox() {
    const P = G.P, Y = P.yg, M = this.svc(), row = (n, v) => `<li class="wide"><span>${n}</span><b>${v}</b></li>`, f = P.sex === 'f', v = this.fitAvg(), free = !f && M.g && !this.served(), st = M.soc ? '사회복무 중' : M.done ? M.k === 'free' ? '면제' : `${M.rank}${M.k === 'soc' ? '' : M.stay ? ', 계속 복무' : ' 전역'}` : f ? '의무 없음' : M.go > 0 ? `${ycal(M.go)}월에 입대` : M.go === -1 ? '졸업한 뒤에' : M.g ? '아직 정하지 않음' : Y.d === 'mil' ? '졸업하면 장교로 임관' : '5월에 신체검사'; this.busy = 1; this.joy = null; sfx('click');
    const i = await ask({ title: f ? '군인 지원' : '병역', art: ybust([this.look()], '#d3dcc6'), scale: 3, html: `<ul class="sum">${row('지금', st)}${M.g ? row('신체검사', AGRADE[M.g]) : ''}${row('체력', `${afit(v)} (평균 ${Math.round(v)})`)}${M.soc ? row('남은 기간', `${Math.max(0, ASOCLEN - (P.tm - M.at))}달`) : ''}${M.done && M.jobn && M.k !== 'soc' ? row('보직', M.jobn) + row('평판', AREP(M.rep)) : ''}</ul>${M.done || M.soc ? '' : `<p>${f ? '부사관은 힘과 운동신경의 평균이 28을 넘으면 지원할 수 있습니다.' : '힘과 운동신경이 높으면 해병대와 수색병에 갈 수 있고, 특급을 받기 쉽습니다. 추론이 높으면 공군과 통신병에 유리합니다.'}</p>`}`, choices: [{ t: '닫기', cls: 'go' }, ...(free ? ['입대할 때 바꾸기'] : f && !M.done ? ['부사관에 지원한다'] : [])] }); if (G.scene !== this) return;
    if (i && free) await this.whenGo(); else if (i) { const k = await this.kindBox(['nco'], '그만둔다'); if (G.scene !== this) return; if (k) return this.startMil(k); } if (G.scene === this) this.busy = 0;
  }
}); }
