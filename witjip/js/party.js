// The more is paid back, the louder the house gets: whoever has been upstairs before does not go to bed again, but comes along and joins in.
// A guest is painted three times when the stage opens (at his noise, in the air, thrown about) and then only moved as a picture: that keeps a full room light.
import { C, TAU, clamp, lerp, use, pen, rnd, fill, line, oval, poly, curve, at, words } from './pen.js';
const BOX = [96, 30, 564, 612], FOOT = [378, 598]; // what one picture holds, in the measure of the upper room
const quiet = () => ({ S: { play: () => null, now: () => 0 }, w: { lv: 0, lampV: 0, lamp: 0, shake: 0, dip: 0, dipV: 0 }, bits: { add() {}, puff() {}, crumbs() {} }, shouts: { add() {} }, chance: rnd(3), plan() {}, say() {}, buzz() {}, lights() {}, hitCeiling() {} });
function shoot(Up, px) {
  const u = new Up(quiet()); u.floor = 598; u.size = 1; u.reset(); u.start(); let t = 1; const run = (n, f = () => 0) => { for (let i = 0; i < n; i++) { t += 1 / 60; u.move(t, 1 / 60, f(i)); } };
  const shot = () => { const c = document.createElement('canvas'); c.width = Math.ceil(BOX[2] * px); c.height = Math.ceil(BOX[3] * px); const q = c.getContext('2d'), old = pen(); q.setTransform(px, 0, 0, px, -BOX[0] * px, -BOX[1] * px); use(q); u.r.v.by = 0; u.person(true, t); use(old); return c; };
  run(50); const a = shot(); u.arc(.03, true); run(11, i => u.arc(.05 + i * .045, false)); const b = shot(); u.clear(); u.reset(); u.start(); run(30); u.launch(720); u.look('aah'); run(10); return [a, b, shot()];
}
export class Crowd {
  constructor(env, kinds) { this.e = env; this.kinds = kinds; this.l = []; this.made = {}; }
  build(list, scale) { this.l = list.map((g, i) => { const key = g.id + (scale * g.s).toFixed(3); return { ...g, pic: this.made[key] ??= shoot(this.kinds[g.id], Math.min(2, scale * g.s)), i, on: this.l.find(o => o.id === g.id)?.on ?? false, y0: 0, v: 0, q: 0, qv: 0, a: 0, av: 0, face: 0, in: 1 }; }); }
  reset() { for (const g of this.l) Object.assign(g, { on: false, y0: 0, v: 0, q: 0, qv: 0, a: 0, av: 0, face: 0, in: 1 }); }
  upto(round) { for (const g of this.l) g.on = g.from <= round; } // who is there in this round
  get here() { return this.l.filter(g => g.on); }
  late(round) { return this.l.filter(g => g.from === round && round > 0); }
  join(g) { const { S, shouts, bits } = this.e; g.on = true; g.in = 0; S.play('whoosh', 0, { g: .7 }); S.play('boing1', S.now() + .12, { g: .5 }); shouts.add('나도!', clamp(g.x, 150, 606), g.y - 400 * g.s - 26, { size: 82, a: g.x < 378 ? -.1 : .1, life: 1.1 }); bits.puff(g.x, g.y, 6); }
  jump(u) { this.u = u; } // on the way to a note, 0 to 1
  land(k = 1) { this.u = 0; for (const g of this.here) { g.qv += 5.4 * k; g.av += (g.i % 2 ? 1 : -1) * 1.5 * k; } }
  bob() { for (const g of this.here) g.qv += 1.7; }
  launch(v) { for (const g of this.here) { g.v = -v * (.62 + .12 * ((g.i * 7) % 3)); g.y0 = Math.min(g.y0, -1); g.face = 2; g.av += (g.i % 2 ? 1 : -1) * 5; } }
  move(dt) { for (const g of this.l) { if (g.in < 1) g.in = Math.min(1, g.in + dt * 2.6); g.qv += (-g.q * 620 - g.qv * 19) * dt; g.q += g.qv * dt; g.av += (-g.a * 210 - g.av * 12) * dt; g.a += g.av * dt; if (g.face === 2) { g.v += 2700 * dt; g.y0 += g.v * dt; if (g.y0 >= 0 && g.v > 0) { g.y0 = 0; g.v = 0; g.face = 0; g.qv += 5; } } } }
  draw(lit) {
    for (const g of this.here) {
      const u = g.face === 2 ? 0 : this.u ?? 0, up = 66 * 4 * u * (1 - u), k = g.in, side = g.x < 378 ? -1 : 1, x = g.x + side * 330 * (1 - k) ** 2, y = g.y + g.y0 * .8 - up * (g.s / .5) * .8 - Math.sin(k * Math.PI) * (k < 1 ? 90 : 0), n = g.face === 2 ? 2 : up > 9 || k < 1 ? 1 : 0;
      at(x, y, g.a * .5 + (k < 1 ? side * .3 * (1 - k) : 0), () => { const q = pen(); q.scale((g.flip ? -1 : 1) * g.s * (1 + g.q * .6), g.s * (1 - g.q)); if (!lit) q.globalAlpha = .93; q.drawImage(g.pic[n], BOX[0] - FOOT[0], BOX[1] - FOOT[1], BOX[2], BOX[3]); });
    }
  }
  thrown() { return this.here.map((g, i) => ({ kind: 'guest', g, x: g.x, y: g.y - 80, vx: (i % 2 ? 1 : -1) * (120 + i * 60), vy: -900 - i * 130, va: (i % 2 ? 1 : -1) * (6 + i * 1.6), a: 0, floor: 612 - i * 4 })); }
  piece(p) { const g = p.g, q = pen(); q.scale((g.flip ? -1 : 1) * g.s, g.s); q.drawImage(g.pic[2], BOX[0] - 378, BOX[1] - 420, BOX[2], BOX[3]); }
}
// ---- what else makes a night loud
export function amp(x, y, k = 0, s = 1) { // a loudspeaker on its foot; k: how hard it beats just now
  at(x, y, 0, () => { const w = 118, h = 134, p = new Path2D(); p.roundRect(-w / 2, -h, w, h, 9); fill(p, C.navy); line(p, 2.8); const e = poly([[w / 2, -h + 8], [w / 2 + 15, -h - 4], [w / 2 + 15, -9], [w / 2, -3]]); fill(e, '#0F2740'); line(e, 2.6); const f = new Path2D(); f.roundRect(-w / 2 + 9, -h + 9, w - 18, h - 18, 6); fill(f, '#24486A'); for (const [cy, r] of [[-44, 32], [-100, 17]]) { const q = r * (1 + k * .16); fill(oval(0, cy, q), C.page); line(oval(0, cy, q), 2.6); fill(oval(0, cy, q * .66), C.coral); line(oval(0, cy, q * .66), 2.2); fill(oval(0, cy, q * .26), C.ink); } }, s);
}
export function beams(t, lit, on = 1) { // two spotlights from the ceiling
  if (!lit || on <= 0) return; const g = pen(); for (const [i, x, c] of [[0, 118, C.page], [1, 640, C.yellow]]) { const a = Math.sin(t * 2.3 + i * 2.4) * 150, p = poly([[x - 9, 38], [x + 9, 38], [378 + a + 74, 640], [378 + a - 74, 640]]); g.globalAlpha = .26 * on; fill(p, c); g.globalAlpha = 1; }
  for (const x of [118, 640]) at(x, 44, x < 378 ? -.35 : .35, () => { const p = poly([[-13, -12], [13, -12], [20, 14], [-20, 14]]); fill(p, C.navy); line(p, 2.4); });
}
const DOTS = (() => { const R = rnd(12); return [...Array(17)].map(() => [R() * 700, 80 + R() * 450, 8 + R() * 9, .6 + R() * .7]); })();
export function mirror(t, lit, x = 208, y = 146, r = 40) { // a mirror ball, and its spots on the walls
  if (lit) { const g = pen(); g.save(); g.globalAlpha = .5; for (const [dx, dy, w, v] of DOTS) fill(oval(35 + ((dx + t * 62 * v) % 700), dy, w, w * .62), C.page); g.restore(); }
  line(poly([[x, 35], [x, y - r]], false), 3); const b = oval(x, y, r); fill(b, lit ? C.page : '#8FA2AF'); const g = pen(); g.save(); g.clip(b); fill(oval(x + r * .42, y + r * .36, r * .95), lit ? '#D9C79C' : '#5F7688'); for (let i = 0; i < 5; i++) { const f = ((i / 5 + t * .13) % 1) * 2 - 1; line(curve([[x + f * r * .5, y - r], [x + f * r * 1.1, y], [x + f * r * .5, y + r]]), 1.8); } for (const f of [-.55, -.05, .45]) line(curve([[x - r, y + f * r - 4], [x, y + f * r + 5], [x + r, y + f * r - 4]]), 1.8); g.restore(); line(b, 2.8); if (lit) for (const [i, j, s] of [[-.3, -.42, 11], [.36, -.1, 7]]) fill(poly([[x + i * r, y + j * r - s], [x + i * r + s * .26, y + j * r - s * .26], [x + i * r + s, y + j * r], [x + i * r + s * .26, y + j * r + s * .26], [x + i * r, y + j * r + s], [x + i * r - s * .26, y + j * r + s * .26], [x + i * r - s, y + j * r], [x + i * r - s * .26, y + j * r - s * .26]]), C.white);
}
export function flags(y = 66) { const p = curve([[35, y - 22], [200, y + 16], [378, y + 28], [556, y + 16], [721, y - 22]]); for (let i = 0; i < 11; i++) { const x = 72 + i * 61.2, h = y - 22 + 50 * (1 - ((x - 378) / 343) ** 2), a = (378 - x) * -.0004; at(x, h, a, () => { const q = poly([[-19, 0], [19, 0], [0, 37]]); fill(q, [C.coral, C.page, C.navy][i % 3]); line(q, 2.4); }); } line(p, 2.6); }
export function bulbs(beat, lit) { const f = x => 96 + 44 * (1 - ((x - 378) / 343) ** 2), pts = [...Array(9)].map((_, i) => [35 + i * 85.75, f(35 + i * 85.75)]); line(curve(pts), 2.6, lit ? C.ink : C.wire); for (let i = 0; i < 10; i++) { const x = 66 + i * 69.3, y = f(x), on = (Math.floor(beat) + i) % 2 === 0; if (on) { const g = pen(); g.save(); g.globalAlpha = .28; fill(oval(x, y + 15, 24), C.yellow); g.restore(); } fill(oval(x, y + 15, 9.5, 11.5), on ? C.yellow : C.coral); line(oval(x, y + 15, 9.5, 11.5), 2.2); const c = poly([[x - 5, y - 1], [x + 5, y - 1], [x + 5, y + 6], [x - 5, y + 6]]); fill(c, C.navy); } }
export function firework(bits, x, y, r = 78, c = C.coral) { bits.add({ kind: 'fire', x, y, g: 0, life: .85, draw: (b, k) => { const f = 1 - k ** 2.6, g = pen(); g.save(); g.globalAlpha = Math.min(1, k * 2.2); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + .13, r1 = r * f, r0 = r * Math.max(0, f - .36 * k - .08); line(poly([[b.x + Math.cos(a) * r0, b.y + Math.sin(a) * r0], [b.x + Math.cos(a) * r1, b.y + Math.sin(a) * r1]], false), 6 * k + 1.5, c); if (i % 2) fill(oval(b.x + Math.cos(a) * r1 * 1.16, b.y + Math.sin(a) * r1 * 1.16, 4.4 * k + 1), C.yellow); } g.restore(); } }); }
// the noise gauge on the wall downstairs: v is 0 for a quiet night, 1 for the end of the scale
export function gauge(v, lit, t) {
  const over = v > 1, x = 668 + (over ? Math.sin(t * 90) * 2 : 0), y = 900; at(x, y, over ? Math.sin(t * 70) * .06 : 0, () => {
    fill(oval(4, 4, 47), lit ? 'rgba(18,41,62,.25)' : 'rgba(0,0,0,.25)'); fill(oval(0, 0, 47), C.page); line(oval(0, 0, 47), 4, C.ink); const A = a => Math.PI * (.80 + a * 1.40);
    for (const [a, b, c] of [[0, .3, '#66B08F'], [.32, .66, C.yellow], [.68, 1, C.coral]]) line(oval(0, 0, 33, 33, 0, A(a), A(b)), 11, c);
    const w = A(clamp(v, 0, 1.08)); line(poly([[-Math.cos(w) * 9, -Math.sin(w) * 9], [Math.cos(w) * 34, Math.sin(w) * 34]], false), 5.5, C.ink); fill(oval(0, 0, 6.5), C.ink); if (over) { line(poly([[-20, -36], [-8, -20], [-18, -8], [-4, 6]], false), 2.6); line(poly([[-8, -20], [10, -26]], false), 2.2); }
  }, .64, 1);
}
