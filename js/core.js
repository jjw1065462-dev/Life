// 엔진: 화면, 상태, 상태창, 대화창, 소리, 저장
const hexNum = h => parseInt(h.slice(1), 16), clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const $ = id => document.getElementById(id);
const cv = $('cv'); let cx = cv.getContext('2d');           // 태아 단계 창은 잠깐 다른 그림판에 그린다
const V = { w: 200, h: 200 };                       // 도트 단위 화면 크기
const G = { scene: null, t: 0, speed: 1, modal: 0, keys: {}, P: null, floats: [], shake: 0 };
const calmMotion = matchMedia('(prefers-reduced-motion:reduce)').matches;
const rand = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const R = (x, y, w, h, c, k = cx) => { k.fillStyle = c; k.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };

function resize() {
  const s = $('stage'), d = (window.devicePixelRatio || 1) * UI, W = s.clientWidth * d, H = s.clientHeight * d;
  if (!W || !H) return;
  let k = Math.min(W / 200, H / ((G.scene && G.scene.minH || 235) * (UI > 1 && !G.land ? 1.2 : 1)));   // 태블릿을 세로로 들면 상태창이 커지므로 그림을 조금 넓게 잡는다
  k = k >= 2 ? Math.floor(k) : Math.max(.75, Math.floor(k * 4) / 4); if (G.scene && G.scene.fine) k = Math.max(1, Math.round(Math.min(W / 390, H / 400)));   // 청소년부터는 도트가 두 배 촘촘하다
  V.w = Math.ceil(W / k); V.h = Math.ceil(H / k);
  if (cv.width !== V.w || cv.height !== V.h) { cv.width = V.w; cv.height = V.h; }
  cv.style.width = V.w * k / d + 'px'; cv.style.height = V.h * k / d + 'px';
  cx.imageSmoothingEnabled = false;
  G.scene && G.scene.resize && G.scene.resize(); if (G.scene && G.live) G.scene.draw(0);   // 크기를 바꾸면 캔버스가 비므로 그 자리에서 다시 그린다
}
// 태블릿: 글자 도트가 뭉개지지 않는 배수로 화면 전체를 키우고, 가로로 들면 단추를 오른쪽에 모은다
let UI = 1;
function fit() {
  const W = innerWidth, H = innerHeight, d = window.devicePixelRatio || 1, land = W > H, touch = navigator.maxTouchPoints > 0; let u = 1;
  if (touch && Math.min(W, H) >= 600) for (let n = Math.floor(d) + 1; n / d <= 1.7; n++) if (land ? W / (n / d) >= 700 && H / (n / d) >= 490 : W / (n / d) >= 490 && H / (n / d) >= 660) u = n / d;
  UI = u; const g = $('game'); g.style.setProperty('--ui', u); g.classList.toggle('tab', u > 1); g.classList.toggle('wide', W / u >= 760); G.flat = land && H / u <= (u > 1 ? 720 : 500); side();
}
const stageObserver = new ResizeObserver(resize); stageObserver.observe($('stage'));

// 캔버스 안 글자: 12px 갈무리를 찍고 반투명 픽셀을 없애 도트로 만든다
const textCache = new Map();
function ptext(str, x, y, color = '#fff8e6', { align = 'left', line = '#2b2147', k = cx } = {}) {
  const key = str + color + line; let s = textCache.get(key);
  if (!s) {
    if (textCache.size > 300) textCache.clear();
    const c = document.createElement('canvas'), q = c.getContext('2d', { willReadFrequently: true }); q.font = '12px G11,sans-serif';
    c.width = Math.ceil(q.measureText(str).width) + 4; c.height = 17; q.font = '12px G11,sans-serif'; q.textBaseline = 'alphabetic'; q.fillStyle = '#fff'; q.fillText(str, 2, 12);
    const im = q.getImageData(0, 0, c.width, 17), d = im.data, on = i => i >= 0 && i < d.length && src[i + 3] > 120, src = d.slice();
    const a = hexNum(color), b = line ? hexNum(line) : 0;
    for (let i = 0; i < d.length; i += 4) {
      const px = (i / 4) % c.width; let n = 0;
      if (on(i)) n = a; else if (b && ((px > 0 && on(i - 4)) || (px < c.width - 1 && on(i + 4)) || on(i - c.width * 4) || on(i + c.width * 4))) n = b;
      d[i] = (n >> 16) & 255; d[i + 1] = (n >> 8) & 255; d[i + 2] = n & 255; d[i + 3] = n ? 255 : 0;
    }
    q.putImageData(im, 0, 0); s = c; if (G.fontReady) textCache.set(key, s);
  }
  k.drawImage(s, Math.round(x - (align === 'center' ? s.width / 2 : align === 'right' ? s.width : 0)), Math.round(y - 12));
  return s.width;
}
function floatText(str, x, y, color = '#ffcf4a') { G.floats.push({ str, x, y, color, t: 0 }); if (G.floats.length > 8) G.floats.shift(); }
function drawFloats(dt, camX = 0) {
  for (const f of G.floats) { f.t += dt; ptext(f.str, clamp(f.x - camX, 30, V.w - 30), f.y - f.t * 16, f.color, { align: 'center' }); }
  G.floats = G.floats.filter(f => f.t < 1.3);
}

// ---- 상태
const NAMES = ['튼튼이', '콩이', '복덩이', '별이', '꼬물이', '사랑이', '찰떡이', '봄이'];
function newLife(sex, name) {
  const fav = pick(['book', 'song', 'talk']), mom = { book: rand(.7, 1.2), song: rand(.7, 1.2), talk: rand(.7, 1.2) };
  mom[fav] = 2.3;
  const pref = pick(['natural', 'csec']), csec = Math.random() < (pref === 'csec' ? .75 : .25), r = Math.random();   // 전체로는 반반이지만, 대개 엄마가 바라는 쪽으로 잡힌다
  return {
    v: 1, sex, nm: name ? undefined : newNames(), name: name || pick(NAMES), stage: 'sperm', clock: 0, tries: 0,
    hp: 80, maxHp: 100, stress: 10, immune: 12, immuneB: 0, create: 0, think: 0, lang: 0, move: 0, power: 0, rebel: 0, fat: rand(-6, 6), grow: .5,
    mom, fav, bornFav: fav, birth: { type: csec ? 'csec' : 'natural', comp: csec ? 'none' : r < .2 ? 'macro' : r < .4 ? 'breech' : 'none', known: false, pref, hpLoss: 0, stressGain: 0 },
    gene: { h: rand(.972, 1.03), looks: rand(48, 74), late: Math.random() < .82, men: 10.2 + Math.random() * 1.7 },
    kg0: 3.3, cm0: 50, love: null, close: 0, log: [], done: {}, bored: {}, walked: 0
  };
}
// 엄마의 성향: 자연분만을 바라거나(natural), 무서워한다(csec). 바라지 않는 방법이면 정신력이 줄어든 채 시작한다
const WISH = { cost: 20, go: 12, natural: ['엄마는 자기 힘으로 낳고 싶어 합니다.', '"꼭 자연분만으로 만나고 싶어요."'], csec: ['엄마는 자연분만을 무서워합니다.', '"자연분만은 너무 무서워요. 수술로 낳고 싶어요."'] };
const wish = () => G.P.birth.pref ||= pick(['natural', 'csec']), against = type => wish() !== type;
const wishSub = type => against(type) ? `엄마가 바라지 않아 정신력이 ${WISH.cost} 줄어듦` : '엄마가 바라는 방법';
// 분만으로 엄마 몸이 상한 정도(0~1). 클수록 수유할 때 젖이 적거나 안 나오기 쉽다
const hurtWord = h => h < .3 ? '좋음' : h < .45 ? '지침' : '많이 지침', hurtNote = h => h < .3 ? '엄마 몸이 괜찮아 젖도 잘 나올 것 같습니다.' : h < .45 ? '엄마가 지쳐 있어 젖이 적을 수 있습니다.' : '엄마 몸이 많이 상해 젖이 적거나 안 나올 수 있습니다.';
const SKILL = { create: 1, think: 1, lang: 1, move: 1, power: 1 };
const LABEL = {
  hp: '체력', stress: '스트레스', immune: '면역력', create: '창의력', think: '사고력', lang: '언어', move: '이동', fat: '비만도', power: '힘', rebel: '반항도'
};
const KIDLABEL = { think: '추론', lang: '사교성', move: '운동신경' };
const COLOR = { hp: '#ff6b6b', stress: '#b79cf0', immune: '#7fd6a2', create: '#ffb14a', think: '#6fc3f0', lang: '#f59ac0', move: '#c8e06a', fat: '#e8c48a', power: '#ff8c5a', rebel: '#e0574f' };
const labelOf = k => (['child', 'teen', 'young'].includes(G.P.stage) && KIDLABEL[k]) || LABEL[k];
function addSk(k, a) {
  const P = G.P, before = Math.floor(P[k]); P[k] = Math.max(0, P[k] + a / (5 + P[k] * .9));
  if (Math.floor(P[k]) > before) { sfx('level'); flashStat(k); if (G.scene.levelUp) G.scene.levelUp(k); }
}
function vit(k, a) {
  const P = G.P; P[k] = clamp(P[k] + a, k === 'fat' ? -30 : 0, k === 'hp' ? P.maxHp : 100);
}
let statKeys = [];
function buildStats(keys) {
  statKeys = keys; const s = $('stats'); s.className = keys.length > 7 ? 'n10' : keys.length > 6 ? 'n7' : '';
  s.innerHTML = keys.map(k => `<div class="st" id="st-${k}" style="--c:${COLOR[k]}"><div><span>${labelOf(k)}</span><span></span></div><u><s></s></u></div>`).join('');
}
function flashStat(k) { const e = $('st-' + k); if (e) { e.classList.remove('up'); void e.offsetWidth; e.classList.add('up'); } }
function paintStats() {
  const P = G.P, tight = statKeys.length > 7 && G.land && innerWidth / UI < 620; if (!P) return;   // 좁은 가로 화면에서는 Lv를 뺀다
  for (const k of statKeys) {
    const e = $('st-' + k); if (!e) continue;
    let txt, w;
    if (SKILL[k]) { txt = (tight ? '' : 'Lv') + Math.floor(P[k]); w = (P[k] % 1) * 100; }
    else if (k === 'hp') { txt = Math.round(P.hp) + (P.maxHp > 100 ? '/' + P.maxHp : ''); w = P.hp / P.maxHp * 100; }
    else if (k === 'immune') { txt = Math.round(P.immune + P.immuneB); w = P.immune + P.immuneB; }
    else if (k === 'fat') { txt = (P.fat >= 0 ? '+' : '') + Math.round(P.fat) + '%'; w = clamp((P.fat + 30) * 1.1, 2, 100); }
    else { txt = Math.round(P[k]); w = P[k]; }
    const v = e.firstChild.lastChild; if (v.textContent !== '' + txt) v.textContent = txt;
    e.lastChild.firstChild.style.width = clamp(w, 0, 100) + '%';
  }
}
function hud(stage, age, prog) {
  if ($('stname').textContent !== stage) $('stname').textContent = stage;
  if ($('age').textContent !== age) $('age').textContent = age;
  $('prog').firstChild.style.width = clamp(prog * 100, 0, 100) + '%';
}
function note(age, text) { G.P.log.push([age, text]); }

let capTimer = 0;
function say(text, sec = 3.2) { $('cap').innerHTML = ''; if (text) { const s = document.createElement('span'); s.textContent = text; $('cap').append(s); } capTimer = sec; }

// ---- 대화창. 고른 버튼의 번호로 끝나는 Promise
function ask({ title, text, html, art, scale = 3, choices = ['계속'], onOpen }) {
  G.modal++; G.keys = {}; $('modal').hidden = false; const b = $('box'); b.innerHTML = ''; b.className = '';
  if (art) { art.style.width = art.width * scale + 'px'; b.append(art); }
  const h = document.createElement('h2'); h.textContent = title; b.append(h);
  for (const t of [].concat(text || [])) { const p = document.createElement('p'); p.textContent = t; b.append(p); }
  if (html) { const d = document.createElement('div'); d.innerHTML = html; b.append(d); }
  const c = document.createElement('div'); c.className = 'ch'; b.append(c); b.scrollTop = 0;
  return new Promise(res => {
    const t0 = performance.now();
    choices.forEach((o, i) => {
      o = typeof o === 'string' ? { t: o } : o; const e = document.createElement('button'); e.textContent = o.t; e.id = 'ans-' + i;
      if (o.sub) { const s = document.createElement('small'); s.textContent = o.sub; e.append(s); }
      e.className = o.cls || (i === 0 && choices.length === 1 ? 'go' : '');
      e.onclick = () => { if (c.done || performance.now() - t0 < 350) return; c.done = 1; sfx('click'); $('modal').hidden = true; G.modal--; res(i); };
      c.append(e);
    });
    onOpen && onOpen(b);
  });
}

// ---- 소리: 짧은 칩튠
const A = { ctx: null, on: true, song: null, step: 0, next: 0 };
const N = s => { const m = /^([A-G])(#?)(\d)$/.exec(s); return 440 * 2 ** (({ C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 }[m[1]] + (m[2] ? 1 : 0) + (m[3] - 4) * 12) / 12); };
function tone(f, at, len, vol, type = 'square', to) {
  const c = A.ctx, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, at);
  if (to) o.frequency.exponentialRampToValueAtTime(to, at + len);
  g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(.0008, at + len); o.connect(g).connect(A.out); o.start(at); o.stop(at + len + .02);
}
function noise(at, len, vol) {
  const c = A.ctx, b = c.createBuffer(1, c.sampleRate * len, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; g.gain.value = vol; s.connect(g).connect(A.out); s.start(at);
}
function audioOn() {
  if (A.ctx || !A.on) return; try { A.ctx = new (window.AudioContext || window.webkitAudioContext)(); A.out = A.ctx.createGain(); A.out.gain.value = .5; A.out.connect(A.ctx.destination); A.next = A.ctx.currentTime + .1; } catch (e) { A.on = false; }
}
function sfx(n) {
  if (!A.ctx || !A.on || (G.scene && G.scene.mute)) return; const t = A.ctx.currentTime;
  if (n === 'click') tone(660, t, .06, .12);
  else if (n === 'swim') tone(320, t, .09, .1, 'triangle', 620);
  else if (n === 'hit') { noise(t, .18, .2); tone(200, t, .25, .15, 'square', 60); }
  else if (n === 'level') ['C5', 'E5', 'G5', 'C6'].forEach((k, i) => tone(N(k), t + i * .07, .14, .12));
  else if (n === 'good') { tone(880, t, .07, .12); tone(1320, t + .07, .12, .12); }
  else if (n === 'bad') tone(240, t, .22, .14, 'square', 130);
  else if (n === 'kick') tone(150, t, .1, .3, 'sine', 70);
  else if (n === 'push') tone(110 + rand(30), t, .07, .16, 'triangle', 80);
  else if (n === 'scream') { tone(520, t, .5, .1, 'sawtooth', 940); tone(700, t + .4, .35, .08, 'sawtooth', 380); }
  else if (n === 'cry') for (let i = 0; i < 3; i++) tone(680, t + i * .34, .28, .1, 'sawtooth', 430);
  else if (n === 'win') ['G4', 'C5', 'E5', 'G5', 'E5', 'G5', 'C6'].forEach((k, i) => tone(N(k), t + i * .1, .2, .13));
  else if (n === 'breath') noise(t, .32, .07);
  else if (n === 'step') noise(t, .03, .05);
  else if (n === 'drill') { tone(180 + rand(60), t, .08, .16, 'triangle', 420); noise(t, .04, .05); }
  else if (n === 'fert') ['C5', 'E5', 'G5', 'B5', 'E6'].forEach((k, i) => { tone(N(k), t + i * .09, .5, .1, 'triangle'); });
}
// 브람스 자장가와 반짝반짝 작은 별(둘 다 공유 저작물), 나머지는 새로 쓴 선율
const SONGS = {
  lobby: { bpm: 200, a: 'E5 . G5 . C6 . B5 G5 A5 . . . G5 . . . F5 . A5 . D5 . . F5 E5 . . . . . . .', b: 'C3 . G3 . C3 . G3 . F3 . C4 . C3 . G3 . F3 . C4 . G3 . D4 . C3 . G3 . C3 . . .' },
  sperm: { bpm: 330, a: 'A4 . C5 . E5 . C5 . A4 . C5 . E5 G5 E5 . G4 . B4 . D5 . B4 . G4 . B4 . D5 E5 D5 .', b: 'A2 . A3 . A2 . A3 . A2 . A3 . A2 . A3 . G2 . G3 . G2 . G3 . G2 . G3 . G2 . G3 .' },
  womb: { bpm: 170, w: 'triangle', a: 'E4 E4 G4 . . . E4 E4 G4 . . . E4 G4 C5 . B4 . A4 . A4 . G4 . D4 E4 F4 . D4 . D4 E4 F4 . . . D4 F4 B4 A4 G4 . B4 . C5 . . .', b: 'C3 . G3 . E3 . C3 . G3 . E3 . C3 . E3 . F3 . F3 . C3 . G2 . D3 . G2 . B2 . D3 . G2 . B2 . G2 . C3 . E3 .' },
  infant: { bpm: 210, w: 'triangle', a: 'C5 . C5 . G5 . G5 . A5 . A5 . G5 . . . F5 . F5 . E5 . E5 . D5 . D5 . C5 . . .', b: 'C3 . E3 . G3 . E3 . F3 . A3 . E3 . G3 . D3 . F3 . C3 . E3 . G2 . B2 . C3 . . .' },
  toddler: { bpm: 280, a: 'G4 . C5 D5 E5 . C5 . D5 . G4 . . . G4 . A4 . D5 E5 F5 . D5 . E5 . . . . . . .', b: 'C3 . G3 . E3 . G3 . G2 . D3 . B2 . D3 . F3 . C3 . A2 . C3 . C3 . G3 . C3 . . .' },
  child: { bpm: 310, a: 'C5 E5 G5 . E5 . C5 . D5 F5 A5 . F5 . D5 . B4 D5 G5 . F5 . D5 . E5 . C5 . . . G4 .', b: 'C3 . E3 . G3 . E3 . D3 . F3 . A3 . F3 . G2 . B2 . D3 . B2 . C3 . G3 . C3 . . .' }
};
function play(name) { A.song = SONGS[name]; A.step = 0; if (A.song && !A.song.x) { A.song.x = [A.song.a.split(' '), A.song.b.split(' ')]; } }
function tickAudio() {
  if (!A.ctx || !A.on || !A.song || document.hidden) return; const s = A.song, len = 60 / s.bpm; if (A.next < A.ctx.currentTime - .5) A.next = A.ctx.currentTime + .05;
  while (A.next < A.ctx.currentTime + .15) {
    const a = s.x[0][A.step % s.x[0].length], b = s.x[1][A.step % s.x[1].length];
    if (a !== '.') tone(N(a), A.next, len * 1.9, .045, s.w || 'square'); if (b !== '.') tone(N(b), A.next, len * 1.7, .07, 'triangle');
    A.next += len; A.step++;
  }
}

// ---- 조작판
function pad(cls, html) { const p = $('pad'); p.className = cls || ''; p.innerHTML = html || ''; side(); return p; }
// 휴대폰 가로: 단추가 있는 장면은 상태창과 단추를 오른쪽 판으로 모은다
function side() { const g = $('game').classList; G.land = G.flat && !!$('pad').firstChild; g.toggle('flat', !!G.flat); g.toggle('land', G.land); }
for (const n of ['resize', 'orientationchange']) addEventListener(n, () => { fit(); resize(); });
new MutationObserver(() => $('game').classList.toggle('shade', !$('modal').hidden)).observe($('modal'), { attributes: true, attributeFilter: ['hidden'] });   // 창 뒤의 어둠은 따로 서서히 바뀌어, 창이 이어 떠도 깜빡이지 않는다
const slim = () => V.w < 330 || UI > 1 && !G.land;          // 상태창이 화면 위를 다 덮는 배치
const hudEnd = () => G.land ? 10 : ($('hud').offsetTop + $('hud').offsetHeight + 8) * V.h / $('stage').clientHeight;   // 상태창 아래 끝(도트)
function hold(el, key) {
  const on = e => { e.preventDefault(); G.keys[key] = true; }, off = () => { G.keys[key] = false; };
  el.addEventListener('pointerdown', on); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(n, off);
  el.addEventListener('contextmenu', e => e.preventDefault());
}
