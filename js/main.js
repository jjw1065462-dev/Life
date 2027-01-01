// 장면 전환과 화면 갱신
const isY = () => G.scene === Teen || G.scene === Young || G.scene === Army;   // 청소년과 청년은 조작이 같다
function go(s, arg) { G.scene && G.scene.exit && G.scene.exit(); $('stname').textContent = $('age').textContent = ''; $('mom').innerHTML = ''; if (G.alt && ![Sperm, Birth, Csec].includes(s)) { G.P = G.alt.P; G.alt = null; } if (!G.alt) nmApply(G.P); G.scene = s;   // 앞 단계의 기록을 지운다
  G.floats = []; G.shake = 0; s.enter(arg); resize(); }
function paintSound() { $('b-sound').textContent = A.on ? '소리 끄기' : '소리 켜기'; }
$('b-sound').onclick = () => { A.on = !A.on; if (A.on) audioOn(); paintSound(); };
$('b-speed').onclick = () => { G.speed = G.speed === 1 ? 2 : G.speed === 2 ? 4 : 1; $('b-speed').textContent = G.speed + '배속'; sfx('click'); };
$('b-menu').onclick = async () => {
  if (G.modal || isY() && G.scene.busy) return; sfx('click');
  const i = await ask({ title: '잠시 멈춤', choices: [{ t: '계속하기', cls: 'go' }, { t: '저장하기', sub: '칸을 골라 따로 남기기' }, { t: '불러오기', sub: '저장한 게임 이어하기' }, '이 단계 처음부터', { t: '로비로 나가기', sub: '하던 게임은 자동 저장' }] });
  if (i === 1) saveBox(); else if (i === 2) loadBox(); else if (i === 3 && G.alt) { G.alt.life = 0; go(G.scene, G.scene === Sperm ? 3 : undefined); } else if (i === 3) { save(); Saves.keep(); if (G.scene === Womb) G.P = newLife(G.P.sex); if (G.scene === Infant || G.scene === Toddler || G.scene === Child || isY()) G.scene.reset(); go(G.scene === Army ? Young : G.scene); } else if (i === 4) { save(); Saves.push(); go(Lobby); }
};
const MOVEKEY = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd' };
// 아이패드와 아이폰: 두 번 눌러 커지기, 두 손가락 확대, 화면 전체가 끌려 움직이는 것을 막는다
for (const n of ['gesturestart', 'gesturechange', 'dblclick']) document.addEventListener(n, e => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', e => { if (e.touches.length > 1 || !e.target.closest || !e.target.closest('#box,#more')) e.preventDefault(); }, { passive: false });
// 다른 앱에 다녀오거나 그림 메모리를 잃으면 모아 둔 배경을 새로 그린다
const fresh = () => { textCache.clear(); if (isY()) G.scene.bgKey = ''; resize(); if (G.scene && G.scene.resize) G.scene.resize(); };
cv.addEventListener('contextrestored', fresh); document.addEventListener('visibilitychange', () => { if (!document.hidden) fresh(); });
function tap() { audioOn(); if (!G.modal && G.scene && G.scene.tap) G.scene.tap(); }
$('stage').addEventListener('pointerdown', e => { if (e.target.closest('button')) return; e.preventDefault(); if (G.scene && G.scene.press) { audioOn(); if (!G.modal) G.scene.press(e); } else tap(); });
addEventListener('keydown', e => {
  if (e.target.tagName === 'BUTTON' && (e.code === 'Space' || e.code === 'Enter')) return;
  if (['Space', 'ArrowUp', 'Enter'].includes(e.code) && !(isY() && e.code === 'ArrowUp')) { e.preventDefault(); if (!e.repeat) tap(); }
  if ((G.scene === Toddler || G.scene === Child || isY()) && MOVEKEY[e.code]) { e.preventDefault(); if (!G.modal) G.keys[MOVEKEY[e.code]] = true; }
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
if (hot && hot.snapshot) hot.snapshot(() => ({ sex: Lobby.sex, at: G.scene === Sperm ? Sperm.reg : -1, P: G.alt ? G.alt.P : G.scene === Womb || G.scene === Birth || G.scene === Csec || (G.scene === Infant && G.P.stage === 'infant') || (G.scene === Toddler && G.P.stage === 'toddler') || (G.scene === Child && G.P.stage === 'child') || isY() ? G.P : null }));
async function boot(d) {
  await Promise.all([loadBaby(), loadImages(['street', 'birth', 'front', 'mom-face', 'mom-up', 'infant-m', 'infant-f', 'feed', 'after', 'kid-m', 'kid-f', 'cast', 'prof-m', 'prof-f', 'child-m', 'child-f', 'pals', 'child-prof-m', 'child-prof-f', 'teen-cast', 'young-cast', 'army-cast', 'work-cast', 'wed-cast', 'kid-cast', 'more-cast', 'teen-prof-m9', 'teen-prof-f9', 'teen-prof-m1', 'teen-prof-m2', 'teen-prof-m3', 'teen-prof-m4', 'teen-prof-f1', 'teen-prof-f2', 'teen-prof-f3', 'teen-prof-f4', ...MOM.map((m, i) => 'mom' + i), ...AGES.flatMap(a => [a + '_m', a + '_f'])]), Promise.race([document.fonts.load('12px G11'), new Promise(r => setTimeout(r, 2500))])]).catch(() => { });
  G.fontReady = 1; G.live = 1; Saves.boot(); fit(); paintSound(); if (d && d.sex) Lobby.sex = d.sex;
  if (d && d.P) { G.P = d.P; go(lifeScene(d.P)); } else if (d && d.at >= 0) { G.P = newLife(Lobby.sex); go(Sperm, d.at); } else go(Lobby);
  requestAnimationFrame(frame);
}
hot && hot.ready ? hot.ready(boot) : boot(hot && hot.data);
