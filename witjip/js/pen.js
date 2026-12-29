// Pens and shapes. All coordinates are those of the poster: 756 wide, the upper room from 35 to 646, the slab to 698, the lower room to 1309.
export const C = { page: '#FCEECC', skin: '#FDEFCF', peach: '#F4CA92', navy: '#173652', ink: '#12293E', coral: '#F06E56', deep: '#D9583F', yellow: '#FAB93B', amber: '#E9A021', pane: '#244764', wire: '#F1DCAE', glow: '#FDE6AE', white: '#FFF8E4' };
export const TAU = Math.PI * 2, rad = d => d * Math.PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t), step = (a, b, v) => ease(clamp((v - a) / (b - a), 0, 1));
let g; export const use = ctx => { g = ctx; }; export const pen = () => g;
export const rnd = s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };

// ---- grain: the peach shade ends in dots, as on a printed poster
const tiles = {};
export function dots(color, amount, size = 128) {
  const key = color + amount; if (tiles[key]) return tiles[key];
  const c = document.createElement('canvas'); c.width = c.height = size; const q = c.getContext('2d'), d = q.createImageData(size, size), R = rnd(77 + Math.round(amount * 100)), n = parseInt(color.slice(1), 16);
  for (let i = 0; i < d.data.length; i += 4) { d.data[i] = n >> 16; d.data[i + 1] = n >> 8 & 255; d.data[i + 2] = n & 255; d.data[i + 3] = R() < amount ? 255 : 0; }
  q.putImageData(d, 0, 0); const p = q.createPattern(c, 'repeat'); p.setTransform(new DOMMatrix().scale(.62)); return tiles[key] = p;
}

// ---- a smooth line through points. A point with a third value is a corner.
export function curve(pts, closed = false, p = new Path2D(), join = false) {
  const n = pts.length, far = (a, b, c) => [3 * a[0] - 3 * b[0] + c[0], 3 * a[1] - 3 * b[1] + c[1]], at = i => closed ? pts[(i + n) % n] : n < 3 ? pts[clamp(i, 0, n - 1)] : i < 0 ? far(pts[0], pts[1], pts[2]) : i >= n ? far(pts[n - 1], pts[n - 2], pts[n - 3]) : pts[i], k = 1 / 6; // an open line goes on at its ends as a parabola would
  join ? p.lineTo(pts[0][0], pts[0][1]) : p.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < (closed ? n : n - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), s = b[2] ? 0 : k, e = c[2] ? 0 : k; p.bezierCurveTo(b[0] + (c[0] - a[0]) * s, b[1] + (c[1] - a[1]) * s, c[0] - (d[0] - b[0]) * e, c[1] - (d[1] - b[1]) * e, c[0], c[1]); }
  if (closed) p.closePath(); return p;
}
export const poly = (pts, closed = true) => { const p = new Path2D(); pts.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); if (closed) p.closePath(); return p; };
export const oval = (x, y, rx, ry = rx, a = 0, from = 0, to = TAU) => { const p = new Path2D(); p.ellipse(x, y, Math.max(.01, rx), Math.max(.01, ry), a, from, to); return p; };
export const fill = (p, c) => { g.fillStyle = c; g.fill(p); };
export const line = (p, w = 2.6, c = C.ink) => { g.lineWidth = w; g.strokeStyle = c; g.lineCap = g.lineJoin = 'round'; g.stroke(p); };
export const at = (x, y, a, f, sx = 1, sy = sx) => { g.save(); g.translate(x, y); if (a) g.rotate(a); if (sx !== 1 || sy !== 1) g.scale(sx, sy); f(); g.restore(); };
// fills a shape and lays the shade along the side that lies towards (dx, dy)
const moved = (p, dx, dy) => { const q = new Path2D(); q.rect(-2000, -2000, 4000, 4000); q.addPath(p, new DOMMatrix([1, 0, 0, 1, -dx, -dy])); return q; };
export function solid(p, { c = C.skin, sh = C.peach, d = null, w = 3, ink = C.ink, grain = .55 } = {}) {
  fill(p, c);
  if (d) { g.save(); g.clip(p); g.fillStyle = sh; g.fill(moved(p, d[0], d[1]), 'evenodd'); if (grain) { g.fillStyle = dots(sh, .5); g.fill(moved(p, d[0] * 1.22, d[1] * 1.22), 'evenodd'); g.fillStyle = dots(sh, .2); g.fill(moved(p, d[0] * 1.5, d[1] * 1.5), 'evenodd'); } g.restore(); }
  if (w) line(p, w, ink);
}
// a noodle: an arm, a leg, a stick. Several can share one outline: first all edges, then all fills.
export function noodle(paths, { c = C.skin, sh = C.peach, w = 16, o = 2.8, ink = C.ink, d = [-1.6, -2.2], cap = 'round' } = {}) {
  const L = [paths].flat(); g.lineJoin = 'round';
  const run = (extra, color, dx = 0, dy = 0, edge = 0) => { g.strokeStyle = color; if (dx || dy) { g.save(); g.translate(dx, dy); } for (const q of L) { g.lineCap = q.cap ?? cap; g.lineWidth = Math.max(.5, (q.w ?? w) + extra); g.stroke((edge && q.e) || (q.p ?? q)); } if (dx || dy) g.restore(); };
  if (o) run(o * 2, ink, 0, 0, 1); run(0, sh); run(-4.4, c, d[0], d[1]);
}
export const words = (t, x, y, size, c, { a = 0, font = 'Cover', edge = 0, ec = C.navy, align = 'center', sx = 1, sy = 1 } = {}) => at(x, y, a, () => { g.font = `${size}px ${font}`; g.textAlign = align; g.textBaseline = 'middle'; if (edge) { g.lineJoin = 'round'; g.lineWidth = edge; g.strokeStyle = ec; g.strokeText(t, 0, 0); } g.fillStyle = c; g.fillText(t, 0, 0); }, sx, sy);

// where to put a word (its middle) so that no letter of it leaves the sheet, however large it is just now
export const within = (t, x, size, scale = 1, edge = 0) => { g.font = `${size}px Cover`; const h = g.measureText(t).width * scale / 2 + edge; return h > 372 ? 378 : Math.max(6 + h, Math.min(750 - h, x)); };

// ---- springs: every pose is a set of numbers, and each number swings to its new value
export class Rig {
  constructor(now) { this.v = { ...now }; this.s = Object.fromEntries(Object.keys(now).map(k => [k, 0])); this.to = { ...now }; this.k = {}; }
  aim(o) { for (const k in o) { if (!(k in this.v)) { this.v[k] = o[k]; this.s[k] = 0; } this.to[k] = o[k]; } }
  kick(o) { for (const k in o) this.s[k] = (this.s[k] ?? 0) + o[k]; }
  set(o) { for (const k in o) { this.v[k] = this.to[k] = o[k]; this.s[k] = 0; } }
  step(dt, K = 260, D = 17) { const n = Math.max(1, Math.ceil(dt / .008)), h = dt / n; for (let i = 0; i < n; i++) for (const k in this.v) { const [a, b] = this.k[k] ?? [K, D]; this.s[k] += ((this.to[k] - this.v[k]) * a - this.s[k] * b) * h; this.v[k] += this.s[k] * h; } return this.v; }
}
