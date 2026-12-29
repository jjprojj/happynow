// Between two stages. Nobody here means any harm: whoever has just been kept awake cannot sleep any more, has a small harmless idea, and is the next one upstairs.
// The camera goes through the house floor by floor, so that everybody sees: the one who was below a moment ago is now the one above.
import { C, TAU, clamp, lerp, pen, fill, line, oval, poly, curve, at, words, solid } from './pen.js';
import * as R from './rooms.js';
import { PEOPLE } from './people.js';
import { mouse } from './cat.js';
import { face } from './finale.js';
export const ROWS = ['roof', 'golf', 'boy', 'sis', 'stu', 'gran'], PLATE = { roof: '옥상', golf: '5층 아저씨', boy: '4층 청년', sis: '3층 누나', stu: '2층 학생', gran: '1층 할머니' }, FLOOR = 663;
const smooth = k => k * k * k * (k * (k * 6 - 15) + 10);
export const seat = (T, t) => { const k = clamp((t - T.a) / (T.b - T.a), 0, 1); return lerp(T.from, T.to, T.calm ? +(k >= .5) : smooth(k)); }; // which floor stands in the upper half of the picture
// ---- the name of a floor, on a small plate
export function plate(text, x, y, k = 1) { const g = pen(); g.font = '30px Body'; const w = g.measureText(text).width + 40; at(x + w / 2, y, 0, () => { const p = new Path2D(); p.roundRect(-w / 2, -25, w, 50, 25); fill(p, C.page); line(p, 3.4, C.ink); words(text, 0, 2, 30, C.navy, { font: 'Body' }); }, k); }
// ---- what comes to his mind, in a cloud that grows out of his head
const tone = (x, y, a = 0, s = 1) => at(x, y, a, () => { fill(oval(0, 0, 9, 7, -.35), C.navy); line(poly([[8, -2], [8, -34]], false), 4, C.navy); line(curve([[8, -34], [16, -27], [18, -16]]), 4.4, C.navy); }, s);
const notes = (t, l) => l.forEach(([x, y], i) => { const f = (t * .7 + i / l.length) % 1; tone(x + Math.sin(f * 7 + i) * 7, y - f * 44, Math.sin(t * 5 + i) * .2, 1.1 * Math.min(1, f * 5, (1 - f) * 5)); });
const IDEA = {
  golf: t => { fill(oval(0, 52, 128, 25), '#8FCDB4'); line(oval(0, 52, 128, 25), 3); fill(oval(66, 50, 17, 5.5), C.navy); line(poly([[66, 50], [66, -76]], false), 6, C.ink); solid(curve([[68, -78, 1], [102, -66 + Math.sin(t * 6) * 4], [122, -58, 1], [96, -46 + Math.sin(t * 6 + 1) * 4], [68, -34, 1]], true), { c: C.coral, sh: C.deep, d: [-3, -4], w: 3 }); const f = (t * .55) % 1, k = Math.min(1, f / .62), e = 1 - (1 - k) ** 2; if (f < .7) R.ball(lerp(-96, 66, e), 42 + (f > .62 ? (f - .62) * 90 : 0), 14, e * 12); else for (let i = 0; i < 5; i++) { const a = -.4 - i * .56, r = 24 + (f - .7) * 130; fill(oval(66 + Math.cos(a) * r, 44 + Math.sin(a) * r, 5), C.yellow); } },
  boy: t => { const s = Math.sin(t * 13); at(-66, 46 + Math.abs(s) * -4, -.32 + s * .03, () => PEOPLE.boy.fan(s), .86); notes(t, [[-92, -28], [-14, -44], [66, 62], [128, 34]]); },
  sis: t => { const T = t * 1.5, u = T % 1, up = 74 * 4 * u * (1 - u) * .62, a = (T + .5) * TAU, c = Math.cos(a), q = curve([[-86, 18], [-70, 18 + 96 * -c * .8], [0, 14 + 118 * -c], [70, 18 + 96 * -c * .8], [86, 18]]), rope = () => { line(q, 9, C.ink); line(q, 4.6, C.coral); }; if (Math.sin(a) > 0) rope(); face('sis', 'joy', 0, 10 - up, .66, t); if (Math.sin(a) <= 0) rope(); for (const s of [-1, 1]) at(s * 88, 20, s * .3, () => { const p = new Path2D(); p.roundRect(-7, -6, 14, 34, 6); fill(p, C.yellow); line(p, 3); }); },
  stu: t => { for (const [i, x] of [[0, -78], [1, 2], [2, 82]]) { const f = Math.max(0, Math.sin(t * 7 - i * 1.5)); PEOPLE.stu.chair({ x: x * 1.16 + 6, y: 92 - f * 22, a: Math.sin(t * 7 - i * 1.5) * .06, s: .72 }); } notes(t, [[-128, -28], [-40, -66], [58, -70], [142, -20]]); },
  gran: t => { const f = (t * 1.7) % 1, up = f < .7 ? Math.sin(f / .7 * Math.PI * .5) : 1 - (f - .7) / .3; at(0, 0, 0, () => { R.cabbage(-84, 58, .62); R.mortar(18, 62, false); PEOPLE.gran.pestle({ x: 36 + up * 9, y: -34 - up * 15, a: .22 }); R.mortarFront(18, 62); for (let i = 0; i < 4; i++) { const k = (f + .3 + i * .07) % 1, s = i % 2 ? 1 : -1; R.clove(18 + s * (40 + k * (30 + i * 7)), 2 - Math.sin(k * Math.PI) * (44 + i * 6) + k * 34, k * 7 + i, 1.2 * Math.min(1, (1 - k) * 4)); } }, 1.02); },
  cat: t => { const x = 26 + Math.sin(t * 2.6) * 44, d = Math.cos(t * 2.6) > 0 ? -1 : 1; for (let i = 0; i < 3; i++) line(poly([[x + d * (78 + i * 10), 0 + i * 22], [x + d * (112 + i * 12), 0 + i * 22]], false), 6, '#C9B98F'); at(x, 16 - Math.abs(Math.sin(t * 13)) * 14, Math.sin(t * 13) * .07, () => mouse(0, 0, t, 1.5)); }
};
const PUFFS = [[-128, -14, 74, 62], [-76, -72, 84, 60], [18, -86, 92, 60], [104, -56, 78, 60], [140, 12, 66, 56], [92, 68, 86, 54], [-8, 82, 98, 52], [-96, 58, 80, 54], [0, 0, 150, 84]];
export function cloud(who, age, t, hx, hy, cx, cy, s = 1) { // (hx, hy): the head, (cx, cy): the middle of the cloud
  const pop = q => { const k = clamp((age - q) / .3, 0, 1); return k <= 0 ? 0 : 1 + 1.7 * (k - 1) ** 3 + .7 * 1.7 * (k - 1) ** 2; }, g = pen();
  [[.16, 12], [.40, 19], [.62, 28]].forEach(([f, r], i) => { const k = pop(i * .09); if (k > 0) { const x = lerp(hx, cx - 80 * s, f), y = lerp(hy, cy + 60 * s, f) + Math.sin(t * 2 + i) * 3, z = r * k * (s < 1 ? .7 : 1); line(oval(x, y, z), 7, C.ink); fill(oval(x, y, z), C.page); } });
  const k = pop(.3); if (k > 0) at(cx, cy + Math.sin(t * 1.8) * 4, 0, () => { const P = new Path2D(); for (const [x, y, a, b] of PUFFS) P.addPath(oval(x, y, a, b)); line(P, 9, C.ink); g.fillStyle = C.page; g.fill(P, 'nonzero'); g.save(); g.clip(P); IDEA[who](t); g.restore(); }, k * s);
}
// ---- the house, seen through a window of two floors. T: { who, from, to, a, b, open (his eyes open), idea (it comes to him), till (the cloud is gone) }
export function tale(T, t, kept, sleeper, zzz) {
  const g = pen(), p = seat(T, t); g.save(); g.beginPath(); g.rect(35, 35, 686, 1274); g.clip(); g.fillStyle = C.page; g.fillRect(35, 35, 686, 1274);
  for (let i = Math.max(0, Math.floor(p)); i <= Math.min(5, Math.ceil(p) + 1); i++) {
    // up: the one who goes to the roof leaves an empty bed
    const who = ROWS[i], y = (i - p) * FLOOR, me = who === T.who && t >= T.open, up = me && T.to < T.from && t >= T.a; g.save(); g.translate(0, y); g.beginPath(); g.rect(35, 35, 686, 611); g.clip();
    if (who === 'roof') g.drawImage(kept.up[0], 35, 35, 686, 611); else { g.drawImage(kept.low[0], 35, 35, 686, 611); g.translate(0, -FLOOR); const s = sleeper(who); s.bed(false, { dip: 0, asleep: true }); if (!up) s.sleeper(t, false, { dip: 0, awake: me ? 1 : 0, still: true }); if (!me) zzz(t + i * .37, 262, 1060, false); g.translate(0, FLOOR); }
    plate(PLATE[who], 60, 78); g.restore();
  }
  if (t >= T.idea && t < T.till) { const y = (ROWS.indexOf(T.who) - p) * FLOOR; cloud(T.who, t - T.idea, t, 268, 384 + y, 470, 220 + y); }
  g.restore();
}
