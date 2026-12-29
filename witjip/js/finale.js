// The end of the story: the whole house, floor by floor, and the cat on its roof. Everybody has paid somebody back, only the cat has slept, and it is morning.
import { C, TAU, clamp, lerp, step, fill, line, oval, poly, curve, at, words, pen, dots, solid } from './pen.js';
import { head, LOOK } from './small.js';
import { PEOPLE } from './people.js';
import { catHead, catLies, PEEK } from './cat.js';
export const HOUSE = ['golf', 'boy', 'sis', 'stu', 'gran'], CAST = [...HOUSE, 'cat']; // from the top floor down; the cat needs no floor
const TAP = { golf: ['thud0', '쿵!'], boy: ['bed1', '쾅!'], sis: ['skip0', '탁!'], stu: ['chair0', '덜컹!'], gran: ['stone0', '콩!'] }, WALL = { golf: '#FAB93B', boy: '#8FCDB4', sis: '#BDB3DD', stu: '#9CC9DE', gran: '#F4CA92' }, SKY = [['#F06E56', 1190], ['#F58F5C', 640], ['#FAB93B', 470], ['#FDD88A', 320], ['#FFF3CF', 165]];
const TOP = 372, FLOOR = 187, X0 = 118, X1 = 638, winY = i => TOP + 30 + i * FLOOR;
const bust = { golf: [C.skin, C.peach], boy: [C.page, C.peach], sis: [C.page, C.peach], stu: [C.coral, C.deep], gran: [C.navy, '#0F2740'] };
// one head for a small picture: the row on the first page takes it too
const PURR = { grin: { eo: 0, mh: 13, mw: 24 }, sly: { eo: .52, ps: .8 }, joy: { eo: 0, mh: 13, mw: 24 }, sleep: { eo: 0 } };
export function face(who, look, x, y, s, t = 0, o = {}) { if (who === 'cat') return at(x, y + 6 * s, 0, () => catHead({ ...PEEK, ...PURR[look] }, 0, 12, 0, { t }), s * .92); const sk = PEOPLE[who].small; at(x, y, 0, () => { const [c, sh] = bust[who]; solid(curve([[-92, 176, 1], [-84, 116], [-44, 92], [0, 88], [44, 92], [84, 116], [92, 176, 1]], true), { c, sh, d: [-6, 3], w: 3 }); head({ ...LOOK[look], hq: 0, hs: 0, ...o.v }, sk, [0, 0], o.a ?? 0, { t, lit: true, hair: 0, dust: 0 }); }, s); }
export class Finale {
  constructor(g) { this.g = g; }
  start(t, end) {
    const { S, plan, say, shouts, buzz, w } = this.g; this.t0 = t; this.dawn = null; this.look = HOUSE.map(() => 'wake'); this.v = CAST.map(() => ({ y: 0, s: 0 })); this.shut = HOUSE.map(() => 0); this.cat = 0; this.on = true; const B = .30, D = 2.7, my = this.key = {}, go = (q, f) => plan(t + q, () => my === this.key && f());
    S.play('purr', t + .1, { g: .8 }); go(0, () => say('고양이만 쿨쿨', '사람들은 잠이 다 깼어요')); go(D - .15, () => { this.look = HOUSE.map(() => 'mad'); say('그날 밤을 돌아보면', '쿵쿵, 톡톡, 또 쿵쿵'); });
    const beat = [0, 1, 2, 3, 4, 5, 6, 7, 8]; for (const q of beat) { const i = [0, 1, 2, 3, 4, 1, 3, 0, 2][q], who = HOUSE[i]; S.play(TAP[who][0], t + D + q * B, { g: .8 }); go(D + q * B, () => { this.v[i].s = -520; w.shake = 5; shouts.add(TAP[who][1], q % 2 ? 640 : 116, winY(i) + 66, { size: 74, a: q % 2 ? .14 : -.14 }); buzz(12); }); }
    const T = D + 9 * B + .25; S.play('cock', t + T, { g: .9 }); go(T, () => { this.look = HOUSE.map(() => 'wake'); this.cat = 1; this.v.forEach(v => { v.s = -260; }); shouts.add('꼬끼오!', 378, 168, { size: 130, life: 1.5, edge: 14 }); say('…어?', ''); });
    go(T + 1.7, () => { this.dawn = w.t; say('아침이 밝았다', ''); }); for (const [q, m] of [[1.7, 0], [2.0, 4], [2.3, 7], [2.6, 12], [2.9, 16]]) S.play('mar', t + T + q, { g: .8, r: 2 ** (m / 12) });
    go(T + 2.9, () => { this.look = HOUSE.map(() => 'dusty'); this.cat = 0; say('주거니 받거니 하다가', '아무도 못 잤다', true); }); S.play('lose', t + T + 3.0, { g: .5 });
    const M = T + 5.6; ['미안해요', '저도요', '제가 더요', '저도…', '허허, 미안허이'].forEach((q, i) => go(M + i * .42, () => { this.look[i] = 'joy'; this.v[i].s = 160; shouts.add(q, i % 2 ? 520 : 236, winY(i) + 4, { size: 54, life: 1.7, c: C.navy, ec: C.page, a: i % 2 ? .05 : -.05 }); S.play('pop', 0, { g: .5, r: 1 + i * .12 }); if (!i) say('서로 미안해요', '나쁜 마음은 아무도 없었어요'); })); go(M + 5 * .42 + .1, () => { this.cat = 1; this.v[5].s = -200; shouts.add('냐옹', 330, 236, { size: 64, life: 1.5, c: C.coral, ec: C.page, a: -.06 }); S.play('mew0', 0, { g: .7 }); });
    HOUSE.forEach((_, i) => go(M + 3.5 + i * .3, () => { this.look[i] = 'sleep'; this.shut[i] = w.t; S.play('switch', 0, { g: .4 }); if (!i) { this.cat = 0; say('이제 진짜 잔다', '오늘 밤은 서로 조금만 조용히'); } })); S.play('snore', t + M + 5.2, { g: .5 }); S.play('win', t + M + 5.9, { g: .8 }); go(M + 6.4, () => end());
  }
  stop() { this.on = false; this.key = null; }
  settle() { this.key = null; this.cat = 0; this.dawn ??= -99; this.look = HOUSE.map(() => 'sleep'); this.shut = this.shut.map(q => q || -99); this.g.shouts.l = []; } // all asleep, whether the story was seen or not
  move(dt) { for (const v of this.v ?? []) { v.s += (-v.y * 420 - v.s * 13) * dt; v.y += v.s * dt; } }
  draw(t) {
    const g = pen(), k = this.dawn == null ? 0 : clamp((t - this.dawn) / 1.6, 0, 1), e = 1 - (1 - k) ** 3; g.save(); g.beginPath(); g.rect(35, 35, 686, 1274); g.clip(); fill(oval(378, 670, 900), C.navy);
    if (!k) for (const [x, y, r] of [[90, 90, 2.4], [160, 210, 2], [240, 110, 2.6], [300, 60, 2], [520, 90, 2.4], [600, 180, 2], [680, 90, 2.6], [680, 300, 2], [70, 330, 2.4]]) fill(oval(x, y, r * (1 + .3 * Math.sin(t * 3 + x))), C.white);
    const sy = lerp(520, 236, e); if (k) SKY.forEach(([c, r], i) => fill(oval(378, sy, r * clamp(e * (1.5 - i * .1), 0, 1) * (1 + .012 * Math.sin(t * 1.6 + i))), c)); if (k > .4) for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + t * .06; fill(poly([[378 + Math.cos(a - .05) * 190, sy + Math.sin(a - .05) * 190], [378 + Math.cos(a) * 262 * clamp(k * 1.4 - .4, 0, 1), sy + Math.sin(a) * 262 * clamp(k * 1.4 - .4, 0, 1)], [378 + Math.cos(a + .05) * 190, sy + Math.sin(a + .05) * 190]]), C.coral); }
    // the house
    const wall = k > .35 ? C.page : '#2B577C', L = C.ink, body = poly([[X0, TOP], [X1, TOP], [X1, 1320], [X0, 1320]]), side = poly([[X1, TOP], [X1 + 46, TOP - 30], [X1 + 46, 1320], [X1, 1320]]); fill(side, k > .35 ? C.peach : '#10293F'); line(side, 3); fill(body, wall); g.save(); g.clip(body); g.fillStyle = dots(k > .35 ? C.peach : '#1F4465', .10); g.fill(body); g.restore(); line(body, 3.4);
    const roof = poly([[X0 - 16, TOP - 30], [X0 + 34, TOP - 58], [X1 + 62, TOP - 58], [X1 + 14, TOP - 30]]); fill(roof, k > .35 ? C.skin : '#3B6E97'); line(roof, 3); const rim = poly([[X0 - 16, TOP - 30], [X1 + 14, TOP - 30], [X1 + 14, TOP], [X0 - 16, TOP]]); fill(rim, C.coral); line(rim, 3.2);
    for (const [x, s] of [[540, 1], [584, .8], [146, .8]]) at(x, TOP - 44, 0, () => { solid(curve([[-20, -34, 1], [-28, -14], [-18, 2], [0, 5], [18, 2], [28, -14], [20, -34, 1]], true), { c: '#F0B27C', sh: '#DE935A', d: [-6, 2], w: 2.6 }); solid(curve([[-20, -34], [-14, -44], [0, -47], [14, -44], [20, -34]], true), { c: C.coral, sh: C.deep, w: 2.6, grain: 0 }); }, s);
    catLies(362, TOP - 72 + this.v[5].y, t, .62, this.cat); if (!this.cat) for (let j = 0; j < 2; j++) { const f = (t * .4 + j / 2) % 1; words('Z', 236 - f * 40, TOP - 128 - f * 58, 22 + f * 24, k > .35 ? C.navy : C.page, { sx: Math.min(1, (1 - f) * 4) }); }
    HOUSE.forEach((who, i) => {
      const y = winY(i), h = FLOOR - 46, x = X0 + 74, w = X1 - X0 - 112, sh = this.shut[i] ? clamp((t - this.shut[i]) / .35, 0, 1) : 0, p = new Path2D(); p.rect(x, y, w, h); fill(p, sh >= 1 ? C.navy : k > .35 ? (WALL[who]) : C.yellow); g.save(); g.clip(p);
      const cx = x + w * (i % 2 ? .40 : .60), look = this.look[i], tired = look === 'dusty', v = this.v[i]; face(who, tired ? 'sleepy' : look, cx, y + 74 + v.y, .60, t, { a: look === 'sleep' ? (i % 2 ? .3 : -.3) : Math.sin(t * 1.3 + i) * .04, v: tired ? { eo: .34, py: 4, mb: 5, mw: 12 } : {} });
      if (sh > 0 && look === 'sleep') { g.save(); g.globalAlpha = .55 * sh; fill(p, C.navy); g.restore(); for (let j = 0; j < 2; j++) { const f = (t * .4 + j / 2 + i * .2) % 1; words('Z', cx + (i % 2 ? 84 : -104) + f * 40, y + 100 - f * 62, 20 + f * 24, C.page, { sx: Math.min(1, (1 - f) * 4) }); } }
      g.restore(); line(p, 5, C.ink); line(p, 2, k > .35 ? C.white : C.yellow); const sill = poly([[x - 12, y + h], [x + w + 12, y + h], [x + w + 12, y + h + 13], [x - 12, y + h + 13]]); fill(sill, C.navy); line(sill, 2.4); const n = new Path2D(); n.roundRect(X0 + 13, y + 34, 48, 34, 6); fill(n, C.navy); words(`${5 - i}층`, X0 + 37, y + 52, 23, C.page, { font: 'Body' });
    });
    g.restore();
  }
}
