// 장면 전환과 화면 갱신
function go(s, arg) { G.scene && G.scene.exit && G.scene.exit(); $('stname').textContent = $('age').textContent = ''; $('mom').innerHTML = ''; G.scene = s;   // 앞 단계의 기록을 지운다
  G.floats = []; G.shake = 0; s.enter(arg); resize(); }
function paintSound() { $('b-sound').textContent = A.on ? '소리 끄기' : '소리 켜기'; }
$('b-sound').onclick = () => { A.on = !A.on; if (A.on) audioOn(); paintSound(); };
$('b-speed').onclick = () => { G.speed = G.speed === 1 ? 2 : G.speed === 2 ? 4 : 1; $('b-speed').textContent = G.speed + '배속'; sfx('click'); };
$('b-menu').onclick = async () => {
  if (G.modal) return; sfx('click');
  const i = await ask({ title: '잠시 멈춤', choices: [{ t: '계속하기', cls: 'go' }, '이 단계 처음부터', '로비로 나가기'] });
  if (i === 1) { if (G.scene === Womb) G.P = newLife(G.P.sex); if (G.scene === Infant || G.scene === Toddler || G.scene === Child || G.scene === Teen) G.scene.reset(); go(G.scene); } else if (i === 2) go(Lobby);
};
const MOVEKEY = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd' };
function tap() { audioOn(); if (!G.modal && G.scene && G.scene.tap) G.scene.tap(); }
$('stage').addEventListener('pointerdown', e => { if (e.target.closest('button')) return; e.preventDefault(); if (G.scene && G.scene.press) { audioOn(); if (!G.modal) G.scene.press(e); } else tap(); });
addEventListener('keydown', e => {
  if (e.target.tagName === 'BUTTON' && (e.code === 'Space' || e.code === 'Enter')) return;
  if (['Space', 'ArrowUp', 'Enter'].includes(e.code) && !(G.scene === Teen && e.code === 'ArrowUp')) { e.preventDefault(); if (!e.repeat) tap(); }
  if ((G.scene === Toddler || G.scene === Child || G.scene === Teen) && MOVEKEY[e.code]) { e.preventDefault(); if (!G.modal) G.keys[MOVEKEY[e.code]] = true; }
  if (/^(Digit|Numpad)[1-6]$/.test(e.code) && G.scene === Womb) Womb.act(ORDER[+e.code.slice(-1) - 1]);
  if (/^(Digit|Numpad)[1-6]$/.test(e.code) && G.scene === Infant) Infant.act(IORDER[+e.code.slice(-1) - 1]);
  if (G.scene === Birth && /^(Digit|Numpad)[1-3]$/.test(e.code)) Birth.aid(AID[+e.code.slice(-1) - 1].k);
  if (G.scene === Birth && e.code === 'ArrowDown' && !e.repeat) Birth.strain();
  if (e.code === 'Escape' && !$('hud').hidden) $('b-menu').click();
});
addEventListener('keyup', e => { if (MOVEKEY[e.code]) G.keys[MOVEKEY[e.code]] = false; });
addEventListener('blur', () => { G.keys = {}; });
let last = 0;
function frame(now) {
  requestAnimationFrame(frame);                         // 먼저 예약해 두어, 한 장면에서 오류가 나도 화면이 멈추지 않는다
  const dt = Math.min(.04, (now - last) / 1000 || 0); last = now; G.t += dt;
  if (!G.modal) { G.scene.update(dt); if (capTimer > 0 && (capTimer -= dt) <= 0) say(''); }
  G.scene.draw(dt); tickAudio();
}
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({ sex: Lobby.sex, at: G.scene === Sperm ? Sperm.reg : -1, P: G.scene === Womb || G.scene === Birth || G.scene === Csec || (G.scene === Infant && G.P.stage === 'infant') || (G.scene === Toddler && G.P.stage === 'toddler') || (G.scene === Child && G.P.stage === 'child') || G.scene === Teen ? G.P : null }));
async function boot(d) {
  await Promise.all([loadBaby(), loadImages(['street', 'birth', 'front', 'mom-face', 'mom-up', 'infant-m', 'infant-f', 'feed', 'after', 'kid-m', 'kid-f', 'cast', 'prof-m', 'prof-f', 'child-m', 'child-f', 'pals', 'child-prof-m', 'child-prof-f', 'teen-cast', 'teen-prof-m1', 'teen-prof-m2', 'teen-prof-m3', 'teen-prof-m4', 'teen-prof-f1', 'teen-prof-f2', 'teen-prof-f3', 'teen-prof-f4', ...MOM.map((m, i) => 'mom' + i), ...AGES.flatMap(a => [a + '_m', a + '_f'])]), Promise.race([document.fonts.load('12px G11'), new Promise(r => setTimeout(r, 2500))])]).catch(() => { });
  G.fontReady = 1; paintSound(); if (d && d.sex) Lobby.sex = d.sex;
  if (d && d.P) { G.P = d.P; go(d.P.stage === 'womb' ? Womb : d.P.stage === 'infant' ? Infant : d.P.stage === 'toddler' ? Toddler : d.P.stage === 'child' ? Child : d.P.stage === 'teen' ? Teen : d.P.birth.type === 'csec' ? Csec : Birth); } else if (d && d.at >= 0) { G.P = newLife(Lobby.sex); go(Sperm, d.at); } else go(Lobby);
  requestAnimationFrame(frame);
}
hot && hot.ready ? hot.ready(boot) : boot(hot && hot.data);
