// The neighbour upstairs: one big body for all of them, dressed by a skin. A pose is a set of numbers; the face is drawn through a warp, so that it can wobble, sag and melt.
import { C, TAU, rad, lerp, clamp, step, pen, dots, curve, poly, oval, fill, line, at, solid, noodle, Rig } from './pen.js';
const c0 = [312, 255], A = rad(22); export const unb = ([x, y, k]) => { const dx = x - c0[0], dy = y - c0[1]; return [dx * Math.cos(A) - dy * Math.sin(A), dx * Math.sin(A) + dy * Math.cos(A), k]; }, U = l => l.map(unb);
// points read off an enlarged picture: x0, y0 its corner, k its scale
export const TB = (x0, y0, k, l) => U(l.map(([x, y, c]) => [x0 + x / k, y0 + y / k, c]));
export const HEADB = U([[282, 127], [315, 134], [342, 151], [360, 169], [380, 197], [400, 230], [411, 257], [415, 285], [411, 312], [400, 339], [380, 361], [355, 375], [327, 379], [300, 374], [280, 364], [262, 346], [250, 325], [239, 300], [238, 268], [234, 242], [222, 222], [207, 212, 1], [207, 196], [211, 176], [220, 156], [237, 140], [260, 130]]);
const EAR = U([[237, 272], [228, 266], [217, 267], [208, 277], [208, 290], [216, 300], [229, 303], [241, 296]]), EARIN = [[[214.5, 281], [219, 276], [227, 280], [233, 287]], [[227, 292.5], [223, 286], [227, 281]]].map(U), CHIN = U([[348, 326], [355, 318], [367, 313]]);
const SOLE = [[-17, 3], [-13, -13], [4, -17], [26, -14], [44, -18], [57, -25], [70, -23], [74, -12], [66, -5], [70, 4], [66, 13], [54, 20], [36, 15], [16, 17], [-4, 18], [-14, 13]], SIDE = [[-15, -6], [-17, 6], [-9, 13, 1], [18, 13], [48, 13, 1], [57, 8], [51, -1], [32, -6], [15, -13], [9, -24, 1], [-9, -24, 1]];

// ---- the faces, from pleased to ruined. e: eyes, b: brows, m: mouth
export const FACE = {
  calm:   { eo: .55, er: 1, px: 2, py: 1, ps: 1, bh: 0, ba: -.06, mx: 14, my: 44, mw: 17, mh: .1, ml: 7, mb: -7, mr: 0, mf: 0, mt: 0, mg: 0, melt: 0, odd: 0, sweat: 0 },
  hum:    { eo: .32, er: 1, px: 3, py: -1, ps: 1, bh: 4, ba: .05, mx: 16, my: 42, mw: 6, mh: 5, ml: 8, mb: 0, mr: 0, mf: 0, mt: 0, mg: 0, melt: 0, odd: 0, sweat: 0 },
  oh:     { eo: 1, er: 1.06, px: 0, py: 3, ps: .9, bh: 9, ba: .1, mx: 14, my: 46, mw: 12, mh: 13, ml: 10, mb: 0, mr: 0, mf: 0, mt: 0, mg: 0, melt: .02, odd: 0, sweat: 0 },
  grit:   { eo: .74, er: 1.02, px: -2, py: 5, ps: .9, bh: -7, ba: -.42, mx: 14, my: 46, mw: 35, mh: 12, ml: 8, mb: 6, mr: -.03, mf: 0, mt: 1, mg: 0, melt: .06, odd: 0, sweat: 0 },
  aah:    { eo: 1, er: 1.04, px: 2, py: 2, ps: .95, bh: 6, ba: .32, mx: 14, my: 42, mw: 40, mh: 13, ml: 17, mb: 14, mr: -.16, mf: 0, mt: 0, mg: 0, melt: .1, odd: 0, sweat: 0 },
  sweat:  { eo: 1, er: 1.12, px: -3, py: 4, ps: .7, bh: 13, ba: .5, mx: 12, my: 46, mw: 40, mh: 25, ml: 15, mb: 12, mr: .1, mf: 0, mt: 0, mg: .5, melt: .32, odd: .2, sweat: 1 },
  wail:   { eo: 1, er: 1.24, px: 1, py: -2, ps: .5, bh: 20, ba: .62, mx: 14, my: 48, mw: 34, mh: 42, ml: 15, mb: 6, mr: -.06, mf: 0, mt: 0, mg: 1, melt: .62, odd: .45, sweat: 1 },
  ruin:   { eo: 1, er: 1.3, px: 0, py: 0, ps: .42, bh: 25, ba: .7, mx: 10, my: 52, mw: 43, mh: 36, ml: 17, mb: 20, mr: .22, mf: 0, mt: 0, mg: 1, melt: 1, odd: .8, sweat: 1 },
  laugh:  { eo: 0, er: 1, px: 0, py: 0, ps: 1, bh: 9, ba: .12, mx: 14, my: 36, mw: 34, mh: 27, ml: 9, mb: -9, mr: 0, mf: .72, mt: .4, mg: 1, melt: 0, odd: 0, sweat: 0 },
  glee:   { eo: 0, er: 1, px: 0, py: 0, ps: 1, bh: 11, ba: .1, mx: 14, my: 38, mw: 28, mh: 20, ml: 8, mb: -8, mr: 0, mf: .72, mt: .4, mg: 1, melt: 0, odd: 0, sweat: 0 },
  smug:   { eo: .42, er: 1, px: -4, py: 5, ps: 1, bh: 3, ba: -.2, mx: 16, my: 42, mw: 24, mh: 5, ml: 7, mb: -9, mr: -.08, mf: .7, mt: 1, mg: 0, melt: 0, odd: 0, sweat: 0 }
};
// ---- the poses. Hands and feet stand relative to the hips; angles in radians
export const POSE = {
  putt: { x: 352, y: 500, a: .02, hx: 0, hy: 0, ha: -.10, lx: -66, ly: -28, la: 2.6, l1: 26, l2: 34, rx: 84, ry: -56, ra: -.2, r1: -14, r2: 22, ca: 2.76, cw: 3, flx: -34, fly: 98, fla: 3.14, frx: 36, fry: 98, fra: 0, sole: 0, leg: 1 },
  air:  { x: 365, y: 470, a: -.20, hx: -14, hy: -10, ha: -.36, lx: -184, ly: -50, la: 1.75, l1: 58, l2: 66, rx: 172, ry: -174, ra: -1.0, r1: -74, r2: 66, ca: -.36, cw: 34, flx: -66, fly: 66, fla: 3.62, frx: 116, fry: -2, fra: -1.0, sole: 1, leg: 1.4 },
  fear: { x: 352, y: 508, a: 0, hx: 0, hy: 8, ha: -.06, lx: -96, ly: -172, la: -1.25, l1: -50, l2: -40, rx: 104, ry: -176, ra: -1.9, r1: 52, r2: 40, ca: -.5, cw: 14, flx: -26, fly: 90, fla: 2.9, frx: 28, fry: 90, fra: .24, sole: 0, leg: 1.02 },
  belly:{ x: 356, y: 500, a: .10, hx: 8, hy: -4, ha: .16, lx: -20, ly: -44, la: .2, l1: 46, l2: 52, rx: 112, ry: -110, ra: -.7, r1: -26, r2: 30, ca: -.2, cw: 10, flx: -42, fly: 98, fla: 3.0, frx: 40, fry: 98, fra: .1, sole: 0, leg: 1 },
  airjam: { x: 365, y: 470, a: -.14, hx: -14, hy: -10, ha: -.36, lx: -66, ly: -22, la: 1.75, l1: 44, l2: 56, rx: 112, ry: -132, ra: -1.0, r1: -30, r2: 44, ca: -.36, cw: 34, flx: -30, fly: 88, fla: 3.3, frx: 122, fry: 4, fra: -1.0, sole: 1, leg: 1.3 },
  // the young man with his broom as a guitar, on the bed
  jam:  { x: 372, y: 500, a: .03, hx: 0, hy: 0, ha: -.08, lx: -54, ly: -50, la: 2.4, l1: 34, l2: 44, rx: 118, ry: -124, ra: -.6, r1: -26, r2: 40, ca: 0, cw: 0, flx: -40, fly: 98, fla: 3.14, frx: 46, fry: 98, fra: 0, sole: 0, leg: 1 },
  // the woman with the rope
  skip: { x: 378, y: 500, a: 0, hx: 0, hy: 0, ha: -.04, lx: -112, ly: -48, la: 2.7, l1: 34, l2: 30, rx: 112, ry: -48, ra: .4, r1: -34, r2: -30, ca: 0, cw: 0, flx: -22, fly: 98, fla: 3.0, frx: 24, fry: 98, fra: .14, sole: 0, leg: 1 },
  // quiet things to do at night
  bend: { x: 378, y: 500, a: .10, hx: 4, hy: 0, ha: .12, lx: -40, ly: -330, la: -1.3, l1: -78, l2: -60, rx: 92, ry: -322, ra: -1.2, r1: 78, r2: 60, ca: 0, cw: 0, flx: -40, fly: 98, fla: 3.14, frx: 42, fry: 98, fra: 0, sole: 0, leg: 1 },
  // the student with his chair
  drag: { x: 316, y: 500, a: .04, hx: 0, hy: 0, ha: -.06, lx: -74, ly: -20, la: 1.9, l1: 26, l2: 22, rx: 132, ry: -96, ra: 0, r1: -26, r2: 22, ca: 0, cw: 0, flx: -38, fly: 98, fla: 3.14, frx: 38, fry: 98, fra: 0, sole: 0, leg: 1 },
  // the cat, on her hind legs
  cat:  { x: 378, y: 498, a: 0, hx: 0, hy: 14, ha: 0, lx: -78, ly: -36, la: 2.4, l1: 24, l2: 28, rx: 78, ry: -36, ra: .7, r1: -24, r2: -28, ca: 0, cw: 0, flx: -32, fly: 92, fla: 3.14, frx: 32, fry: 92, fra: 0, sole: 0, leg: 1 },
  // the grandmother sits behind a low table; her mortar stands on it, to one side, and she swings the pestle beside her head
  pound:{ x: 352, y: 522, a: 0, hx: 0, hy: 6, ha: -.04, lx: -104, ly: -6, la: 1.5, l1: 34, l2: 30, rx: 150, ry: -90, ra: 0, r1: -30, r2: -26, ca: 0, cw: 0, flx: -84, fly: 60, fla: 3.14, frx: 84, fry: 60, fra: 0, sole: 0, leg: 1 }
};
export const newBig = p => new Rig({ ...POSE[p], ...FACE.calm, q: 0, hq: 0, hs: 0, by: 0 });

export const knee = (H, F, l1, l2, dir) => { let dx = F[0] - H[0], dy = F[1] - H[1], d = Math.hypot(dx, dy) || 1; if (d > l1 + l2 - 1) { const k = (d + 1) / (l1 + l2); l1 *= k; l2 *= k; } if (d < Math.abs(l1 - l2) + 1) d = Math.abs(l1 - l2) + 1; const a = Math.atan2(dy, dx) + dir * Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)); return [H[0] + l1 * Math.cos(a), H[1] + l1 * Math.sin(a)]; };
// an arm is one bezier from the shoulder to the hand; b1 and b2 bend it
export const bez = (S, H, b1, b2) => { const dx = H[0] - S[0], dy = H[1] - S[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d; return [S, [S[0] + dx * .32 + nx * b1, S[1] + dy * .32 + ny * b1], [S[0] + dx * .74 + nx * b2, S[1] + dy * .74 + ny * b2], H]; };
const mid = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
export const sub = (q, a, b) => { const cut = (q, t) => { const A = mid(q[0], q[1], t), B = mid(q[1], q[2], t), D = mid(q[2], q[3], t), E = mid(A, B, t), F = mid(B, D, t), M = mid(E, F, t); return [[q[0], A, E, M], [M, F, D, q[3]]]; }; let r = q; if (b < 1) r = cut(r, b)[0]; if (a > 0) r = cut(r, a / b)[1]; return r; };
export const path = q => { const p = new Path2D(); p.moveTo(...q[0]); p.bezierCurveTo(...q[1], ...q[2], ...q[3]); return p; };
export const arm = (S, H, b1, b2, from = 0) => path(sub(bez(S, H, b1, b2), from, 1)); // from: only its outer part, to be drawn once more over the head
export const fingers = (x, y, a, spread = 1, k = 1) => [[-1.12, 33, .5], [-.42, 40, .24], [.2, 41, -.2], [1.02, 34, -.6]].map(([d, l, b]) => { const w = a + d * spread, p = new Path2D(), ex = x + Math.cos(w) * l * k, ey = y + Math.sin(w) * l * k, m = w - b; p.moveTo(x, y); p.quadraticCurveTo(x + Math.cos(m) * l * .62 * k, y + Math.sin(m) * l * .62 * k, ex, ey); return { p, w: 12 * k }; });

export function club(H, a, wob, lit) {
  at(H[0], H[1], a, () => { // the grip lies at 0, the head points up (-y)
    const s = new Path2D(); s.moveTo(0, -36); s.bezierCurveTo(0, -66, -wob * .7, -72, -wob * 1.3, -80); s.bezierCurveTo(-wob * 2.1, -91, -wob * 2.4, -112, -wob * 2.5, -156); noodle(s, { w: 8.4, o: 2.4, d: [-1, -1] });
    at(-wob * 2.5, -156, -.12, () => { const h = curve([[-5, 2, 1], [-7, -22], [-4, -34], [12, -48], [26, -54], [38, -46], [42, -33], [36, -24], [20, -20], [6, -16], [5, 2, 1]], true); solid(h, { d: [-2.5, 2.5], w: 2.4 }); for (const p of [[[1, -33], [22, -46]], [[2, -29], [25, -41]], [[5, -25], [29, -36]], [[9, -21], [31, -30]]]) line(curve(p), 2); });
    const g = poly([[-7, -38], [7, -38], [8.5, 62], [-8.5, 62]]); fill(g, C.navy); line(g, 2.4, lit ? C.ink : C.wire); const e = oval(0, 62, 8.5, 4); fill(e, C.navy); line(e, 2.2, lit ? C.ink : C.wire); });
}
export const fist = (x, y, a, flip = 1) => at(x, y, a, () => { solid(oval(-9, -1, 11, 14, .2), { d: [-2, 3], w: 2.6 }); for (const [i, j] of [[8, -15], [11, -4], [10, 8]]) solid(oval(i, j, 12, 7.4, -.22), { d: [-1.5, 2.5], w: 2.6, grain: 0 }); solid(oval(-2, -5, 12, 7, .7), { d: [-1, 2.4], w: 2.4, grain: 0 }); }, flip, 1);

export function foot(x, y, a, flip, sole, slip) { at(x, y, a, () => { if (slip) { const b = curve([[-24, 3], [-22, 14], [-6, 17], [30, 17], [58, 15], [66, 7], [60, -5], [42, -12], [20, -12], [-2, -8], [-18, -8]], true); solid(b, { c: C.yellow, sh: C.amber, d: [-2, 5], w: 2.8 }); const f = curve([[-22, -6], [-16, -14], [-6, -12], [2, -17], [12, -13], [20, -16], [27, -9], [20, -3], [10, -6], [2, -1], [-8, -4], [-15, 0]], true); fill(f, C.white); line(f, 2.4); return; } if (sole) { const p = curve(SOLE, true); solid(p, { c: '#F8DDB2', d: [-3, 3], w: 2.8 }); line(curve([[58, -5], [62, -1], [57, 5]]), 2.2); line(curve([[57, 5], [60, 9], [54, 13]]), 2.2); line(curve([[66, -5], [58, -8], [54, -14]]), 2.2); line(curve([[24, 6], [34, 9], [42, 3]]), 2.2); } else { const p = curve(SIDE, true); solid(p, { d: [-2, 3.4], w: 2.8 }); for (const [i, j] of [[36, 6], [43, 6.5], [49.5, 7.5]]) line(curve([[i, j + 5.5], [i - 2.5, j], [i + 1.5, j - 4.5]]), 2); fill(poly([[-7.6, -27], [7.6, -27], [7.8, -20], [-7.8, -20]]), C.skin); } }, 1, flip); }


// a leg as a line of points, round at the knee; and a tube along it, for trousers of any width
export function legline(J, K, F) { const b = Math.min(.5, 26 / Math.max(1, Math.hypot(K[0] - J[0], K[1] - J[1]))), e = Math.min(.5, 26 / Math.max(1, Math.hypot(K[0] - F[0], K[1] - F[1]))), a = mid(K, J, b), c = mid(K, F, e), T = [K[0] + (K[0] - (a[0] + c[0]) / 2) * .55, K[1] + (K[1] - (a[1] + c[1]) / 2) * .55], P = [J, mid(J, a, .5)]; for (let i = 0; i <= 6; i++) { const t = i / 6, m = mid(a, T, t), n = mid(T, c, t); P.push(mid(m, n, t)); } P.push(mid(c, F, .5), F); return P; }
export function tube(P, W, { c = C.coral, sh = C.deep, lines = [], lc = C.peach, lw = 1.8, w = 2.8, d = null, flowers = 0, ink = C.ink } = {}) {
  const n = P.length - 1, N = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [-y / l, x / l]; }), off = f => P.map((p, i) => { const h = W(i / n) * f; return [p[0] + N[i][0] * h, p[1] + N[i][1] * h]; }), l = off(1), r = off(-1).reverse(); l[0][2] = l[n][2] = r[0][2] = r[n][2] = 1;
  const s = curve([...l, ...r], true); if (w) line(s, w * 2, ink); solid(s, { c, sh, d, w: 0, grain: 0 }); for (const f of lines) line(curve(off(f)), lw, lc);
  if (flowers) { const g = pen(); g.save(); g.clip(s); for (let i = 1; i < n; i += 2) for (const f of [i % 4 === 1 ? .1 : -.62, i % 4 === 1 ? .95 : .5]) { const h = W(i / n) * f; flower(P[i][0] + N[i][0] * h, P[i][1] + N[i][1] * h, flowers, i); } g.restore(); }
  return { N, off };
}
export const flower = (x, y, r = 6, a = 0, n = 5, c = C.page) => { for (let i = 0; i < n; i++) { const w = a + i / n * TAU; fill(oval(x + Math.cos(w) * r * .62, y + Math.sin(w) * r * .62, r * .42), c); } fill(oval(x, y, r * .26), n > 4 ? C.amber : C.navy); };

export function drawBig(v, k, o = {}) {
  const lit = o.lit, ca = Math.cos(v.a), sa = Math.sin(v.a), sx = 1 + v.q * .55, sy = 1 - v.q, B = (x, y) => [v.x + (x * sx) * ca - (y * sy) * sa, v.y + v.by + (x * sx) * sa + (y * sy) * ca], Y = v.y + v.by, SL = B(-34, -88), SR = B(32, -88), L = [v.x + v.lx, Y + v.ly], R = [v.x + v.rx, Y + v.ry], M = { v, o, lit, B, L, R, SL, SR, Y, t: o.t ?? 0, ...o.with }, held = !o.free;
  const one = (S, H, b1, b2, a, isL, from) => { const q = bez(S, H, b1, b2), tight = held && (isL ? k.fistL : k.fistR), hand = () => tight ? fist(H[0], H[1], isL ? (k.turnL?.(M) ?? 2.6) : (k.turnR?.(M) ?? v.ca + .25), isL ? -1 : 1) : null, P = tight ? [] : fingers(H[0], H[1], a, o.spread ?? 1);
    if (k.sleeve) { const e = .84, skin = { p: path(sub(q, .8, 1)), w: 14 }; noodle([skin, ...P], {}); hand(); const p = path(sub(q, from, e)); noodle({ p, w: 21, cap: from ? 'butt' : 'round', e: from ? path(sub(q, from + .03, e)) : null }, k.sleeve); k.stripe?.(p); const z = sub(q, e - .02, e + .08), an = Math.atan2(z[3][1] - z[0][1], z[3][0] - z[0][0]); at(z[0][0], z[0][1], an, () => { const c = poly([[-1, -11.5], [10, -10.5], [10, 10.5], [-1, 11.5]]); fill(c, k.cuffc ?? C.deep); line(c, 2.6); }); }
    else { noodle([{ p: path(sub(q, from, 1)), e: from && path(sub(q, from + .03, 1)), w: k.thin ?? 17, cap: from ? 'butt' : 'round' }, ...P]); hand(); } };
  const armL = (f = 0) => one(SL, L, v.l1, v.l2, v.la, true, f), armR = (f = 0) => one(SR, R, v.r1, v.r2, v.ra, false, f);
  if (held) k.behind?.(M); if (o.front === 'left') armR(); else { if (held && !k.itemOver) k.item?.(M); armL(); armR(); }
  for (const [i, jx, fx, fy, fa, dir] of [[0, -25, v.flx, v.fly, v.fla, 1], [1, 27, v.frx, v.fry, v.fra, -1]]) { const J = B(jx, 12), F = [v.x + fx, Y + fy], K = knee(J, F, 60 * v.leg, 64 * v.leg, dir); k.leg(J, K, F, i, M); foot(F[0], F[1], fa, Math.cos(fa) < 0 ? -1 : 1, v.sole > .5, o.slip); k.hem?.(J, K, F, i, M); }
  at(v.x, Y, v.a, () => k.body(M), sx, sy);
  if (o.front === 'left') armL(); if (held && k.itemOver === true) { k.item?.(M); armL(.3); armR(.3); }
  headBig(v, k, B(v.hx, -212 + v.hy), v.a + v.ha, o); if (held && k.itemOver === 'head') { k.item?.(M); if (k.overL) armL(k.overL); armR(.2); } if (o.front === true) { armL(.46); armR(.46); } if (held) k.before?.(M);
}
export function headBig(v, k, [cx, cy], a, o = {}) {
  const { lit, t = 0, rip = 0, ph = 0 } = o, m = v.melt, W = ([x, y, c]) => { const u = y / 125; let X = x * (1 + v.hq * .8), Y = y * (1 - v.hq) + v.hq * 34; X += v.hs * u * 30 + rip * Math.sin(u * 4.4 - ph) * (8 + 7 * Math.abs(u)); Y += rip * Math.cos(u * 3.2 + x * .025 - ph) * 7; if (m) { const s = step(-70, 125, y); Y += m * s * (22 + 24 * Math.sin(x * .042 + 1.2 + t * .7)); X += m * s * 9 * Math.sin(y * .05 + t * 1.3); } return [X, Y, c]; }, Q = l => l.map(W), rig = (l, w, c) => line(curve(Q(l)), w, c), h = { v, W, Q, rig, lit, t, m, ink: lit ? C.ink : C.wire };
  at(cx, cy, a, () => {
    const g = pen(); k.hairBack?.(h); const H = curve(Q(HEADB), true); solid(H, { d: [-13, 9], w: 2.8 }); k.hair?.(h, H);
    if (!k.noEar) { const E = curve(Q(EAR)); fill(E, C.peach); line(E, 2.8); for (const l of EARIN) rig(l, 2.2); } k.face?.(h);
    if (v.mw > 26) rig(CHIN.map(([x, y]) => [x + v.mx - 14, y + Math.max(0, v.mh - 22)]), 2.4);
    const E2 = []; for (const [i, ex, ey, r0] of [[0, -17.5, -34, 16.2], [1, 46, -36.4, 15]]) {
      const s = i ? 1 : -1, r = r0 * v.er * (1 + v.odd * (i ? -.24 : .2)), [X, Yy] = W([ex, ey + v.odd * (i ? -9 : 9)]), e = clamp(v.eo, 0, 1); E2.push([X, Yy, r, s]);
      if (e < .1) line(curve([[X - r * .9, Yy + 3], [X, Yy - r * .62], [X + r * .9, Yy + 3]]), 3.4);
      else { const p = oval(X, Yy, r); g.save(); g.fillStyle = C.peach; g.fill(oval(X + 1, Yy + 4.5, r * .98)); g.restore(); fill(p, C.white); g.save(); g.clip(p); if (o.dizzy) { const q = new Path2D(); for (let n = 0; n < 46; n++) { const w = n * .36 + t * 9 * s, d = n / 46 * r * .92; n ? q.lineTo(X + Math.cos(w) * d, Yy + Math.sin(w) * d) : q.moveTo(X, Yy); } line(q, 2.4); } else fill(oval(X + clamp(v.px, -7, 7) + s * v.odd * 2, Yy + clamp(v.py, -7, 7), 3.9 * v.ps), C.ink); if (e < .97) { const y = Yy - r + 2 * r * (1 - e); fill(poly([[X - r - 2, Yy - r - 2], [X + r + 2, Yy - r - 2], [X + r + 2, y], [X - r - 2, y]]), C.peach); line(poly([[X - r, y], [X + r, y]], false), 2.6); } g.restore(); line(p, 2.8); line(curve([[X - r * .5, Yy + r * 1.28], [X + r * .15, Yy + r * 1.36], [X + r * .85, Yy + r * .98]]), 2.4); }
      k.eye?.(X, Yy, r, s, h); const [bx, bY] = W([i ? 47 : -24, (i ? -77 : -72) + (k.browDy ?? 0) - v.bh * (k.browDy ? .55 : 1) + v.odd * (i ? -8 : 7)]); at(bx, bY, v.ba * s, () => k.brow ? k.brow(s) : line(curve([[-11, 3.5], [0, -2.5], [11, 3.5]]), 9.4, C.navy)); }
    k.glasses?.(E2, h); mouth(v, W, g); k.top?.(h);
    if (v.sweat > .4) for (let i = 0; i < 4; i++) { const f = (t * .9 + i * .27) % 1, [X, Yy] = W([[-62, 78, 84, -40][i], -70 + i * 9 + f * 78]); at(X, Yy, .1, () => { const p = curve([[0, -9, 1], [5, 0], [0, 6], [-5, 0]], true); fill(p, C.white); line(p, 2.2); }, .5 + .7 * Math.sin(f * Math.PI)); }
  });
}
// The mouth is a sausage along an arc: lips of even width round the opening
function mouth(v, W, g) {
  const w = Math.max(2, v.mw), h = Math.max(0, v.mh), l = v.ml, co = Math.cos(v.mr), si = Math.sin(v.mr), flat = clamp(v.mf, 0, 1), mid = x => -v.mb * (1 - (x / (w + 8)) ** 2 * 1.75), tan = x => Math.atan(v.mb * 3.5 * x / (w + 8) ** 2), put = (x, y) => W([v.mx + x * co - y * si, v.my + x * si + y * co]);
  const ring = r => { const L = Math.max(0, w - Math.max(h, 3) * .8), P = [], up = r - Math.max(0, h) * flat; for (let i = 0; i <= 6; i++) { const x = lerp(-L, L, i / 6), a = tan(x); P.push(put(x + Math.sin(a) * up, mid(x) - Math.cos(a) * up)); } for (const s of [1, -1]) { const x = L * s, a = tan(x), ry = (r + up) / 2, cy = (r - up) / 2; for (let i = 1; i < 5; i++) { const t = (s > 0 ? -1 : 1) * (Math.PI / 2) + i / 5 * Math.PI, X = Math.cos(t) * r * .94, Y = cy + Math.sin(t) * ry; P.push(put(x + X * Math.cos(a) - Y * Math.sin(a), mid(x) + X * Math.sin(a) + Y * Math.cos(a))); } if (s > 0) for (let i = 6; i >= 0; i--) { const x2 = lerp(-L, L, i / 6), a2 = tan(x2); P.push(put(x2 - Math.sin(a2) * r, mid(x2) + Math.cos(a2) * r)); } } return curve(P, true); };
  if (h < 1.6) { const o = ring(l); fill(o, C.coral); line(o, 2.6); line(curve([...Array(7).keys()].map(i => { const x = (i / 3 - 1) * w; return put(x, mid(x)); })), 2.6); return; }
  const o = ring(h + l), n = ring(h); fill(o, C.coral); line(o, 2.8); fill(n, C.navy);
  g.save(); g.clip(n); const [mx, my] = put(0, mid(0));
  if (v.mg > .1) { fill(oval(mx + 2, my + h * 1.12, w * .62, h * .7 * v.mg, v.mr), '#C94F45'); line(curve([[mx + 2, my + h * .66], [mx + 3.5, my + h * .8], [mx + 3, my + h * .98]]), 2.2); }
  if (v.mt > .1) { const all = v.mt > .8, y0 = all ? -h - 14 : -h * (1 - flat) - 10, d = all ? h * 2 + 28 : h * .5 + 10; at(mx, my, v.mr, () => { fill(poly([[-w - 12, y0], [w + 12, y0], [w + 12, y0 + d + 16], [-w - 12, y0 + d + 16]]), C.white); for (let x = -Math.floor((w + 9) / 11) * 11; x <= w + 9; x += 11) line(poly([[x, y0], [x, y0 + d + 16]], false), 2.2); if (!all) { fill(poly([[-w - 12, y0 + d], [w + 12, y0 + d], [w + 12, 200], [-w - 12, 200]]), C.navy); line(poly([[-w - 12, y0 + d], [w + 12, y0 + d]], false), 2.4); if (v.mg > .1) fill(oval(2, h * 1.12 - v.mb * .2, w * .62, h * .62 * v.mg), '#C94F45'); } }); if (all) line(curve([...Array(7).keys()].map(i => { const x = (i / 3 - 1) * (w + 6); return put(x, mid(x)); })), 2.4); }
  g.restore(); line(n, 2.6);
}
