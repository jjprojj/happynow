// How well did I answer? Only the rhythm counts: the spaces between my touches. That the whole answer lies a little early or late is the doing of the phone, or of my hand, and costs nothing.
const CURVE = [[.018, 100], [.034, 86], [.056, 60], [.08, 30], [.115, 0]];
export const FINE = .038;
export const worth = e => { e = Math.abs(e); if (e <= CURVE[0][0]) return 100; for (let i = 1; i < CURVE.length; i++) if (e <= CURVE[i][0]) { const [a, p] = CURVE[i - 1], [b, q] = CURVE[i]; return p + (q - p) * (e - a) / (b - a); } return 0; };
export const strict = n => (n > 1 ? Math.sqrt(n / (n - 1)) : 1); // with few touches the best shift hides a part of the fault: so it is stretched again
// Which touch belongs to which note, if all touches are moved by x
function pair(notes, taps, x) { const used = new Set(); return { got: notes.map(n => { let b = -1, d = .115; taps.forEach((t, i) => { const e = Math.abs(t.t - x - n.t); if (!used.has(i) && e < d) { d = e; b = i; } }); if (b < 0) return null; used.add(b); return taps[b]; }), used }; }
// What a number in a round means (stages.js)
export const read = q => { const [b, l, k] = [q].flat(); return typeof l === 'string' ? { b, d: 0, kind: l } : { b, d: l ?? 0, kind: k ?? (l ? 'hold' : 'tap') }; };
// A stretch to drum on: only the number of touches counts. A short one is let off a little: the finger has to find its way there first
export const needed = (sec, rate = 6.2) => Math.round(sec * rate - .35);
export const drum = n => Math.min(100, Math.round(100 * n.count / n.need));
// The answer as a whole: looks for the shift that suits it best and gives each note its error and its points
export function grade(notes, taps, hard = 1) { // hard: later stages look a little closer
  let best = -1e9, at = 0; for (let x = -.32; x <= .3201; x += .004) { const { got, used } = pair(notes, taps, x), m = got.filter(Boolean).length, f = strict(m); let p = -Math.abs(x) * 20 - (taps.length - used.size) * 12 * notes.length; got.forEach((t, i) => { if (t) p += worth((t.t - x - notes[i].t) * f) + 4; }); if (p > best) { best = p; at = x; } }
  let { got, used } = pair(notes, taps, at); const l = got.map((t, i) => t && t.t - notes[i].t).filter(e => e != null), f = strict(l.length); // then to the hundredth part
  if (l.length > 1) { let b = -1, y = at; for (let x = at - .006; x <= at + .0061; x += .001) { const p = l.reduce((s, e) => s + worth((e - x) * f), 0); if (p > b + 1e-9) { b = p; y = x; } } at = y; }
  const each = notes.map((n, i) => { const t = got[i]; if (!t) return { err: null, pt: 0 }; const err = t.t - n.t - at; let pt = worth(err * f * hard); if (n.d) { const e = (t.up ?? n.e) - at - n.e; pt = e < -.34 ? 0 : (pt + worth(Math.max(0, Math.abs(e) - .06))) / 2; } return { err, pt, fine: Math.abs(err * f * hard) <= FINE }; });
  return { shift: at, each, hits: l.length, extra: taps.length - used.size, points: Math.max(0, Math.min(100, Math.round(each.reduce((s, q) => s + q.pt, 0) / notes.length - (taps.length - used.size) * 12))) };
}
