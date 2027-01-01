// 등장인물의 이름. 새 게임마다 무작위로 정해 P.nm 에 적어 두고, 이어서 할 때는 그 이름을 그대로 쓴다. 이름이 없는 옛 저장은 처음 이름을 쓴다
// 받침이 있는 이름과 없는 이름을 나눠 둔다: 부대 사람처럼 글에 바로 들어가는 이름은 처음 이름과 받침을 맞춘다
const NPOOL = {
  m: ['민재', '지호', '현우', '시우', '진우', '정우', '건우', '선우', '승우', '은우', '태오', '준서', '현서', '지후', '시후', '승호', '은호', '준호', '수호', '재하', '윤호', '태호', '찬우', '도하', '민준', '도윤', '하준', '서준', '이준', '예준', '유준', '태민', '재현', '강훈', '은찬', '시윤', '도현', '지훈', '승현', '동현', '성민', '지환', '태윤', '우진', '현준', '재민', '규민', '정민', '준혁', '민혁', '해찬', '한결', '승민', '윤성', '주원', '로운'],
  f: ['수아', '지우', '유나', '소희', '세나', '지유', '아라', '예지', '은서', '민서', '윤서', '지아', '유리', '다해', '나래', '혜나', '은지', '예나', '시아', '서아', '이서', '채아', '해나', '서우', '서연', '하린', '나은', '지은', '가은', '예린', '채원', '아영', '수빈', '혜진', '다은', '서윤', '하윤', '소율', '지원', '유진', '소연', '채린', '민영', '예은', '수연', '하은', '다인', '아린', '세린', '시은', '유빈', '혜원', '아윤', '라온']
}, NSUR = ['박', '김', '이', '최', '정', '강', '조', '윤', '장', '임', '한', '오', '서', '신'];
const nbat = s => (s.charCodeAt(s.length - 1) - 0xAC00) % 28 > 0;
const NDEF = { xm: YXNAME.m, xf: YXNAME.f }; for (const id in YPAL) if (id !== 'x') NDEF[id] = YPAL[id].n;
function newNames() {
  const U = new Set(), N = {}, draw = (s, like) => { const L = NPOOL[s].filter(n => !U.has(n) && (!like || nbat(n) === nbat(like))), n = L[Math.floor(Math.random() * L.length)]; U.add(n); return n; };
  N.xm = draw('m'); N.xf = draw('f'); for (const id in NDEF) if (!N[id]) N[id] = id === 'ka' ? pick(NSUR) + ' 중사' : draw(YPAL[id].s || (id[0] === 'b' ? 'm' : 'f'), YPAL[id].mil ? NDEF[id] : ''); return N;
}
function nmApply(P) { const N = P && P.nm || NDEF; YXNAME.m = N.xm || NDEF.xm; YXNAME.f = N.xf || NDEF.xf; for (const id in NDEF) if (YPAL[id]) { YPAL[id].n = N[id] || NDEF[id]; if (FRIENDS[id]) FRIENDS[id].n = YPAL[id].n; } }
