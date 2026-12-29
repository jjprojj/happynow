// The two rooms. Each is lit (yellow, navy lines) or dark (navy, cream lines). What never moves is drawn once and kept as a picture.
import { C, TAU, rad, lerp, clamp, use, pen, rnd, dots, curve, poly, oval, fill, line, at, solid, noodle } from './pen.js';
let WALL = C.yellow; export const wall = c => { WALL = c; };
export const UP = [35, 35, 686, 611], LOW = [35, 698, 686, 611];
const seg = (...p) => { const q = new Path2D(); for (let i = 0; i < p.length; i += 4) { q.moveTo(p[i], p[i + 1]); q.lineTo(p[i + 2], p[i + 3]); } return q; };
const rect = (x, y, w, h) => { const q = new Path2D(); q.rect(x, y, w, h); return q; };

// the empty upper room: walls and window. The lower edge of the back wall is left open where the table stands.
function upper(lit) {
  const wire = lit ? C.ink : C.wire, w = lit ? 2.8 : 2.4; fill(rect(...UP), lit ? WALL : C.navy);
  line(seg(35, 35, 141, 177, 721, 35, 615, 177, 35, 646, 141, 572, 721, 646, 615, 572, 141, 177, 615, 177, 141, 177, 141, 572, 615, 177, 615, 572, 141, 572, 615, 572), w, wire);
  // the window on the right wall, with the night behind it
  fill(poly([[647, 262], [691, 224], [691, 456], [647, 447]]), C.pane);
  const R = rnd(5); for (const [x, y, r] of [[658, 268, 1.6], [674.5, 283, 1.6], [662, 293, 1.5], [659, 320, 1.6], [662, 369, 2.2], [678, 385.5, 1.5]]) fill(oval(x, y, r), C.white);
  for (const [x, y] of [[680.5, 253], [680, 315]]) fill(curve([[x, y - 5, 1], [x + 1.2, y - 1.2], [x + 5, y, 1], [x + 1.2, y + 1.2], [x, y + 5, 1], [x - 1.2, y + 1.2], [x - 5, y, 1], [x - 1.2, y - 1.2]], true), C.white);
  const f = lit ? C.page : C.yellow, o = lit ? C.ink : C.navy;
  fill(poly([[691, 326], [691, 338], [647, 354], [641, 354], [641, 343]]), C.navy); line(seg(647, 353, 690, 339), 2.6, lit ? C.ink : C.yellow);
  for (const p of [[[634, 256], [691, 208], [691, 224], [647, 258]], [[634, 257], [647, 259], [647, 447], [634, 447]], [[634, 448], [650, 446], [691, 456], [691, 463.5]]]) { const q = poly(p); fill(q, f); if (lit) line(q, 2.4, o); }
}
// the empty lower room, then the bed with its night box
function lower(lit) {
  const wire = lit ? C.ink : C.wire, w = lit ? 2.8 : 2.4; fill(rect(...LOW), lit ? WALL : C.navy);
  line(seg(35, 698, 141, 774, 721, 698, 615, 774, 141, 774, 615, 774, 141, 774, 141, 1170, 615, 774, 615, 1170, 141, 1170, 615, 1170, 615, 1170, 721, 1309, 141, 1170, 35, 1309), w, wire);
}
export function bed(lit, box = true, col = null) {
  const wall = col ?? (lit ? WALL : C.navy), L = lit ? C.ink : C.wire, dark = lit ? C.navy : '#0F2740', W = 2.8;
  if (box) { const box = poly([[160, 1112], [177, 1095], [237, 1095], [237, 1140], [216, 1150], [160, 1150]]); fill(box, wall); fill(poly([[160, 1112], [216, 1112], [216, 1150], [160, 1150]]), dark); line(poly([[160, 1106], [177, 1095], [237, 1095], [216, 1112.5], [160, 1112.5]]), W, L); line(seg(237, 1095, 237, 1142, 216, 1112, 216, 1150, 216, 1139, 237, 1121), W, L); }
  // head of the bed
  const hb = poly([[72, 1102], [159, 1063], [159, 1170], [72, 1240]]); fill(hb, wall); line(hb, W, L); const edge = poly([[57, 1101], [72, 1102], [72, 1280], [57, 1280]]); fill(edge, dark); line(edge, W, L); const top = poly([[57, 1101], [140, 1063], [159, 1063], [72, 1102]]); fill(top, wall); line(top, W, L);
  // under the bed, the frame
  fill(poly([[73, 1236], [555, 1236], [555, 1280], [57, 1280], [57, 1240]]), dark); if (lit) { fill(poly([[73, 1254], [98, 1254], [73, 1277]]), WALL); fill(poly([[526, 1254], [538, 1254], [538, 1272]]), WALL); }
  line(seg(57, 1280, 555, 1280), W, L);
  const fr = poly([[73, 1236], [555, 1236], [555, 1279], [539.5, 1279], [539.5, 1254], [73, 1254]]); fill(fr, C.coral); line(fr, W, C.ink);
}
// The mattress moves: dip is how deep it gives way under the feet, at x
export function mattress(lit, dip = 0, x = 432, cloth = C.navy) {
  const y = q => dip * Math.exp(-(((q - x) / 95) ** 2)), P = pts => pts.map(([a, b, k]) => [a, b + y(a), k]), L = C.ink, W = 2.8, wall = lit ? C.yellow : '#C98F2B';
  // side: sheet, coral band, blanket
  const side = curve(P([[76, 1192, 1], [74, 1215], [78, 1232], [88, 1236.5, 1], [548, 1236.5, 1], [556, 1218], [552, 1198, 1], [470, 1200], [330, 1200], [220, 1199, 1]]), true); fill(side, cloth);
  fill(curve(P([[76, 1194, 1], [74, 1216], [79, 1233], [90, 1236, 1], [177, 1236, 1], [174, 1218], [178, 1199, 1]]), true), wall); const band = curve(P([[178, 1199, 1], [174, 1218], [177, 1236, 1], [219, 1236, 1], [216, 1218], [220, 1198, 1]]), true); fill(band, C.coral);
  // the top
  const t = curve(P([[76, 1198, 1], [82, 1190], [126, 1160], [180, 1141, 1], [225, 1139], [262, 1139.5], [320, 1141], [382, 1138], [440, 1139.5], [495, 1140], [517, 1147], [538, 1175], [553, 1198, 1], [530, 1197], [470, 1199], [400, 1202], [330, 1197], [270, 1201], [221, 1198, 1], [178, 1199, 1]]), true); solid(t, { d: null, w: 0 });
  const s = pen(); s.save(); s.clip(t); s.fillStyle = dots(C.peach, .5); s.fill(oval(x, 1170 + y(x), 78, 13)); s.fillStyle = dots(C.peach, .3); s.fill(oval(x, 1170 + y(x), 104, 18)); s.fillStyle = C.peach; s.fill(oval(124, 1187, 44, 9)); s.restore();
  line(t, W, L); line(curve(P([[76, 1198, 1], [74, 1216], [79, 1232], [90, 1236.5, 1], [548, 1236.5, 1], [556, 1218], [553, 1198, 1]])), W, L); line(curve(P([[178, 1199], [174, 1218], [177, 1236]])), W, L); line(curve(P([[220, 1198], [216, 1218], [219, 1236]])), W, L); line(curve(P([[178, 1198], [196, 1172], [231, 1139]])), W, L); line(curve(P([[220, 1197], [238, 1170], [263, 1140]])), W, L);
  const f = 1168; for (const p of [[[x - 54, f - 4], [x - 40, f - 2], [x - 32, f + 2]], [[x - 66, f + 9], [x - 46, f + 5], [x - 34, f + 7]], [[x + 56, f - 5], [x + 42, f - 4], [x + 32, f + 1]], [[x + 56, f + 9], [x + 42, f + 5], [x + 32, f + 7]]]) line(curve(P(p)), 2.2);
}
export function pillow(dy = 0, a = 0) {
  at(150, 1158 + dy, a, () => { const p = curve([[-62, 8, 1], [-54, 4], [-28, -22], [2, -32], [6, -38], [13, -33], [34, -28], [48, -16], [60, -14, 1], [52, 0], [34, 20], [20, 30, 1], [8, 26], [-20, 6], [-44, 6]], true); const under = curve([[-60, 9, 1], [-44, 6], [-20, 8], [4, 22], [14, 30, 1], [-8, 32], [-36, 24]], true); fill(under, C.navy); line(under, 2.8); solid(p, { d: [-3, 4], w: 2.8 }); });
}
// ---- things of the upper room that can move
export function lamp(x, y, a, on, lit) {
  at(x, y, a, () => { // stands on (0, 0)
    const L = lit ? C.ink : C.wire, b = curve([[-9, 0, 1], [-15, -9], [-13, -22], [-7, -31], [-6, -42, 1], [6, -42, 1], [7, -31], [13, -22], [15, -9], [9, 0, 1]], true); fill(b, C.navy); line(b, 2.5, L);
    const s = poly([[-17, -87], [15, -87], [28, -45], [-28, -45]]); if (on) { const q = pen().createRadialGradient(0, -64, 3, 0, -64, 30); q.addColorStop(0, C.white); q.addColorStop(1, lit ? '#FDD88A' : C.yellow); fill(s, q); } else fill(s, lit ? C.page : '#6E6A55'); if (lit) line(s, 2.5); });
}
export function table(lit) { const L = lit ? C.ink : C.wire, t = poly([[535, 508], [600, 508], [619, 518], [551, 518]]); fill(rect(549, 519, 62, 50), lit ? WALL : C.navy); line(seg(549.5, 520, 549.5, 586), 2.6, L); if (lit) line(seg(606, 520, 606, 566), 2.6, L); fill(t, lit ? C.page : C.yellow); if (lit) line(t, 2.6); }
export function mat(x = 378, y = 612, a = 0, crack = 0) {
  at(x, y, a, () => { const top = poly([[-108, -22], [109, -22], [143, 14], [-143, 14]]), front = poly([[-143, 14], [143, 14], [143, 21], [-143, 21]]); fill(top, '#F0C483'); const s = pen(); s.save(); s.clip(top); s.fillStyle = dots('#E3AE66', .22); s.fill(top); s.restore(); fill(front, C.peach); line(poly([[-108, -22], [109, -22], [143, 14], [143, 21], [-143, 21], [-143, 14]]), 2.6); line(seg(-143, 14, 143, 14), 2.6); fill(oval(-6, -5, 65, 8), C.navy); line(seg(-92, -14, -90, -11, -86, -14, -85, -11, -106, 3, -104, 5, -98, 4, -96, 6, -92, 3, -91, 5), 2);
    if (crack) line(curve([[-20, -22, 1], [-8, -12, 1], [-22, -2, 1], [-6, 8, 1], [-14, 21, 1]]), 2.6); });
}
export function ball(x, y, r = 13.5, a = 0) { solid(oval(x, y, r), { d: [-3, 3], w: 2.4, c: C.white }); at(x, y, a, () => { for (const [i, j] of [[-4, -3], [2, -6], [5, 1], [-1, 3], [-7, 3]]) fill(oval(i, j, .9), C.peach); }); }

// ---- the bed upstairs is the same bed, 650 higher, with a coral head and a light blanket
const HIGH = -650; export const bedUp = lit => at(0, HIGH, 0, () => bed(lit, false, C.coral)), mattressUp = (lit, dip, x) => at(0, HIGH, 0, () => { mattress(lit, dip, x, C.peach); pillow(dip * .3, 0); });
export function slippers(x = 590, y = 598) { for (const [i, j] of [[0, 0], [31, 13]]) at(x + i, y + j, 0, () => { const p = curve([[-22, 2], [-14, -5], [8, -6], [20, -2], [20, 4], [4, 7], [-16, 7]], true); solid(p, { d: [0, -2], w: 2.2, grain: 0 }); const q = curve([[-2, 1, 1], [0, -10], [10, -13], [18, -6], [19, 2, 1]], true); solid(q, { c: C.peach, sh: '#E3AE66', d: [-3, 2], w: 2.2, grain: 0 }); }); }
// ---- the roof at night: a low wall, jars, the moon. "Lit" is moonlight, "dark" is a cloud before the moon
const moonAt = [584, 143];
function roof(lit, day) {
  const L = C.ink, W = 2.8, sky = day ? '#A5D8EA' : lit ? '#3B78A6' : C.navy; fill(rect(...UP), sky); const st = lit ? C.white : C.wire; if (day) { const c = oval(584, 143, 50.5); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line(poly([[584 + Math.cos(a) * 62, 143 + Math.sin(a) * 62], [584 + Math.cos(a) * 80, 143 + Math.sin(a) * 80]], false), 7, C.yellow); } solid(c, { c: C.yellow, sh: C.amber, d: [-9, -9], w: 0 }); for (const [x, y, k] of [[170, 130, 1], [330, 92, .7]]) at(x, y, 0, () => { const q = curve([[-62, 18, 1], [-66, 2], [-48, -8], [-34, -6], [-22, -26], [4, -30], [22, -14], [40, -18], [58, -4], [60, 12], [56, 18, 1]], true); fill(q, C.white); }, k); }
  else {
  for (const [x, y, r] of [[77, 83, 2.2], [105, 295, 2], [121, 332, 2.2], [454, 149, 2.4], [551, 236, 2.2], [601, 281, 2.2], [654, 72, 2], [675, 93, 2], [300, 70, 2], [215, 60, 1.8]]) fill(oval(x, y, r), st);
  for (const [x, y, k] of [[124, 118, 7], [79, 257, 7], [467, 83, 6], [653, 233, 8], [684, 128, 6]]) fill(curve([[x, y - k, 1], [x + k * .2, y - k * .2], [x + k, y, 1], [x + k * .2, y + k * .2], [x, y + k, 1], [x - k * .2, y + k * .2], [x - k, y, 1], [x - k * .2, y - k * .2]], true), st);
  if (lit) { fill(oval(...moonAt, 74), 'rgba(253,239,207,.16)'); fill(oval(...moonAt, 62), 'rgba(253,239,207,.22)'); } fill(oval(...moonAt, 50.5), lit ? C.white : '#8C97A0'); if (lit) { const g = pen(); g.save(); g.clip(oval(...moonAt, 50.5)); g.fillStyle = dots(C.peach, .3); g.fill(oval(604, 162, 40, 34)); g.restore(); }
  }
  if (!lit) { const c = curve([[512, 176, 1], [506, 160], [520, 146], [538, 146], [548, 126], [576, 120], [594, 134], [614, 130], [632, 142], [634, 154], [652, 158], [656, 172], [646, 178, 1]], true); fill(c, '#24486A'); line(c, 2.4, C.wire); }
  const face = lit ? C.peach : '#B98E62', side = lit ? '#EDBB80' : '#A87E55'; for (const [p, c] of [[[[35, 519], [140, 481], [140, 572], [35, 646]], side], [[[721, 519], [616, 481], [616, 572], [721, 646]], side], [[[140, 481], [616, 481], [616, 572], [140, 572]], face]]) { const q = poly(p); fill(q, c); const g = pen(); g.save(); g.clip(q); g.fillStyle = dots(lit ? '#E9AE6D' : '#8F6A45', .16); g.fill(q); g.restore(); line(q, W, L); }
  fill(poly([[140, 572], [616, 572], [721, 646], [35, 646]]), lit ? C.pane : '#10293F'); line(poly([[140, 572], [616, 572], [721, 646], [35, 646]]), W, L); const top = poly([[35, 503], [136, 472], [620, 472], [721, 503], [721, 519], [616, 481], [140, 481], [35, 519]]); fill(top, lit ? C.skin : C.wire); line(top, W, L);
  // three jars
  const jar = (body, lid, c, sh, band) => { solid(curve(body, true), { c, sh, d: [-9, 2], w: W }); band?.(); solid(curve(lid, true), { c: C.coral, sh: C.deep, d: [0, -4], w: W, grain: 0 }); };
  jar([[511, 524, 1], [503, 545], [505, 563], [518, 582], [533, 585], [552, 581, 1], [556, 524, 1]], [[512, 522], [514, 512], [533, 509], [553, 512], [553, 525], [533, 529]], C.coral, C.deep);
  jar([[556, 515, 1], [545, 540], [548, 563], [563, 592], [583, 596], [604, 592], [619, 563], [621, 540], [611, 515, 1]], [[556, 514], [558, 502], [583, 497], [610, 502], [611, 514], [583, 520]], '#F0B27C', '#DE935A', () => { for (const y of [538, 545]) line(curve([[547, y], [553, y - 3], [559, y + 2], [566, y - 2], [573, y + 3], [580, y - 2], [588, y + 3], [596, y - 2], [604, y + 2], [612, y - 3], [619, y]]), 2); });
  jar([[599, 538, 1], [590, 562], [593, 587], [605, 607], [627, 611], [646, 607], [659, 585], [662, 562], [653, 538, 1]], [[600, 536], [603, 525], [627, 520], [651, 525], [654, 537], [627, 543]], '#F6C791', '#E3A067', () => line(curve([[591, 557], [627, 563], [661, 556]]), 2.2));
}
// ---- the same roof at five in the morning, with the town behind it. The water tank is not in this picture: it shakes
function dawn(lit) {
  const L = C.ink, W = 2.8, B = lit ? ['#5C6BB2', '#8A78B8', '#D98AA0', '#F6A878', '#FBCB88'] : ['#1B3558', '#2A3D66', '#4A4570', '#6E5272', '#8B6472']; fill(rect(...UP), B[0]);
  for (const [i, y, h] of [[1, 190, 15], [2, 292, 13], [3, 368, 11], [4, 424, 8]]) fill(curve([[35, y + h, 1], [130, y - h], [250, y + h * .6], [378, y - h * .8], [500, y + h], [620, y - h * .5], [721, y + h * .7, 1], [721, 500, 1], [35, 500, 1]], true), B[i]);
  for (const [x, y, r] of [[80, 84, 2.2], [160, 58, 2], [230, 120, 2.2], [520, 72, 2.2], [566, 128, 2], [690, 66, 2.4], [660, 178, 1.8], [96, 170, 1.8]]) fill(oval(x, y, r), lit ? C.white : C.wire); fill(oval(640, 104, 33), lit ? C.skin : '#A9AFC0'); fill(oval(654, 95, 30), B[0]); // an old moon
  for (const [x, w, h, c] of [[35, 74, 78, 0], [96, 52, 128, 1], [140, 88, 58, 0], [214, 46, 104, 1], [256, 92, 44, 0], [420, 70, 62, 0], [482, 54, 112, 1], [530, 82, 50, 0], [604, 48, 92, 1], [646, 75, 66, 0]]) { fill(rect(x, 480 - h, w, h + 20), lit ? (c ? '#7A5F93' : '#6A5588') : (c ? '#22304F' : '#1C2948')); for (let i = 0; i < 3; i++) for (let j = 0; j < Math.floor(h / 26); j++) if ((x + i * 7 + j * 5) % 3 === 0) fill(rect(x + 9 + i * (w - 14) / 3, 488 - h + j * 24, 7, 9), lit ? C.glow : C.yellow); }
  const face = lit ? '#F0B27C' : '#8F6C5A', side = lit ? '#E29C68' : '#7B5B4E'; for (const [p, c] of [[[[35, 519], [140, 481], [140, 572], [35, 646]], side], [[[721, 519], [616, 481], [616, 572], [721, 646]], side], [[[140, 481], [616, 481], [616, 572], [140, 572]], face]]) { const q = poly(p); fill(q, c); line(q, W, L); }
  fill(poly([[140, 572], [616, 572], [721, 646], [35, 646]]), lit ? '#4E5E8F' : '#16293F'); line(poly([[140, 572], [616, 572], [721, 646], [35, 646]]), W, L); const top = poly([[35, 503], [136, 472], [620, 472], [721, 503], [721, 519], [616, 481], [140, 481], [35, 519]]); fill(top, lit ? C.skin : '#B9A79C'); line(top, W, L);
}
// the tank: k presses it flat for a moment, lid lifts its cover
export function tank(k = 0, lid = 0, lit = true, open = false) { at(378, 640, 0, () => {
  const c = lit ? C.page : '#C9BFA9', sh = lit ? C.peach : '#9A8F80', w = 150, h = 122, p = new Path2D(); for (const x of [-112, 0, 112]) { fill(rect(x - 11, -14, 22, 16), C.navy); line(rect(x - 11, -14, 22, 16), 2.6); } p.moveTo(-w, -h); p.lineTo(-w, -20); p.ellipse(0, -20, w, 17, 0, Math.PI, 0, true); p.lineTo(w, -h); p.ellipse(0, -h, w, 17, 0, 0, Math.PI); p.closePath(); solid(p, { c, sh, d: [-16, 2], w: 3.2 }); const g = pen(); g.save(); g.clip(p); for (const y of [-h * .7, -h * .3]) { const b = new Path2D(); b.ellipse(0, y, w, 17, 0, 0, Math.PI); line(b, 11, C.coral); } g.restore(); line(p, 3.2);
  if (open) { fill(oval(0, -h, w, 17), C.navy); line(oval(0, -h, w, 17), 3.2); fill(oval(0, -h + 3, w - 12, 11), '#7CC4DE'); return; } at(0, -h - lid, lid * .004, () => { fill(oval(0, 5, w + 7, 19), C.deep); line(oval(0, 5, w + 7, 19), 3); fill(oval(0, -3, w + 7, 19), C.coral); line(oval(0, -3, w + 7, 19), 3); line(oval(0, -5, w * .5, 7), 2.4, C.deep); });
}, 1 + k * .10, 1 - k * .13); }
export function thick(x = 378, y = 612, c = '#7CC0A6') { at(x, y, 0, () => { const t = poly([[-150, -28], [152, -28], [196, 10], [-196, 10]]), f = poly([[-196, 10], [196, 10], [196, 30], [-196, 30]]); fill(t, c); const g = pen(); g.save(); g.clip(t); g.fillStyle = dots('#4F9C81', .16); g.fill(t); for (let i = -3; i < 4; i++) line(poly([[i * 44, -28], [i * 57, 10]], false), 1.8, '#4F9C81'); line(poly([[-172, -9], [174, -9]], false), 1.8, '#4F9C81'); g.restore(); fill(f, '#4F9C81'); line(t, 2.8); line(f, 2.8); }); }
// the window of the upper room before ten in the evening
export function evening() { const p = poly([[647, 262], [691, 224], [691, 456], [647, 447]]), g = pen(); g.save(); g.clip(p); fill(p, '#F7A072'); fill(poly([[640, 214], [700, 200], [700, 330], [640, 345]]), '#8FC7DC'); fill(oval(668, 372, 17), C.yellow); g.restore(); fill(poly([[691, 326], [691, 338], [647, 354], [641, 354], [641, 343]]), C.navy); line(p, 2.4); }
export function towel(x = 378, y = 632) { at(x, y, 0, () => { for (const [j, c] of [[6, C.coral], [-3, C.page], [-12, C.coral]]) { const p = new Path2D(); p.roundRect(-74, j - 6, 148, 12, 6); fill(p, c); line(p, 2.4); } }); }
export function mortar(x = 378, y = 612, mat = true) { // on its mat; (x, y) is the middle of the foot
  at(x, y, 0, () => { if (mat) { const m = poly([[-63, -16], [64, -16], [84, 16], [-84, 16]]); fill(m, '#F0C483'); line(m, 2.6); for (const s of [-1, 1]) { line(poly([[s * 50, -16], [s * 68, 16]], false), 2.2); for (const k of [.2, .4, .6, .8]) line(poly([[s * lerp(50, 68, k), lerp(-16, 16, k)], [s * lerp(63, 84, k), lerp(-16, 16, k)]], false), 1.8); } }
    const f = curve([[-28, -12, 1], [-30, 0], [-28, 5], [0, 10], [28, 5], [30, 0], [28, -12, 1]], true); solid(f, { c: '#CFC4A8', sh: '#A99E86', d: [-6, -2], w: 2.7 });
    const b = curve([[-43, -46, 1], [-40, -28], [-28, -12], [0, -7], [28, -12], [40, -28], [43, -46, 1]], true); solid(b, { c: '#D9CDB0', sh: '#B3A78C', d: [-9, -4], w: 2.8 }); const R = rnd(4); for (let i = 0; i < 16; i++) fill(oval(-30 + R() * 60, -34 + R() * 20, .9), '#7E745F'); solid(oval(0, -46, 43, 12.5), { c: '#E8DDC0', sh: '#C9BD9F', d: [0, -3], w: 2.8, grain: 0 }); const h = oval(0, -47, 32, 7.6); fill(h, '#8F8570'); line(h, 2.4); });
}
export const mortarFront = (x = 378, y = 612) => at(x, y, 0, () => { const g = pen(), p = new Path2D(); p.ellipse(0, -46, 43, 12.5, 0, 0, Math.PI); p.ellipse(0, -47, 32, 7.6, 0, Math.PI, 0, true); p.closePath(); fill(p, '#E8DDC0'); line(oval(0, -47, 32, 7.6, 0, 0, Math.PI), 2.4); line(oval(0, -46, 43, 12.5, 0, 0, Math.PI), 2.8); }); // the near rim, over the pestle
// the table for the kimchi: low and wide, closed in front, with cabbages and a bowl of red paste. (0, 0) is the middle of its front edge
export const cabbage = (x, y, s = 1, a = 0) => at(x, y, a, () => { const o = curve([[-50, 0], [-44, -30], [-16, -42], [22, -40], [50, -24], [56, 0], [46, 18], [6, 24], [-34, 20]], true); solid(o, { c: '#A9CF86', sh: '#7FAE62', d: [-4, -5], w: 2.8 }); const i = curve([[-50, 2], [-34, -18], [-4, -22], [18, -12], [22, 4], [10, 18], [-20, 20], [-42, 14]], true); fill(i, C.white); line(i, 2.4); for (const l of [[[-44, 2], [-20, -6], [12, -4]], [[-40, 9], [-16, 6], [14, 6]]]) line(curve(l), 1.8, '#C9BD9F'); for (const l of [[[24, -30], [36, -16], [44, 2]], [[4, -34], [26, -20], [32, 6]]]) line(curve(l), 2, '#5F8E48'); }, s);
export function board(x = 378, y = 548, full = true) { at(x, y, 0, () => {
  const W = 214, top = poly([[-W + 30, -42], [W - 30, -42], [W, 0], [-W, 0]]), face = poly([[-W, 0], [W, 0], [W, 58], [-W, 58]]); for (const s of [-1, 1]) { const l = poly([[s * (W - 12), 58], [s * (W - 48), 58], [s * (W - 42), 84], [s * (W - 18), 84]]); fill(l, '#8C5A3C'); line(l, 2.8); }
  solid(face, { c: '#C98A56', sh: '#A86C3E', d: [0, 9], w: 2.8 }); for (const [a, b, h] of [[-190, -90, 20], [-60, 70, 34], [90, 186, 18], [-150, -30, 44], [40, 150, 46]]) line(curve([[a, h], [(a + b) / 2, h + 3], [b, h]]), 1.9, '#8E5932'); fill(top, '#E0A56E'); line(top, 2.8); line(poly([[-W + 14, -20], [W - 14, -20]], false), 1.8, '#B97B48');
  if (full) { cabbage(-150, -34, .92, -.06); const b = curve([[-48, -30, 1], [-42, -4], [-22, 8], [22, 8], [42, -4], [48, -30, 1]], true); at(-52, -14, 0, () => { solid(b, { c: C.page, sh: C.peach, d: [-6, -3], w: 2.8 }); solid(oval(0, -30, 48, 11), { c: C.coral, sh: C.deep, d: [0, -4], w: 2.8 }); }); }
}); }
export const clove = (x, y, a = 0, k = 1) => at(x, y, a, () => { const p = curve([[-11, -9, 1], [-9, 3], [0, 9], [11, 7, 1], [6, 1], [-2, -2], [-8, -7]], true); solid(p, { c: C.white, sh: C.wire, d: [-2, -2], w: 2.2, grain: 0 }); line(curve([[-8, -3], [-3, 4], [6, 6]]), 1.5); }, k);
export const feather = (x, y, a = 0, k = 1) => at(x, y, a, () => { const p = curve([[-14, 3, 1], [-8, -4], [3, -6], [14, -3, 1], [6, 4], [-6, 5]], true); fill(p, C.white); line(p, 1.8); line(curve([[-20, 5], [-4, 0], [10, -2]]), 1.6); }, k);

// ---- the kept pictures
export function keep(scale, st) {
  const make = (f, y) => { const c = document.createElement('canvas'); c.width = Math.ceil(686 * scale); c.height = Math.ceil(611 * scale); const q = c.getContext('2d'); q.setTransform(scale, 0, 0, scale, -35 * scale, -y * scale); const old = pen(); use(q); f(); q.setTransform(1, 0, 0, 1, 0, 0); q.fillStyle = dots(C.white, .5, 256); q.globalAlpha = .022; q.fillRect(0, 0, c.width, c.height); q.fillStyle = dots(C.ink, .34, 256); q.globalAlpha = .018; q.fillRect(0, 0, c.width, c.height); use(old); return c; };
  WALL = st?.wall ?? C.yellow; const above = st?.dawn ? dawn : st?.roof ? roof : lit => { upper(lit); if (st?.bed) { bedUp(lit); slippers(); } }, night = lit => { lower(lit); bed(lit); if (st?.nightLamp) at(196, 1103, 0, () => lamp(0, 0, 0, true, lit), .72); };
  return { up: [make(() => above(false), 35), make(() => above(true), 35)], low: [make(() => night(false), 698), make(() => night(true), 698)], day: st?.roof && !st.dawn ? make(() => roof(true, true), 35) : null };
}
