// 나올 때의 아기: 그림을 고무처럼 휘지 않고, 머리·몸통·허벅지·종아리로 나눠 관절만 굽힌다
// 그림 좌표는 baby-data.js 한 장 안의 점. t = 정수리에서 발끝 쪽으로 잰 높이, x = 앞(얼굴)쪽이 큰 가로
const RIG = {
  birth: { f: 'birth', T: y => y, ax: 38, neck: 86, hip: 186, hc: [53, 45], np: [37, 84], top: 79, head: (x, t) => t < 97 && t < 78 + (x - 20) * .42, H: [32, 186], K: [51, 222] },
  down: { f: 'down', T: y => 273 - y, ax: 48, neck: 90, hip: 190, hc: [49, 45], np: [47, 90], top: 86, head: (x, t) => t < (x < 55 ? 86 + (x - 25) * .4 : 96), H: [47, 194] }
};
const rot = (v, a) => { const c = Math.cos(a), s = Math.sin(a); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c]; };
// g: 앞쪽이 발 쪽 방향의 왼쪽(1)인지 오른쪽(-1)인지. 각도는 모두 앞으로 굽는 쪽이 +
// pose: { hd: 머리 가운데, td: 머리에서 발 쪽 방향, neck, bend, hip, knee, wide } 또는 엉덩이가 기준이면 { hp, te }
function rigBaby(c, { S, sex, kind, g, pose: P }) {
  const n = c.width, m = c.height, q = c.getContext('2d'); q.clearRect(0, 0, n, m); if (!BB.ix) { loadBaby(); return {}; }
  const Z = RIG[kind], [ax, ay, w, h, , , nx, ny, tx, ty, K] = BABY_ART.f[Z.f], k = K / S, { L, W } = babyLut(sex, 280, true), I = BB.ix, bw = BB.w, wd = P.wide || 1;
  const front = e => [-g * e[1], g * e[0]], turn = (e, a) => rot(e, a * g), at = (o, e, t, x) => { const f = front(e); return [o[0] + e[0] * t + f[0] * x, o[1] + e[1] * t + f[1] * x]; }, len = (Z.hip - Z.neck) / k, B = P.bend || 0, cu = B / len;
  const arc = (o, e, a) => { if (Math.abs(cu) < 1e-4) return at(o, e, a, 0); const r = 1 / cu, f = front(e); return [o[0] + f[0] * r - f[0] * r * Math.cos(a * cu) + e[0] * r * Math.sin(a * cu), o[1] + f[1] * r - f[1] * r * Math.cos(a * cu) + e[1] * r * Math.sin(a * cu)]; };
  let N0, e0, eh; const hx = (Z.np[0] - Z.hc[0]) / k, ht = (Z.np[1] - Z.hc[1]) / k, ox = (Z.ax - Z.np[0]) / k * wd, ot = (Z.neck - Z.np[1]) / k;
  if (P.hd) { eh = P.td; e0 = turn(eh, P.neck || 0); N0 = at(at(P.hd, eh, ht, hx), e0, ot, ox); }
  else { const e1 = P.te; e0 = turn(e1, -B); const z = arc([0, 0], e0, len); N0 = [P.hp[0] - z[0], P.hp[1] - z[1]]; eh = turn(e0, -(P.neck || 0)); }
  const np = at(N0, e0, -ot, -ox), E1 = turn(e0, B), H1 = arc(N0, e0, len), parts = [];
  // 화면 점 → 그림 점
  const rigid = (o, e, x0, t0, sx = 1) => { const [fx, fy] = front(e), [ex, ey] = e, kx = k / sx; return (X, Y) => { const a = X - o[0], b = Y - o[1]; U = x0 + (a * fx + b * fy) * kx; T = t0 + (a * ex + b * ey) * k; }; }; let U = 0, T = 0;
  parts.push({ map: rigid(np, eh, Z.np[0], Z.np[1]), ok: Z.head });
  const f0 = front(e0), mapEnd = rigid(H1, E1, Z.ax, Z.hip, wd), mapTop = rigid(N0, e0, Z.ax, Z.neck, wd), C = Math.abs(cu) < 1e-4 ? null : [N0[0] + f0[0] / cu, N0[1] + f0[1] / cu], sg = Math.sign(cu), R0 = 1 / Math.abs(cu || 1);
  const spine = (X, Y) => { mapTop(X, Y); if (T < Z.neck) return; mapEnd(X, Y); if (T > Z.hip) return; if (!C) return; const a = X - C[0], b = Y - C[1]; T = Z.neck + Math.atan2(a * e0[0] + b * e0[1], -sg * (a * f0[0] + b * f0[1])) * R0 * k; U = Z.ax + (1 / cu - sg * Math.hypot(a, b)) * k / wd; };
  let foot = at(H1, E1, (Z.T(ty) - Z.hip) / k, 0);
  if (Z.H && !Z.K) {                                     // 정면 그림은 두 다리를 한 덩어리로 고관절에서 돌린다
    const hj = at(H1, E1, (Z.H[1] - Z.hip) / k, (Z.H[0] - Z.ax) / k * wd), eT = turn(E1, P.hip || 0); foot = at(hj, eT, 74 / k, 4 / k);
    parts.push({ map: rigid(hj, eT, Z.H[0], Z.H[1], wd), ok: (x, t) => t > 194 || (t > 180 && Math.hypot(x - 47, t - 194) < 38) }); parts.push({ map: spine, ok: (x, t) => t > Z.top && (t < 194 || Math.hypot(x - 47, t - 194) < 38) });
  } else if (Z.K) {
    const hj = at(H1, E1, (Z.H[1] - Z.hip) / k, (Z.H[0] - Z.ax) / k * wd), eT = turn(E1, P.hip || 0), kj = at(hj, eT, (Z.K[1] - Z.H[1]) / k, (Z.K[0] - Z.H[0]) / k * wd), eS = turn(eT, -(P.knee || 0)); foot = at(kj, eS, 50 / k, 0);
    parts.push({ map: rigid(hj, eT, Z.H[0], Z.H[1], wd), ok: (x, t) => t < 224 ? t > 188 || (t > 160 && Math.hypot(x - 32, t - 186) < 27 && t > 176 - (x - 32) * .1) : Math.hypot(x - 51, t - 222) < 19 });
    parts.push({ map: rigid(kj, eS, Z.K[0], Z.K[1], wd), ok: (x, t) => t > 222 || Math.hypot(x - 51, t - 222) < 18 });
    parts.push({ map: spine, ok: (x, t) => t > Z.top && (t < 188 || Math.hypot(x - 34, t - 186) < 31) });
  }
  const pts = [N0, H1, np, foot, at(np, eh, -86 / k, 0)], pad = 34 * S / 77 + 6, x0 = Math.max(1, Math.floor(Math.min(...pts.map(p => p[0])) - pad)), x1 = Math.min(n - 2, Math.ceil(Math.max(...pts.map(p => p[0])) + pad)), y0 = Math.max(1, Math.floor(Math.min(...pts.map(p => p[1])) - pad)), y1 = Math.min(m - 2, Math.ceil(Math.max(...pts.map(p => p[1])) + pad));
  const im = q.createImageData(n, m), D = new Uint32Array(im.data.buffer), id = new Uint8Array(n * m), look = (p, X, Y, mask) => { p.map(X, Y); const x = Math.round(U - .5), v = Math.round((Z.T(T) - .5)); if (x < 0 || v < 0 || x >= w || v >= h) return 0; const t = I[(ay + v) * bw + ax + x]; return t && L[t] && (!mask || p.ok(U, T)) ? t : 0; }, skin = px('#8a3d30');
  const near4 = new Uint8Array(64 * 64), hit = (X, Y) => { for (let r = 0; r < parts.length; r++) if (look(parts[r], X, Y, 1)) return r + 1; return 0; }; let who0 = 0; const mid = arc(N0, e0, len / 2), bone = [at(np, eh, -80 / k, 0), np, mid, H1, foot], R2 = (56 / k + 4) ** 2, far = (x, y) => { for (let i = 1; i < bone.length; i++) { const a = bone[i - 1], b = bone[i], dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1); if ((x - a[0] - dx * t) ** 2 + (y - a[1] - dy * t) ** 2 < R2) return false; } return true; };
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const b4 = (x - x0 >> 2) + (y - y0 >> 2) * 64; if (!near4[b4]) near4[b4] = far(x0 + (x - x0 & ~3) + 2, y0 + (y - y0 & ~3) + 2) ? 1 : 2; if (near4[b4] === 1) continue; who0 = hit(x + .5, y + .5); const h1 = hit(x + .17, y + .17), h2 = hit(x + .83, y + .83); if (!who0 && !h1 && !h2) continue; const one = who0 && who0 === h1 && who0 === h2, r0 = one ? who0 - 1 : 0, r1 = one ? who0 : parts.length; HITS.fill(0); let got = 0, best = 0, bv = 0; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const X = x + (i + .5) / 3, Y = y + (j + .5) / 3; for (let r = r0; r < r1; r++) { const t = look(parts[r], X, Y, 1); if (!t) continue; got++; const z = HITS[t] += W[t]; if (z > bv) { bv = z; best = t; } break; } } if (got > 4) { D[y * n + x] = L[best]; id[y * n + x] = who0; }
  }
  // 앞에 온 팔다리의 가장자리에는 살색 선을 넣고, 바깥은 검은 선으로 두른다
  if (parts.length > 2) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const o = y * n + x, a = id[o]; if (!a || a === parts.length) continue; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const b = id[o + i + j * n]; if (b > a && !look(parts[a - 1], x + .5 + i, y + .5 + j, 0)) { D[o] = skin; break; } } }
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const o = y * n + x; if (D[o]) continue; for (const d of [-1, 1, -n, n]) if (D[o + d] && D[o + d] !== LINED) { D[o] = LINED; break; } }
  q.putImageData(im, 0, 0); const nt = Z.T(ny), nl = (nx - Z.ax) / k * wd, a = (nt - Z.neck) / k, o = arc(N0, e0, a); return { navel: at(o, turn(e0, a * cu), 0, nl), hip: H1, neck: N0, foot };
}
