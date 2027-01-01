// 저장: 자동 저장 하나, 지난 판 하나, 직접 저장 세 칸. 이 기기에 두고, 클로드 앱 안이면 계정에도 함께 둔다
const SLOT = { auto: 'dot-life-save-1', prev: 'dot-life-prev', s1: 'dot-life-slot-1', s2: 'dot-life-slot-2', s3: 'dot-life-slot-3' };
const SLOTNAME = { auto: '자동 저장', prev: '지난 판', s1: '1번 칸', s2: '2번 칸', s3: '3번 칸' };
const pack = t => { try { const p = JSON.parse(t); return p && p.v === 1 ? p : null; } catch (e) { return null; } };
const Saves = {
  R: {}, dirty: new Set(), seen: {}, col: null, ready: 0, busy: 0, bad: 0, wait: 0, local: 1,      // R 칸마다 { at, json, id }. json 이 비면 지운 칸
  boot() {
    for (const k in SLOT) { let t = null; try { t = localStorage.getItem(SLOT[k]); } catch (e) { this.local = 0; } if (!t) continue; const p = pack(t); if (p) this.R[k] = { at: p.at || 1, json: t, id: p.id }; else try { const g = JSON.parse(t); if (g && g.gone) this.R[k] = { at: g.at, json: '' }; } catch (e) { } }
    this.link(); setInterval(() => this.push(), 30000);
    const last = () => { if (document.hidden && G.scene && G.scene !== Lobby && !G.modal) save(); if (document.hidden) this.push(); }; document.addEventListener('visibilitychange', last); addEventListener('pagehide', () => this.push());
  },
  has(k) { return !!(this.R[k] && this.R[k].json); }, get(k) { return this.has(k) ? pack(this.R[k].json) : null; }, any() { return Object.keys(SLOT).some(k => this.has(k)); },
  put(k, json, at, id, quiet) { this.R[k] = { at, json, id }; try { localStorage.setItem(SLOT[k], json || JSON.stringify({ gone: 1, at })); this.local = 1; } catch (e) { this.local = 0; } if (!quiet) this.dirty.add(k); },
  drop(k) { this.put(k, '', Date.now()); this.push(); },
  // 다른 인생을 시작하면 자동 저장에 있던 인생은 '지난 판'으로 옮긴다. 막 시작한 것은 옮기지 않는다
  keep() { const a = this.R.auto, p = this.get('auto'); if (!p || p.stage === 'sperm' || p.stage === 'womb' && p.clock < 60) return; this.put('prev', a.json, a.at, a.id); },
  // ---- 클로드 계정
  async link() {
    const C = window.claude; if (!C || !C.use) return; this.wait = 1;
    try {
      const [db, user] = await Promise.all([C.use('db'), C.use('user')]), id = db && user ? await user.id() : null; this.wait = 0; if (!id) return; const col = db.collection('data/users/' + id);
      col.onSnapshot(s => {
        this.col = col; for (const d of s.docs) { const v = d.data(); if (!SLOT[d.id] || !v || typeof v.json !== 'string') continue; this.seen[d.id] = Math.max(this.seen[d.id] || 0, +v.at || 0); this.meet(d.id, +v.at || 0, v.json); }
        if (!s.metadata.fromCache && !this.ready) { this.ready = 1; for (const k in this.R) if (this.R[k].at > (this.seen[k] || 0)) this.dirty.add(k); this.push(); } if (G.scene === Lobby) Lobby.saves();
      }, () => { this.col = null; this.ready = 0; });
    } catch (e) { this.wait = 0; }
  },
  meet(k, at, json) {                                     // 계정에 있던 것이 더 새것이면 받아들인다
    if (at <= (this.R[k] ? this.R[k].at : 0)) return; const p = json ? pack(json) : null; if (json && !p) return;
    if (k === 'auto' && G.scene && G.scene !== Lobby && G.P) { if (p && p.id !== lifeP().id && p.stage !== 'sperm' && at > (this.R.prev ? this.R.prev.at : 0)) this.put('prev', json, at, p.id); return; } this.put(k, json, at, p && p.id, 1);
  },
  async push() {
    if (this.busy || !this.ready || !this.col) return; this.busy = 1;
    for (const k of [...this.dirty]) { const r = this.R[k]; this.dirty.delete(k); if (!r || r.at <= (this.seen[k] || 0)) continue; try { await this.col.doc(k).set({ at: r.at, json: r.json }); this.seen[k] = Math.max(this.seen[k] || 0, r.at); this.bad = 0; } catch (e) { this.dirty.add(k); this.bad = 1; break; } } this.busy = 0;
  },
  where() { return this.ready && !this.bad ? '이 기기와 클로드 계정에 저장됩니다. 같은 계정이면 다른 기기에서도 이어 할 수 있습니다.' : this.wait ? '계정 저장을 연결하는 중입니다.' : this.local ? '이 기기의 브라우저에 저장됩니다.' : '이 화면에서는 저장이 막혀 있어 창을 닫으면 사라집니다.'; }
};
const lifeP = () => G.alt ? G.alt.P : G.P;                // 잠깐 다른 몸(아기)을 움직이는 동안에도 내 인생은 이것이다
function save() {
  if (G.alt) return; const P = G.P; if (!P) return; if (G.scene === Sperm) P.reg = Sperm.reg; P.id ||= Math.random().toString(36).slice(2, 10); P.at = Date.now();
  const a = Saves.R.auto; if (a && a.json && a.id !== P.id) Saves.keep(); Saves.put('auto', JSON.stringify(P), P.at, P.id);
}
// ---- 이어하기
function lifeText(p) {
  const s = p.stage; return s === 'sperm' ? '정자' : s === 'womb' ? `태아 ${Math.floor(p.clock / 7)}주` : s === 'birth' ? '분만' : s === 'infant' ? p.clock < 28 ? '신생아' : `영아 ${Math.floor(p.clock / 30.4)}개월` : s === 'toddler' ? `유아 만 ${Math.floor((p.clock + 365) / 365)}세` : s === 'child' ? `어린이 ${Math.min(6, Math.floor(p.clock / 365) + 1)}학년` : s === 'young' ? p.mil && p.mil.on ? `${AFORCE[p.mil.f]} ${ARANK[p.mil.role][p.mil.rk || 0][0]} ${ycal(p.tm)}월` : p.yg ? p.yg.end ? p.wk ? '청년 끝' : p.mil && p.mil.done ? '청년 2단계 끝' : '청년 1단계 끝' : `청년 ${p.yg.d && !p.yg.done ? p.yg.off ? '휴학' : `${p.yg.yr}학년` : `만 ${12 + Math.floor(p.tm / 12)}세`} ${ycal(p.tm)}월` : '청년 시작' : (p.tm || 0) >= YMONTHS ? '청소년 졸업' : `청소년 ${ygrade(p.tm || 0)} ${ycal(p.tm || 0)}월`;
}
function whenText(at) { if (at < 1e6) return '예전에 저장'; const m = (Date.now() - at) / 60000, d = new Date(at), h = d.getHours(); return m < 1 ? '방금' : m < 60 ? `${Math.floor(m)}분 전` : `${d.getMonth() + 1}월 ${d.getDate()}일 ${h < 12 ? '오전' : '오후'} ${h % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`; }
function lifeScene(p) { return { sperm: Sperm, womb: Womb, birth: p.birth.type === 'csec' ? Csec : Birth, infant: Infant, toddler: Toddler, child: Child, teen: Teen, young: p.mil && p.mil.on ? Army : Young }[p.stage]; }
function openLife(k) {
  const P = Saves.get(k); if (!P) return; if (k !== 'auto') { const a = Saves.R.auto; if (a && a.json && a.at !== P.at) { const j = Saves.R[k]; Saves.keep(); if (k === 'prev') Saves.put('auto', j.json, j.at, j.id); } }
  P.id ||= Math.random().toString(36).slice(2, 10); Saves.R.auto = { at: P.at || 1, json: JSON.stringify(P), id: P.id }; Lobby.sex = P.sex; G.alt = null; G.P = P; go(lifeScene(P), P.stage === 'sperm' ? P.reg || 0 : undefined);
}
const slotFace = (b, L) => { b.classList.add('slots'); [...b.querySelectorAll('.ch button')].forEach((e, i) => { const p = L[i]; if (p) e.prepend(face(p.sex)); }); };
async function saveBox() {
  const K = ['s1', 's2', 's3'], L = K.map(k => Saves.get(k)), from = G.scene; const i = await ask({ title: '저장하기', text: [`지금: ${lifeText(lifeP())}`, '하던 게임은 자동으로도 저장됩니다. 따로 남겨 두고 싶은 때를 칸에 저장하세요.'], choices: [...K.map((k, n) => L[n] ? { t: `${SLOTNAME[k]}: ${lifeText(L[n])}`, sub: `${whenText(L[n].at || 1)} 저장, 누르면 덮어쓰기` } : { t: `${SLOTNAME[k]}: 비어 있음`, sub: '여기에 저장' }), { t: '닫기', cls: 'go' }], onOpen: b => slotFace(b, L) }); if (i > 2 || G.scene !== from) return;
  if (L[i]) { const y = await ask({ title: `${SLOTNAME[K[i]]}에 덮어쓸까요?`, text: `${lifeText(L[i])} 저장이 지워지고 ${lifeText(lifeP())} 저장이 들어갑니다.`, choices: ['덮어쓰기', { t: '돌아가기', cls: 'go' }] }); if (G.scene !== from) return; if (y) return saveBox(); }
  save(); Saves.put(K[i], JSON.stringify(lifeP()), lifeP().at, lifeP().id); await Promise.race([Saves.push(), new Promise(r => setTimeout(r, 2500))]); if (G.scene !== from) return; sfx('good'); await ask({ title: `${SLOTNAME[K[i]]}에 저장했습니다`, text: [lifeText(lifeP()), Saves.where()] });
}
async function loadBox() {
  const from = G.scene; if (from !== Lobby) save(); const K = Object.keys(SLOT).filter(k => Saves.has(k) && (from === Lobby || k !== 'auto')), L = K.map(k => Saves.get(k)); const i = await ask({ title: '이어하기', text: K.length ? Saves.where() : ['저장한 게임이 아직 없습니다.', Saves.where()], choices: [...K.map((k, n) => ({ t: lifeText(L[n]), sub: `${SLOTNAME[k]}, ${whenText(L[n].at || 1)}` })), { t: '닫기', cls: 'go' }], onOpen: b => slotFace(b, L) }); if (i >= K.length || G.scene !== from) return;
  const j = await ask({ title: lifeText(L[i]), text: [`${L[i].name}, ${L[i].sex === 'm' ? '남자' : '여자'}. ${SLOTNAME[K[i]]}, ${whenText(L[i].at || 1)}`, ...(from === Lobby ? [] : ['지금 하던 게임은 지난 판에 남습니다.'])], choices: [{ t: '여기서 이어하기', cls: 'go' }, '지우기', '돌아가기'] }); if (G.scene !== from) return; if (j === 0) return openLife(K[i]); if (j === 1) { const y = await ask({ title: '정말 지울까요?', text: `${lifeText(L[i])} 저장은 다시 되돌릴 수 없습니다.`, choices: ['지우기', { t: '그대로 두기', cls: 'go' }] }); if (!y) { Saves.drop(K[i]); if (from === Lobby) Lobby.saves(); } } return loadBox();
}
