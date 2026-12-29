// What flies, flashes and falls: the star of a blow, the rings of a sound, letters, dust, crumbs, cracks.
import { C, TAU, rad, lerp, clamp, step, pen, rnd, dots, curve, poly, oval, fill, line, at, solid, words, within } from './pen.js';
const STARS = [...Array(6).keys()].map(s => { const R = rnd(31 + s * 7), n = 12; return [...Array(n * 2).keys()].map(i => { const a = (i + .5 * R() - .25) / (n * 2) * TAU - Math.PI / 2, r = i % 2 ? .36 + R() * .1 : .82 + R() * .36; return [Math.cos(a) * r * 1.1, Math.sin(a) * r * .8]; }); });
export function star(x, y, r, kind = 0, c = C.coral, a = 0) { if (r < 2) return; at(x, y, a, () => fill(poly(STARS[Math.abs(Math.floor(kind)) % 6].map(([i, j]) => [i * r, j * r])), c)); }
// Sound rings lie flat, half on the floor above, half on the ceiling below: thick at the sides, thin in front and behind
const band = (x, y, a, b, t) => { const p = new Path2D(); p.ellipse(x, y, a, b, 0, 0, TAU); p.ellipse(x, y, Math.max(1, a - t), Math.max(.5, b - t * .16), 0, 0, TAU, true); return p; };
export function rings(k, { x = 378, y = 676, big = 1, lit = false, up = false } = {}) { // k: 0 to 1
  const g = pen(); if (k <= 0 || k >= 1) return; const f = 1 - (1 - k) ** 2.4;
  for (const [i, lag] of [[0, 0], [1, .16], [2, .32]]) { const q = clamp((k - lag * .6) / (1 - lag * .6), 0, 1); if (q <= 0) continue; const e = 1 - (1 - q) ** 2.4, a = lerp(60, 330 - i * 74, e) * big, b = lerp(16, 86 - i * 13, e) * big, t = (34 - i * 5) * (1 - q) ** .8 * big; if (t < .6) continue;
    g.save(); g.beginPath(); g.rect(35, 560, 686, 220); g.clip(); fill(band(x, y, a, b, t), C.coral); g.restore();
    if (lit) { g.save(); g.beginPath(); g.rect(35, 698, 686, 90); g.clip(); fill(band(x, y, a - t * .5, b - 2, t * .9), C.navy); g.restore(); } if (up) { g.save(); g.beginPath(); g.rect(35, 560, 686, 86); g.clip(); fill(band(x, y, a - t * .5, b - 2, t * .9), C.navy); g.restore(); } }
}
// ---- the last blow. A ring in the middle of the house, and a circle that grows in step with three, two, one until it fills it. Then it is up to me
const FULL = 236;
export function gather(t, L, calm) {
  const g = pen(), x = 378, y = 672, u = clamp((t - L.from) / (L.T - L.from), 0, 1), on = clamp((t - L.from) / .2, 0, 1), late = Math.max(0, t - L.T), R = rnd(1 + Math.floor(t * 18)); if (on <= 0) return;
  g.save(); g.beginPath(); g.rect(35, 35, 686, 1274); g.clip(); const all = new Path2D(); all.rect(35, 35, 686, 1274); g.globalAlpha = .34 * on + .12 * u; fill(all, C.navy); g.globalAlpha = 1;
  if (!calm) for (let i = 0; i < 26; i++) { const a = (i + R() * .9) / 26 * TAU, q = FULL + 44 + R() * 150 * (1.15 - u), z = q + 220 + R() * 420, w = (.008 + R() * .016) * (.5 + u); g.globalAlpha = (.18 + .5 * u) * on; fill(poly([[x + Math.cos(a) * q, y + Math.sin(a) * q], [x + Math.cos(a - w) * z, y + Math.sin(a - w) * z], [x + Math.cos(a + w) * z, y + Math.sin(a + w) * z]]), i % 3 ? C.page : C.yellow); } // lines that run to the middle
  g.restore(); g.globalAlpha = on; const j = calm ? 0 : 1.5 + 7 * u * u, X = x + (R() - .5) * j, Y = y + (R() - .5) * j, big = lerp(1.25, 1, on) * (1 + (late ? Math.sin(late * 30) * .022 : 0)), rim = (from, to) => { const p = new Path2D(); p.arc(X, Y, FULL * big, from, to); return p; };
  line(rim(0, TAU), 46, C.navy); line(rim(0, TAU), 29, C.page); if (u > .004) line(rim(-Math.PI / 2, -Math.PI / 2 + TAU * u), 29, late && Math.sin(late * 30) > 0 ? C.page : C.yellow); // the gauge
  const beat = L.qt == null ? 1 : clamp((t - L.qt) / .2, 0, 1), r = (30 + (FULL - 21 - 30) * u) * (1 + .11 * (1 - beat) ** 2) * (late ? big : 1); fill(oval(X, Y, r), late && Math.sin(late * 30) > 0 ? C.yellow : C.coral); fill(oval(X - r * .3, Y - r * .36, r * .2, r * .12, -.6), 'rgba(252,238,204,.6)'); line(oval(X, Y, r), 8, C.navy);
  if (L.q) { const n = L.q.length, z = r * (n > 2 ? .72 : n > 1 ? .92 : 1.2), k = lerp(n > 2 ? 1.14 : 1.35, 1, beat); words(L.q, X, Y + r * .04, z, late ? C.navy : C.page, { a: -.05, sx: k, sy: k }); }
  g.globalAlpha = 1;
}
// and what is left of it: everything bursts from the middle
export function burst(q, best, calm) {
  const g = pen(), x = 378, y = 672; if (q < 0 || q > .62) return; const f = clamp(q / .62, 0, 1), e = 1 - (1 - f) ** 3;
  for (const [lag, w] of [[0, 90], [.1, 60], [.22, 36]]) { const k = clamp((f - lag) / (1 - lag), 0, 1); if (k <= 0 || k >= 1) continue; const h = 1 - (1 - k) ** 2.6; line(oval(x, y, FULL + 620 * h), w * (1 - k) + 16 * (1 - k), C.navy); line(oval(x, y, FULL + 620 * h), w * (1 - k), lag ? C.page : C.yellow); }
  const s = q < .04 ? .75 + q * 9 : q < .16 ? 1.11 : 1.11 * (1 - (q - .16) / .3); if (s > 0) { const a = Math.floor(q * 24) * .35; star(x, y, 470 * s, 1, C.navy, a); star(x, y, 440 * s, 1, best ? C.yellow : C.coral, a); star(x, y, 290 * s, 3, C.page, -a); }
  if (!calm) { g.globalAlpha = (1 - f) * .9; for (let i = 0; i < 20; i++) { const a = i / 20 * TAU + .13, w = .016 * (1 - f), p = FULL * .6 + 640 * e, z = p + 300 * (1 - f); fill(poly([[x + Math.cos(a - w) * p, y + Math.sin(a - w) * p], [x + Math.cos(a) * z, y + Math.sin(a) * z], [x + Math.cos(a + w) * p, y + Math.sin(a + w) * p]]), i % 2 ? C.page : C.yellow); } g.globalAlpha = 1; }
}
export function bang(q, best, calm) { // the word slams down on it all
  if (q < 0 || q > 1.2) return; const s = q < .05 ? lerp(1.7, .94, q / .05) : q < .11 ? lerp(.94, 1.04, (q - .05) / .06) : q < .95 ? 1.04 - .04 * Math.min(1, (q - .11) / .2) : 1 - (q - .95) / .25, j = calm ? 0 : 15 * Math.exp(-q * 9); if (s > .02) words('쾅!!', 378 + Math.sin(q * 120) * j, 678 + Math.cos(q * 97) * j, 350, best ? C.yellow : C.coral, { a: -.07, edge: 27, ec: C.navy, sx: s, sy: s });
}
// ---- small bodies: crumbs of plaster, drops, things that fly about. They fall, bounce on the floor of their room and are gone
export class Bits {
  constructor() { this.l = []; this.R = rnd(5); }
  add(o) { this.l.push({ vx: 0, vy: 0, a: 0, va: 0, t: 0, life: 1.4, g: 1500, r: 5, floor: 1290, kind: 'crumb', ...o }); if (this.l.length > 90) this.l.shift(); }
  crumbs(x, y, n, wide = 200, floor = 1165) { const R = this.R; for (let i = 0; i < n; i++) this.add({ x: x + (R() - .5) * wide, y: y + R() * 6, vx: (R() - .5) * 60, vy: R() * 60, r: 2.5 + R() * 5, va: (R() - .5) * 9, floor: floor + R() * 20, life: .8 + R() * .7, s: Math.floor(R() * 5) }); }
  puff(x, y, n = 7, k = 1) { const R = this.R; for (let i = 0; i < n; i++) { const a = R() * TAU; this.add({ kind: 'puff', x, y, vx: Math.cos(a) * 130 * k * (.4 + R()), vy: Math.sin(a) * 46 * k * (.4 + R()) - 20, g: -30, r: (9 + R() * 12) * k, life: .55 + R() * .3 }); } }
  step(dt) { this.l = this.l.filter(b => { b.t += dt; b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt; if (b.kind === 'puff') { b.vx *= 1 - 3 * dt; b.vy *= 1 - 3 * dt; } else if (b.y > b.floor) { b.y = b.floor; b.vy *= -.32; b.vx *= .6; b.va *= .5; } return b.t < b.life; }); }
  draw(front) { for (const b of this.l) { if (!!b.front !== !!front) continue; const k = 1 - b.t / b.life; if (b.kind === 'puff') { const p = oval(b.x, b.y, b.r * (1.5 - k * .6) * Math.min(1, k * 2.4)); fill(p, C.page); line(p, 2.2); } else if (b.kind === 'crumb') at(b.x, b.y, b.a, () => { const s = Math.min(1, k * 3) * b.r, p = poly([[[-1, -.6], [.4, -1], [1, .1], [.3, .9], [-.9, .6]], [[-.8, -.9], [.9, -.5], [.6, .8], [-1, .4]], [[-1, 0], [0, -1], [1, 0], [.2, 1]], [[-.9, -.4], [.2, -.9], [1, -.2], [.5, .8], [-.6, .9]], [[-1, -.8], [1, -.6], [.2, 1]]][b.s ?? 0].map(([x, y]) => [x * s, y * s])); fill(p, C.page); line(p, Math.min(2, s * .5)); }); else b.draw?.(b, k); } }
}
// ---- letters that pop out and are gone: 쿵, 탁
export class Shouts {
  constructor() { this.l = []; }
  add(text, x, y, o = {}) { this.l.push({ text, x, y, t: 0, life: .62, size: 64, a: 0, c: C.coral, ec: C.page, edge: 9, ...o }); if (this.l.length > 6) this.l.shift(); }
  step(dt) { this.l = this.l.filter(s => (s.t += dt) < s.life); }
  draw() { const g = pen(); for (const s of this.l) { const k = s.t / s.life, pop = k < .12 ? lerp(.55, 1.18, k / .12) : k < .24 ? lerp(1.18, 1, (k - .12) / .12) : 1, out = k > .78 ? 1 - (k - .78) / .22 : 1, f = pop * lerp(.82, 1, out); g.save(); g.globalAlpha = out; words(s.text, within(s.text, s.x, s.size, f, s.edge), s.y - k * 12, s.size, s.c, { a: s.a, edge: s.edge, ec: s.ec, sx: f, sy: f }); g.restore(); } }
}
// cracks run through the slab, one more with each round that is paid back
const CR = [[[300, 698], [306, 686], [298, 676], [310, 664], [304, 646]], [[452, 646], [446, 658], [458, 668], [450, 682], [460, 698]], [[214, 698], [222, 684], [212, 672], [222, 658]], [[548, 646], [540, 660], [554, 672], [546, 698]], [[374, 698], [366, 684], [380, 672], [368, 660], [378, 646]], [[140, 646], [150, 660], [138, 674], [148, 698]], [[626, 698], [618, 682], [632, 668], [622, 646]]];
export function cracks(n, grow = 1) { for (let i = 0; i < Math.min(CR.length, Math.ceil(n)); i++) { const l = CR[i], k = i < Math.floor(n) ? 1 : grow; line(poly(l.slice(0, Math.max(2, Math.ceil(l.length * k))), false), 2.4); const m = l[2]; line(poly([m, [m[0] + (i % 2 ? 13 : -14), m[1] + 5]], false), 2); } }
