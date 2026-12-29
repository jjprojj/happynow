// What shows a newcomer the way: the signs of a rhythm, the card with the new rule of a stage, and the finger that shows how to touch.
import { C, TAU, clamp, lerp, pen, fill, line, oval, poly, curve, at, words, solid } from './pen.js';
import { catFace, mouseFace, pawprint } from './cat.js';
import { read } from './judge.js';
// ---- the signs, on a strip of four beats
export const DOT = 20, DEAD = '#8C9AA6', X = b => 100 + b / 4 * 592;
export const dot = (x, y, c, e) => { fill(oval(x, y, DOT), c); line(oval(x, y, DOT), 4, e); };
export const pill = (a, b, y, r, c, e) => { const p = new Path2D(); p.roundRect(a - r, y - r, Math.max(0, b - a) + r * 2, r * 2, r); fill(p, c); line(p, 4, e); return p; };
export const cross = (x, y) => { line(poly([[x - 7, y - 7], [x + 7, y + 7]], false), 4, DEAD); line(poly([[x + 7, y - 7], [x - 7, y + 7]], false), 4, DEAD); };
export const pet = (kind, x, y, r = DOT + 1, pale = false) => (kind === 'mouse' ? mouseFace(x, y, r, pale ? '#EFE6D0' : '#D8D1C2', pale ? DEAD : C.navy) : catFace(x, y, r, pale ? '#F6DFA6' : C.yellow, pale ? '#9B8457' : C.navy));
// a stretch to drum on: k is how full it is
export function rush(a, b, y, k, c, e) { const g = pen(), r = DOT + 2, p = pill(a, b, y, r, C.page, e); g.save(); g.clip(p); if (k > 0) fill(poly([[a - r, y - r], [lerp(a - r, b + r, Math.min(1, k)), y - r], [lerp(a - r, b + r, Math.min(1, k)), y + r], [a - r, y + r]]), c); const n = Math.max(3, Math.round((b - a) / 44)); for (let i = 0; i < n; i++) pawprint(lerp(a, b, (i + .5) / n), y + (i % 2 ? 4 : -4), 12, k > 0 && lerp(a, b, (i + .5) / n) < lerp(a - r, b + r, k) ? C.navy : '#D8C79C', Math.PI / 2); g.restore(); line(p, 4, e); }
// ---- a crossed-out note: the music has stopped
export function muted(x, y, k = 1) { at(x, y, -.06, () => { fill(oval(0, 0, 50), C.page); line(oval(0, 0, 50), 5, C.navy); fill(oval(-11, 18, 13, 10, -.35), C.navy); line(poly([[1, 15], [1, -26]], false), 6, C.navy); line(curve([[1, -26], [13, -17], [16, -3]]), 6.5, C.navy); line(poly([[-32, 32], [32, -32]], false), 12, C.page); line(poly([[-34, 34], [34, -34]], false), 7, C.coral); }, k); }
// ---- what helps the player, in the order in which it goes: every stage takes one more away, and what is gone stays gone
export const HELPS = [['ring', '고리', '고리가 사라져요'], ['song', '노래', '노래가 끊겨요'], ['dot', '점', '점이 사라져요'], ['word', '글자', '글자가 사라져요'], ['needle', '바늘', '바늘까지 사라져요']];
const HELP = {
  ring: () => { dot(0, 0, C.page, C.navy); line(oval(0, 0, 33), 5.5, C.coral); }, dot: () => { for (const x of [-23, 23]) dot(x, 0, C.page, C.navy); },
  song: () => { fill(oval(-9, 19, 13, 10, -.35), C.navy); line(poly([[3, 16], [3, -26]], false), 6, C.navy); line(curve([[3, -26], [15, -17], [18, -3]]), 6.5, C.navy); }, word: () => words('톡톡', 0, 2, 46, C.navy),
  needle: () => { line(poly([[0, -27], [0, 27]], false), 6.5, C.navy); for (const s of [-1, 1]) fill(poly([[-14, s * 34], [14, s * 34], [0, s * 15]]), C.navy); }
};
// all five in a row: those that went before are pale, the one that goes now is struck through before his eyes, and the others are still there
function helps(gone, k) {
  const g = pen(), n = gone.length, strike = q => { for (const [w, c] of [[13, C.page], [7, C.coral]]) line(poly([[-38, 33], [lerp(-38, 38, q), lerp(33, -33, q)]], false), w, c); };
  words(n ? HELPS[n - 1][2] : '도움이 모두 켜져 있어요', 378, 527, 46, C.coral);
  HELPS.forEach(([kind, name], i) => { const x = 378 + (i - 2) * 128, now = i === n - 1; g.globalAlpha *= i < n - 1 ? .34 : 1; if (now) { const p = new Path2D(); p.roundRect(x - 57, 551, 114, 89, 18); fill(p, '#FBE0B4'); line(p, 3.4, C.coral); } at(x, 585, 0, () => { HELP[kind](); if (i < n - 1) strike(1); else if (now && k > 0) strike(k); }, .76); words(name, x, 625, 25, C.navy, { font: 'Body' }); if (i < n - 1) g.globalAlpha /= .34; });
}
// ---- the card with the new rule. t: since it came, start: when its rhythm begins, B: a beat. A finger plays it along the strip, over and over (LOOP beats a time), until it is touched away.
// One thing after the other: the rule and its rhythm, then the tip, and only after the first time through the help that is gone. Who has seen it before (old) finds all of it at once
export const LOOP = 6.5;
export function rule(st, t, start, B, old = false) {
  const g = pen(), d = st.drill, Y = 296, l = d.notes.map(read), end = Math.max(...l.map(n => n.b + n.d)), turn = Math.max(0, Math.floor((t - start) / (LOOP * B))), b = (t - start) / B - turn * LOOP, sheet = new Path2D(), soft = (from, f) => { const k = clamp((t - from) / .25, 0, 1); if (k <= 0) return; g.globalAlpha = k; g.save(); g.translate(0, 14 * (1 - k)); f(); g.restore(); g.globalAlpha = 1; };
  sheet.rect(35, 35, 686, 611); fill(sheet, C.page); fill(poly([[35, 35], [721, 35], [721, 138], [35, 138]]), st.tint ?? st.wall); line(poly([[35, 138], [721, 138]], false), 4); line(sheet, 5);
  { const p = new Path2D(); const W = old ? 236 : 196; p.roundRect(64, 54, W, 66, 33); fill(p, C.navy); words(old ? '이번 규칙' : '새 규칙', 64 + W / 2, 89, 46, C.page); words('난이도', 444, 88, 32, C.navy, { font: 'Body' }); for (let i = 0; i < 6; i++) { const on = i < st.n, x = 508 + i * 35, s = on ? 1 + .5 * Math.max(0, 1 - Math.abs(t - .25 - i * .07) / .1) : 1; fill(oval(x, 87, 12.5 * s), on ? C.coral : C.page); line(oval(x, 87, 12.5 * s), 4, C.navy); } }
  g.font = '100px Cover'; const s = Math.min(84, 100 * 620 / g.measureText(d.text).width), z = lerp(.86, 1, clamp(t / .16, 0, 1)); words(d.text, 378, 195, s, C.coral, { sx: z, sy: z });
  { const p = new Path2D(); p.roundRect(56, Y - 45, 644, 90, 18); fill(p, C.wire); line(p, 4); at(0, Y, 0, () => { for (let q = 0; q < 4; q++) fill(oval(X(q), 0, 5), '#BFAE86'); 
    for (const n of l) { const x = X(n.b), x2 = X(n.b + n.d), run = clamp((b - n.b) / (n.d || 1), 0, 1), z = lerp(turn ? 1.3 : 1.8, 1, clamp((b - n.b) * B / .13, 0, 1)), on = b >= n.b; if (!on && !turn && !old) continue; // the second time the notes are there and wait for the finger
      if (n.kind === 'hold') { if (turn || old) pill(x, x2, 0, DOT, C.page, C.navy); if (on) pill(x, lerp(x, x2, run), 0, DOT, C.coral, C.navy); } else if (n.kind === 'mash') rush(x, x2, 0, on ? run : 0, C.yellow, C.navy); else if (n.kind === 'tap') at(x, 0, 0, () => dot(0, 0, on ? C.coral : C.page, C.navy), on ? z : 1); else at(x, 0, 0, () => pet(n.kind, 0, 0, 27), on ? z : 1); } }); }
  { const on = l.find(n => n.kind === 'mash' && b >= n.b && b < n.b + n.d) ? (Math.sin(t * 46) > -.2 ? 1 : .35) : l.some(n => (n.kind === 'tap' && b >= n.b && b < n.b + .24) || (n.kind === 'hold' && b >= n.b && b < n.b + n.d)) ? 1 : 0, shy = l.some(n => n.kind === 'cat' && Math.abs(b - n.b) < .4), home = clamp((b - end - .9) / Math.max(.5, LOOP - end - 1.5), 0, 1), x = lerp(X(clamp(b, 0, Math.max(end, .01))), X(0), home * home * (3 - 2 * home)); at(x + (shy ? Math.sin(t * 26) * 7 : 0), Y + 6 + (shy ? 7 : 0), 0, () => finger(0, 0, on, 0, 0), .5); }
  soft(old ? .12 : start + .9 * B, () => words(d.card ?? d.tip, 378, 465, 38, C.navy, { font: 'Body' }));
  soft(old ? .12 : start + (end + .8) * B, () => { line(poly([[64, 494], [692, 494]], false), 3, '#D8C79C'); helps(st.gone, clamp((old ? t - .6 : t - start - (end + .8) * B - .5) / .22, 0, 1)); });
}
// ---- the finger. (x, y): where it touches the glass; k: 0 above it, 1 on it
export function finger(x, y, k, t = 0, ring = 0) {
  const g = pen(); if (ring > 0 && ring < 1) for (const q of [0, .22]) { const f = clamp((ring - q) / (1 - q), 0, 1); if (f > 0) { g.globalAlpha = 1 - f; line(oval(x, y, 24 + 82 * f), 9 * (1 - f) + 2, C.page); line(oval(x, y, 24 + 82 * f), 6 * (1 - f) + 1.5, C.coral); g.globalAlpha = 1; } }
  const h = 1 - k; at(x + h * 26, y + h * 30 + Math.sin(t * 3) * 3 * h, -.42 + h * .06, () => {
    const cuff = curve([[-22, 166, 1], [66, 160, 1], [76, 226, 1], [-20, 232, 1]], true); solid(cuff, { c: C.coral, sh: C.deep, d: [-6, 2], w: 4 });
    solid(curve([[-16, 20], [-13, 4], [0, -4], [13, 4], [16, 20], [17, 74, 1], [24, 66], [38, 66], [46, 80, 1], [54, 74], [68, 78], [72, 92, 1], [80, 90], [90, 98], [92, 116], [84, 150], [66, 176], [22, 184], [-14, 176], [-34, 146], [-58, 112], [-62, 96], [-48, 88], [-32, 100], [-17, 118, 1]], true), { c: C.white, sh: C.peach, d: [-8, 3], w: 4.4 });
    for (const [a, b] of [[[46, 82], [47, 104]], [[72, 94], [72, 112]]]) line(poly([a, b], false), 3.6); line(curve([[18, 74], [18, 96]]), 3.6); line(curve([[-7, 8], [0, 3], [7, 8]]), 2.6, C.peach);
  }, 1 + h * .05);
}
