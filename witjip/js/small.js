// The neighbour downstairs: one body for all of them, dressed by a skin. Traced from the posters, then turned upright.
import { C, TAU, rad, lerp, clamp, step, pen, dots, curve, poly, oval, fill, line, at, solid, noodle, rnd, Rig } from './pen.js';
import { arm, fingers, bez, sub } from './big.js';
const c0 = [465, 935], A = rad(-17); export const un = ([x, y, k]) => { const dx = x - c0[0], dy = y - c0[1]; return [dx * Math.cos(A) - dy * Math.sin(A), dx * Math.sin(A) + dy * Math.cos(A), k]; }, U = l => l.map(un);
// points read off an enlarged picture: x0, y0 its corner, k its scale
export const T = (x0, y0, k, l) => U(l.map(([x, y, c]) => [x0 + x / k, y0 + y / k, c]));
const HEAD = U([[446, 838], [432, 856], [418, 884], [408, 912], [401, 943], [399.5, 973], [407, 1000], [422, 1017], [446, 1025], [470, 1019], [490, 1003], [508, 978], [521, 952], [528, 924], [534, 890], [538, 850], [520, 828], [480, 822]]);
const EAR = U([[528, 924], [543, 919], [553, 932], [550, 947], [537, 956], [525, 954], [519, 948]]), EARIN = [[[544, 930], [537, 932], [532, 940]], [[534, 936], [537, 940], [535, 944]]].map(U);
export const LOOK = {
  sleepy: { eo: .46, px: 1, py: -1, ps: 1, bh: 0, bw: .34, mw: 15, mh: 0, mb: -5, mr: -.05, mx: -4, my: 20 },
  sleep:  { eo: 0, px: 0, py: 0, ps: 1, bh: -2, bw: .1, mw: 6, mh: 4, mb: 0, mr: 0, mx: -2, my: 22 },
  wake:   { eo: 1, px: 0, py: 0, ps: .5, bh: 14, bw: .1, mw: 7, mh: 2, mb: 0, mr: 0, mx: -2, my: 24 },
  listen: { eo: .56, px: 3, py: -7, ps: 1, bh: 3, bw: .24, mw: 9, mh: 0, mb: 0, mr: 0, mx: -3, my: 22 },
  sly:    { eo: .5, px: -3, py: -5, ps: 1, bh: 2, bw: -.3, mw: 20, mh: 0, mb: -9, mr: -.12, mx: -4, my: 20 },
  grin:   { eo: .58, px: -3, py: -5, ps: 1, bh: 5, bw: -.34, mw: 25, mh: 10, mb: -9, mr: -.06, mx: -4, my: 18 },
  mad:    { eo: .92, px: -2, py: -6, ps: .62, bh: 9, bw: -.42, mw: 30, mh: 19, mb: -13, mr: -.02, mx: -4, my: 18 },
  dusty:  { eo: .96, px: 0, py: 0, ps: .55, bh: 8, bw: .3, mw: 10, mh: 0, mb: 5, mr: 0, mx: -3, my: 24 },
  joy:    { eo: 0, px: 0, py: 0, ps: 1, bh: 9, bw: .05, mw: 27, mh: 20, mb: -10, mr: 0, mx: -4, my: 14 }
};
export const STAND = {
  rest: { x: 440, y: 1098, a: .02, hx: 0, hy: 0, ha: .26, bx: 352, by: 806, ba: .46, rx: 44, ry: 14, ra: 1.4, r1: -9, r2: -4, l: -46, l2: -52 },
  aim:  { x: 438, y: 1096, a: -.02, hx: -2, hy: 0, ha: .22, bx: 366, by: 776, ba: .38, rx: 44, ry: 12, ra: 1.4, r1: -9, r2: -4, l: -46, l2: -50 },
  hit:  { x: 434, y: 1084, a: -.08, hx: -2, hy: 0, ha: .34, bx: 372, by: 752, ba: .35, rx: 58, ry: -4, ra: .9, r1: -12, r2: -10, l: -42, l2: -48 },
  cheer:{ x: 440, y: 1090, a: 0, hx: 0, hy: -2, ha: .1, bx: 330, by: 800, ba: -.2, rx: 66, ry: -128, ra: -1.2, r1: 24, r2: 20, l: -30, l2: -36 },
  slump:{ x: 442, y: 1106, a: .06, hx: 4, hy: 8, ha: .34, bx: 344, by: 836, ba: .56, rx: 42, ry: 24, ra: 1.6, r1: -8, r2: -2, l: -50, l2: -56 }
};
export const newSmall = () => new Rig({ ...STAND.rest, ...LOOK.sleepy, q: 0, hq: 0, hs: 0, bq: 0, up: 0 });
export const gripOf = v => [v.bx - Math.sin(v.ba) * 158, v.by + v.up + Math.cos(v.ba) * 158];
function grip(x, y, a) { at(x, y, a, () => { solid(curve([[2, -16], [14, -13], [18, 0], [13, 15], [4, 22], [-3, 14], [-2, -4]], true), { d: [2.5, 2], w: 2.6 }); for (const [i, j, s] of [[-7, -17, 9.6], [-9, -7, 10.4], [-9, 3.5, 10.4], [-7, 13, 9.4]]) solid(oval(i, j, s, 6, .18), { d: [-1, 2], w: 2.5, grain: 0 }); solid(oval(4, -9, 10, 6.4, 1.15), { d: [-1, 2], w: 2.4, grain: 0 }); }); }
const cuff = (S, H, c = C.skin) => { const a = Math.atan2(H[1] - S[1], H[0] - S[0]); at(H[0], H[1], a, () => { const p = poly([[-15, -10.5], [-2, -11], [-2, 11], [-15, 10.5]]); fill(p, c); line(p, 2.6); }); };

export function drawSmall(v, k, o = {}) {
  const lit = o.lit, ca = Math.cos(v.a), sa = Math.sin(v.a), sx = 1 + v.q * .5, sy = 1 - v.q, B = (x, y) => [v.x + x * sx * ca - y * sy * sa, v.y + x * sx * sa + y * sy * ca], dip = o.dip ?? 0, F = [[422, 1159 + dip], [459, 1161 + dip]], M = { v, B, lit };
  for (const [i, jx] of [[0, -12], [1, 17]]) { // the feet, and a leg into each
    const f = F[i], s = curve(i ? [[-10, -6, 1], [-14, 1], [-24, 5], [-27, 10], [-16, 13], [-2, 13], [8, 8], [9, -6, 1]] : [[-9, -6, 1], [-14, 0], [-22, 4], [-26, 9], [-16, 13], [0, 11], [10, 6], [10, -6, 1]], true); at(f[0], f[1], 0, () => { solid(s, { d: [-1, 3], w: 2.6 }); for (const X of [-21, -17, -12.5]) line(curve([[X, 12], [X - 1.5, 8.5], [X + 1.5, 6.5]]), 1.8); });
    k.leg(B(jx, -6), f, i, v, B); }
  k.seat?.(B, v);
  const cl = k.sleeve ?? {}, SR = B(20, -58), R = [v.x + v.rx, v.y + v.ry], armR = () => { const q = arm(SR, R, v.r1, v.r2); noodle(q, { w: 16.5, d: [-1.6, -1.2], ...cl }); k.stripe?.(q, 1); const n = [lerp(SR[0], R[0], .7), lerp(SR[1], R[1], .7)]; if (k.cuff === null) { noodle([...fingers(R[0], R[1], v.ra, .42, .7)], { w: 8 }); const m = arm(SR, R, v.r1, v.r2, .86); noodle(m, { w: 11.5, o: 0, d: [-1, -1] }); } else { noodle(fingers(R[0], R[1], v.ra, .42, .7), { w: 8 }); cuff(n, R, k.cuff); } };
  if (!o.over) armR();
  const H = gripOf(v), SL = B(-13, -60), pL = arm(SL, H, v.l, v.l2); noodle(pL, { w: k.bare ? 16.5 : 18, d: [1.4, -2], ...cl }); k.stripe?.(pL, 0);
  at(v.x, v.y, v.a, () => k.top(M), sx, sy); fill(oval(...B(-12, -60), 7.6), cl.c ?? C.skin); at(v.x, v.y, v.a, () => k.over?.(M), sx, sy);
  at(v.bx, v.by + v.up, v.ba, () => k.tool(v.bq, lit)); { const dx = H[0] - SL[0], dy = H[1] - SL[1], d = Math.hypot(dx, dy), nx = -dy / d, ny = dx / d, q = [SL[0] + dx * .74 + nx * v.l2, SL[1] + dy * .74 + ny * v.l2], w = Math.atan2(H[1] - q[1], H[0] - q[0]), e = [H[0] + Math.cos(w) * -20 + 7, H[1] + Math.sin(w) * -20]; if (k.cuff !== null) cuff(q, [e[0] + 2, e[1] + 4], k.cuff); }
  grip(H[0] + 3, H[1], v.ba); head(v, k, B(v.hx + 14, -158 + v.hy), v.a + v.ha, o); if (o.over) armR();
}
export function head(v, k, [cx, cy], a, o) {
  const { t = 0, rip = 0, ph = 0, dust = 0, lit = true } = o, W = ([x, y, c]) => { const u = y / 92; return [x * (1 + v.hq * .7) + v.hs * u * 20 + rip * Math.sin(u * 4 - ph) * 6, y * (1 - v.hq) + v.hq * 20 + rip * Math.cos(u * 3 - ph) * 4, c]; }, Q = l => l.map(W), h = { v, W, Q, lit, t, dust, hair: o.hair ?? 0, HEAD: k.head ?? HEAD };
  at(cx, cy, a, () => {
    const g = pen(), edge = curve(Q(h.HEAD), true); k.hairBack?.(h); solid(edge, { d: [8, 7], w: 3 }); if (k.face) { g.save(); g.clip(edge); k.face(h); g.restore(); line(edge, 3); }
    const E = curve(Q(EAR)); fill(E, C.peach); line(E, 2.8); for (const l of EARIN) line(curve(Q(l)), 2.2); k.hair?.(h, edge);
    if (dust > .5) { fill(oval(...W([-30, 34]), 9, 5.4, .3), C.white); fill(oval(...W([26, 40]), 7, 4.2, .3), C.white); }
    for (const [i, ex, ey, rx, ry] of [[0, -39, -33.5, 15, 17.5], [1, 12.5, -34, 15.5, 18]]) {
      const s = i ? 1 : -1, [X, Y] = W([ex, ey]), e = clamp(v.eo, 0, 1); if (e >= .1) fill(oval(X, Y + 5, rx * .96, ry * .98), C.peach);
      if (e < .1) line(curve([[X - 13, Y + (v.mh > 12 ? 4 : -1)], [X, Y + (v.mh > 12 ? -6 : 6)], [X + 13, Y + (v.mh > 12 ? 4 : -1)]]), 3.2);
      else { const p = oval(X, Y, rx, ry); fill(p, C.white); g.save(); g.clip(p); fill(oval(X + v.px, Y + v.py + 2, 5.2 * v.ps + (v.ps > .9 ? 1.6 : 0)), C.ink); if (e < .97) { const y = Y - ry + 2 * ry * (1 - e), q = poly([[X - rx - 2, Y - ry - 2], [X + rx + 2, Y - ry - 2], [X + rx + 2, y + s * 1.5], [X - rx - 2, y - s * 1.5]]); fill(q, C.peach); line(poly([[X - rx, y - s * 1.5], [X + rx, y + s * 1.5]], false), 2.6); } g.restore(); line(p, 2.8); line(curve([[X - rx * .7, Y + ry * 1.18], [X, Y + ry * 1.34], [X + rx * .7, Y + ry * 1.12]]), 2.3); }
      k.eye?.(X, Y, rx, ry, s, h); const [bx, by] = W([i ? 15 : -39, -62 - v.bh]); at(bx, by, v.bw * s, () => k.brow ? k.brow(s) : line(curve([[-10.5, 1.5], [0, -1.5], [10.5, 1.5]]), 6.4, C.navy));
    }
    k.nose?.(h); const [mx, my] = W([v.mx, v.my]); at(mx, my, v.mr, () => { const w = v.mw, m = v.mh, b = v.mb, X = [...Array(9).keys()].map(i => i / 4 - 1);
      if (m < 1.5) { line(curve(X.map(q => [q * w, -b * (1 - q * q) + b * .5])), 3); if (b < -7) line(curve([[w - 3, b * .5 - 5], [w + 1.5, b * .5 + 1], [w + 2, b * .5 + 5]]), 2.8); return; }
      const top = X.map(q => [q * w, -b * (1 - q * q) * .7]), low = [...X].reverse().slice(1, -1).map(q => [q * w * .94, -b * (1 - q * q) + m * 1.5 * Math.sqrt(1 - q * q)]), p = curve([...top.map((q, i) => i === 0 || i === 8 ? [...q, 1] : q), ...low], true); fill(p, C.navy); g.save(); g.clip(p); if (m > 7) { fill(poly([[-w, -40], [w, -40], [w, -b * .7 + m * .42], [-w, -b * .7 + m * .42]]), C.white); line(poly([[-w, -b * .7 + m * .42], [w, -b * .7 + m * .42]], false), 2.2); for (let q = -Math.floor(w / 9) * 9; q <= w; q += 9) line(poly([[q, -30], [q, -b * .7 + m * .42]], false), 1.8); fill(oval(0, m * 1.6 - b, w * .5, m * .5), C.coral); } g.restore(); line(p, 2.8); });
  });
}
