// 두 주인공의 길: 우연히 마주치는 일, 먼저 건네는 말, 전용 고백과 프러포즈와 결혼식, 작은 보너스. 자료는 lead-data.js, 그림은 lead-art.js
// 기억은 P.xf 에 모은다: n 우연히 마주친 횟수, s 일마다 일어난 달, at 마지막으로 마주친 달, d 길에서 마주친 날
{ const O3 = [Teen, Young, Army], wrap = (k, f) => { const L = O3.filter(o => Object.prototype.hasOwnProperty.call(o, k)).map(o => [o, o[k]]); for (const [o, g] of L) o[k] = f(g, o); };
const xtx = (s, V) => { for (const k in V) s = s.replace(new RegExp(`\\{${k}\\}\\|([^|]+)\\|([^|]+)\\|`, 'g'), (_, a, b) => J(V[k], a, b)).replace(new RegExp(`\\{${k}\\}`, 'g'), V[k]); return s; };
Object.assign(Teen, {
  xf() { return G.P.xf ||= { n: 0, s: {}, at: -9, d: '' }; },
  // 이 길이 열려 있는지: 둘이 사귀는 중이거나, 지금 만나는 사람이 없을 때만. 헤어진 부부는 다시 잇지 않는다
  leadOn() { const P = G.P; return !!(P.pals && P.pals.x) && !(P.mil && P.mil.on) && !(P.wd && P.wd.wedf && P.wd.wedf.x) && (!P.lover || P.lover.id === 'x'); },
  leadUp(id) { return id === 'x' ? .08 + Math.min(.12, this.xf().n * .01) : 0; },                      // 고백과 프러포즈에 더하는 확률
  palRank(id) { return this.isLove(id) ? 2 : id === 'x' && this.leadOn() && this.xf().n > 1 ? 1 : 0; },     // 친구 창의 순서
  leadSum(c, l) { const L = []; if (Math.round(l) > 0) L.push(`호감도 +${Math.round(l)}`); if (Math.round(c) > 0) L.push(`친밀도 +${Math.round(c)}`); return L.length ? [L.join(', ')] : []; },
  ageAt(m) { const P = G.P, t = P.tm; P.tm = m; const a = this.age(); P.tm = t; return a; },
  // 지나온 우연을 달 순서로
  leadList() { const P = G.P, F = this.xf(), L = []; for (const e of [...XEV, ...XLV]) if (e.memo && F.s[e.k] !== undefined) L.push([F.s[e.k], e.memo]); if (F.s.blind !== undefined) L.push([F.s.blind, '소개팅 자리에서 만난 너']); for (const [k, t] of [['xlet', '우산이 그려진 편지'], ['xgate', '세 시간을 지나온 면회']]) if (P.seenHome && P.seenHome['m' + k] !== undefined) L.push([P.seenHome['m' + k], t]); return L.sort((a, b) => a[0] - b[0]); },
  // ---- 한 달에 한 번, 마주칠지 정한다
  async leadMonth() {
    const P = G.P; if (!this.leadOn()) return; const F = this.xf(), q = P.pals.x, mine = this.isLove('x'), gap = P.tm - F.at, m = ycal(P.tm), wed = !!(P.sp && P.sp.id === 'x'), kid = wed && P.kd ? P.kd.kids.find(k => k.at === 'us' && P.tm - k.b >= 30) : null; if (P.evTm === P.tm) return;
    if (!mine && P.tm >= 40 && F.n >= 4 && q.l >= 50 && q.c >= 25 && P.tm - q.no > 3 && Math.random() < .3) { await this.asked('x'); return 1; }
    const young = P.tm >= 72, A = XEV.filter(e => F.s[e.k] === undefined && (!mine || e.lv) && P.tm >= e.s[0] && P.tm <= e.s[1] && (!e.m || e.m.includes(m)) && (!e.need || F.s[e.need] !== undefined) && F.n >= (e.n || 0) && (!e.if || e.if(P, q)) && (e.side !== 'pal' || this.metL(f => f !== 'x' && !YPAL[f].bad).length)), L = mine ? [...A, ...XLV.filter(e => F.s[e.k] === undefined && (e.st === 2) === wed && (!e.teen || !young) && (!e.adult || young) && (!e.m || e.m.includes(m)) && (!e.need || F.s[e.need] !== undefined) && (!e.kid || kid) && P.tm - P.lover.since > 1)] : A; if (!L.length) return;
    const hot = L.filter(e => e.w >= 5), rate = hot.length ? .75 : mine ? gap < 4 ? 0 : .24 : gap < 2 ? 0 : Math.min(.62, .2 + gap * .07); if (Math.random() > rate) return; return this.leadEvent(pick(hot.length ? hot : L), kid);
  },
  async leadEvent(e, kid) {
    const P = G.P, F = this.xf(), q = P.pals.x, was = q.met, nm = this.pn('x'), f = e.side === 'pal' ? this.metL(i => i !== 'x' && !YPAL[i].bad)[0] : '', V = { n: nm, f: f ? this.pn(f) : '', kid: kid ? kid.n : '', num: String(Math.max(3, F.n)) }, T = s => xtx(s, V); this.know('x'); F.s[e.k] = P.tm; F.at = P.tm; P.evTm = P.tm; if (!e.st && !e.side) F.n++;
    const art = o => e.side ? ybust([e.side === 'mom' ? 'mom' : this.plook(f), this.look()], e.side === 'mom' ? '#f7dfb0' : '#d3e6d6') : this.duo(e.bg, [...(e.o || []), ...(o || [])]), x = e.x.map(T); if (!was && P.tm >= 72) x[0] = `${nm}. 학교에서 얼굴은 알고 지냈지만 말은 거의 나눠 보지 못한 사람입니다. ` + x[0];
    this.busy = 1; this.joy = null; G.keys = {}; sfx(e.side ? 'click' : 'level'); const i = await ask({ title: T(e.t), art: art(), scale: 2, text: x, choices: e.L.map(l => T(l.t)) }); if (G.scene !== this) return 1; const l = e.L[i], d = this.bond('x', l.c || 0, l.l || 0); this.feel('happy', e.st ? 16 : 11, `${J(nm, '과', '와')} 있었던 일`); if (l.emo || l.sk) this.apply({ why: T(e.t), emo: l.emo, sk: l.sk }); if (l.redo) { q.no = -9; q.l = Math.max(q.l, 32); } sfx('good');
    if (this.bio && P.yg && !e.st && !e.side && !F.bio) { F.bio = 1; this.bio().log.push([P.tm, 'love', `${J(nm, '과', '와')} 다시 마주침`]); }
    await ask({ title: T(e.t), art: art(e.side ? 0 : e.st || (l.l || 0) >= 10 ? ['heart'] : 0), scale: 2, text: [T(l.a), ...this.leadSum(...d)], choices: [e.st ? '오래 기억한다' : '계속'] }); if (G.scene !== this) return 1; this.busy = 0; this.lab = ''; this.hudPaint(); save(); if (l.ask && !P.lover) await this.confess('x', 3); return 1;
  },
  // ---- 지나가다 마주치기: 바깥에 나갔을 때 가끔 근처에 서 있다
  leadSpot() {
    const P = G.P, F = this.xf(), k = this.map && this.map.k, key = P.tm + '.' + (P.dayN || 0); if (!this.leadOn() || F.d === key || this.mate || !P.pals.x.met || P.sp && P.sp.id === 'x' || !k || ['home', 'room', 'hosp', 'base', 'acad', 'work'].includes(k) || this.nest && k === this.nest() || this.shown().some(p => p.id === 'x') || Math.random() > (P.lover ? .18 : .3)) return; let at = null;
    for (let i = 0; i < 40 && !at; i++) { const a = Math.random() * 6.283, d = rand(56, 120), x = this.x + Math.cos(a) * d, y = this.y + Math.sin(a) * d * .8; let ok = 1; for (let t = .15; t <= 1.01; t += .12) if (!this.free(lerp(this.x, x, t), lerp(this.y, y, t))) { ok = 0; break; } if (ok && !this.ppl.some(p => Math.hypot(p.x - x, p.y - y) < 26)) at = [x, y]; } if (!at) return;
    F.d = key; const [x, y] = at; this.ppl = [...this.ppl.filter(p => p.id !== 'x'), { id: 'x', act: 'pal', x, y, hx: x, hy: y, tx: x, ty: y, d: 1, n: 1, face: 'd', ph: null, w: 9, hd: 'r', look: this.plook('x'), cut: 0 }]; const nm = this.pn('x'), s = pick([`저쪽에 ${J(nm, '이', '가')} 있습니다. 또 마주쳤습니다`, `익숙한 뒷모습. ${nm}입니다`, `${nm} "어? 너도 여기 왔어?"`]); setTimeout(() => { if (G.scene === this && this.idle()) say(s, 3); }, 700);
  },
  // ---- 이 길을 함께 걸을 때의 작은 보너스
  leadPerk() { const P = G.P; if (!this.isLove('x')) return; if (P.yg) this.tired(-4); this.feel('happy', 6); for (const k of ['sad', 'fear', 'irk']) this.feel(k, -5); },
  leadText() { const F = this.xf(); return `${F.n > 1 ? `우연히 마주친 날이 ${F.n}번입니다. ` : ''}곁에 있으면 ${G.P.yg ? '달마다 지침이 줄고' : '마음이 편해지고'} 더 빨리 가까워집니다.`; }
});
wrap('palMonth', f => async function (fixed) { if (!fixed && this.leadMonth && await this.leadMonth()) return 1; if (G.scene !== this) return 1; return f.call(this, fixed); });
wrap('bond', (f, o) => function (id, c = 0, l = 0) { if (id === 'x' && !this.xb) { this.xb = 1; try { return f.call(this, id, c > 0 ? c * 1.15 : c, l > 0 ? l * 1.25 : l); } finally { this.xb = 0; } } return f.call(this, id, c, l); });
wrap('know', f => function (id) { const q = G.P.pals[id], n = q && !q.met; f.call(this, id); if (id === 'x' && n) q.l = Math.max(q.l, 14); });
wrap('palTide', f => function () { const q = G.P.pals && G.P.pals.x, l = q ? q.l : 0, c = q ? q.c : 0, top = this.xt; this.xt = 1; try { f.call(this); } finally { this.xt = top; } if (top || !q || !q.met) return; if (q.l < l) q.l = l - (l - q.l) * .5; if (q.c < c) q.c = c - (c - q.c) * .5; this.leadPerk(); });
wrap('odds', f => function (id, air) { const v = f.call(this, id, air); return id === 'x' ? clamp(v + .07 + Math.min(.08, this.xf().n * .01), .08, .96) : v; });
wrap('oddsAsk', f => function (id, air) { const v = f.call(this, id, air); return id === 'x' ? clamp(v + this.leadUp('x'), .04, .97) : v; });
wrap('loveOdds', f => function (id, c, air, run) { const v = f.call(this, id, c, air, run); return id === 'x' ? clamp(v + .06, .1, .97) : v; });
wrap('title', f => function (id) { if (id === 'x' && !this.isLove('x') && this.leadOn()) { const F = this.xf(), q = G.P.pals.x; if (F.n > 1) return q.l >= 50 ? '친구라기엔 가까운 사이' : '자꾸 마주치는 사이'; } return f.call(this, id); });
wrap('topics', f => function (id, far) {
  const L = f.call(this, id, far), P = G.P; if (id !== 'x' || !this.leadOn()) return L; const q = P.pals.x, F = this.xf(), nm = this.pn('x'), T = s => xtx(s, { n: nm }), A = XTOPIC.filter(t => q.c >= (t.min || 0) && F.n >= (t.n || 0) && (!t.need || F.s[t.need] !== undefined) && (P.said['x' + t.k] ?? -99) + (t.need ? 3 : 2) < P.tm + 1).sort(() => Math.random() - .5); if (!A.length) return L;
  const t = A.find(t => t.need && Math.random() < .6) || A[0], o = { k: t.k, t: T(t.t), ...(t.p ? { pink: 1, y: t.y.map(T) } : { a: T(pick(t.y)), v: 1.5, mind: .3 }) }, i = L.findIndex(x => !!x.pink === !!t.p), R = [...L]; if (i < 0) R.push(o); else R[i] = o; return R;
});
wrap('place', f => function (k, quiet) { const r = f.call(this, k, quiet); if (!quiet) this.leadSpot(); return r; });
// ---- 고백
wrap('confess', f => async function (id, air = 1) {
  if (id !== 'x') return f.call(this, id, air); const P = G.P, q = P.pals.x, nm = this.pn('x'), y = P.tm >= 72 ? 1 : 0, V = { n: nm }, bg = y ? 'alley' : this.night() ? 'stop' : 'bench', p = this.oddsAsk('x', air); this.busy = 1;
  const i = await ask({ title: `${nm}에게 말할까요?`, art: this.duo(bg), scale: 2, text: [XASK.q[this.xf().n > 2 ? 1 : 0], `지금 호감도는 ${Math.round(q.l)}입니다. ${p > .66 ? '잘될 것 같습니다.' : p > .4 ? '반반입니다.' : '아직은 조금 이른 것 같습니다.'}`], choices: [...XASK.say[y].map((t, j) => ({ t, cls: j ? '' : 'go' })), '다음에 말한다'] }); if (G.scene !== this) return; if (i > 1) { this.busy = 0; return; }
  if (Math.random() < p) { this.pairUp('x'); await ask({ title: `${J(nm, '과', '와')} 사귀게 되었습니다`, art: this.duo(bg, ['heart', 'petal']), scale: 2, text: XASK.yes[y].map(s => xtx(s, V)) }); } else { q.no = P.tm; this.bond('x', 0, -3); this.feel('sad', 16, `${nm}에게 마음을 말했습니다`); sfx('bad'); await ask({ title: '조금만 더', art: this.duo(bg), scale: 2, text: [...XASK.no.map(s => xtx(s, V)), '두 달 뒤에 다시 말할 수 있습니다.'] }); } if (G.scene === this) { this.busy = 0; save(); }
});
wrap('asked', f => async function (id) {
  if (id !== 'x') return f.call(this, id); const P = G.P, nm = this.pn('x'), y = P.tm >= 72 ? 1 : 0, bg = y ? 'rail' : 'stop'; this.busy = 1; sfx('level'); const i = await ask({ title: `${nm}의 이야기`, art: this.duo(bg), scale: 2, text: XASK.ask[y], choices: [{ t: y ? '"나도 일부러 그쪽으로 걸었어."' : '"나머지 반은 나야."', cls: 'go' }, '생각할 시간을 달라고 한다', '친구로 지내자고 말한다'] }); if (G.scene !== this) return;
  if (!i) { this.pairUp('x'); await ask({ title: `${J(nm, '과', '와')} 사귀게 되었습니다`, art: this.duo(bg, ['heart', 'petal']), scale: 2, text: [`${J(nm, '이', '가')} 눈을 크게 뜨더니, 그대로 주저앉아 웃습니다. "그럼 우리 둘 다 진작 말할걸."`, '그날부터 두 사람은 약속을 하고 만납니다. 그래도 가끔은 우연히 마주칩니다.'] }); } else { P.pals.x.no = P.tm; if (i === 1) { this.bond('x', 0, -1); say(`${nm} "응. 기다리는 건 잘해. 연습 많이 했거든."`, 3.4); } else { this.bond('x', 2, -12); say(`${nm} "…응. 그래도 계속 마주치면 인사는 하자."`, 3.4); } } if (G.scene === this) { this.busy = 0; save(); }
});
// ---- 청년: 소개팅 자리, 프러포즈, 결혼식
const B0 = Young.blindBox, W0 = Young.wedding, Y0 = Young.yes, Q0 = Young.proposed;
Object.assign(Young, {
  async blindBox() { const P = G.P, D = this.wd(), F = this.xf(); if (this.leadOn() && !P.lover && P.pals.x.met && F.s.blind === undefined && P.tm - D.blind >= 3 && P.wallet >= 6 && !P.exes.some(e => e.id === 'x') && Math.random() < .5) return this.leadBlind(); return B0.call(this); },
  async leadBlind() {
    const P = G.P, D = this.wd(), F = this.xf(), q = P.pals.x, nm = this.pn('x'), T = s => xtx(s, { n: nm }); D.blind = P.tm; F.s.blind = P.tm; F.at = P.tm; F.n++; P.wallet -= 5; this.busy = 1; this.joy = null; sfx('level'); const L = XBLIND[1], i = await ask({ title: '소개팅 자리에 나온 사람', art: this.duo('cafe'), scale: 2, text: XBLIND[0].map(T), choices: L.map(l => l.t) }); if (G.scene !== this) return; const d = this.bond('x', L[i].c, L[i].l); this.feel('happy', 18, `${J(nm, '과', '와')} 마주 앉았습니다`);
    const j = await ask({ title: '가게가 문을 닫을 때까지', art: this.duo('alley', ['heart']), scale: 2, text: [T(L[i].a), ...this.leadSum(...d), `${nm} "…다음에는, 소개 없이 그냥 만날까?"`], choices: [{ t: '"다음 말고, 지금부터."', cls: 'go' }, '"그래. 천천히."'] }); if (G.scene !== this) return; if (!j) return this.confess('x', 3); this.bond('x', 4, 3); this.busy = 0; save(); say(`${nm} "집에 가면 문자해. 아니, 가는 길에 해."`, 3.2);
  },
  async yes(id, ring, art) { if (id !== 'x') return Y0.call(this, id, ring, art); const P = G.P, T = s => xtx(s, { n: this.pn('x') }); P.eng = { id, at: P.tm, ring, st: 0, in: 50, ink: this.lv(id).k }; this.bond(id, 8, 18); this.feel('happy', 45, '결혼을 약속했습니다'); sfx('win'); await ask({ title: '"응. 매일 보자."', art: this.duo('sea', ['ring', 'heart']), scale: 2, text: [...XWED.yes.map(T), '다음 달에 양쪽 부모님이 만나는 상견례가 있습니다.'] }); if (G.scene === this) { this.busy = 0; save(); } },
  async proposed() {
    const P = G.P; if (!P.lover || P.lover.id !== 'x') return Q0.call(this); const D = this.wd(), nm = this.pn('x'), T = s => xtx(s, { n: nm }); sfx('level'); const i = await ask({ title: '주머니 속의 이름표', art: this.duo('alley', ['ring']), scale: 2, text: XWED.ask.map(T), choices: [{ t: '"응. 이번엔 안 바꿔 달 거야."', cls: 'go' }, '조금 더 시간을 달라고 한다'] }); if (G.scene !== this) return; if (i) { D.pno = P.tm + 6; this.bond('x', 0, -4); say(`${nm} "괜찮아. 이름표는 네가 갖고 있어."`, 3.4); return; } return this.yes('x', '금반지');
  },
  async wedding() {                                      // 식이 시작되기 전에 지나온 우연이 화면에 흐른다
    const P = G.P; if (P.eng && P.eng.id === 'x') { const A = this.leadList(), n = Math.min(6, A.length), L = Array.from({ length: n }, (_, i) => A[Math.round(i * (A.length - 1) / Math.max(1, n - 1))]); if (n >= 3) { sfx('level'); await ask({ title: '친구들이 만든 영상', art: this.duo('wedh', ['petal', 'frame']), scale: 2, text: XWED.film, html: `<ul class="sum">${L.map(([m, t]) => wrow(`만 ${this.ageAt(m)}세`, t).replace('<li', '<li class="wide"')).join('')}</ul>` }); if (G.scene !== this) return; this.bond('x', 6, 8); } } return W0.call(this);
  }
});
const C0 = Army.castA; Army.castA = function (w) { return w === 'x' ? G.P.pals.x && G.P.pals.x.met && !(G.P.wd && G.P.wd.wedf && G.P.wd.wedf.x) ? 'x' : null : C0.call(this, w); };
Teen.loveHi = (H => function (id, way, M) { const L = H.call(this, id, way, M); return id === 'x' && Math.random() < .6 ? XHI[way] || XHI[M.mood] || L : L; })(Teen.loveHi);
}
