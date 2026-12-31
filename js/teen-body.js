// 청소년의 몸 가꾸기: 달마다 저절로 다니는 헬스장, 병원의 성장 주사
const YGYM = {
  free: { n: '자유 이용권', fee: 8, sk: { move: 10, power: 10 }, fat: -1.5, hp: -2, up: .3, x: '혼자서 꾸준히 다닙니다' },
  group: { n: '그룹 운동반', fee: 25, sk: { move: 20, power: 18 }, fat: -2.2, hp: -4, up: .5, x: '여럿이 모여 땀을 흘립니다' },
  pt: { n: '1대1 운동 지도', fee: 70, sk: { move: 30, power: 32 }, fat: -3, hp: -4, up: .8, x: '선생님이 자세와 식단까지 봐 줍니다' },
  pro: { n: '선수 육성반', fee: 160, sk: { move: 42, power: 42 }, fat: -3.5, hp: -7, up: 1, x: '체대 준비생들과 매일 훈련합니다' }
};
const YSHOT = { fee: 80, up: 5, pain: 5 };                // 다 자랄 때까지 내내 맞으면 +5cm
Object.assign(YACT, { gymreg: { n: '헬스장 등록', s: '달마다 저절로 운동' }, shot: { n: '성장 주사 상담', s: '키 재고 상담하기' } });
Object.assign(YICON, { shot: r => { r(4, 21, 5, 2, YK); r(7, 18, 3, 3, YK); r(8, 19, 1, 1, '#8d8a96'); for (let i = 0; i < 9; i++) { r(9 + i, 14 - i, 6, 6, YK); } for (let i = 0; i < 8; i++) r(11 + i, 14 - i, 3, 4, i < 4 ? '#8cc8ea' : '#fffdf6'); r(19, 5, 6, 2, YK); r(21, 3, 2, 6, YK); } });
Object.assign(Teen, {
  async gymBox() {
    const P = G.P, K = Object.keys(YGYM), inc = FAM[P.fam.k].inc, now = YGYM[P.gym]; this.busy = 1; this.joy = null; sfx('click');
    const i = await ask({ title: '헬스장 등록', text: [now ? `지금은 ${now.n}에 다닙니다. 달마다 ${won(now.fee)}이 나갑니다.` : '등록하면 달이 넘어갈 때마다 저절로 운동합니다. 운동신경과 힘이 오르고, 비만도가 줄고, 키 성장의 운동도 찹니다.', `가족의 돈은 ${won(P.fam.money)}이고, 달마다 ${won(inc)}이 들어옵니다.`], choices: [...K.map((k, n) => ({ t: `${YGYM[k].n}${P.gym === k ? ' (다니는 중)' : ''}`, sub: `달마다 ${won(YGYM[k].fee)}, 효과 ${'●'.repeat(n + 1)}${'○'.repeat(3 - n)}. ${YGYM[k].x}` })), ...(now ? ['그만 다니기'] : []), { t: '닫기', cls: 'go' }] }); if (G.scene !== this) return; this.busy = 0;
    if (i < K.length) { const C = YGYM[K[i]]; if (P.fam.money < C.fee) { say('집에 돈이 모자랍니다', 2.4); sfx('bad'); return; } P.gym = K[i]; sfx('good'); say(`${C.n}에 등록했습니다. 다음 달로 넘어갈 때부터 저절로 운동합니다`, 3.6); save(); } else if (now && i === K.length) { P.gym = null; say('헬스장을 그만두었습니다', 2.4); save(); }
  },
  gymMonth() {
    const P = G.P, C = YGYM[P.gym]; if (!C) return; if (P.fam.money < C.fee) { P.gym = null; this.out = '집에 돈이 모자라 헬스장을 그만두었습니다'; return; } P.fam.money -= C.fee; for (const k in C.sk) addSk(k, C.sk[k]); vit('fat', C.fat * clamp((P.fat + 4) / 14, 0, 1.4));   // 알맞은 몸이 되면 더 마르지는 않는다
    vit('hp', C.hp); const N = this.needs(); N.move = Math.min(1, N.move + C.up); this.feel('happy', 3, '운동하고 나니 개운합니다');
  },
  async shotBox() {
    const P = G.P, on = this.growing(), left = Math.round((1 - yr(YGROW[P.sex], P.tm / 12)) * 100), d = P.cm - yr(YCM[P.sex], this.yr()); this.busy = 1; this.joy = null; sfx('click');
    const i = await ask({ title: '성장 주사 상담', art: ybust(['doc', this.look()], '#cfe3dd'), scale: 2, text: on ? [`지금 키 ${P.cm.toFixed(1)}cm, 앞으로 자랄 힘이 ${left}% 남았습니다.`, d > 5 ? '"이미 또래보다 큰 편이에요. 꼭 맞을 필요는 없어요."' : '"다 자라기 전에 시작할수록 효과가 커요. 조금 따끔하고 비싸요."', `달마다 ${won(YSHOT.fee)}이 나가고, 지금부터 다 자랄 때까지 맞으면 ${(YSHOT.up * left / 100).toFixed(1)}cm쯤 더 큽니다. 가족의 돈은 ${won(P.fam.money)}입니다.`] : ['"성장판이 거의 닫혔어요. 이제는 주사를 맞아도 키가 크지 않아요."'], choices: on ? [P.shot ? '그만 맞기' : { t: '성장 주사 맞기', sub: `달마다 ${won(YSHOT.fee)}` }, { t: '닫기', cls: 'go' }] : ['알겠습니다'] }); if (G.scene !== this) return; this.busy = 0; if (!on || i) return;
    if (P.shot) { P.shot = 0; say('성장 주사를 그만 맞기로 했습니다', 2.6); save(); return; } if (P.fam.money < YSHOT.fee) { say('집에 돈이 모자랍니다', 2.4); sfx('bad'); return; } P.shot = 1; sfx('good'); this.feel('pain', YSHOT.pain, '성장 주사를 맞은 자리가 따끔합니다'); say('성장 주사를 시작했습니다. 달마다 저절로 맞습니다', 3.4); save();
  },
  shotMonth() {                                           // 이번 달에 맞았으면 1
    const P = G.P; if (!P.shot) return 0; if (!this.growing()) { P.shot = 0; this.out = '다 자라서 성장 주사를 그만 맞습니다'; return 0; } if (P.fam.money < YSHOT.fee) { P.shot = 0; this.out = '집에 돈이 모자라 성장 주사를 그만 맞습니다'; return 0; } P.fam.money -= YSHOT.fee; this.feel('pain', YSHOT.pain, '성장 주사를 맞은 자리가 따끔합니다'); return 1;
  }
});
