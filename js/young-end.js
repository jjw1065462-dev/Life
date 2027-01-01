// 청년 6단계(2): 결산. 달마다 지나온 일을 P.bio 에 적어 두고, 만 34세의 마지막 날에 별명, 연표, 여섯 가지 점수로 보여 준다. 핸드폰의 '기록'에서 언제든 본다
const BKEY = 'dot-life-names', BAT = tm => 12 + Math.floor(tm / 12), BORD = ['첫째', '둘째', '셋째', '넷째'], BTYPE = { uni: '#5b86c9', mil: '#6d7f4a', job: '#d9973f', love: '#e58fb0', wed: '#ef6f95', kid: '#e58f6b', home: '#4fa39a', pet: '#b98a5a', hob: '#8a6cc0', won: '#caa23a', x: '#7a6f8a' };
// 별명: [열쇠, 이름, 설명, 얻는 법, 점수]. 점수가 가장 높은 것이 대표 별명이 된다. c 는 bioCtx()
const BNAME = [
  ['bee', '일벌레', '달력의 빨간 날을 남의 일로 알았습니다. 그래도 일이 싫었던 적은 많지 않습니다.', '오래 일하고 야근을 많이 하기', c => c.over >= 18 || c.tot >= 130 ? 48 + Math.min(60, c.over) * .7 + Math.max(0, c.tot - 84) * .12 : 0],
  ['free', '자유로운 영혼', '한곳에 오래 머물지 않았습니다. 대신 어디든 금세 내 자리로 만들었습니다.', '여러 일을 거치며 좋아하는 것을 놓지 않기', c => c.H.length >= 4 ? 54 + c.H.length * 4 : c.tot < 84 && c.hob >= 50 && !c.S ? 66 : 0],
  ['dad', c => (c.fav === 'm' ? '아들바보' : '딸바보'), c => `휴대폰 사진첩의 열에 아홉은 ${c.fav === 'm' ? '아들' : '딸'}입니다. 나머지 하나도 뒤에 조그맣게 찍혀 있습니다.`, '아이와 아주 가까워지기', c => (c.favV >= 70 ? 64 + (c.favV - 70) * .9 : 0)],
  ['late', '늦게 핀 꽃', '남들보다 늦었다고 생각했습니다. 지나고 보니 제철에 피었습니다.', '여러 번 떨어져도 끝내 해내기', c => (c.fail >= 2 || c.first >= 204) && c.W.k && !c.W.closed ? 72 + c.fail * 4 : 0],
  ['care', '육아의 달인', '한 손으로 분유를 타고 다른 손으로 신발을 신깁니다. 아무도 상을 주지 않아서 여기에 적어 둡니다.', '아이 돌보기를 오래 하기', c => c.K.length && (c.n.baby >= 24 || c.S && c.S.share === 'full') ? 66 + Math.min(24, c.n.baby * .4) : 0],
  ['many', '다둥이 부모', '조용하면 오히려 불안합니다. 양말은 늘 한 짝이 모자랍니다.', '아이 셋을 키우기', c => (c.K.length >= 3 ? 92 : 0)],
  ['twin', '쌍둥이 부모', '모든 것을 두 개씩 샀고, 모든 기쁨도 두 번씩 왔습니다.', '쌍둥이를 낳아 키우기', c => (c.K.some(k => k.tw) ? 84 : 0)],
  ['both', '혼자서 두 사람 몫', '엄마이기도 아빠이기도 했습니다. 모자란 날은 있어도 비어 있는 날은 없었습니다.', '혼자서 아이를 키우기', c => (c.K.length && !c.S ? 82 : 0)],
  ['cat', '고양이 집사', '집의 주인이 따로 있다는 것을 일찍 깨달았습니다.', '고양이와 가까워지기', c => (c.pet && !c.pet.d && c.pet.v >= 70 ? 52 + (c.pet.v - 70) * .8 + (c.S ? 0 : 8) : 0)],
  ['dog', '산책 대장', '비가 와도 눈이 와도 하루 두 번. 동네 길은 눈을 감고도 걷습니다.', '강아지와 가까워지기', c => (c.pet && c.pet.d && c.pet.v >= 70 ? 52 + (c.pet.v - 70) * .8 + (c.S ? 0 : 8) : 0)],
  ['hob', c => `${WHOB[c.X.hob.k].n}의 장인`, c => `${WHOB[c.X.hob.k].t[2]}. 명함에는 없지만 가장 먼저 말하고 싶은 이름입니다.`, '취미를 끝까지 이어 가기', c => (c.hob >= 82 ? 72 : 0)],
  ['son', c => (c.P.sex === 'm' ? '효자' : '효녀'), '전화는 늘 짧았지만 거르지 않았습니다. 부모님은 그것을 가장 좋아했습니다.', '엄마, 아빠와 아주 가깝게 지내기', c => (c.par >= 84 ? 54 + (c.par - 84) * 1.2 + Math.min(20, (c.n.fam || 0) * .5) : 0)],
  ['crowd', '마당발', '모르는 사람이 없어서 길을 걷는 데 시간이 오래 걸립니다.', '가까운 친구를 여섯 명 넘게 사귀기', c => (c.fr >= 6 ? 62 + (c.fr - 6) * 5 : 0)],
  ['army', '참군인', '해 뜨기 전에 일어나는 일이 이제는 자랑도 아닙니다.', '직업 군인으로 오래 일하기', c => (c.W.k === 'sold' && c.now >= 40 ? 76 : 0)],
  ['med', '하얀 가운', '밤을 새운 얼굴로 괜찮다고 말해 주는 사람이 되었습니다.', '전문의나 수간호사가 되기', c => (c.W.k === 'doctor' && c.W.rk >= 2 ? 82 : c.W.k === 'nurse' && c.W.rk >= 2 ? 74 : 0)],
  ['law', '법정의 목소리', '서류 더미에서 사람의 얼굴을 찾아내는 일을 합니다.', '변호사나 검사로 일하기', c => (['lawyer', 'pros'].includes(c.W.k) && c.now >= 18 ? 76 : 0)],
  ['star', '모두가 아는 얼굴', '편의점에 갈 때도 모자를 씁니다. 그래도 알아봅니다.', '배우, 가수, 선수, 영상 제작자로 이름 날리기', c => (['actor', 'singer', 'tube', 'ath'].includes(c.W.k) && c.fame >= 62 ? 94 : 0)],
  ['pen', '서점 한가운데의 이름', '아무도 읽지 않던 글을 혼자 믿었습니다. 이제는 여럿이 믿습니다.', '작가로 이름 날리기', c => (c.W.k === 'writer' && c.fame >= 55 ? 90 : 0)],
  ['boss', '맨손으로 세운 사람', '처음 산 의자 하나를 아직도 버리지 않았습니다.', '창업으로 크게 성공하기', c => (c.W.k === 'found' && c.fame >= 45 ? 86 : 0)],
  ['rich', '젊은 부자', '가격표를 보지 않는 날이 늘었습니다. 그래도 마감 할인은 그냥 지나치지 못합니다.', '재산 15억원을 모으기', c => (c.net >= 150000 ? 80 + Math.min(14, c.net / 60000) : 0)],
  ['save', '알뜰살뜰', '커피 한 잔을 아낀 돈이 어느새 벽돌이 되었습니다.', '재산 5억원을 모으기', c => (c.net >= 50000 && c.net < 150000 ? 50 + c.net / 12000 : 0)],
  ['house', '내 집의 주인', '못을 박아도 되는 벽이 생겼습니다. 첫날에는 일부러 한 번 박아 보았습니다.', '대출 없는 내 집을 갖기', c => (c.O && c.O.way === 'own' && c.O.loan < 1 ? 64 : 0)],
  ['chic', '멋쟁이', '가게 유리창마다 옷매무새를 고치는 버릇이 있습니다. 고칠 것은 거의 없습니다.', '머리와 옷을 자주 바꾸고 외모 가꾸기', c => (c.sty >= 6 && c.P.look >= 70 ? 62 + Math.min(18, c.sty * 1.5) : 0)],
  ['iron', '강철 체력', '엘리베이터가 고장 난 날에도 표정이 바뀌지 않습니다.', '힘과 운동신경을 아주 높이 키우기', c => (c.P.power + c.P.move >= 150 && c.P.hp >= 60 ? 62 + (c.P.power + c.P.move - 150) * .3 : 0)],
  ['again', '다시 일어선 사람', '한 번 무너진 자리를 알고 있습니다. 그래서 같은 자리를 더 단단하게 다졌습니다.', '크게 무너진 뒤에 다시 일어서기', c => (c.X.div && c.S || c.W.x === 2 && c.W.k && !c.W.closed ? 79 : 0)],
  ['pair', '잉꼬부부', '아직도 장 보러 갈 때 손을 잡습니다. 이웃들이 먼저 지어 준 이름입니다.', '배우자와 아주 가깝게 지내기', c => (c.S && c.q.l >= 86 ? 66 + (c.q.l - 86) * 1.3 : 0)],
  ['solo', '혼자서도 꽉 찬 사람', '혼자 먹는 저녁에도 그릇을 꺼내 제대로 담습니다.', '혼자 지내며 취미나 반려동물과 잘 살기', c => (!c.P.lover && !c.K.length && (c.hob >= 50 || c.pet) ? 65 : 0)],
  ['slow', '느긋한 여행자', '서두르는 사람들 사이를 천천히 걸었습니다. 본 것은 더 많습니다.', '일에 매이지 않고 지내기', c => (c.tot < 48 && !c.lic && c.P.tm >= 216 ? 52 : 0)],
  ['burn', '너무 빨리 달린 사람', '몇 번이나 멈춰 서야 했습니다. 쉬는 법도 그때 배웠습니다.', '번아웃을 여러 번 겪기', c => (c.burn >= 3 ? 56 + c.burn * 4 : 0)],
  ['phd', '끝까지 배우는 사람', '모르는 것이 나올 때마다 얼굴이 환해집니다.', '박사가 되거나 로스쿨을 마치기', c => (c.W.lic && c.W.lic.phd ? 74 : c.lic ? 60 : 0)],
  ['help', '누군가의 은인', '이름을 기억하지 못하는 사람들이 나를 기억합니다.', '사람을 돕는 일을 오래 하기', c => (c.help >= 72 ? 60 + (c.help - 72) * .15 : 0)],
  ['well', '한 우물을 판 사람', '같은 문을 십 년 동안 열었습니다. 손잡이의 닳은 자리는 내 손 모양입니다.', '한 직장에서 십 년 일하기', c => (c.long >= 110 ? 60 + (c.long - 110) * .12 : 0)],
  ['move', '이사의 달인', '상자를 접는 속도가 이삿짐센터 직원보다 빠릅니다.', '집을 다섯 번 넘게 옮기기', c => (c.moves >= 5 ? 56 + c.moves * 2 : 0)],
  ['good', '법 없이도 살 사람', '받은 거스름돈이 많으면 돌아가서 돌려줍니다. 먼 길이라도 그렇습니다.', '늘 착한 쪽을 고르기', c => (c.P.mind >= 50 ? 52 + (c.P.mind - 50) * .5 : 0)],
  ['bad', '가까이하기 어려운 사람', '내 이야기가 나오면 잠시 조용해지는 자리가 있습니다. 고칠 시간은 아직 많습니다.', '거친 쪽을 자주 고르기', c => (c.P.mind <= -35 ? 62 : 0)],
  ['young', '일찍 철든 사람', '친구들이 밤을 새울 때 나는 일찍 일어날 이유가 있었습니다.', '이른 나이에 가정을 꾸리기', c => (c.early ? 60 : 0)],
  ['lover', '사랑꾼', '기념일을 잊은 적이 없습니다. 달력보다 정확합니다.', '연인과 시간을 많이 보내기', c => (c.n.love >= 40 && c.P.lover ? 56 + Math.min(16, (c.n.love - 40) * .3) : 0)],
  ['home', '정시 퇴근의 달인', '여섯 시 정각, 의자가 아직 도는데 사람은 없습니다.', '야근하지 않고 오래 일하기', c => (c.tot >= 84 && c.over < 6 && c.W.k && !c.W.closed && !WJ[c.W.k].fame ? 58 : 0)],
  ['plain', '보통날의 주인공', '큰 사건은 없었습니다. 그런데 돌아보면 그리운 것은 그런 날들입니다.', '보통의 하루를 차곡차곡 살기', () => 44]
];
const BMARK = [
  ['일', 'job', ['아직 시작하지 않은 일', '이제 막 찾아가는 길', '제 몫을 하는 사람', '믿고 맡기는 사람', '이름이 먼저 불리는 사람']],
  ['돈', 'won', ['통장이 가벼움', '조금씩 모으는 중', '한숨 돌릴 만큼', '든든하게 모음', '걱정이 없을 만큼']],
  ['집과 취미', 'home', ['잠만 자는 곳', '아직 임시로 사는 곳', '정이 든 자리', '돌아가고 싶은 집', '내 손때가 묻은 집과 하루']],
  ['가족과 사랑', 'wed', ['서먹한 저녁', '조금씩 가까워지는 중', '안부를 묻는 사이', '기댈 어깨가 있음', '부르면 웃으며 돌아봄']],
  ['사람들', 'pals', ['연락처가 조용함', '가끔 보는 얼굴들', '편하게 부를 친구', '자주 모이는 사람들', '어디를 가도 아는 얼굴']],
  ['몸과 마음', 'hp', ['쉬어야 할 때', '자주 피곤함', '그럭저럭 튼튼함', '가벼운 몸', '아주 튼튼하고 편안함']]
];
YICON.bio = r => { r(5, 3, 18, 22, '#8a4f3a'); r(7, 3, 16, 22, '#fff4dc'); r(5, 3, 3, 22, '#6b3a2a'); r(10, 7, 10, 2, '#b98a5a'); r(10, 11, 10, 2, '#e2cda6'); r(10, 15, 7, 2, '#e2cda6'); r(18, 3, 3, 8, '#e0574f'); r(18, 11, 1, 1, '#e0574f'); r(20, 11, 1, 1, '#e0574f'); };
const bnames = () => { try { return new Set(JSON.parse(localStorage.getItem(BKEY) || '[]')); } catch (e) { return new Set(G.bnames || []); } };
{ const Y4 = {}; for (const k of ['month', 'turn', 'apps', 'app']) Y4[k] = Young[k];
Object.assign(Young, {
  bio() { return G.P.bio ||= { log: [], n: {}, m: 0, burn: 0, mv: 0, s: {} }; },
  // ---- 지난달과 달라진 것을 찾아 연표에 적는다. 날짜가 남아 있는 일은 그날로 적으므로 예전 저장도 채워진다
  note() {
    const P = G.P, Y = P.yg, W = P.wk, B = this.bio(), S = B.s, M = P.mil || {}, D = P.deg, O = P.own, X = P.wd, old = !B.log.length && P.tm > YTO + 3, add = (t, k, x) => { B.log.push([clamp(Math.round(t ?? P.tm), YTO, Math.min(P.tm, WEND - 1)), k, x]); if (B.log.length > 120) B.log.shift(); };
    if (Y.d && !Y.done && !D && S.uni !== Y.at) { S.uni = Y.at; add(Y.at, 'uni', `${UN(Y.u, Y.d)} 입학`); } if (P.path === 'again' && !S.again) { S.again = 1; add(null, 'uni', '대학 입시를 다시 준비함'); } if (D && S.deg !== D.at) { S.deg = D.at; add(D.at, 'uni', `${UN(D.u, D.d)} 졸업`); }
    if (M.done && !S.mil && P.sex + M.k !== 'mfree' && (M.n || M.k === 'soc')) { S.mil = 1; if (!old) { const n = M.n || (typeof ASOCLEN === 'number' ? ASOCLEN : 21); if (M.k === 'soc') add(null, 'mil', '사회복무를 마침'); else { add(P.tm - n, 'mil', `${AFORCE[M.f] || '군'} 입대`); add(null, 'mil', `${AFORCE[M.f] || '군'} ${M.rank || ''}${M.stay ? ', 군에 남기로 함' : ' 전역'}`); } } }
    if (W) {
      const on = W.k && !W.closed, key = on ? `${W.k}|${W.f}` : '', R = on ? this.rankNo() : 0; if (S.job && key !== S.job && !(on && S.job.split('|')[0] === W.k && WJ[W.k].solo)) { add(null, 'job', `${J(S.jn, '을', '를')} 그만둠`); S.job = ''; }
      if (on && S.job !== key) { const nm = WJ[W.k].solo ? WJ[W.k].n : W.f; S.job = key; S.jn = nm; S.rk = R; add(W.got, 'job', WJ[W.k].solo ? `${nm} 시작` : `${nm} 입사 (${this.rankName()})`); } else if (on && R > (S.rk || 0)) { S.rk = R; add(null, 'job', `${J(this.rankName(), '이', '가')} 됨`); }
      const sc = W.sch ? W.sch.k : ''; if (sc !== (S.sch || '')) { if (sc) add(null, 'uni', `${sc === 'law' ? '로스쿨' : '대학원'} 입학`); S.sch = sc; } if (W.lic) for (const [k, t] of [['bar', '변호사 시험 합격'], ['phd', '박사 학위를 받음']]) if (W.lic[k] && !S[k]) { S[k] = 1; add(null, 'uni', t); } if (W.x === 2 && !S.x) { S.x = 1; add(null, 'x', '학생 때의 일이 세상에 알려짐'); }
    }
    const lv = P.lover ? P.lover.id : '', sp = P.sp ? P.sp.at : 0; if (S.sp && !sp) { add(null, 'x', `${J(S.spn, '과', '와')} 이혼`); S.sp = 0; S.lv = ''; } else if (S.lv && lv !== S.lv) { if (P.tm - S.lvt >= 6) add(null, 'x', `${J(S.lvn, '과', '와')} 헤어짐`); S.lv = ''; }
    if (lv && S.lv !== lv) { S.lv = lv; S.lvn = this.pn(lv); S.lvt = P.lover.since ?? P.tm; add(S.lvt, 'love', `${J(S.lvn, '과', '와')} 연애 시작`); } if (sp && S.sp !== sp) { S.sp = sp; S.spn = this.pn(P.sp.id); add(sp, 'wed', `${J(S.spn, '과', '와')} 결혼`); }
    const K = P.kd ? P.kd.kids : []; S.kid ||= []; K.forEach((k, i) => { if (!S.kid.includes(k.id)) { S.kid.push(k.id); add(k.b, 'kid', `${K.length > 1 || i ? BORD[i] || '' : '첫'} ${K.length > 1 || i ? '' : '아이 '}${k.n} 태어남`.trim().replace(/ +/g, ' ')); } });
    const hm = O ? `${O.k}|${O.way}` : Y.home; if (S.home === undefined) S.home = old && !O ? hm : 'home'; if (hm !== S.home && hm !== 'army') { const n = YHOUSE[O ? O.k : Y.home].n; S.home = hm; B.mv++; add(O ? O.at : null, 'home', O && O.way === 'own' ? `내 집 마련, ${n}` : Y.home === 'home' && !O ? '본가로 돌아옴' : `${n}${O ? ` ${WWAY[O.way]}` : ''}에서 살기 시작`); }
    if (X) { if (X.pet && S.pet !== X.pet.at) { S.pet = X.pet.at; add(X.pet.at, 'pet', `${J(X.pet.n, '과', '와')} 함께 살기 시작`); } const h = X.hob ? whob(X.hob.v) : 0, hk = X.hob ? X.hob.k + h : ''; if (h >= 2 && !(S.hob || []).includes(hk)) { (S.hob ||= []).push(hk); add(null, 'hob', `${J(WHOB[X.hob.k].t[h - 1], '이', '가')} 됨`); } }
    const v = this.net ? this.net() : P.wallet, top = [10000, 50000, 100000, 200000, 400000].filter(a => v >= a).pop() || 0; if (top > (S.net || 0)) { S.net = top; add(null, 'won', `재산이 ${won(top)}을 넘음`); }
  },
  async month() { const P = G.P, t = P.tm, L = [...this.plan()], b = P.yg.tire >= 92 ? 1 : 0, r = await Y4.month.call(this); if (P.tm > t && P.yg) { const B = this.bio(); B.m++; if (b) B.burn++; else for (const k of L) B.n[k] = (B.n[k] || 0) + 1; } return r; },
  async turn() { if (G.P.yg && !this.armed()) this.note(); return Y4.turn.call(this); },
  apps() { const L = Y4.apps.call(this); if (!this.armed()) L.splice(L.length - 1, 0, ['기록', 'bio', 'bio', `${this.bio().log.length}가지`]); return L; },
  app(v) { return v === 'bio' ? this.bioBox() : Y4.app.call(this, v); },
  // ---- 계산
  bioCtx() {
    const P = G.P, Y = P.yg, W = P.wk || { hist: [], exp: {}, earn: 0 }, B = this.bio(), X = P.wd || {}, S = P.sp, O = P.own, q = P.lover ? P.pals[P.lover.id] : { l: 0, c: 0 }, on = W.k && !W.closed, K = P.kd ? this.kids('us') : [], avg = L => (L.length ? L.reduce((a, k) => a + k.v, 0) / L.length : 0), sm = avg(K.filter(k => k.sx === 'm')), sf = avg(K.filter(k => k.sx === 'f')), E = W.exp || {}, fj = B.log.find(l => l[1] === 'job');
    const H = [...W.hist, ...(on ? [{ k: W.k, f: W.f, r: this.rankName(), n: W.n, now: 1 }] : [])]; const c = { P, Y, W, B, X, S, O, q, H, K, n: { love: 0, baby: 0, ...B.n }, over: B.n.over || 0, tot: Object.values(E).reduce((a, b) => a + b, 0), net: Math.round(P.wk ? this.net() : P.wallet - (Y.loan || 0)), fail: (W.fail || 0) + (B.s.again ? 1 : 0), first: fj ? fj[0] : 0, hob: X.hob ? X.hob.v : 0, pet: X.pet ? { ...X.pet, d: WPET[X.pet.k].d } : null, par: (P.rel.mom + P.rel.dad) / 2, now: on ? W.n : 0, fame: on && WJ[W.k].fame ? W.fame : 0, sty: P.sty ? P.sty.n || 0 : 0, burn: B.burn, moves: B.mv, lic: !!(W.lic && (W.lic.phd || W.lic.bar)), help: (E.med || 0) + (E.safe || 0) + (E.edu || 0), long: Math.max(0, ...H.map(h => h.n)), fav: sm > sf ? 'm' : 'f', favV: Math.max(sm, sf), kidV: avg(K), early: B.log.some(l => (l[1] === 'wed' || l[1] === 'kid') && BAT(l[0]) < 25) };
    c.fr = this.metL(id => !YPAL[id].bad && P.pals[id].c >= 45 && !this.isLove(id)).length; return c;
  },
  names(c = this.bioCtx()) { const s = f => (typeof f === 'function' ? f(c) : f); return BNAME.map(b => ({ k: b[0], v: b[4](c), b })).filter(a => a.v > 0).sort((a, b) => b.v - a.v).slice(0, 3).map(a => ({ k: a.k, n: s(a.b[1]), x: s(a.b[2]), v: a.v })); },
  marks(c = this.bioCtx()) {
    const { P, W, S, O, q, K } = c, on = W.k && !W.closed, top = on && !WJ[W.k].fame ? this.ranks().length - 1 : 4, job = Math.max(on ? (WJ[W.k].fame ? 24 + W.fame * .8 : 34 + W.rk / Math.max(1, top) * 44 + Math.min(c.tot, 130) / 130 * 22) : Math.min(c.tot, 130) / 130 * 52, S && S.share === 'full' ? 58 + c.kidV * .3 : 0) + (c.lic ? 8 : 0);
    const mon = c.net <= 0 ? 6 : clamp(Math.log10(Math.max(1, c.net)) * 30 - 72 + (c.net < 1000 ? 14 : 0), 10, 100), home = (O ? O.way === 'own' ? O.loan > 1 ? 62 : 72 : 50 : P.yg.home === 'home' ? 32 : 36) + Math.min(28, c.hob * .28) + (c.pet ? 4 + c.pet.v * .08 : 0), fam = Math.max(c.par * .78, (c.par * .25) + (S ? q.l * .45 : P.lover ? q.l * .38 : 0) + (K.length ? c.kidV * .35 : S ? q.l * .22 : 0));
    const pal = Math.min(100, 16 + c.fr * 13), body = clamp(P.hp * .34 + P.immune * .2 + (100 - P.yg.tire) * .3 + (P.power + P.move) * .1 - Math.max(0, Math.abs(P.fat) - 8) * .8, 0, 100); return [job, mon, home, fam, pal, body].map((v, i) => { v = clamp(v, 0, 100); const s = v >= 84 ? 5 : v >= 64 ? 4 : v >= 44 ? 3 : v >= 24 ? 2 : 1; return { n: BMARK[i][0], i: BMARK[i][1], v, s, x: BMARK[i][2][s - 1] }; });
  },
  bioLines(c) {
    const { P, W, S, O, q, H, X, fr, tot } = c; const work = S && S.share === 'full' ? '하루를 여는 사람도, 닫는 사람도 나였습니다. 그것도 이름난 일입니다.' : !H.length ? '직장은 없었지만 하루하루는 비어 있지 않았습니다.' : W.fame > 60 ? '이름을 검색하면 내 얼굴이 먼저 나옵니다.' : tot > 120 ? '십 년 넘게 아침마다 같은 문을 열었습니다. 그것은 쉬운 일이 아닙니다.' : H.length > 3 ? '여러 문을 열고 닫았습니다. 덕분에 아는 길이 많습니다.' : '일하는 나는 아직 이야기의 가운데쯤입니다.';
    const life = this.kidLife() || (S ? q.l >= 72 ? `현관문을 열면 불이 켜져 있습니다. ${J(this.pn(S.id), '이', '가')} 묻습니다. "오늘은 뭐 먹을까?"` : q.l >= 40 ? `${J(this.pn(S.id), '과', '와')} 자주 다투고, 그보다 조금 더 자주 웃습니다.` : '같은 지붕 아래의 두 사람. 아직 하지 못한 말이 많이 남아 있습니다.' : P.lover ? `${J(this.pn(P.lover.id), '과', '와')} 나란히 걷습니다. 정해진 것은 없지만 서두르지 않습니다.` : X.hob && X.hob.v >= 50 && X.pet ? `${J(X.pet.n, '이', '가')} 발밑에서 자고, 주말은 ${JR(WHOB[X.hob.k].n)} 채웁니다. 더 필요한 것이 떠오르지 않습니다.` : X.pet ? `문을 열면 ${J(X.pet.n, '이', '가')} 미끄러지며 달려옵니다. 집은 그것으로 가득합니다.` : X.hob && X.hob.v >= 50 ? `나는 ${WHOB[X.hob.k].t[whob(X.hob.v) - 1]}입니다. 명함에는 없지만 가장 좋아하는 이름입니다.` : fr >= 4 ? '전화 한 통이면 달려올 친구들이 있습니다. 혼자 살지만 혼자였던 적은 없습니다.' : X.div ? '한 번 무너지고 다시 세운 집은 전보다 단단합니다.' : '조용한 저녁과 내가 고른 음악. 누구의 것도 아닌 내 하루입니다.');
    return [work, life];
  },
  bioArt(c) { const { P, Y, S, O, q, X } = c; return wscene(Y.home === 'yard' ? 'garden' : O && O.way === 'own' ? 'home' : 'night', [[this.look(), P.lover ? 68 : 86, 122, 'd', this.cut()], ...(P.lover ? [[this.plook(P.lover.id), 100, 122, 'd']] : []), ...(X.pet ? [[X.pet.k, 134, 124, 'd']] : []), ...(P.kd ? this.kidDolls() : [])], S && q.l >= 60 ? [[82, 14]] : []); },
  bioRows(c) {
    const { P, Y, W, S, O, q, H, X, net, fr } = c, D = P.deg, M = P.mil || {};
    return `<ul class="sum">${wrow('지금', this.pathText())}${H.length ? wrow('지나온 일터', `${H.length}곳`) + H.slice(-5).map(h => wrow(WJ[h.k].solo && h.k !== 'found' ? WJ[h.k].n : h.f, `${h.r}, ${ylen(Math.max(1, h.n))}`)).join('') : ''}${W.earn ? wrow('지금까지 번 돈', won(Math.round(W.earn))) : ''}${W.top ? wrow('가장 많이 번 달', `${won(Math.round(W.top))} (${W.topN})`) : ''}</ul><ul class="sum">${S ? wrow(this.spWord(), `${this.pn(S.id)}, ${S.job}`) + wrow('결혼', `${WSIZE[S.size].n}, ${ylen(Math.max(1, P.tm - S.at))} 전`) + wrow('부부 사이', Math.round(q.l), 0) + wrow('상대 부모님과', YBAND(S.in), 0) : wrow('연인', P.lover ? this.pn(P.lover.id) : '없음')}${X.div ? wrow('헤어진 결혼', `${X.div}번`) : ''}${wrow('사는 집', this.homeText())}${wrow('모두 합친 재산', won(net))}${O && O.loan ? wrow('집 대출', won(Math.round(O.loan))) : ''}${X.pet ? wrow('반려동물', `${X.pet.n} (${WPET[X.pet.k].n})`) : ''}${X.hob ? wrow('취미', `${WHOB[X.hob.k].n}${whob(X.hob.v) ? `, ${WHOB[X.hob.k].t[whob(X.hob.v) - 1]}` : ''}`) : ''}${wrow('가까운 친구', `${fr}명`)}</ul>${P.kd ? this.kidRows() : ''}<ul class="sum">${D ? wrow('졸업', UN(D.u, D.d)) : ''}${M.done && !(P.sex === 'f' && M.k === 'free') ? wrow('병역', M.k === 'free' ? '면제' : M.k === 'soc' ? '사회복무를 마침' : M.rank ? `${AFORCE[M.f]} ${M.rank}` : '마침') : ''}${wrow('전문성', Math.round(Y.pro), 0)}${['think', 'create', 'lang', 'move', 'power'].map(k => wrow(KIDLABEL[k] || LABEL[k], 'Lv' + Math.floor(P[k]), 0)).join('')}${wrow('성향', YMIND(P.mind), 0)}${wrow('엄마와', YBAND(P.rel.mom), 0)}${wrow('아빠와', YBAND(P.rel.dad), 0)}</ul>`;
  },
  // ---- 기록 창. end 면 아래에 다시 하기 단추가 붙는다
  async bioBox(end) {
    const P = G.P; this.busy = 1; this.joy = null; G.keys = {}; this.note(); if (!end) sfx('click'); const c = this.bioCtx(), N = this.names(c), Q = this.marks(c), B = c.B, got = bnames(), best = Q.reduce((a, b) => (b.v > a.v ? b : a)), low = Q.reduce((a, b) => (b.v < a.v ? b : a)); let tab = 0;
    if (end) { for (const n of N) got.add(n.k); G.bnames = [...got]; try { localStorage.setItem(BKEY, JSON.stringify([...got])); } catch (e) { } }
    const r = await ymodal('bio', (b, done) => {
      const el = (p, t, k, h) => { const e = document.createElement(t); if (k) e.className = k; if (h !== undefined) e.innerHTML = h; p.append(e); return e; }; el(b, 'div', 'pbar', `<b>${end ? '만 34세의 마지막 날' : '내 기록'}</b><span>${end ? '청년기 결산' : `만 ${BAT(Math.min(P.tm, WEND - 1))}세`}</span>`); const tb = el(b, 'div', 'fittab'), L = el(b, 'div', 'biol'), ch = el(b, 'div', 'ch');
      const T = [['별명', () => { const a = el(L, 'div', 'bioart'); a.append(this.bioArt(c)); const d = el(L, 'div', 'bioname', `<small>${end ? '사람들이 나를 부르는 말' : '지금까지 본 나는'}</small><h2>${N[0].n}</h2><p>${N[0].x}</p>`); if (N.length > 1) el(d, 'div', 'biosub', N.slice(1).map(n => `<span>${n.n}</span>`).join('')); el(L, 'p', 'biotxt', this.bioLines(c).join('<br>')); const A = BNAME.map(n => [n, got.has(n[0])]), k = A.filter(a => a[1]).length; el(L, 'h3', '', `모은 별명 <b>${k}</b> / ${BNAME.length}`); el(L, 'ul', 'bioall', A.sort((x, y) => y[1] - x[1]).map(([n, o]) => `<li class="${o ? 'on' : ''}"><b>${o ? typeof n[1] === 'function' ? { dad: '딸바보, 아들바보', hob: '취미의 장인', son: '효자, 효녀' }[n[0]] : n[1] : '?'}</b><span>${n[3]}</span></li>`).join('')); }],
        ['연표', () => { const G1 = {}; [...B.log].sort((x, y) => x[0] - y[0]).forEach(l => (G1[BAT(l[0])] ||= []).push(l)); const K = Object.keys(G1); if (!K.length) el(L, 'p', 'biotxt', '아직 적힌 것이 없습니다. 달을 보내면 큰일이 하나씩 적힙니다.'); for (const y of K) el(L, 'div', 'bioyr', `<b>만 ${y}세</b><ul>${G1[y].map(l => `<li style="--k:${BTYPE[l[1]] || '#7a6f8a'}"><i>${ycal(l[0])}월</i>${l[2]}</li>`).join('')}</ul>`); }],
        ['점수', () => { for (const m of Q) el(L, 'div', 'biomk', `<b>${m.n}</b><u>${[1, 2, 3, 4, 5].map(i => `<s class="${i <= m.s ? 'on' : ''}"></s>`).join('')}</u><span>${m.x}</span>`); el(L, 'p', 'biotxt', best.v - low.v < 14 ? '어느 한쪽으로 기울지 않았습니다. 고르게 살아온 날들입니다.' : `가장 빛난 것은 '${best.n}'입니다. '${low.n}'${J(low.n, '은', '는').slice(low.n.length)} ${end ? '다음 이야기의 몫으로 남겨 둡니다.' : '아직 채울 날이 많습니다.'}`); const n = c.n, S5 = Object.keys(B.n).filter(k => YSLOT[k]).sort((x, y) => n[y] - n[x]).slice(0, 5), all = Object.values(B.n).reduce((x, y) => x + y, 0); if (all) { el(L, 'h3', '', '시간을 쓴 곳'); for (const k of S5) el(L, 'div', 'bioth', `<b>${YSLOT[k].n}</b><u><s style="width:${Math.round(n[k] / n[S5[0]] * 100)}%;background:${YSLOT[k].c}"></s></u><span>${Math.round(n[k] / all * 100)}%</span>`); } }],
        ['표', () => el(L, 'div', '', this.bioRows(c))]];
      const paint = () => { tb.innerHTML = ''; T.forEach(([t], i) => { const e = el(tb, 'button', i === tab ? 'on' : '', t); e.id = 'bio-t' + i; e.onclick = () => { sfx('click'); tab = i; paint(); }; }); L.innerHTML = ''; T[tab][1](); L.scrollTop = 0; }; paint();
      for (const [t, v, k] of end ? [['취업부터 다시', 1, 'go'], ['대학부터 다시', 2, ''], ['로비로', 3, '']] : [['닫기', 0, 'go']]) { const e = el(ch, 'button', k, t); e.id = 'bio-x' + v; e.onclick = () => { sfx('click'); done(v); }; }
    }); if (G.scene !== this) return -1; if (!end) this.busy = 0; return r;
  },
  async finale() {
    const P = G.P, Y = P.yg, W = P.wk, was = Y.end && W.end; this.busy = 1; this.note(); Y.end = 1; W.end = 1; save(); const c = this.bioCtx(), N = this.names(c);
    if (!was) { sfx('win'); await ask({ title: '만 34세의 마지막 날', art: this.bioArt(c), scale: 2, text: [...this.bioLines(c), '계획표의 빈칸을 처음 채우던 날이 엊그제 같습니다.'], choices: [{ t: '지나온 날 돌아보기', cls: 'go' }] }); if (G.scene !== this) return; await ask({ title: N[0].n, art: styBustNow(), scale: 2, text: [`사람들은 나를 이렇게 부릅니다. ${N[0].x}`, N.length > 1 ? `${N.slice(1).map(n => `'${n.n}'`).join(', ')}${J(N.at(-1).n, '이라는', '라는').slice(N.at(-1).n.length)} 말도 듣습니다.` : '다른 이름은 아직 없습니다.'], choices: [{ t: '결산 보기', cls: 'go' }] }); if (G.scene !== this) return; sfx('level'); }
    const i = await this.bioBox(1); if (i < 0 || G.scene !== this) return; if (i === 3) { save(); return go(Lobby); } save(); Saves.keep(); if (i === 2) this.resetUni(); else this.reset(); go(Young);
  }
}); }
const styBustNow = (bg = '#ffe0b0') => styBust(G.P.sex, styOf(G.P), bg);
