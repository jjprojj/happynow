// The sixth night: the cat on the water tank above, and below, for the first time on one side, all five neighbours.
import { C, TAU, clamp, lerp, use, pen, fill, line, oval, poly, curve, at, words } from './pen.js';
import * as R from './rooms.js';
import { Up, Low, V } from './cast.js';
import { FACE, POSE } from './big.js';
import { drawSmall, newSmall, LOOK, STAND } from './small.js';
import { PEOPLE } from './people.js';
import { drawCat, catLies } from './cat.js';
import { heart } from './quiz.js';
const WATER = '#8FD0E6', drop = (b, k) => at(b.x, b.y, Math.atan2(b.vy, b.vx) - Math.PI / 2, () => { const r = b.r, p = curve([[0, -r * 1.7, 1], [r * .62, -r * .55], [r * .92, r * .3], [0, r * 1.05], [-r * .92, r * .3], [-r * .62, -r * .55]], true); fill(p, WATER); line(p, 2.2); fill(oval(-r * .3, r * .3, r * .22, r * .3), C.white); }, Math.min(1, k * 4));
export class Cat extends Up {
  constructor(e) { super(e, 'cat', 'cat', 'air', .86, 512); this.crownOf = 'none'; this.petAt = [176, 474]; this.open = true; this.top = 96; }
  home() { Object.assign(this, { lid: 0, lidV: 0, run: 0, runs: null, lie: null, wet: null, nap: false }); }
  still(on, day) { super.still(on, day); this.nap = on; }
  drops(n, y = 512, wide = 240, up = 420) { const { bits, chance } = this.e; for (let i = 0; i < n; i++) bits.add({ kind: 'drop', x: 378 + (chance() - .5) * wide, y, vx: (chance() - .5) * 420, vy: -160 - chance() * up, g: 1500, r: 6 + chance() * 6, life: .8 + chance() * .5, floor: 640, draw: drop }); }
  arc(u, first) { if (this.nap) return 0; if (first) this.r.kick({ q: -4.4, hq: -4, hs: (this.e.chance() - .5) * 9 }); return -88 * 4 * u * (1 - u); }
  land(k = 1) { if (this.nap) return; super.land(k); this.lidV += 190 * k; this.drops(2 + Math.round(k * 2), 516, 300, 260); }
  launch(v) { super.launch(v); this.lidV += 240; this.drops(4); }
  // round and round: many small paws
  dash(a, b) { this.runs = { a, b }; this.look('glee'); }
  holdOn(a, b) { super.holdOn(a, b); this.r.aim({ ha: -.16, hy: 2 }); this.look('laugh'); }
  holdOff() { super.holdOff(); this.hold(this.pose()); this.look(this.make[this.lv]); }
  things(t, dt) {
    this.lidV += (-this.lid * 300 - this.lidV * 12) * dt; this.lid = Math.max(0, this.lid + this.lidV * dt); if (!this.lid && this.lidV < 0) this.lidV *= -.3; const { bits, chance } = this.e;
    if (this.runs && t < this.runs.b) { const s = t - this.runs.a, x = Math.sin(s * 8.4); this.run = 1; this.r.v.x = 378 + x * 118; this.r.v.a = Math.cos(s * 8.4) * .26; this.r.v.by -= 14 + Math.abs(Math.sin(t * 38)) * 12; this.lidV += dt * 700; if (chance() < dt * 26) bits.puff(378 + x * 100, 500, 1, .8); } else if (this.runs) { this.runs = null; this.run = 0; this.r.v.x = 378; this.r.v.a = 0; }
    if (this.held) { this.r.v.mh = 17 + Math.sin(t * 26) * 5; this.r.v.hs = Math.sin(t * 13) * .12; }
  }
  party() {} corner() { this.peeker(this.t ?? 0); }
  set(lit, t) { if (this.nap) return R.thick(372, 606, '#7CC0A6'); R.tank(this.pulse * .55, this.lid, lit, !!this.props); }
  loose() { return [V('lid', 378, 500, 150, -1250, 7, 620), V('bucket', 560, 580, 60, -820, -6, 628)]; }
  fling() { super.fling(); this.wet = this.t; this.drops(26, 500, 180, 900); this.e.S.play('splash', 0, { g: .9 }); }
  sitDown() { super.sitDown(); this.lie = this.t; this.wet = null; this.drops(14, 560, 420, 300); }
  crowned() { this.e.S.play('purr', 0, { g: .9 }); }
  thing(p, lit) { if (p.kind === 'lid') at(p.x, p.y, p.a, () => { fill(oval(0, 5, 120, 15), C.deep); line(oval(0, 5, 120, 15), 3); fill(oval(0, -2, 120, 15), C.coral); line(oval(0, -2, 120, 15), 3); }); else if (p.kind === 'bucket') at(p.x, p.y - 20, p.a, () => { const q = poly([[-26, -22], [26, -22], [19, 22], [-19, 22]]); fill(q, C.coral); line(q, 3); fill(oval(0, -22, 26, 7), C.navy); line(oval(0, -22, 26, 7), 3); }); else super.thing(p, lit); }
  draw(lit, t) { if (this.props) R.tank(0, 0, lit, true); if (this.wet != null) this.spout(t); super.draw(lit, t); }
  spout(t) { const v = this.r.v, top = Math.min(480, 512 + (v.y + v.by + 86 - 598) * .86), w = 46, s = i => Math.sin(t * 22 + i * 1.7) * 7, L = [], Q = []; for (let i = 0; i <= 6; i++) { const y = lerp(516, top, i / 6), k = w + i * 4; L.push([v.x * .12 + 378 * .88 - k + s(i), y]); Q.unshift([v.x * .12 + 378 * .88 + k + s(i + 2), y]); } const p = curve([...L, ...Q], true); fill(p, WATER); const g = pen(); g.save(); g.clip(p); for (const x of [-24, 4, 28]) line(curve([0, 1, 2, 3, 4].map(i => [378 + x + s(i + x) * .7, lerp(516, top, i / 4)])), 7, C.white); g.restore(); line(p, 3.2); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + t * 5; fill(oval(378 + Math.cos(a) * 58, top + 6 + Math.sin(a) * 12, 19), WATER); line(oval(378 + Math.cos(a) * 58, top + 6 + Math.sin(a) * 12, 19), 2.8); } }
  person(lit, t) {
    if (this.nap) return catLies(388, 566, t, .98, 0);
    if (this.lie != null) { const k = clamp((t - this.lie) / .3, 0, 1); catLies(392, 562 - Math.sin(k * Math.PI) * 60, t, 1.16, 1); for (let i = 0; i < 4; i++) { const f = (t * .45 + i / 4) % 1; heart(250 + i * 84 + Math.sin(t * 3 + i) * 10, 420 - f * 190, 20 * Math.sin(f * Math.PI) + 2); } return; }
    const g = pen(), U = this.r, fear = U.to.lx === POSE.fear.lx; g.save(); g.translate(378, this.floor); g.scale(this.size, this.size); g.translate(-378, -598); drawCat(U.v, { t, lit, run: this.run, rip: this.rip, ph: this.ph, dizzy: this.lv > 6 || this.turning != null, front: fear && !this.air, fat: this.air || this.lv > 3 ? 1 : 0 }); g.restore();
  }
  crown() {} near() {}
}
// ---- five in one room, each with his own tool. They are painted once in five moods and then moved as pictures
const WHO = ['golf', 'sis', 'boy', 'stu', 'gran'], DX = [-290, -172, -54, 64, 182], DY = [8, -8, 14, -8, 8], ORDER = [0, 4, 1, 3, 2], BOX = [262, 676, 372, 540];
const MOOD = { listen: [STAND.rest, LOOK.listen, false], aim: [STAND.aim, LOOK.grin, true], mad: [STAND.aim, LOOK.mad, true], hit: [STAND.hit, LOOK.mad, true], slump: [STAND.slump, LOOK.dusty, true], cheer: [STAND.cheer, LOOK.joy, true] };
export class Five extends Low {
  constructor(e) { super(e, 'golf'); this.m = 'aim'; this.p = WHO.map((who, i) => ({ who, i, on: false, t: 0, hit: 0, y: 0, v: 0, q: 0, qv: 0, a: 0, av: 0 })); this.turnOf = 0; }
  // the pictures, in the size in which they are shown
  build(px) { px = Math.min(1.5, px); if (this.px === px) return; this.px = px; this.pic = {}; const old = pen(); for (const { who } of this.p) for (const m in MOOD) { const [st, look, lit] = MOOD[m], c = document.createElement('canvas'), q = c.getContext('2d'); c.width = Math.ceil(BOX[2] * px); c.height = Math.ceil(BOX[3] * px); q.setTransform(px, 0, 0, px, -BOX[0] * px, -BOX[1] * px); use(q); drawSmall({ ...newSmall().v, ...st, ...look, ...(m === 'hit' ? { by: 746, bq: .7 } : {}) }, PEOPLE[who].small, { lit, dip: 0, dust: m === 'slump' ? 1 : 0, t: 1, hair: m === 'hit' ? .12 : 0, over: m === 'cheer' }); this.pic[who + m] = c; } if (old) use(old); }
  reset(awake = true) { super.reset(awake); this.m = awake ? 'listen' : 'aim'; for (const p of this.p) Object.assign(p, { on: true, hit: 0, y: 0, v: 0, q: 0, qv: 0, a: 0, av: 0 }); this.spot = [372 + DX[2], 746]; }
  go(p, f) { super.go(p, f); if (p) this.m = p === 'rest' ? 'listen' : p === 'slump' && f === 'mad' ? 'mad' : p; if (p === 'slump') for (const q of this.p) q.qv += 7; }
  aim() { super.aim(); this.m = 'aim'; this.turnOf = 0; } glad() { super.glad(); this.m = this.lv > 3 ? 'mad' : 'aim'; }
  slump() { super.slump(); this.m = 'slump'; }
  wake() { super.wake(); this.m = 'mad'; const { plan, S, shouts, bits, w } = this.e; for (const p of this.p) p.on = p.who === 'golf'; [['boy', '나도!'], ['sis', '저도요!'], ['stu', '나도요!'], ['gran', '나도 간다!']].forEach(([who, s], k) => plan(w.t + .55 + k * .34, () => { const p = this.p.find(q => q.who === who); p.on = true; p.y = 60; p.v = -900; p.qv = 7; S.play('boing' + k % 3, 0, { g: .6 }); shouts.add(s, clamp(440 + DX[p.i], 130, 626), 900 + (k % 2) * 60, { size: 62, a: k % 2 ? .08 : -.08, life: .8 }); bits.puff(440 + DX[p.i], 1160, 5); })); }
  jump(k) { for (const p of this.p) { p.v -= 240 * k; p.qv -= 4 * k; } }
  shudder(k) { super.shudder(k); for (const p of this.p) p.qv += 3.4 * k; } hop() { super.hop(); this.jump(.7); } bob() { super.bob(); for (const p of this.p) p.qv += 1.8; }
  strike(k) { super.strike(k); const l = k > 1.2 ? this.p : [this.p[this.turnOf = (this.turnOf + 1) % 5]]; for (const p of l) { p.hit = .17; p.v -= 230 * k; p.qv -= 5; p.av += (p.i - 2) * .4; } const f = l[l.length >> 1]; this.spot = [372 + DX[f.i], 746 + DY[f.i]]; }
  move(dt) { super.move(dt); for (const p of this.p) { p.hit = Math.max(0, p.hit - dt); p.v += (-p.y * 620 - p.v * 22) * dt; p.y += p.v * dt; p.qv += (-p.q * 640 - p.qv * 20) * dt; p.q += p.qv * dt; p.av += (-p.a * 240 - p.av * 14) * dt; p.a += p.av * dt; } }
  draw(lit, t) {
    if (!this.pic) return super.draw(lit, t); PEOPLE.stu.chair({ x: 440 + DX[4] - 8, y: 1262, a: 0, s: 1.04 });
    for (const i of ORDER) { const p = this.p[i]; if (!p.on) continue; const m = !lit && this.m !== 'slump' ? 'listen' : p.hit > 0 || (this.rubs && Math.sin(t * 40 + i) > 0) ? 'hit' : this.m; at(440 + DX[i], 1172 + DY[i] + p.y, p.a * .2 + Math.sin(t * 2.4 + i * 1.3) * .012, () => { const g = pen(); g.scale(1 + p.q * .4, 1 - p.q * .8); g.drawImage(this.pic[p.who + m], BOX[0] - 440, BOX[1] - 1172, BOX[2], BOX[3]); }); }
  }
  rub(on) { super.rub(on); this.rubs = on; }
  rubbing(s) { const x = super.rubbing(s); return x + DX[2]; }
}
