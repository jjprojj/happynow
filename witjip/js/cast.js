// How they move. An Up makes the noise in the upper room, a Low answers from below. What differs from one neighbour to the next
// (the thing in the hands, how a note looks, what flies about in the end) stands in the classes below.
import { C, TAU, clamp, lerp, step as smooth, pen, fill, line, oval, poly, curve, at } from './pen.js';
import * as R from './rooms.js';
import * as P from './party.js';
import { newBig, drawBig, FACE, POSE } from './big.js';
import { newSmall, drawSmall, head as smallHead, LOOK, STAND } from './small.js';
import { PEOPLE } from './people.js';
import { catHead, mouse, PEEK } from './cat.js';

const HARD = { hq: [1400, 14], hs: [760, 9], q: [1700, 25], cw: [380, 7], ca: [420, 20], ha: [420, 22], eo: [1100, 52], er: [700, 24], mw: [640, 26], mh: [640, 24], mb: [500, 26], bh: [700, 26], ba: [700, 26], flx: [420, 26], fly: [420, 26], frx: [420, 26], fry: [420, 26], leg: [420, 28] };
const SOFT = { hq: [1500, 17], hs: [700, 11], q: [1500, 28], bx: [900, 40], by: [900, 40], ba: [900, 44], bq: [900, 34], eo: [900, 50], mh: [900, 40], mw: [900, 44] };
// how a face gives way, from the first right answer to the last
const MAKES = ['hum', 'calm', 'grit', 'grit', 'sweat', 'wail', 'wail', 'ruin', 'ruin'], GLEE = ['glee', 'glee', 'glee', 'grit', 'sweat', 'wail', 'wail', 'ruin', 'ruin'], HURTS = ['oh', 'oh', 'aah', 'aah', 'sweat', 'wail', 'ruin', 'ruin', 'ruin'];
const AIMS = ['sleepy', 'sly', 'sly', 'sly', 'grin', 'grin', 'mad', 'mad', 'mad'], HITS = ['sly', 'grin', 'grin', 'grin', 'mad', 'mad', 'mad', 'mad', 'mad'];
export const SIT = { x: 366, y: 578, a: .05, hx: 0, hy: 14, ha: .16, lx: -98, ly: 40, la: 2.5, l1: -26, l2: -20, rx: 104, ry: 40, ra: .7, r1: 26, r2: 20, flx: -112, fly: 34, fla: 3.5, frx: 118, fry: 34, fra: -.36, sole: 1, leg: 1.2 };
export const V = (kind, x, y, vx, vy, va, floor) => ({ kind, x, y, vx, vy, va, a: 0, floor });

export class Up {
  constructor(env, who, own, air = 'air', size = 1, floor = 598) { this.e = env; this.who = who; this.skin = PEOPLE[who].big; this.own = own; this.flying = air; this.size = size; this.floor = floor; this.r = newBig(own); Object.assign(this.r.k, HARD); this.make = who === 'golf' ? MAKES : GLEE; this.hurt = HURTS; this.with = {}; this.petAt = [536, 474]; this.top = 112; this.clear(); }
  clear() { Object.assign(this, { uy: 0, uv: 0, air: false, rip: 0, ph: 0, sit: false, free: false, tremble: 0, turning: null, shade: 0, props: null, jig: 0, held: null, pulse: 0, pk: null }); this.home(); }
  home() { /* the things of this neighbour, back in their place */ }
  reset() { this.clear(); this.r.set({ ...POSE[this.pose()], ...FACE.calm, a: POSE[this.pose()].a }); }
  get lv() { return this.e.w.lv; }
  still(on, day = false) { this.soft = on; this.day = on && day; this.clear(); this.hold(this.pose()); this.r.set({ ...this.r.to }); this.look(on ? 'hum' : 'glee'); } // on: the quiet way, off: the loud one
  pose() { return this.own; }
  look(f) { this.r.aim(FACE[f]); }
  hold(p) { this.r.aim(POSE[p]); this.free = p === 'fear' || p === 'belly'; }
  start() { this.hold(this.pose()); this.look(this.make[this.lv]); this.home(); } // it is his turn
  hush() { this.look(this.lv > 3 ? this.make[this.lv] : 'smug'); this.r.aim({ py: 6 }); } // it is mine
  // on the way to a note: u runs from 0 to 1, and he lands at 1
  arc(u, first) { if (first) this.r.kick({ q: -4.2, hq: -4, hs: (this.e.chance() - .5) * 9, cw: 90 }); return -(this.soft ? 16 : 60 + (this.lv > 3 ? 14 : 0)) * 4 * u * (1 - u); }
  land(k = 1) { const { chance, w } = this.e; if (this.soft) k *= .3; else { this.pulse = 1; this.crowd?.land(k); } this.r.kick({ q: 4.6 * k, hq: 7 * k, hs: (chance() - .5) * 9, cw: 160 * k }); w.lampV += (chance() - .5) * 3 * k; }
  holdOn(a, b) { this.held = { a, b }; } holdOff() { this.held = null; }
  launch(v) { const { chance } = this.e, A = POSE[this.flying]; this.crowd?.launch(v); this.free = false; this.uv = -v; this.air = true; this.r.aim({ ...A, y: 492, ha: -.36 + (chance() - .5) * .5, a: -.2 + (chance() - .5) * .3 }); this.r.kick({ hq: -10 * v / 700, hs: (chance() - .5) * 26, cw: 260, q: -3 }); this.rip = Math.min(1.5, .55 + v / 900); }
  hit() { this.look(this.hurt[this.lv]); }
  nudge() { this.r.kick({ hq: -3, y: -60 }); this.crowd?.bob(); }
  shaken(on) { this.jig = on; if (on) { this.look(this.hurt[this.lv]); this.r.aim({ ...POSE[this.flying], y: 486 }); } } // the tool rubs along underneath
  laugh() { this.hold('belly'); this.look('laugh'); }
  bob(n) { this.crowd?.bob(); if (!this.air) this.r.kick({ hq: 1.4, ha: (n % 2 ? 1 : -1) * .8 }); }
  move(t, dt, by) {
    const { w, chance } = this.e; this.t = t; this.pulse *= Math.exp(-dt * 7); this.crowd?.move(dt);
    if (this.air) { this.uv += 2700 * dt; this.uy += this.uv * dt; if (this.uy < -this.top) { this.uy = -this.top; if (this.uv < -160 && !this.open) { this.r.kick({ hq: 15, q: 5 }); this.e.hitCeiling(); } this.uv = Math.max(this.uv, -20); } if (this.uy >= 0 && this.uv > 0) { this.uy = 0; this.uv = 0; this.air = false; this.land(.7); w.shake = Math.max(w.shake, 3.5); if (!this.jig) this.hold(this.pose()); } }
    else if (!this.jig) this.uy *= Math.exp(-dt * 16);
    if (this.jig) { this.uy = -34 + Math.sin(t * 58) * 9; this.rip = .8; this.r.v.hs = Math.sin(t * 47) * .28; }
    this.r.step(dt); this.r.v.by = by + this.uy; this.rip *= Math.exp(-dt * 3.4); this.ph += dt * 27;
    if (this.tremble) { this.r.v.x = this.r.to.x + Math.sin(t * 70) * 3.4; w.shake = Math.max(w.shake, 2); }
    if (this.turning != null) { const k = clamp((t - this.turning) / 1.35, 0, 1), v = this.r.v; v.a = lerp(0, TAU, smooth(0, 1, k)); v.y = 440 - Math.sin(k * Math.PI) * 130 + smooth(.72, 1, k) * 90; v.x = 372 + Math.sin(k * 6) * 40; this.rip = 1; }
    if (this.props) for (const p of this.props) { p.vy += 1900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt; if (p.y < 70) { p.y = 70; p.vy = Math.abs(p.vy) * .3; } if (p.x < 90 || p.x > 666) { p.x = clamp(p.x, 90, 666); p.vx *= -.6; } if (p.y > p.floor) { p.y = p.floor; p.vy *= -.34; p.vx *= .7; p.va *= .5; if (Math.abs(p.vy) < 60) p.vy = p.va = p.vx = 0; } }
    this.things(t, dt);
  }
  things() { /* what moves by itself */ }
  // an animal looks over the wall: she cries out in his bar, and only winks in mine
  peek(kind, life = .5, mad = false) { this.pk = { t: this.t ?? this.e.w.t, kind, life, mad }; }
  peeker(t) { const [x, y] = this.petAt, p = this.pk; if (!p) return; const u = (t - p.t) / p.life; if (u >= 1 || u < 0) { if (u >= 1) this.pk = null; return; } const k = Math.min(1, u * 7) * Math.min(1, (1 - u) * 6), g = pen(); g.save(); g.beginPath(); g.rect(35, 35, 686, y - 35); g.clip(); if (p.kind === 'mouse') mouse(x, y + 60 - k * 88, t, 1.15); else catHead({ ...PEEK, eo: p.mad ? 1 : .95, ps: p.mad ? .4 : .95, bh: p.mad ? 18 : 3, ba: p.mad ? -.5 : 0, mh: p.life > .4 || p.mad ? 15 : 0, mw: p.mad ? 34 : 20 }, x, y + 84 - k * 122, Math.sin(t * 9) * .05, { t, s: .62 }); g.restore(); }
  // the flat turns over: everything flies, then he sits there
  fling() { this.uv = 0; this.air = false; this.uy = 0; this.jig = 0; this.tremble = 0; this.look('ruin'); this.r.aim({ ...POSE.air, x: 372, y: 440 }); this.props = [...this.loose(), ...(this.crowd?.thrown() ?? [])]; this.free = true; }
  sitDown() { this.sit = true; this.turning = null; this.r.v.a %= TAU; this.r.aim(SIT); this.r.kick({ hq: 13 }); }
  loose() { return [V('table', 577, 540, -60, -820, 5, 600), V('lamp', 579, 512, -140, -980, -7, 634)]; }
  crowned() { this.shade = 1; this.r.kick({ hq: 10, hs: 18 }); this.props = this.props.filter(p => p.kind !== this.crownOf); }
  thing(p, lit) { at(p.x, p.y, p.a, () => { if (p.kind === 'guest') this.crowd.piece(p); else if (p.kind === 'lamp') R.lamp(0, 30, 0, false, lit); else if (p.kind === 'table') { const q = poly([[-42, -8], [22, -8], [42, 4], [-26, 4]]); line(poly([[-28, 4], [-28, 60]], false), 3, lit ? C.ink : C.wire); fill(q, lit ? C.page : C.yellow); line(q, 2.6); } else this.part(p, lit); }); }
  part() { /* one flying thing of this neighbour */ }
  // the figure, on its own floor and in its own size
  person(lit, t) {
    const U = this.r, fear = U.to.lx === POSE.fear.lx, g = pen(), k = this.sit ? 1 : this.size, f = this.props ? 598 : this.floor; g.save(); if (k !== 1 || f !== 598) { g.translate(378, f); g.scale(k, k); g.translate(-378, -598); }
    drawBig(U.v, this.skin, { lit, t, rip: this.rip, ph: this.ph, front: !this.air && !this.jig && this.turning == null && !this.sit && fear ? true : U.to.lx === POSE.belly.lx ? 'left' : false, free: this.free, slip: this.soft && this.slippers, dizzy: this.lv > 6 || this.sit, spread: this.air ? 1.15 : 1, with: this.with });
    if (this.shade) { const v = U.v, a = v.a + v.ha; at(v.x + v.hx + Math.sin(a) * 118, v.y + v.by - 212 + v.hy - Math.cos(a) * 104, a + .1, () => this.crown(lit, t)); } g.restore();
  }
  crown(lit) { const s = poly([[-34, -52], [30, -52], [66, 30], [-68, 30]]); fill(s, lit ? C.page : C.yellow); line(s, 2.8); line(poly([[-61, 14], [59, 14]], false), 2.2); }
  corner(lit) { const { w } = this.e; R.table(lit); R.lamp(579, 512, w.lamp * .22, true, lit); }
  draw(lit, t) { if (!this.soft) this.party?.(lit, t); if (!this.props) { this.corner(lit); this.set(lit, t); if (!this.soft) this.crowd?.draw(lit); } else for (const p of this.props) this.thing(p, lit); this.person(lit, t); if (!this.props) this.near?.(lit, t); }
  set() { /* the floor of this neighbour */ }
}

// 1: the man who putts at two in the morning
export class Golfer extends Up {
  constructor(e) { super(e, 'golf', 'putt'); this.crownOf = 'lamp'; }
  pose() { return this.lv > 3 ? 'fear' : 'putt'; }
  home() { this.ball = 467; this.ballY = 596; this.ballA = 0; }
  holdOn(a, b) { super.holdOn(a, b); this.r.kick({ ca: -9, cw: 120 }); this.r.aim({ px: -5, py: 6 }); }
  holdOff() { super.holdOff(); this.ballY = 630; }
  things(t) { if (this.held) { const k = clamp((t - this.held.a) / (this.held.b - this.held.a), 0, 1); this.ball = lerp(467, 372, k) + Math.sin(k * 9) * 3; this.ballY = 598 + k * 9; this.ballA = -k * 9; this.r.aim({ px: lerp(5, -2, k), py: 7 }); } }
  loose() { return [...super.loose(), V('mat', 378, 612, 30, -900, 4.2, 622), V('ball', 467, 596, -90, -1250, 9, 628), V('club', 440, 400, 120, -700, 11, 626)]; }
  part(p) { if (p.kind === 'ball') R.ball(0, -13); else if (p.kind === 'mat') at(0, -12, 0, () => R.mat(0, 0, 0, 1)); else { line(poly([[-60, 0], [50, 0]], false), 8.5, C.ink); line(poly([[-58, 0], [48, 0]], false), 5, C.skin); fill(oval(56, 6, 12, 8), C.peach); line(oval(56, 6, 12, 8), 2.4); } }
  set() { if (this.soft) { if (this.day) R.evening(); R.thick(378, 616); } else R.mat(378, 612, 0, this.lv > 4); if (this.ballY < 625) R.ball(this.ball, this.ballY, 13.5, this.ballA); }
}

// 2: the young man, so happy that he plays the broom on his bed
export class Jammer extends Up {
  constructor(e) { super(e, 'boy', 'jam', 'airjam', .9, 520); this.crownOf = 'pillow'; this.slippers = true; }
  still(on, day) { this.floor = on ? 618 : 520; super.still(on, day); }
  home() { this.dip = 0; this.dipV = 0; this.with.strum = 0; this.play = 0; }
  party(lit, t) { P.beams(t, lit); }
  corner(lit) { P.amp(604, 612, this.pulse); }
  arc(u, first) { if (this.soft) return super.arc(u, first); if (first) { this.r.kick({ q: -4.5, hq: -5, hs: (this.e.chance() - .5) * 11 }); this.dipV -= 90; } return -74 * 4 * u * (1 - u); }
  land(k = 1) { super.land(k); if (this.soft) { this.play = .3; return; } this.dipV += 460 * k; this.play = 1; this.r.kick({ ly: 160, lx: 40 }); }
  launch(v) { super.launch(v); this.dipV += 260; this.plume(3); }
  plume(n) { const { bits, chance } = this.e; for (let i = 0; i < n; i++) { const a = chance() * 6, s = .8 + chance() * .5; bits.add({ kind: 'plume', x: 120 + chance() * 330, y: 470 + chance() * 40, vx: (chance() - .5) * 160, vy: -170 - chance() * 160, g: 150, life: 1.7 + chance() * .8, floor: 640, draw: (b, k) => R.feather(b.x + Math.sin(b.t * 5 + a) * 12, b.y, a + Math.sin(b.t * 4 + a), s * Math.min(1, k * 4)) }); } }
  holdOn(a, b) { super.holdOn(a, b); this.r.aim({ a: -.16, ha: -.34, y: 508 }); this.look(this.lv > 3 ? this.make[this.lv] : 'glee'); }
  holdOff() { super.holdOff(); this.hold(this.pose()); this.look(this.make[this.lv]); }
  things(t, dt) { this.dipV += (-(this.dip ?? 0) * 520 - this.dipV * 13) * dt; this.dip += this.dipV * dt; this.play *= Math.exp(-dt * 7); if (this.held) { this.play = 1; this.r.v.hs = Math.sin(t * 24) * .2; } this.with.strum = Math.sin(t * 46) * this.play; if (!this.air && !this.jig && !this.props) this.r.v.ly += Math.sin(t * 46) * this.play * 1.6; }
  loose() { return [V('amp', 604, 600, -90, -1060, -4.6, 634), V('pillow', 150, 480, 190, -980, 4.4, 616), V('broom', 420, 400, 90, -760, 10, 628), V('matt', 330, 520, 20, -620, 3.14, 622)]; }
  part(p) { if (p.kind === 'amp') P.amp(0, 60); else if (p.kind === 'pillow') at(-150, -1158, 0, () => R.pillow(0, 0)); else if (p.kind === 'broom') at(-90, 0, 0, () => PEOPLE.boy.fan(0)); else { const m = new Path2D(); m.roundRect(-190, -34, 380, 44, 14); fill(m, C.skin); line(m, 2.8); line(curve([[-184, -12], [0, -8], [184, -12]]), 2.2); } }
  fling() { super.fling(); this.plume(14); }
  crown() { at(-150 - 6, -1158 + 6, .06, () => R.pillow(0, 0)); }
  set(lit) { const w = this.air ? 0 : this.dip * .8; R.mattressUp(lit, w, this.soft ? 300 : this.r.v.x); }
}

// 3: the woman who skips. The rope touches the floor on the note, and she is in the air just then
export class Skipper extends Up {
  constructor(e) { super(e, 'sis', 'skip', 'air', .96, 604); this.crownOf = 'rope'; }
  home() { this.turn = 0; this.from = null; this.with.rope = { a: 0, low: 8, off: this.soft }; this.hop = null; }
  pose() { return this.soft ? 'bend' : this.own; }
  party(lit, t) { P.beams(t, lit); P.mirror(t, lit); }
  corner() { /* the floor is needed for dancing */ }
  arc(u, first) { if (this.soft) { if (first) { this.side = -(this.side ?? 1); this.r.aim({ a: this.side * .2, ha: this.side * .24, hx: this.side * 14 }); } return 0; } if (first) { this.r.kick({ q: -3.4, hq: -3 }); this.from = Math.round(this.turn); } this.turn = (this.from ?? 0) + u + .13 * Math.sin(u * TAU); return -64 * Math.sin(u * Math.PI / 2) ** 1.5; }
  land(k = 1) { if (this.soft) return; super.land(k * .8); this.turn = Math.round(this.turn); this.hop = 1; }
  holdOn(a, b) { super.holdOn(a, b); this.r.aim({ flx: -34, frx: 36 }); }
  holdOff() { super.holdOff(); this.turn = 0; this.hold(this.pose()); this.land(.7); }
  things(t, dt) {
    const r = this.with.rope, wild = this.air || this.jig || this.turning != null; if (this.hop > 0) { this.r.v.by -= 64 * this.hop ** 2; this.hop = Math.max(0, this.hop - dt * 7); }
    if (this.held) { this.turn += dt * 5.2; this.r.v.by -= 34 + Math.abs(Math.sin(t * 16)) * 16; } r.a = this.turn * TAU; r.wild = wild; r.fast = !!this.held; r.low = 8 - this.r.v.by * .98; if (this.props) { r.wild = false; }
  }
  loose() { return [V('mat', 378, 612, 30, -900, 4.2, 622), V('rope', 420, 420, 110, -820, 9, 628)]; }
  part(p) { if (p.kind === 'mat') at(0, -12, 0, () => R.mat(0, 0, 0, 1)); else for (const [w, c] of [[9, C.ink], [5, C.skin]]) { const q = new Path2D(); q.ellipse(0, -4, 46, 18, 0, 0, TAU); q.ellipse(10, -8, 40, 15, .3, 0, TAU); line(q, w, c); } }
  crown() { for (const [i, [x, y, a, b]] of [[0, 18, 78, 20], [-3, 62, 84, 22], [2, 108, 80, 20], [0, 236, 62, 17], [2, 262, 66, 18]].entries()) for (const [w, c] of [[9.5, C.ink], [5.5, i % 2 ? C.skin : C.peach]]) line(oval(x, y, a, b, .06 * (i % 2 ? 1 : -1), -.2, Math.PI + .2), w, c); }
  set() { if (this.soft) R.thick(378, 616, '#E79FB0'); else R.mat(378, 612, 0, this.lv > 4); }
}

// 4: the student, who hears nothing under his headphones, and his chair
export class Dragger extends Up {
  constructor(e) { super(e, 'stu', 'drag', 'air', .98, 600); this.crownOf = 'chair'; }
  home() { this.cx = 486; this.cy = 604; this.ca = 0; this.cv = 0; this.cva = 0; this.lift = 0; this.with.chair = { x: 486, y: 604, a: 0, balls: this.soft ? 1.25 : 0 }; this.dirs = this.dirs ?? -1; }
  party(lit, t) { P.beams(t, lit); P.flags(); P.mirror(t, lit, 566, 168, 36); }
  corner(lit) { if (this.soft) return super.corner(lit); const k = this.pulse * 26; for (const [x, y, s, a] of [[276, 562, .5, -.05], [420, 556, .46, .06], [566, 566, .5, .04]]) PEOPLE.stu.chair({ x, y: y - k * s, a: a * (1 + this.pulse * 3), s }); }
  arc(u, first) { if (first) this.r.kick({ ry: -60, ha: 1 }); this.lift = Math.sin(u * Math.PI * .72) * 50 * (u < .7 ? 1 : (1 - u) / .3); return 0; }
  land(k = 1) { super.land(k * .75); this.lift = 0; this.cva += (this.e.chance() - .5) * 5; this.r.kick({ ry: 160 * k }); }
  holdOn(a, b) { super.holdOn(a, b); const s = this.cx > 470 ? -1 : 1; this.slide = { a, b, from: this.cx, to: clamp(this.cx + s * 58, 430, 520) }; }
  holdOff() { super.holdOff(); this.slide = null; this.r.kick({ hq: 3 }); }
  things(t, dt) {
    const c = this.with.chair, v = this.r.v; if (this.slide && this.held) { const k = clamp((t - this.slide.a) / (this.slide.b - this.slide.a), 0, 1); this.cx = lerp(this.slide.from, this.slide.to, k) + Math.sin(t * 90) * 1.6; this.lift = Math.abs(Math.sin(t * 38)) * 5; this.r.aim({ x: 316 + (this.cx - 486) * .7, a: -.10 }); this.r.v.hs = Math.sin(t * 30) * .06; } else if (!this.air && !this.jig && !this.props && this.r.to.lx === POSE.drag.lx) this.r.aim({ x: 316 + (this.cx - 486) * .7, a: POSE.drag.a });
    this.cva += (-this.ca * 260 - this.cva * 9) * dt; this.ca += this.cva * dt; const fly = this.air || this.jig; c.front = false; if (fly) { const h = [v.x + v.rx, v.y + v.by + v.ry]; c.a = -.36 + v.hs * .3; const q = [-26 * Math.cos(c.a) + 118 * Math.sin(c.a), -26 * Math.sin(c.a) - 118 * Math.cos(c.a)]; c.x = h[0] - q[0]; c.y = h[1] - q[1]; } else { c.a = this.ca * .1 + (this.lift > 6 ? -.10 : 0); c.x = this.cx; c.y = this.cy - this.lift; if (!this.props && !this.free) { v.rx += (this.cx - 26 - v.x - v.rx) * Math.min(1, dt * 22); v.ry += (c.y - 178 - v.y - v.by - v.ry) * Math.min(1, dt * 22); } } c.s = 1;
  }
  loose() { return [V('stool', 276, 540, -140, -900, -7, 612), V('stool', 560, 540, 90, -1150, 8, 606), V('chair', 486, 560, 60, -1000, 6, 628), V('phones', 360, 200, -120, -500, 8, 628)]; }
  part(p) { if (p.kind === 'chair') PEOPLE.stu.chair({ x: -4, y: 0, a: 0, s: .9 }); else if (p.kind === 'stool') PEOPLE.stu.chair({ x: 0, y: 20, a: 0, s: .5 }); else { line(curve([[-26, 0], [-20, -30], [0, -40], [20, -30], [26, 0]]), 9, C.ink); line(curve([[-26, 0], [-20, -30], [0, -40], [20, -30], [26, 0]]), 5, C.yellow); for (const s of [-1, 1]) { fill(oval(s * 26, 4, 8, 13), C.yellow); line(oval(s * 26, 4, 8, 13), 2.4); } } }
  crown() { PEOPLE.stu.chair({ x: 4, y: -128, a: Math.PI + .1, s: .86 }); }
  draw(lit, t) { super.draw(lit, t); if (this.free && !this.props) PEOPLE.stu.chair({ x: this.cx, y: this.cy, a: 0, s: 1 }); }
}

// 5: the grandmother on the roof, at her garlic. All of it stands on a low table in front of her: AT is the foot of the mortar, in her own size
const AT = [506, 534];
export class Pounder extends Up {
  constructor(e) { super(e, 'gran', 'pound', 'air', .92, 610); this.crownOf = 'mortar'; this.open = true; this.top = 92; this.petAt = [212, 474]; }
  home() { this.py = 0; this.with.pestle = { x: 506, y: 430, a: .1 }; this.with.board = () => { this.set2 = true; this.table(); }; }
  // up beside her head, a moment there, and down
  arc(u, first) { if (first) this.r.kick({ hq: -3 }); this.py = (this.soft ? 46 : 150) * (u < .62 ? Math.sin(u / .62 * Math.PI / 2) : u < .72 ? 1 : 1 - ((u - .72) / .28) ** 2); return -this.py * .05; }
  land(k = 1) { const { chance } = this.e; if (this.soft) k *= .5; else { this.pulse = 1; this.crowd?.land(k); } this.r.kick({ q: 2.2 * k, hq: 6 * k, hs: (chance() - .5) * 8 }); this.py = 0; this.hop = 1; this.pop(2 + Math.round(k)); }
  room() { return [378 + (AT[0] - 378) * this.size, this.floor + (AT[1] - 60 - 598) * this.size]; } // the rim of the mortar, in the room
  pop(n) { if (this.soft) n = 1; const { bits, chance } = this.e, [x, y] = this.room(); for (let i = 0; i < n; i++) { const a = chance() * 6, s = .7 + chance() * .4; bits.add({ kind: 'clove', x: x - 14 + chance() * 28, y, vx: (chance() - .5) * 420, vy: -330 - chance() * 260, g: 1500, va: (chance() - .5) * 12, a, floor: 626 + chance() * 10, life: 1 + chance() * .5, draw: (b, k) => R.clove(b.x, b.y, b.a, s * Math.min(1, k * 4)) }); } }
  launch(v) { super.launch(v); this.pop(5); }
  things(t, dt) {
    this.hop = Math.max(0, (this.hop ?? 0) - dt * 6); const p = this.with.pestle, v = this.r.v, fly = this.air || this.jig; if (fly) { p.x = v.x + v.rx; p.y = v.y + v.by + v.ry; p.a = -.42 + v.hs * .3; return; }
    const g = this.held ? 1 : 0, k = Math.min(1, this.py / 150), A = .10 + k * .34 + g * Math.sin(t * 15) * .16, foot = [AT[0] + g * Math.sin(t * 15) * 9, AT[1] - 26 - this.py]; p.a = A; p.x = foot[0] + Math.sin(A) * 92; p.y = foot[1] - Math.cos(A) * 92; if (!this.props && !this.free) { v.rx = p.x + Math.sin(A) * 6 - v.x; v.ry = p.y - Math.cos(A) * 6 - v.y - v.by; if (g) v.hs = Math.sin(t * 15) * .10; }
  }
  party(lit, t) { P.bulbs(t * 2.4, lit); }
  corner(lit) { this.peeker(this.t ?? 0); }
  loose() { this.pop(14); return [V('board', 378, 560, 20, -620, 3.1, 612), V('cabbage', 230, 520, -90, -980, -6, 622), V('mortar', 500, 540, 40, -900, 4, 624), V('pestle', 520, 420, 130, -780, 9, 626)]; }
  part(p) { if (p.kind === 'mortar') R.mortar(0, 0, false); else if (p.kind === 'board') at(0, 10, 0, () => R.board(0, 0, false), .84); else if (p.kind === 'cabbage') R.cabbage(0, -6, .9); else at(0, -14, Math.PI / 2, () => PEOPLE.gran.pestle({ x: 0, y: 0, a: 0 })); }
  crown() { at(0, -4, Math.PI, () => { const g = pen(); g.save(); g.scale(1.5, 1.5); const b = curve([[-43, -46, 1], [-40, -28], [-28, -12], [0, -7], [28, -12], [40, -28], [43, -46, 1]], true); fill(b, '#D9CDB0'); line(b, 2); const f = curve([[-28, -12, 1], [-30, 0], [-28, 5], [0, 10], [28, 5], [30, 0], [28, -12, 1]], true); fill(f, '#CFC4A8'); line(f, 2); line(curve([[-43, -46], [0, -40], [43, -46]]), 2); g.restore(); }); }
  // the table with all that stands on it. It gives a little hop when the pestle comes down
  table() { const y = -Math.sin(this.hop * Math.PI) * (this.soft ? 2 : 6); at(0, y, 0, () => { R.board(378, 548); if (this.soft) at(AT[0], AT[1] + 6, 0, () => R.towel(0, 0)); at(AT[0], AT[1] - (this.soft ? 6 : 0), 0, () => R.mortar(0, 0, false), 1.12); }); }
  person(lit, t) { this.set2 = false; super.person(lit, t); if (!this.props) this.own2(() => { if (!this.set2) this.table(); if (!this.air && !this.jig && !this.free) at(AT[0], AT[1] - (this.soft ? 6 : 0) - Math.sin(this.hop * Math.PI) * (this.soft ? 2 : 6), 0, () => R.mortarFront(0, 0), 1.12); }); }
  own2(f) { const g = pen(), k = this.size; g.save(); g.translate(378, this.floor); g.scale(k, k); g.translate(-378, -598); f(); g.restore(); } // in her own size
}

// ---- below
export class Low {
  constructor(env, who) { this.e = env; this.who = who; this.skin = PEOPLE[who].small; this.r = newSmall(); Object.assign(this.r.k, SOFT); this.hair = 0; this.spot = [372, 746]; }
  reset(awake = true) { this.r.set({ ...STAND.rest, ...LOOK[awake ? 'listen' : 'sleepy'], q: 0, hq: 0, hs: 0, bq: 0, up: 0 }); this.over = false; }
  get lv() { return this.e.w.lv; }
  pose(p) { return STAND[p]; }
  mood(f) { return LOOK[f]; }
  go(p, f) { if (p) this.r.aim(STAND[p]); if (f) this.r.aim(LOOK[f]); this.over = p === 'cheer' ? true : p ? false : this.over; }
  listen() { this.go('rest', 'listen'); }
  aim() { this.go('aim', AIMS[this.lv]); }
  glad() { this.go(null, HITS[this.lv]); }
  slump() { this.go('slump', 'dusty'); this.r.kick({ hq: 9, q: 5, hs: -30 }); }
  wake() { this.r.set({ ...STAND.slump, ...LOOK.mad, y: 1150 }); this.go('aim', 'mad'); this.r.kick({ hq: -9, hs: 24 }); }
  shudder(k) { this.r.kick({ hq: 4 * k, by: 40 * k, q: 2 * k }); }
  hop() { this.r.kick({ by: -240 }); }
  bob() { this.r.kick({ hy: 34, ha: .5 }); }
  strike(k) { const v = this.r.v, s = this.r.s, [x, y] = this.spot; v.by = y; s.by = 0; v.bx = x; s.bx = 0; v.ba = STAND.hit.ba; v.bq = .85; s.bq = 0; this.r.kick({ q: -3 * k, hq: -5 * k, y: -150 * k, hs: 9 }); this.hair = .12; }
  rub(on) { if (on) { this.r.v.by = this.spot[1] + 2; this.r.s.by = 0; this.r.aim({ ...STAND.hit, ...LOOK[HITS[this.lv]], by: this.spot[1] + 4, bq: .55 }); } else this.r.aim({ by: STAND.aim.by, bx: STAND.aim.bx, bq: 0 }); }
  rubbing(s) { this.r.v.bx = this.spot[0] + Math.sin(s * 21) * 46; return this.r.v.bx; }
  move(dt) { this.r.step(dt); this.hair *= Math.exp(-dt * 5); }
  bed(lit, w) { R.mattress(lit, w.dip, w.asleep ? 210 : 432); R.pillow(w.asleep ? 4 + w.dip * .3 : 0, 0); }
  draw(lit, t) { const { w } = this.e; drawSmall(this.r.v, this.skin, { lit, dip: w.dip, dust: w.dust, t, hair: this.hair, over: this.over }); }
  sleeper(t, lit, w = this.e.w) { // still: wide awake, but nothing has woken him just now
    const up = w.awake, q = t % 2.7, shut = w.still && q < .13, y = w.dip * .7 + (up && !w.still ? Math.sin(t * 60) * 1.4 : Math.sin(t * 2.2) * 2), hump = curve([[272, 1172, 1], [280, 1130 + y], [310, 1100 + y], [362, 1102 + y], [430, 1118 + y], [482, 1106 + y], [512, 1126 + y], [532, 1168, 1], [450, 1184], [350, 1186]], true);
    smallHead({ ...LOOK[up ? 'wake' : 'sleep'], eo: up && !shut ? 1 : 0, hq: 0, hs: 0, px: w.still ? (q < 1.4 ? -5 : 5) : up > 1 ? 4 : 0, py: up > 1 ? -4 : 0 }, this.skin, [232, 1106 + y], -1.2, { t, lit, hair: 0 }); fill(hump, C.skin); line(hump, 2.8); fill(curve([[272, 1172, 1], [280, 1130 + y], [306, 1102 + y, 1], [330, 1101 + y, 1], [304, 1136 + y * .5], [300, 1181, 1]], true), C.coral); line(curve([[330, 1101 + y], [304, 1136 + y * .5], [300, 1181]]), 2.6); line(hump, 2.8);
  }
}
export const KINDS = { golf: Golfer, boy: Jammer, sis: Skipper, stu: Dragger };
