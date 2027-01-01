// 청년 6단계(1): 꾸미기. 미용실에서 머리 모양과 색, 옷 가게에서 옷과 안경. 가진 것은 핸드폰의 꾸미기 창에서 언제든 갈아입는다. 분위기는 면접과 데이트에 조금 영향을 준다
const STASTE = { calm: 'neat', shy: 'easy', bold: 'cool', laugh: 'glam', rough: 'cool' }, SRULE = new Set(['cop', 'fire']), SPLAIN = new Set(['civil', 'teacher', 'big', 'doctor', 'nurse', 'lawyer', 'pros', 'prof', 'small', 'chip', 'cop', 'fire', 'care']), SSHOW = new Set(['actor', 'singer', 'pd', 'tube', 'start']);
const SPRAISE = { h: ['"머리 했네? 완전 잘 어울린다."', '"어디서 잘랐어? 나도 거기 갈래."', '"처음에 못 알아봤어. 좋은 뜻으로!"'], w: ['"그 옷 새로 샀지? 딱 네 옷이다."', '"오늘 무슨 날이야? 멋있는데."', '"그 색 진짜 잘 받는다."'] };
YICON.sty = r => { r(5, 2, 14, 17, '#9a653f'); r(7, 4, 10, 13, '#bfe6fa'); r(8, 5, 3, 7, '#e9f8ff'); r(11, 19, 3, 6, '#9a653f'); r(20, 9, 5, 15, '#e0574f'); for (let i = 0; i < 5; i++) r(18, 10 + i * 3, 3, 1, '#e0574f'); };
Object.assign(YACT, { tcloth: { n: '옷 가게에 들어가기', s: '옷, 맞춤옷, 안경' }, thair: { n: '미용실에 들어가기', s: '머리 모양, 머리색' } });
{ const Y3 = {}; for (const k of ['enter', 'apps', 'app', 'act', 'lookAim', 'bond', 'dateBox', 'interview', 'turn', 'month']) Y3[k] = Young[k];
Object.assign(Young, {
  sty() { return G.P.sty ||= styNew(); }, mood() { return smood(G.P.sex, this.sty()); }, armed() { const M = G.P.mil; return !!(M && M.on); },
  enter() { G.P.stage = 'young'; this.sty(); styApply(); return Y3.enter.call(this); },
  apps() { const L = Y3.apps.call(this); if (!this.armed()) L.splice(3, 0, ['꾸미기', 'sty', 'sty', SMOOD[this.mood()]]); return L; },
  app(v) { return v === 'sty' ? this.styBox('mirror') : Y3.app.call(this, v); },
  async act() { const o = this.near; if (!(G.modal || this.busy || this.do || !o)) { if (o.a === 'tcloth') return this.styBox('shop'); if (o.a === 'thair') return this.styBox('hair'); } return Y3.act.call(this); },
  lookAim() { const P = G.P, S = P.sty; return clamp(Y3.lookAim.call(this) + (S ? (S.fr > 0 ? 5 : 0) + Math.min(4, (S.own.length - 1) * .8) : 0), 0, 100); },
  // ---- 데이트와 면접
  likes(id) { return STASTE[(YPAL[id] || {}).p] || 'easy'; },
  bond(id, c, l) { if (this.dating === id && l > 0 && this.likes(id) === this.mood()) { l *= 1.2; this.styHit = id; } return Y3.bond.call(this, id, c, l); },
  async dateBox(id) { this.dating = id; this.styHit = 0; const r = await Y3.dateBox.call(this, id); this.dating = 0; if (G.scene === this && this.styHit) say(`${this.pn(id)} "오늘 옷차림, 내가 좋아하는 느낌이야."`, 4); return r; },
  async interview(k, firm) {
    const S = this.sty(), m = this.mood(), wild = S.c >= 0 && SHAIR[S.c][3], v = SPLAIN.has(k) ? (wild ? -.8 : m === 'neat' ? .7 : 0) : SSHOW.has(k) ? (wild || m === 'cool' || m === 'glam' ? .7 : 0) : m === 'neat' ? .4 : 0; const s = await Y3.interview.call(this, k, firm); if (G.scene !== this) return s;
    if (v) say(v < 0 ? '면접관의 눈이 자꾸 머리색으로 갔습니다' : SPLAIN.has(k) ? '단정한 차림이 좋은 첫인상을 남겼습니다' : '차림새만 봐도 이 일이 어울린다는 말을 들었습니다', 4); return s + v;
  },
  // ---- 입대하면 머리를 깎고, 돌아온 뒤 넉 달이 지나면 다시 자란다
  buzz() { const S = this.sty(); if (S.h !== 1 || S.c >= 0 && SHAIR[S.c][3]) { S.was = [S.h, S.c]; S.wt = 0; S.h = 1; S.c = -1; } styApply(); this.meOn(); save(); },
  async turn() {
    const any = await Y3.turn.call(this), P = G.P, S = P.sty; if (G.scene !== this || !S || P.yg.end || this.armed()) return any; const M = P.mil || {}, W = P.wk, wild = S.c >= 0 && SHAIR[S.c][3]; let hit = 0;
    if (W && SRULE.has(W.k) && P.yg.work === 'job' && wild) { hit = 1; this.busy = 1; S.c = -1; styApply(); this.meOn(); await ask({ title: '출근하기 전에', art: styBust(P.sex, S, '#cfe0d6'), scale: 2, text: ['제복을 입는 일이라 튀는 머리색은 할 수 없습니다.', '원래 색으로 물들이고 나니 거울 속의 사람이 조금 어른스러워 보입니다.'] }); }
    else if (S.was && !this.run && M.done && P.tm - (S.wt ||= P.tm) >= 4) { const o = S.was; S.was = S.wt = 0; if (S.h === 1 && o[0] !== 1) { hit = 1; this.busy = 1; const i = await ask({ title: '머리가 자랐습니다', art: styBust(P.sex, { ...S, h: o[0] }, '#cfe0d6'), scale: 2, text: '모자에 눌리던 머리가 이제 귀를 덮습니다. 어떻게 할까요?', choices: [{ t: '예전 머리로 돌아간다', cls: 'go' }, '짧은 머리가 편하다'] }); if (G.scene !== this) return any; if (!i) { S.h = o[0]; styApply(); this.meOn(); } } }
    else if (S.talk && !this.run) { const t = S.talk, L = P.lover ? [P.lover.id] : this.metL(id => !YPAL[id].bad && P.pals[id].c > 40); S.talk = 0; if (L.length && Math.random() < .7) { const id = L[Math.floor(Math.random() * Math.min(3, L.length))]; this.bond(id, 1, this.opp(id) ? 1.5 : 0); say(`${this.pn(id)} ${pick(SPRAISE[t] || SPRAISE.w)}`, 4); } }
    if (hit && G.scene === this) { this.busy = 0; this.hudPaint(); save(); } return any || hit;
  },
  async month() { const S = this.sty(); if (S.fr > 0) S.fr--; return Y3.month.call(this); },
  // ---- 꾸미기 창. mode: hair 미용실, shop 옷 가게, mirror 가진 것으로 갈아입기
  async styBox(mode, tab = 0) {
    const P = G.P, sex = P.sex, S = this.sty(), T = JSON.parse(JSON.stringify(S)), C = SCUT[sex], W = SWEAR[sex], job = P.yg.work === 'job' && P.wk ? P.wk.k : ''; if (this.armed()) return; this.busy = 1; this.joy = null; G.keys = {}; sfx('click'); T.my ||= sex === 'm' ? ['navy', 'white', 'gray', 'white'] : ['sky', 'white', 'skin', 'brown'];
    const tabs = { hair: ['머리 모양', '머리색'], shop: ['옷', '맞춤옷', '안경'], mirror: ['옷', '안경'] }[mode], name = { hair: '미용실', shop: '옷 가게', mirror: '꾸미기' }[mode], same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    const bill = () => { const L = []; if (mode === 'hair') { if (T.h !== S.h) L.push([C[T.h][0], C[T.h][1]]); if (T.h !== S.h && C[T.h][3] === 2 && C[S.h][3] < 2) L.push(['머리 이어 붙이기', 18]); if (T.c !== S.c) L.push([`${SHAIR[T.c < 0 ? SHDEF[sex] : T.c][0]} 염색`, SHAIR[T.c < 0 ? SHDEF[sex] : T.c][2]]); } if (mode === 'shop') { if (T.w >= 0 && !S.own.includes(T.w)) L.push([W[T.w][0], W[T.w][2]]); if (T.w < 0 && !(S.own.includes(-1) && same(T.my, S.my))) L.push(['맞춤옷 한 벌', SMYPAY]); if (!S.gl.includes(T.g)) L.push([SGLASS[T.g][0], SGLASS[T.g][1]]); } return L; };
    const go = await ymodal('styw', (b, done) => {
      const el = (p, t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.innerHTML = h; p.append(e); return e; }, btn = (p, c, fn, id) => { const e = el(p, 'button', c); if (id) e.id = id; e.onclick = fn; return e; };
      b.innerHTML = `<div class="pbar"><b>${name}</b><span>통장 ${won(P.wallet)}</span></div>`; const row = el(b, 'div', 'fitrow'), left = el(row, 'div', 'fitme'), right = el(row, 'div', 'fitop'), tb = el(right, 'div', 'fittab'), op = el(right, 'div', 'fitl'), foot = el(b, 'div', 'fitend'), sum = el(foot, 'p'), ch = el(foot, 'div', 'ch');
      const view = () => { left.replaceChildren(styView(sex, T, this.cut())); const t = smood(sex, T), L = P.lover, w = el(left, 'p', '', `분위기 <b>${SMOOD[t]}</b>${L ? `<br>${this.pn(L.id)}의 취향 <b${this.likes(L.id) === t ? ' class="ok"' : ''}>${SMOOD[this.likes(L.id)]}</b>` : ''}`); w.id = 'fit-mood'; };
      const end = () => { const L = bill(), v = L.reduce((a, l) => a + l[1], 0), ch0 = !same([T.h, T.c, T.g, T.w, T.w < 0 ? T.my : 0], [S.h, S.c, S.g, S.w, S.w < 0 ? S.my : 0]), poor = v > P.wallet; sum.textContent = L.length ? `${L.map(l => `${l[0]} ${won(l[1])}`).join(', ')}${L.length > 1 ? `. 모두 ${won(v)}` : ''}` : ch0 ? '가진 것이라 돈이 들지 않습니다' : mode === 'hair' ? '바꿀 머리를 골라 보세요' : '입어 볼 것을 골라 보세요'; ch.innerHTML = '';
        if (ch0) { const e = btn(ch, poor ? 'off' : 'go', () => { if (poor) { sfx('bad'); return say('통장 잔액이 모자랍니다', 2.4); } done(v + 1); }, 'fit-ok'); e.textContent = poor ? '돈이 모자랍니다' : v ? `${won(v)} 내고 바꾸기` : '이렇게 입기'; } if (mode === 'mirror' && !ch0) { for (const [t, m] of [['미용실 가기', 'hair'], ['옷 가게 가기', 'shop']]) { const e = btn(ch, '', () => { sfx('click'); done('#' + m); }, 'fit-' + m); e.textContent = t; } } const x = btn(ch, ch0 ? '' : 'go', () => { sfx('click'); done(0); }, 'fit-x'); x.textContent = ch0 ? '그만두기' : '닫기'; };
      const card = (on, t, s, fn, art, cls = '') => { const e = btn(op, `${on ? 'on ' : ''}${cls}`, () => { sfx('click'); fn(); list(); view(); end(); }); if (art) e.append(art); el(e, 'span', '', t); if (s) el(e, 'small', '', s); return e; }, free = v => v ? won(v) : '';
      const list = () => {
        const y = op.scrollTop; op.innerHTML = ''; tb.innerHTML = ''; tabs.forEach((t, i) => { const e = btn(tb, i === tab ? 'on' : '', () => { sfx('click'); tab = i; if (tabs[i] === '맞춤옷') T.w = -1; list(); view(); end(); op.scrollTop = 0; }, 'fit-t' + i); e.textContent = t; }); const k = tabs[tab]; op.className = 'fitl' + (k === '머리색' ? ' sw' : k === '맞춤옷' ? ' my' : '');
        if (k === '머리 모양') C.forEach((q, i) => card(T.h === i, q[0], i === S.h ? '지금 머리' : won(q[1] + (q[3] === 2 && C[S.h][3] < 2 ? 18 : 0)), () => { T.h = i; }, styThumb(sex, { ...T, h: i }, 'head')));
        if (k === '머리색') SHAIR.forEach((q, i) => { const now = i === (S.c < 0 ? SHDEF[sex] : S.c), ban = q[3] && SRULE.has(job), v = i === SHDEF[sex] && S.c < 0 ? -1 : i; card(i === (T.c < 0 ? SHDEF[sex] : T.c), q[0], now ? '지금 색' : ban ? '제복에는 안 됨' : won(q[2]), () => { if (ban) { sfx('bad'); say('제복을 입는 일이라 튀는 색은 할 수 없습니다', 3); } else T.c = now ? S.c : v; }, stySwatch(q[1].split(' ').slice(1)), ban ? 'dim' : ''); });
        if (k === '옷') W.forEach((q, i) => { const own = S.own.includes(i); if (mode === 'mirror' && !own) return; card(T.w === i, q[0], `${own ? i === S.w ? '입고 있음' : '가지고 있음' : won(q[2])}, ${SMOOD[q[3]]}`, () => { T.w = i; }, styThumb(sex, { ...T, w: i }, 'body')); });
        if (k === '옷' && mode === 'mirror' && S.own.includes(-1)) card(T.w < 0, '내가 맞춘 옷', `${S.w < 0 ? '입고 있음' : '가지고 있음'}, ${SMOOD[smyMood(S.my)]}`, () => { T.w = -1; T.my = [...S.my]; }, styThumb(sex, { ...T, w: -1, my: S.my }, 'body'));
        if (k === '맞춤옷') SPART[sex].forEach((n, i) => { const r = el(op, 'div', 'myrow'); el(r, 'b', '', `${n} <i>${SCLO[T.my[i]][0]}</i>`); const s = el(r, 'div'); for (const c in SCLO) { if (c === 'skin' && !(sex === 'f' && i === 2)) continue; const e = btn(s, T.my[i] === c ? 'on' : '', () => { sfx('click'); T.w = -1; T.my[i] = c; list(); view(); end(); }); e.style.background = '#' + SCLO[c][1].split(' ')[2]; e.setAttribute('aria-label', `${n} ${SCLO[c][0]}`); } });
        if (k === '안경') SGLASS.forEach((q, i) => { const own = S.gl.includes(i); if (mode === 'mirror' && !own) return; card(T.g === i, q[0], i ? own ? i === S.g ? '쓰고 있음' : '가지고 있음' : won(q[1]) : '', () => { T.g = i; }, styThumb(sex, { ...T, g: i }, 'face')); });
        op.scrollTop = y;
      }; if (tabs[tab] === '맞춤옷') T.w = -1; list(); view(); end();
    }); if (G.scene !== this) return; if (typeof go === 'string') return this.styBox(go.slice(1)); if (!go) { this.busy = 0; return; }
    const v = go - 1, nh = T.h !== S.h || T.c !== S.c, nw = T.w !== S.w || T.w < 0 && !same(T.my, S.my), paid = v > 0; P.wallet -= v; if (T.w >= -1 && !S.own.includes(T.w)) T.own.push(T.w); if (!S.gl.includes(T.g)) T.gl.push(T.g); if (T.w >= 0 && !S.own.includes(-1)) T.my = null; if (T.w >= 0 && S.own.includes(-1)) T.my = S.my; Object.assign(S, T); if (nh) S.was = 0; S.n = (S.n || 0) + (paid ? 1 : 0);
    if (paid) { S.fr = 3; S.talk = nh ? 'h' : 'w'; if (nh) P.clean = clamp((P.clean ?? 50) + 40, 0, 100); P.look = clamp(P.look + (nh ? 1.4 : 0) + (nw ? 2 : 0) + (!nh && !nw ? 1 : 0), 0, 100); this.feel('happy', 12, nh ? '새 머리가 마음에 듭니다' : '새로 산 것이 마음에 듭니다'); } styApply(); this.meOn(); this.hudPaint(); this.busy = 0; sfx(paid ? 'level' : 'good'); say(paid ? nh ? '미용실 문을 나서자 바람이 다르게 느껴집니다' : '쇼윈도에 비친 모습을 한 번 더 봅니다' : '거울 앞에서 한 바퀴 돌았습니다', 3); save();
  }
}); }
{ const L0 = Lobby.enter; Lobby.enter = function () { const P = G.P; G.P = null; styApply(null); G.P = P; return L0.call(this); }; }
// ---- 창에 쓰는 그림: 프로필 비율의 모습과 작은 사람 셋
function styView(sex, S, cut) {
  const c = document.createElement('canvas'); c.width = 208; c.height = 304; const k = c.getContext('2d'); R(0, 0, 208, 304, '#cfe0ee', k); R(0, 0, 104, 304, '#dbe9f4', k); R(0, 292, 208, 12, '#b9cfe2', k); R(0, 292, 208, 1, '#8fa3bd', k); const im = sprof(sex + '9', S); R(24, 296, 62, 4, 'rgba(23,16,31,.2)', k); k.drawImage(im, 54 - (im.width >> 1), 299 - im.height); for (const [d, x, y] of [[0, 130, 142], [1, 178, 142], [2, 154, 292]]) { R(x - 15, y - 2, 30, 4, 'rgba(23,16,31,.2)', k); sdoll(sex, S, d, k, x, y); } return c;
}
function styThumb(sex, S, part) {
  const big = part !== 'body', w = big ? 62 : 48, h = part === 'head' ? 62 : part === 'face' ? 40 : 78, c = document.createElement('canvas'); c.width = w; c.height = h; const k = c.getContext('2d'); R(0, 0, w, h, '#e6eff7', k); if (!big) { sdoll(sex, S, 0, k, 24, 104 - 26); return c; } const im = sprof(sex + '9', S), x = sex === 'm' ? 52 : 49; k.drawImage(im, 31 - x, part === 'face' ? -10 : 2); return c;
}
function stySwatch(L) { const c = document.createElement('canvas'); c.width = 40; c.height = 24; const k = c.getContext('2d'); R(0, 0, 40, 24, '#17101f', k); L.forEach((h, i) => R(1 + Math.round(i * 38 / L.length), 1, Math.ceil(38 / L.length), 22, '#' + h, k)); return c; }
function styBust(sex, S, bg) { const c = document.createElement('canvas'); c.width = 110; c.height = 84; const k = c.getContext('2d'); R(0, 0, 110, 84, bg, k); R(20, 6, 70, 78, '#9a653f', k); R(23, 9, 64, 75, '#dbeefa', k); const im = sprof(sex + '9', S); k.save(); k.beginPath(); k.rect(23, 9, 64, 75); k.clip(); k.drawImage(im, 55 - (sex === 'm' ? 52 : 49), 13); k.restore(); return c; }
