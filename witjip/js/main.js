// 윗집 아랫집. One round is four bars: the neighbour makes noise, I count in, I answer, and a bar to laugh. The tempo of a stage never changes.
// All that happens hangs on one clock (sound.js): what is seen, what is heard and what is touched meet on it.
import { C, clamp, lerp, use, pen, rnd, fill, line, oval, poly, curve, at, words, within } from './pen.js';
import * as R from './rooms.js';
import * as F from './fx.js';
import { Sound, bar, BAND } from './sound.js';
import { STAGES } from './stages.js';
import { KINDS, Low } from './cast.js';
import { Crowd, firework, gauge } from './party.js';
import { Break, heart } from './quiz.js';
import { Finale, CAST, face } from './finale.js';
import { tale, cloud, plate } from './tale.js';
import { grade, strict, drum, needed, read, FINE } from './judge.js';
import { DOT, DEAD, X, dot, pill, cross, pet, rush, muted, rule, finger, LOOP, HELPS } from './guide.js';
const KEY = 'nb3'; let mem = {}; try { mem = JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { /* no memory here */ }
if (mem.rules !== 2) { if (mem.knows) mem.knows.length = Math.min(1, mem.knows.length); mem.rules = 2; } // the rules of the stages have changed since: their cards are shown once more
const $ = s => document.querySelector(s), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, S = new Sound();

// ---- the sheet: the poster fits between a band for the names above and one for the words below
const cv = $('#cv'), g = cv.getContext('2d', { alpha: false }); let L = {}, kept = null, keptOf = '', quality = 1, phase = 'home';
function layout(slide = false) {
  letters();
  const h = innerHeight, w = Math.min(innerWidth, h * .64), u = w / 756, H = h / u, home = phase === 'home', top = home ? 176 : 104, vol = home ? 50 / u : 0, bot = home ? 409 + vol : ['quiz', 'card', 'done'].includes(phase) ? clamp(H * .44, 570, 600) : 176, k = Math.min(1, (H - top - bot) / 1274), slack = Math.max(0, H - top - bot - 1274 * k), y0 = top + slack * (home ? .42 : .36), x0 = (756 - 686 * k) / 2, dpr = Math.min(devicePixelRatio || 1, 2.6) * quality;
  $('#game').style.width = w + 'px'; $('#game').style.setProperty('--u', u + 'px'); const cw = Math.round(w * dpr), ch = Math.round(h * dpr); if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; g.fillStyle = C.page; g.fillRect(0, 0, cw, ch); } cv.style.width = w + 'px'; cv.style.height = h + 'px';
  $('#top').style.height = y0 * u + 'px'; const y1 = (y0 + 1274 * k) * u; $('#bot').style.top = y1 + 'px'; $('#home h1').style.top = Math.max(10, y0 - 152) * u + 'px'; $('#go').style.top = y1 + 14 * u + 'px'; $('#tag').style.left = Math.max(12, x0 - 82) * u + 'px'; $('#tag').style.top = (y0 - 8) * u + 'px'; for (const id of ['quiz', 'fin', 'end']) $('#' + id).style.top = y1 + 'px'; $('#game').scrollTop = 0;
  const s = u * k * dpr, id = st.id + s.toFixed(4); if (keptOf !== id) { kept = R.keep(s, st); keptOf = id; if (phase !== 'home') up?.crowd?.build(st.guests, s); } low?.build?.(s); const old = L; L = { s, ox: (x0 - 35 * k) * u * dpr, oy: (y0 - 35 * k) * u * dpr, u, k, y0, w, h, dpr }; glide = slide && old.dpr === dpr && !calm ? { a: old, t: wall() } : null;
}
let glide = null; const wall = () => S.fake ?? performance.now() / 1000, seat = () => { if (!glide) return L; const k = clamp((wall() - glide.t) / .42, 0, 1), e = 1 - (1 - k) ** 3, a = glide.a; if (k >= 1) glide = null; return { s: lerp(a.s, L.s, e), ox: lerp(a.ox, L.ox, e), oy: lerp(a.oy, L.oy, e) }; }; // the picture glides to its new size

// ---- the world that all stages share
const bits = new F.Bits(), shouts = new F.Shouts(), chance = rnd(11), w = { t: 0 };
const fresh = () => Object.assign(w, { up: false, low: true, upT: -9, lowT: -9, lv: 0, paid: 0, jumps: [], brip: 0, dust: 0, shake: 0, flash: 0, stop: 0, rings: [], star: null, lamp: 0, lampV: 0, dip: 0, dipV: 0, turn: 0, turning: null, asleep: false, awake: 0, still: false, rub: null, crack: 0, crackT: -9, big: null, last: null, punch: null, count: null, dim: false, finger: null, mute: null, rule: null, tale: null, think: null, noise: .05, nv: .05 });
let Q = [], cur = null, score = null, test = null, tries = 0, early = 0;
const plan = (t, f) => { let i = Q.length; while (i && Q[i - 1].t > t) i--; Q.splice(i, 0, { t, f }); };
const say = (a, b = '', me = false, pop = true) => { const e = $('#say'); if (e.textContent !== a || pop) { e.textContent = a; e.className = me ? 'me' : ''; if (pop) { void e.offsetWidth; e.classList.add('pop'); } } $('#sub').textContent = b; fit(e); };
// Some apps show a page with the letter size that is set on the phone: every size is multiplied. Here all letters are fitted to the screen already, so that is taken back (--f)
let Z = 1; function letters() { const e = document.createElement('i'); e.style.cssText = 'position:absolute;left:0;top:0;display:block;visibility:hidden;line-height:1'; e.style.fontSize = '100px'; e.textContent = '가'; document.body.append(e); const z = e.getBoundingClientRect().height / 100; e.remove(); if (z > .4 && z < 5 && Math.abs(z - Z) > .004) { Z = z; document.documentElement.style.setProperty('--f', 1 / z); } }
const fit = e => { e.style.fontSize = ''; e.closest('#quiz,#end,#fin')?.style.removeProperty('--f'); let s = 0; for (let i = 0; i < 5; i++) { const W = e.clientWidth, w = e.scrollWidth; if (!W || w <= W) break; s ||= parseFloat(getComputedStyle(e).fontSize) / Z; s *= Math.max(.5, W / w * .985); e.style.fontSize = s + 'px'; } }; // a line that is too wide gets smaller
const snug = e => { e.style.removeProperty('--f'); const over = () => e.id === 'go' ? e.getBoundingClientRect().bottom > L.h - 5 : e.scrollHeight > e.clientHeight; for (let k = .96; k > .6 && over(); k -= .04) e.style.setProperty('--f', k / Z); }; // and so does a page that is too high: no button is ever cut off
const buzz = n => { try { navigator.vibrate?.(n); } catch { /* not allowed here */ } };
const lights = (up, low, t = w.t) => { if (up !== w.up) { w.up = up; w.upT = t; } if (low !== w.low) { w.low = low; w.lowT = t; } };
const env = { S, w, bits, shouts, chance, plan, say, buzz, lights, calm, st: () => st, hitCeiling() { w.shake = Math.max(w.shake, 7); S.play('thud1', 0, { g: .45, r: 1.35 }); } };
const GUEST = { golf: ['thud0', 'thud1', 'thud2'], boy: ['bed0', 'bed1', 'bed2'], sis: ['skip0', 'skip1', 'skip2'], stu: ['chair0', 'chair1', 'chair2'] };
const needs = q => S.need([...q.hit, ...q.snd.tap, q.snd.hold, ...(q.extra ?? []), ...BAND[q.id], ...q.guests.flatMap(g => GUEST[g.id]), ...(q.n > 1 ? ['slidedn', 'whoosh'] : []), ...(q.n > 2 ? ['hey', 'boom', 'scratch'] : [])]);
let st = STAGES[0], up = null, low = null; const cast = {};
function stage(n) { st = STAGES[n]; S.mix = st.mix; S.volume(S.vol); ({ up, low } = cast[st.id] ??= { up: new st.Up(env), low: new st.Low(env) }); up.crowd ??= new Crowd(env, KINDS); lesson(null); }
// the band at the top: the name of the stage and its rounds, or, while nothing counts yet, that this is practice
function lesson(what) { $('#pass').textContent = '건너뛰기'; $('#name').innerHTML = `<small>${what ? '연습' : `${st.n}/${STAGES.length}`}</small>${what || st.name}`; $('#pips').innerHTML = '<i></i>'.repeat(what === EAR ? 6 : st.rounds.length); $('#top').classList.toggle('drill', !!what); $('#top').classList.toggle('ear', what === EAR); $('#top').classList.toggle('many', !what && st.rounds.length > 6); band(); }
function band() { const e = $('#top'), m = $('#mute'); let k = 1; e.style.setProperty('--k', 1); e.style.removeProperty('--f'); for (let i = 0; i < 6; i++) { const r = e.getBoundingClientRect(), W = r.width, over = m.getBoundingClientRect().right - r.right + 19 * W / 756; if (over <= .5) break; k = Math.max(.6, k * (1 - over / (W * .62))); e.style.setProperty('--k', k); if (k === .6) e.style.setProperty('--f', .86 / Z); } } // on a narrow phone all in it gets a little smaller, until the loudspeaker is back above the edge of the room
const EAR = '박자 맞추기';

// ---- blows
function stomp(n, i, own = true) { // he lands on a note, and all his guests with him
  const m = 1 + up.crowd.here.length * .3; up.land(1); w.shake = Math.max(w.shake, 5 * m); w.noise = Math.max(w.noise, .30 + st.n * .13 + up.crowd.here.length * .05); w.rings.push({ t: w.t, up: true, big: 1 }); if (st.sky && cur?.i >= st.sky) firework(bits, 90 + chance() * 440, 130 + chance() * 120, 60 + chance() * 40, i % 2 ? C.coral : C.yellow); if (own) { bits.crumbs(378, 702, 5, 420); w.dipV += 210 * m; low.shudder(1); }
  shouts.add(st.make[i % st.make.length], i % 2 ? 566 : 176, 560, { a: i % 2 ? .12 : -.12, size: 86, c: C.coral, ec: C.page });
}
function blow(kind, loud = false) { // the tool meets the ceiling. kind: 0 beside the beat, 1 near, 2 right on it, 3 the last of a round. In a round its sound lies on the beat already (own), only a touch beside it is heard by itself
  const [x] = low.spot, strong = [.42, .8, 1, 1.35][kind]; low.strike(strong); w.noise = Math.max(w.noise, .22 + strong * .2); w.dipV += 130; w.star = { t: w.t, r: [70, 140, 182, 240][kind], k: Math.floor(chance() * 6), life: kind === 3 ? .40 : .2, c: kind > 1 ? C.coral : C.page }; w.shake = Math.max(w.shake, [2, 6, 9, 17][kind]); buzz([6, 12, 18, 46][kind]);
  if (!kind || loud) S.play(st.hit[Math.floor(chance() * st.hit.length)], 0, { g: kind ? .95 : .34, r: kind ? 1 : .78 }); if (loud) S.play('boing2', S.now() + .02, { g: .3 });
  if (!kind) { up.nudge(); return; }
  w.rings.push({ t: w.t, lit: true, big: .75 + strong * .25 }); up.launch([0, 540, 660, 900][kind] + w.lv * 26); bits.crumbs(x, 702, 3 + kind * 2, 200); w.lampV += (chance() - .5) * 6;
  if (kind < 3) { up.hit(); shouts.add(kind === 2 ? st.mine[1] : st.mine[0], 206 + chance() * 30, 772, { a: -.2 + chance() * .14, size: kind === 2 ? 92 : 70 }); }
}
const TUNE = [0, 2, 4, 5, 7, 9, 11, 12, 14];
const lay = (n, j, t) => { // the sound of one blow, at the time t of the card. No t: now, because the finger itself has to make it
  const at = t ?? 0, len = n.e - (t ?? S.now()); return n.d ? [S.play('rub', at, { g: .8, loop: true, dur: len }), S.play('wobble', at, { g: .36, r: .9 + w.lv * .04, loop: true, dur: len }), S.play(st.hit[j % st.hit.length], n.e, { g: .8 })]
    : [S.play(st.hit[j % st.hit.length], at, { g: .95 }), S.play('bonk', at, { g: .42, r: 2 ** (TUNE[clamp(w.lv, 0, 8)] / 12) }), S.play('boing' + clamp(Math.floor(w.lv / 3), 0, 2), (t ?? S.now()) + .03, { g: .26, r: .92 + (j % 3) * .1 })]; };
// My blows of a round lie on the beat ahead of time: the phone cannot make them late. In the first stage they all sound until a note is dropped.
// Later on (c.gate) only the first one does: each of the others is opened by a touch in time before it. Whoever just runs after the sounds hears no more of them, only his own late ones.
function own(c) { c.gate = st.n > 1 && c.teach !== 'demo' && S.out < .16; c.notes.forEach((n, j) => { n.h = lay(n, j, n.t); n.open = !c.gate || !j; if (!n.open) n.h.forEach(h => h?.level?.(0)); }); if (c.gate && quick(c, 0)) open(c, 1); }
const quick = (c, j) => { const a = c.notes[j], b = c.notes[j + 1]; return a && b && b.t - a.t < S.out + .1; }; // on a slow phone the touch on a would come too late to open b
function open(c, j) { const z = c.notes[j]; if (!z || z.open || S.now() > z.t - .006) return; z.open = true; z.h?.forEach(h => h?.level?.(1, .003)); if (quick(c, j)) open(c, j + 1); }
const hear = (c, k) => { if (!c.gate) c.notes.forEach(n => { if (n.res == null || n.on) n.h?.forEach(h => h?.level?.(k)); }); };
function heardMe(c, n, t) { if (!c.gate) return hear(c, 1); const j = c.notes.indexOf(n); if (!n.open) n.h = lay(n, j); if (t + S.hand - n.t < .12) open(c, j + 1); }

// ---- a round
const LONG = 16, MINE = 8, LEAD = .9, beat = () => cur ? (w.t - cur.t0) / cur.B : -1, PET = { cat: ['meow', '야옹', '쉿'], mouse: ['mouse', '찍', '쉿'] };
// teach: 'demo' (the game shows how), 'try' (it is up to me, but nothing counts) or nothing
function begin(i, t0, teach = '') {
  const gone = teach ? st.gone.slice(0, -1) : st.gone, has = k => !gone.includes(k); // practice still has the help that this stage takes away
  const B = 60 / st.bpm, all = (teach ? st.drill.notes : st.rounds[i]).map(q => { const n = read(q), t = t0 + (MINE + n.b) * B; return { ...n, t, e: t + n.d * B, res: null, seen: -1, err: null, at: null }; }), hand = n => n.kind === 'tap' || n.kind === 'hold', mash = all.find(n => n.kind === 'mash');
  const c = cur = { i, teach, t0, B, all, notes: all.filter(hand), pets: all.filter(n => PET[n.kind]), mash, extra: 0, taps: [], hits: 0, off: 0, over: false, won: false, nod: -1, end: Math.max(...all.map(n => n.e)), quiet: has('song') ? false : teach ? all.some(hand) : st.quiet.includes(i), ring: has('ring'), dot: has('dot'), word: has('word'), needle: has('needle') }; early = 0;
  if (mash) { const z = c.notes.at(-1); Object.assign(mash, { count: 0, need: needed(mash.d * B, st.rate), from: mash.t - (z ? Math.min(.2, (mash.t - z.e) / 2) : .2), to: mash.e + .12, over: false }); }
  const mine = c.quiet ? [0, 1, 3] : [0, 1, 2, 3], lv = teach ? 0 : Math.min(7, i + (st.n > 1 ? 2 : 1)); for (const k of mine) plan(t0 + k * 4 * B - LEAD, () => cur === c && bar(S, t0 + k * 4 * B, B, k, lv, i, st.id));
  if (c.quiet) { const fresh = st.n === 3 || (!i && !teach); plan(t0 + 7.3 * B, () => { if (cur !== c) return; S.play('scratch', t0 + 7.74 * B, { g: fresh ? .8 : .36 }); S.cut(t0 + 7.78 * B, t0 + 12 * B - .05); }); plan(t0 + 7.78 * B, () => { if (cur !== c) return; w.mute = w.t; if (fresh) shouts.add('뚝!', 196, 566, { size: 92, a: -.1, life: .7 }); }); plan(t0 + 12 * B, () => { w.mute = null; }); }
  if (!i && !teach && st.n > 1) plan(t0 - 1.12, () => { if (cur !== c) return; const [, name] = HELPS[st.n - 2]; S.play('slidedn', 0, { g: .4, r: 1.3 }); shouts.add(st.n < 6 ? `이제 ${name} 없이!` : '이제 귀로만!', 378, 672, { size: 108, a: -.03, life: 1.05, edge: 18 }); }); // what this stage takes away
  plan(t0 - LEAD, () => { // his noise goes to the sound card well ahead
    if (cur !== c) return; const there = up.crowd.l.filter(g => g.from <= i); all.forEach((n, j) => { const t = t0 + n.b * B; if (PET[n.kind]) S.play(PET[n.kind][0], t, { g: .85 }); else if (n.d) S.play(n.kind === 'mash' ? st.snd.roll : st.snd.hold, t, { g: n.kind === 'mash' ? 1 : st.snd.holdG ?? .8, dur: n.d * B }); else { S.play(st.snd.tap[j % st.snd.tap.length], t, { g: .98 }); there.forEach((g, q) => S.play(GUEST[g.id][(j + q) % 3], t + .012 + q * .014, { g: .4 })); w.jumps.push({ a: t - Math.min(.34, B * .5), b: t }); } });
    S.play('switch', t0 + 3.6 * B, { g: .6 }); });
  plan(t0 + 4 * B, () => cur === c && own(c)); up.crowd.upto(i - 1); up.crowd.late(i).forEach((g, j) => plan(t0 - (1.5 - j * .4) * B, () => up.crowd.join(g))); if (!i) up.crowd.upto(0);
  plan(t0 - .03, () => { if (!teach) $('#pips').children[i]?.classList.add('now'); if (teach !== 'demo') w.finger = null; lights(true, false); w.dust = 0; w.count = null; up.start(); low.listen(); say(teach === 'demo' ? '먼저 듣고' : teach && st.n < 2 ? '이번엔 직접!' : '잘 들어요', teach === 'demo' ? '시범이에요. 보기만 하세요' : teach ? '윗집 소리를 기억했다가 똑같이 눌러요' : '', false, !!teach); });
  const shy = q => PET[read(q).kind], strange = teach || i === st.rounds.findIndex(r => r.some(shy)); all.forEach((n, j) => { const t = t0 + n.b * B, k = n.kind, first = teach || i < 2; plan(t, () => { n.seen = w.t;
    if (PET[k]) { up.peek(k, Math.min(.56, B * 1.1)); shouts.add(PET[k][1], up.petAt?.[0] ?? 536, 372, { size: 62, c: C.navy, ec: C.page, a: .08 }); } else if (k === 'mash') { up.dash?.(t, t + n.d * B); w.noise = 1; shouts.add(st.roll, 566, 560, { size: 96, a: .1, life: n.d * B }); } else if (n.d) { up.holdOn(t, t + n.d * B); shouts.add(st.long, 250, 552, { size: 66, a: -.05, life: n.d * B }); } else stomp(n, j);
    if (c.word) say(rhythm(all, st.beat ?? st.make[0], st.long, null, st.roll, j + 1), !first ? '' : PET[k] ? '이건 따라 치지 마세요' : k === 'mash' ? '이건 마구 두드려요' : n.d ? '긴 소리는 꾹 누르고 있어요' : '', false); if (PET[k] && strange) $('#sub').textContent = '이건 따라 치지 마세요'; }); if (k === 'hold') plan(t + n.d * B, () => { up.holdOff(); S.play('tok', 0, { g: .7 }); }); });
  // I count in, a whole bar: nobody has to hurry
  plan(t0 + 3.6 * B, () => { lights(false, true); low.aim(); up.hush(); if (teach === 'demo' || (teach && tries && st.n < 2)) w.finger = { x: 590, y: 1010, p: 0, t: -9 }; });
  plan(t0 + 4 * B, () => say(teach === 'demo' ? '세고 나서' : '준비!', teach === 'demo' ? '셋, 둘, 하나' : teach ? st.drill.tip ?? '셋, 둘, 하나 다음에 똑같이 톡톡톡' : !i || (st.n < 2 && i < 2) ? st.hint : ''));
  ['셋', '둘', '하나'].forEach((q, k) => plan(t0 + (5 + k) * B, () => { w.count = { t: w.t, q }; low.bob(); }));
  plan(t0 + 7.72 * B, () => { w.count = null; say(teach === 'demo' ? '똑같이 톡톡톡!' : c.word ? rhythm(all, st.mine[0].replace('!', ''), '꾹', '쉿', '마구마구') : '지금!', teach === 'demo' ? '화면 아무 데나 누르면 돼요' : teach || (st.n < 2 && i < 2) ? '지금 눌러요!' : '', true); });
  if (teach === 'demo') for (const n of c.notes) plan(n.t, () => { if (w.finger) Object.assign(w.finger, { p: 1, t: w.t }); touchAt(c, n.t); });
  for (const n of c.pets) plan(n.t + .19, () => { if (cur !== c || n.hit || !c.hits) return; up.peek(n.kind, .5); bits.add({ kind: 'heart', x: (up.petAt?.[0] ?? 536) + 60, y: 380, vy: -120, vx: 20, g: 0, life: .7, front: true, draw: (b, k) => heart(b.x, b.y, 20 * Math.min(1, k * 4)) }); }); // left in peace, she winks
  if (teach) for (const n of c.notes) if (n.d) plan(n.e - .03, () => { if (cur === c && n.on) shouts.add('떼요!', 566, 800, { size: 92, a: .1, c: C.yellow, ec: C.navy, life: .6 }); });
  if (mash) { plan(mash.t - .45 * B, () => { if (cur === c && !c.over) shouts.add(DRUM, 392, 846, { size: 116, a: -.05, life: (mash.d + .45) * B }); }); }
  plan(t0 + (MINE + (mash ? 3.95 : 3.82)) * B, () => close(c)); plan(t0 + 12 * B, () => rest(c)); plan(t0 + 14 * B, () => next(c));
}
// the rhythm in words: close notes stand together, a rest is a comma. a tap, b held, p an animal (none given: its own cry), m the stretch to drum on
const rhythm = (notes, a, b, p, m, upto = 99) => notes.slice(0, upto).map((n, i) => { const q = notes[i - 1], gap = q ? n.b - q.b - q.d : 0, near = gap < .6 && !q?.d && !n.d && n.kind === 'tap' && q?.kind === 'tap'; return (i ? (near ? '' : gap < 1.4 ? ' ' : ', ') : '') + (n.kind === 'tap' ? a : n.kind === 'hold' ? b : n.kind === 'mash' ? m : p ?? PET[n.kind][1]); }).join('');

// ---- the answer. While I play, each touch is held against the ones before it (c.off: how early or late this answer lies as a whole). When the last note is done, the whole answer is judged at once by its rhythm (judge.js)
const done = c => c.notes.every(n => n.res != null) && (!c.mash || c.mash.over), passed = c => c.pt >= st.pay && c.notes.filter(n => !n.res).length <= (c.notes.length > 4 ? 1 : 0) && (!c.mash || c.mash.count >= c.mash.need * .6);
// The story is not lost by a stray touch: the first time only the button ends it. Later on a touch anywhere will do
const nod = () => { if (!calm) $('#skip').animate?.([0, -7, 6, -5, 3, 0].map(x => ({ transform: `translateX(${x}px)` })), 330); }, leave = () => { if (S.now() - play.t > 1) { Q = []; S.hush(); report(); } };
function down(ms) {
  if (phase === 'end') return strike(ms ?? 0); if (phase === 'intro') return mem.tales?.[st.n - 1] ? skip() : nod(); if (phase === 'finale') return mem.seen ? leave() : nod(); if (phase === 'tune') return tap(ms); if (phase === 'rule') return void (w.t - w.rule.t > .7 && (w.rule.old ? noDrill() : drill())); if (phase !== 'play' || !cur) return;
  if (cur.teach === 'demo') { low.hop(); $('#sub').textContent = '지금은 보기만 하세요'; return; } touchAt(cur, S.touch(ms));
}
function touchAt(c, t) {
  const k = (t - c.t0) / c.B, m = c.mash; if (k < MINE - .5 || k > MINE + 4.1 || c.over) { low.hop(); if (k < 4 && ++early > 1) $('#sub').textContent = '지금은 듣는 차례예요'; else if (k >= 4 && k < MINE - .5) $('#sub').textContent = '아직이에요! 하나 다음에 눌러요'; return; }
  if (w.finger && c.teach === 'try') Object.assign(w.finger, { p: 1, t: w.t }); if (m && t > m.from && t < m.to) return drumOn(c, m);
  let n = null; const u = t - c.off, one = { t, up: null }; c.taps.push(one); for (const q of c.notes) if (q.res == null && !q.on && (!n || Math.abs(u - q.t) < Math.abs(u - n.t))) n = q;
  const far = n ? Math.abs(u - n.t) : 9, p = c.pets.find(q => !q.hit && Math.abs(u - q.t) < Math.min(.17, c.B * .34) && Math.abs(u - q.t) < far); if (p) return scold(c, p);
  if (!n || far > (c.hits ? Math.min(.17, c.B * .3) : Math.min(.3, c.B * .45))) { c.extra++; blow(0); return; }
  n.at = t - n.t; one.n = n; c.hits++; const l = c.notes.filter(q => q.at != null).map(q => q.at); c.off = l.reduce((a, e) => a + e, 0) / (l.length + .35); const fine = Math.abs(n.at - c.off) * strict(l.length) * st.hard <= FINE; heardMe(c, n, t);
  if (n.d) { n.on = true; n.fine = fine; w.rub = { n, one, t: w.t }; up.shaken(true); low.strike(1); low.rub(true); shouts.add(st.rub, 214, 790, { size: 76, a: -.1, life: n.d * c.B }); buzz(Array(Math.round(n.d * c.B / .06)).fill(30)); return; }
  n.res = fine ? 2 : 1; hitNote(c, n);
}
// a noise that was not to be paid back
function scold(c, p) { p.hit = true; c.extra++; blow(0); up.peek(p.kind, .8, true); const x = up.petAt?.[0] ?? 536; if (p.kind === 'cat') S.play('hiss', 0, { g: .9 }); else S.play('mouse', 0, { g: .9, r: 1.3 }); shouts.add(p.kind === 'cat' ? '하악!' : '찍찍!', x, 356, { size: 84, c: C.coral, a: -.08, life: .8 }); $('#sub').textContent = st.animal[1]; w.shake = 5; }
// drumming: every touch counts, whatever the beat
const DRUM = '마구 눌러!';
function drumOn(c, m) {
  if (m.over) return; m.count++; const x = low.spot[0]; low.strike(.6); S.play(st.hit[(m.count * 3) % st.hit.length], 0, { g: .8, r: .94 + Math.min(16, m.count) * .025 }); w.noise = Math.min(1, .5 + m.count * .05); w.shake = Math.max(w.shake, 5); w.dipV += 60; w.star = { t: w.t, r: 110 + Math.min(80, m.count * 9), k: m.count % 6, life: .13, c: m.count % 2 ? C.coral : C.page }; w.rings.push({ t: w.t, lit: true, big: .7 }); bits.crumbs(x, 702, 2, 260); buzz(9); if (!up.air || up.uv > 0) up.launch(300 + Math.min(12, m.count) * 26);
  if (m.count === m.need) { m.res = 2; shouts.l = shouts.l.filter(q => q.text !== DRUM); for (const [q, r] of [[0, 1], [.06, 1.26], [.12, 1.5], [.18, 2]]) S.play('mar', S.now() + q, { g: .8, r }); shouts.add('가득!', 566, 800, { size: 96, a: .1, c: C.yellow, ec: C.navy, life: .7 }); }
}
function hitNote(c, n) { if (!done(c)) { blow(n.res); low.glad(); return; } judge(c); if (passed(c)) pay(c); else { blow(n.res || 1); low.glad(); settle(c); } }
function judge(c) {
  const m = c.mash, N = c.notes.length; let p = 0; if (N) { const g = grade(c.notes, c.taps, st.hard); c.fit = g.shift; p = g.points; c.extra = g.extra; g.each.forEach((q, i) => { const n = c.notes[i]; n.err = q.err; n.pt = q.pt; n.res = q.pt <= 0 ? 0 : q.fine ? 2 : 1; }); if (g.hits > 1 && S.fake == null && c.teach !== 'demo') { S.learn(g.shift * (g.hits > 2 ? 1 : .6)); remember(); } }
  if (m) { m.over = true; m.pt = drum(m); m.res = m.count >= m.need ? 2 : m.pt >= 60 ? 1 : 0; } c.pt = clamp(Math.round((p * N + (m ? m.pt * 2 : 0)) / (N + (m ? 2 : 0)) - c.pets.filter(q => q.hit).length * 5), 0, 100); // drumming weighs as much as two notes
}
function release(ms) { const r = w.rub; if (!r) return; w.rub = null; const n = r.n, u = S.touch(ms); r.one.up = u; up.shaken(false); low.rub(false); n.on = false; n.h?.slice(0, 2).forEach(h => h?.stop?.(.05)); n.res = u - (cur?.off ?? 0) - n.e < -.34 ? 0 : n.fine ? 2 : 1; if (!cur) return; if (n.res) hitNote(cur, n); else { up.start(); drop(cur, n); } }
function drop(c, n) { n.res = 0; n.pt = 0; if (n.d) n.h?.forEach(h => h?.stop?.(.05)); hear(c, .12); if (done(c)) finishAnswer(c); }
const finishAnswer = c => { if (c.over) return; judge(c); if (passed(c)) pay(c); else settle(c); };
function pay(c) { // the round is paid back: the big blow, and the face gives way a little more
  c.over = c.won = true; if (!c.teach) { w.paid++; w.lv = Math.round(w.paid * 8 / st.rounds.length); w.crackT = w.t; w.crack = w.lv * .9; } blow(3); up.hit(); low.glad(); w.stop = w.t + (calm ? 0 : .075); w.flash = .7;
  const at = Math.max(S.now() + .02, c.end + c.B * .5), cry = clamp(Math.floor(w.lv / 2), 0, 3); S.play(st.cry?.[cry] ?? 'yelp' + cry, at, { g: .6, r: (st.cry ? 1 : st.voice) * (.95 + chance() * .12) }); if (!c.teach) S.play('crack', at, { g: .4 }); shouts.add(st.mine[1] + '!', 190, 776, { size: 122, a: -.17, life: .8 }); count(c); // he cries out on the next half beat, so that it stays music
}
let luv = 0; const hearts = (n, pop) => { const e = $('#luv'); e.textContent = '♥'.repeat(n); e.classList.remove('pop'); if (pop) { void e.offsetWidth; e.classList.add('pop'); } band(); };
const settle = c => { if (c.over) return; c.over = true; if (!c.teach && luv > 0 && c.pt < st.pass) { c.spared = c.pt; c.pt = st.pass; hearts(--luv, true); } count(c); }; // a heart from the quiz lets one failed round pass
function close(c) { if (cur !== c) return; if (w.rub) release(); if (c.mash) c.mash.over = true; c.notes.forEach(n => { if (n.res == null) n.res = 0; }); finishAnswer(c); }
function count(c) { if (c.teach) return; const p = $('#pips').children[c.i]; p.className = c.won ? 'ok' : c.spared != null ? 'luv' : 'no'; score.sum += c.pt; score.rounds++; for (const n of c.mash ? [...c.notes, c.mash] : c.notes) { score.n++; if (n.res === 2) score.fine++; if (n.err != null) score.errs.push(n.err); } }
const NTH = ['첫', '두', '세', '네', '다섯', '여섯', '일곱', '여덟'], where = c => { let k = -1; c.notes.forEach((n, i) => { if (n.err != null && (k < 0 || Math.abs(n.err) > Math.abs(c.notes[k].err))) k = i; }); if (k < 0) return ''; const n = c.notes[k]; return Math.abs(n.err) < .03 ? '' : `${NTH[k]} 번째가 ${Math.abs(n.err) > .07 ? '' : '조금 '}${n.err < 0 ? '빨랐어요' : '늦었어요'}`; };
const why = c => { const m = c.mash, gone = c.notes.filter(n => n.res === 0 && n.err == null).length; return !c.taps.length && !m?.count ? '화면을 톡톡 눌러 주세요' : c.pets.some(q => q.hit) ? st.animal[1] : m && m.count < m.need ? `마구 누르기 ${m.need}번 가운데 ${m.count}번` : c.extra > 1 ? '너무 많이 두드렸어요' : gone ? '빠뜨린 박자가 있어요' : c.extra ? '한 번 더 두드렸어요' : where(c); };
const laughs = (t, g, dur = 0) => { if (st.cry) { S.play('mew0', t, { g }); S.play('mew2', t + .34, { g }); } else S.play('haha', t, { g, r: st.voice, dur }); };
function rest(c) { // the bar after the answer: how it went
  if (cur !== c) return; lights(true, true); if (st.n > 2 && !c.teach) { S.play('hey', c.t0 + 15 * c.B - .05, { g: .5 }); if (st.sky && c.i + 1 >= st.sky) S.play('boom', c.t0 + 14 * c.B, { g: .5 }); } const key = st.key ?? 0, sing = (l, k = 1) => { for (const [q, m] of l) S.play('mar', c.t0 + (12 + q) * c.B, { g: .7, r: 2 ** ((m + key) / 12) * k, bus: 'music' }); };
  if (c.won) { sing([[0, 0], [.5, 4], [1, 7], [1.5, 12]]); if (c.teach === 'demo') say('이렇게요!', '이제 직접 해 봐요', true); else if (c.teach) say('바로 그거예요!', play.only ? '준비 끝! 첫 화면으로 가요' : st.n < 2 ? '이제 진짜로 알려 줍시다' : '이제 진짜예요', true); else say(c.pt + '점', c.pt >= 96 ? '완벽해요!' : why(c) || '좋아요!', true); return; }
  if (c.spared != null) { sing([[0, 4], [.5, 0], [1, 7]], .5); for (let i = 0; i < 5; i++) bits.add({ kind: 'heart', x: 250 + chance() * 260, y: 690, vy: -170 - chance() * 120, vx: (chance() - .5) * 60, g: -40, life: 1.2 + chance() * .5, front: true, draw: (b, k) => heart(b.x, b.y, 24 * Math.min(1, k * 4), C.coral, Math.sin(b.t * 5 + b.x) * .2) }); low.go('rest', 'sleepy'); up.look('smug'); say('봐주기 ♥', `${c.spared}점이지만 ${st.pass}점으로 쳐 줄게요`, true); return; }
  S.play('plaster', 0, { g: .9 }); laughs(S.now() + .10, .75, Math.min(1.3, 1.6 * c.B)); w.dust = 1; bits.puff(478, 800, 13, 1.5); bits.crumbs(470, 720, 12, 130, 1150); w.dipV += 330; w.shake = 8; low.slump(); up.laugh(); buzz(40);
  say(!c.teach ? c.pt + '점' : again(c) ? '괜찮아요, 한 번 더!' : '하면서 익혀요', why(c) || (c.teach ? '셋, 둘, 하나 다음에 시작해요' : '한 번 더 들어 봐요'));
}
const again = c => !c.won && tries + 1 < (st.n > 1 ? 2 : 3); // practice: two tries, three for a newcomer
function next(c) {
  if (cur !== c) return; const t = c.t0 + LONG * c.B; if (c.teach === 'demo') return begin(0, t, 'try'); if (c.teach) { if (again(c)) { tries++; return begin(0, t, 'try'); } learned(); return play.only ? plan(t - .3, back) : begin(0, t); } if (c.i + 1 < st.rounds.length) return begin(c.i + 1, t);
  plan(t - .1, () => { cur = null; phase = 'end'; total() >= st.pass ? win(t) : lose(t); });
}
const total = () => Math.round(score.sum / Math.max(1, score.rounds)), stars = (p, i = st.n - 1) => { const q = STAGES[i]; return p >= q.three ? 3 : p >= q.two ? 2 : p >= q.pass ? 1 : 0; };
// ---- before a stage, every time: the card with its rule and the help that is gone. For a newcomer a touch on it begins a round to try it; who knows the stage (old) starts at once, or asks for that round with the button.
// Before the very first stage there is no card yet: the ear test, a round that the game plays, and one of my own
const learned = () => { (mem.knows ??= [])[st.n - 1] = true; save(); w.finger = null; lesson(null); };
function card() { // it stays until it is touched. Its rhythm sounds four times, then only the finger goes on
  phase = 'rule'; const B = 60 / st.bpm, t = S.now(), at = t + .75, old = !!mem.knows?.[st.n - 1], me = w.rule = { at, B, old }; lesson(old ? null : st.name); if (old) { $('#top').classList.add('drill'); $('#pass').textContent = '연습 먼저'; band(); } me.t = w.t = S.seen(); lights(true, true); low.go('rest', 'listen'); S.play('whoosh', 0, { g: .5 }); say(old ? '누르면 바로 시작' : '누르면 연습 시작', old ? `${st.pass}점부터 통과예요` : '점수는 없어요', true); $('#say').classList.add('go');
  const sing = k => { if (w.rule !== me) return; const T0 = at + k * LOOP * B, v = k ? .62 : 1; st.drill.notes.map(read).forEach((n, j) => { const T = T0 + n.b * B; if (PET[n.kind]) S.play(PET[n.kind][0], T, { g: .7 * v }); else if (n.d) S.play(n.kind === 'mash' ? st.snd.roll : st.snd.hold, T, { g: .6 * v, dur: n.d * B }); else S.play(st.snd.tap[j % 3], T, { g: .8 * v }); }); if (k < 3) plan(T0 + LOOP * B - .5, () => sing(k + 1)); }; sing(0);
}
function drill() { if (phase !== 'rule') return; Q = []; S.hush(); w.rule = null; phase = 'play'; tries = 0; lesson(st.name); say('연습 한 판!', '점수는 없어요'); begin(0, S.now() + 1.1, st.n > 1 ? 'try' : 'demo'); }
function noDrill() { // the button: straight to the stage. In the ear test it skips only that
  const ear = phase === 'tune' && test; if (ear) { S.tested(0); remember(); } Q = []; cur = test = null; S.hush(); Object.assign(w, { rule: null, finger: null, count: null, mute: null, dim: false, jumps: [], rub: null }); up.reset(); low.reset(); if (ear) return ear.then(); learned(); if (play.only) return back(); phase = 'play'; say('시작!'); begin(0, S.now() + 1.25);
}

// ---- the ear test: touch along with a steady stomp, and the clock learns how late this phone sounds
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch { /* no memory here */ } }, remember = () => { mem.ear = { ear: S.out, hand: S.hand, lag: S.lag }; save(); };
const known = () => mem.ear && Math.abs(mem.ear.lag - (S.lag ?? 0)) < .06;
function tune(then, t0 = S.now() + .5, loop = 0) {
  phase = 'tune'; const B = 60 / 90; test = { t0, B, taps: [], then, loop }; const me = test; w.jumps = []; $('#top').classList.remove('early'); lesson(EAR); w.dim = true; w.finger = { x: 590, y: 1010, p: 0, t: -9 };
  for (let q = 0; q < 12; q++) S.play('thud' + q % 3, t0 + q * B, { g: 1 }); for (let q = 0; q < 12; q++) S.play('shake', t0 + q * B, { g: .5, bus: 'music' });
  plan(t0 - .2, () => { lights(false, true); low.aim(); say(loop ? '한 번만 더!' : '박자부터 맞춰요', '눈 말고 귀로, 쿵 소리를 들어 보세요', false); }); plan(t0 + 3.4 * B, () => say('같이 톡! 톡! 톡!', '쿵 소리와 동시에 화면을 눌러요', true));
  plan(t0 + 8 * B, () => { if (test === me && !me.taps.length) say('화면을 톡톡 눌러요', '소리가 안 들리면 볼륨을 올려 주세요', true); }); plan(t0 + 12.5 * B, () => heard(me));
}
function tap(ms) { const T = test, t = S.touch(ms), q = Math.round((t - T.t0) / T.B); if (q < 3 || q > 12) return low.hop(); T.taps.push(t - T.t0 - q * T.B); $('#pips').children[Math.min(5, T.taps.length - 1)].className = 'ok'; low.strike(.5); if (w.finger) Object.assign(w.finger, { p: 1, t: w.t }); w.rings.push({ t: w.t, lit: true, big: .7 }); w.star = { t: w.t, r: 70, k: T.taps.length % 6, life: .2, c: C.page }; buzz(10); }
function heard(T) {
  if (test !== T || phase !== 'tune') return; const l = [...T.taps].sort((a, b) => a - b), m = l[l.length >> 1] ?? 0, near = l.filter(e => Math.abs(e - m) < .11), rest = near[near.length >> 1] ?? 0, off = near.map(e => Math.abs(e - rest)).sort((a, b) => a - b)[near.length >> 1] ?? 1;
  if (near.length >= 5 && off < .055) { S.tested(clamp(rest, -.12, .4)); remember(); } else if (T.loop < 2) return tune(T.then, S.now() + .6, T.loop + 1); else S.tested(near.length >= 4 ? rest * .5 : 0);
  test = null; w.dim = false; say(near.length > 3 ? '박자 맞췄어요!' : '이대로 시작해요', '', true); S.play('mar', 0, { g: .8 }); S.play('mar', S.now() + .13, { g: .8, r: 1.26 }); w.finger = null; plan(w.t + 1, T.then);
}

// ---- the way through a stage
const show = (...on) => { for (const id of ['top', 'bot', 'home']) $('#' + id).classList.toggle('off', !on.includes(id)); };
function reset() { slip = null; if (held) shut(); Q = []; cur = test = null; tries = early = 0; S.hush(); fresh(); bits.l = []; shouts.l = []; score = { sum: 0, rounds: 0, n: 0, fine: 0, errs: [] }; lesson(null); $('#end').classList.remove('on'); $('#fin').classList.remove('on'); fin.stop(); rest4.close(); up.reset(); low.reset(false); }
async function play(n = 0, film = true) { if (n >= TRIAL) return trialEnd(); tour = null;
  const wait = Promise.all([S.start(), needs(STAGES[n])]); await Promise.race([wait, new Promise(r => setTimeout(r, n ? 4000 : 1500))]); stage(n); reset(); phase = 'intro'; layout(); up.crowd.build(st.guests, L.s); up.crowd.upto(0); luv = n ? mem.man?.[n - 1] ?? 0 : 0; hearts(luv); show('top', 'bot'); S.listen(); play.t = S.now(); play.only = false;
  const go = () => { phase = 'play'; if (film) { (mem.tales ??= [])[n] = 1; save(); } $('#top').classList.remove('early'); w.asleep = false; w.awake = 0; w.jumps = []; w.dim = false; if (n || mem.knows?.[n]) return card(); lesson(st.name); begin(0, S.now() + 1.1, 'demo'); };
  const on = () => { if (S.fake != null && !play.test) return go(); if (!known()) return tune(go); if (S.ear == null) { S.ear = mem.ear.ear; S.hand = mem.ear.hand; } go(); }; play.go = on;
  if (!film) return on(); $('#top').classList.add('early'); band(); st.open(env, { up, low, stomp, S }, S.now() + .25, on);
}
function skip() { if (S.now() - play.t < .5) return; Q = []; S.hush(); w.tale = w.think = null; w.jumps = []; w.asleep = false; w.awake = 0; up.reset(); low.reset(); play.go(); }

// ---- the end the neighbour deserves: the last blow is mine. A circle gathers in the middle, three, two, one, and when it is full I strike; then the flat turns over
function win(t) {
  const B = 60 / st.bpm, T = t + .9 + 4 * B, L = { from: T - 4 * B, T, hit: null, q: '' }; for (const [n, q, g, r] of [['crack', 0, .7], ['crack', .28, .6, 1.2], ['crumb', .4, 1]]) S.play(n, t + q, { g, r: r ?? 1 });
  S.play('charge', L.from, { g: .5, r: .5 / B }); [69, 72, 76].forEach((m, k) => { const a = T - (3 - k) * B; S.play('mar', a, { g: .9, r: 2 ** ((m - 69) / 12) }); S.play('clap', a, { g: .3 }); S.play('kick', a, { g: .45 + k * .15 }); });
  plan(t, () => { lights(false, true); w.lv = Math.max(w.lv, 7); w.crack = 7; w.crackT = w.t; up.hold('fear'); up.look('wail'); low.go('aim', 'mad'); w.shake = 6; say('어…?', '', false); });
  plan(t + .5, () => { low.go('slump', 'mad'); low.r.aim({ by: 862, ba: .5 }); up.tremble = 1; w.last = L; say('마지막 한 방!', '원이 꽉 차면 눌러요', true); });
  ['셋', '둘', '하나'].forEach((q, k) => plan(T - (3 - k) * B, () => { L.q = q; L.qt = w.t; buzz(8 + k * 8); })); plan(T - .03, () => { L.q = '지금!'; L.qt = w.t; say('지금!', '', true); }); plan(T + 1.5, () => strike());
}
function strike(ms) { // with no touch at all it goes off by itself
  const L = w.last; if (!L || L.hit != null) return; const e = ms == null ? null : S.touch(ms) - L.T; if (e < -.28) { if (w.t > L.from) { L.qt = w.t; S.play('tok', 0, { g: .5 }); $('#sub').textContent = '조금만 더 모아요!'; } return; }
  const best = e != null && Math.abs(e) < .075, h = S.now() + .004, stop = calm ? 0 : clamp(S.out + .04, .15, .27); // stop: the picture stands still until the sound is there
  Q = []; S.hush(); L.hit = w.t; L.best = best; for (const [n, q, g, r] of [['smash', -.004, 1 / (st.mix ?? 1)], ['crash', .05, .5], ['slideup', .06, .4], ['slidedn', .87, .4], ['thud0', 1.52, .9], ...(st.after ? [] : [['conk', 1.92, .8], ['conk', 2.28, .55, 1.35]]), ['win', 2.45, .95]]) S.play(n, h + q, { g, r: r ?? 1 });
  if (best) [1, 1.26, 1.5, 2, 2.52].forEach((r, i) => S.play('mar', h + .3 + i * .075, { g: .5, r }));
  low.r.aim({ ...low.pose('hit') }); low.go(null, 'joy'); low.strike(1.35); w.stop = w.t + stop; w.noise = 1; w.shake = 44; w.flash = 1; w.punch = w.t; w.star = null; w.dipV += 500; w.rings.push({ t: w.t, lit: true, up: true, big: 1.5 }); up.fling(); up.turning = w.turning = w.t + stop; buzz([90, 30, 170]);
  shouts.l = []; bits.crumbs(378, 690, 24, 620); for (const x of [90, 230, 526, 666]) bits.puff(x, 676, 5, 1.7); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + chance() * .3, v = 420 + chance() * 520, z = 9 + chance() * 15; bits.add({ kind: 'spark', x: 378 + Math.cos(a) * 120, y: 672 + Math.sin(a) * 120, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 160, g: 900, life: .7 + chance() * .5, front: true, draw: (b, k) => F.star(b.x, b.y, z * Math.min(1, k * 3) * 1.6, i % 6, i % 3 ? C.yellow : C.page, b.t * 9) }); }
  say('쾅!!', best ? '완벽한 한 방!' : e == null ? '다음엔 직접 눌러 봐요' : '속이 다 시원하다!', true);
  plan(h + 1.52, () => { w.turning = null; w.turn = Math.PI; up.sitDown(); up.land(1.8); w.shake = 18; bits.puff(365, 628, 12, 1.4); lights(true, true); });
  plan(h + 1.92, () => up.crowned()); plan(h + 2.28, () => up.r.kick({ hq: 6, hs: -20 }));
  plan(h + 2.45, () => { g.font = '100px Cover'; w.big = { t: w.t, text: st.mess, size: Math.min(158, 100 * 610 / g.measureText(st.mess).width) }; low.go('cheer', 'joy'); say(...(st.won ?? ['이겼다!', '윗집이 뒤집혔어요']), true); });
  if (st.after) { plan(h + 4.6, () => { S.play('purr', 0, { g: .9 }); say(...st.after, true); }); return void plan(h + 6.5, () => finish(true)); }
  plan(h + 4.2, () => { w.asleep = true; w.awake = 0; lights(true, false); S.play('switch', 0, { g: .6 }); S.play('snore', S.now() + .3, { g: .6 }); say('이제 잔다', '쿨쿨'); }); if (!st.awake) return void plan(h + 5.5, () => finish(true));
  plan(h + 5.6, () => { w.awake = 1; w.still = true; S.play('tok', 0, { g: .6, r: 1.4 }); S.play('tok', S.now() + .13, { g: .45, r: 1.7 }); say(...st.awake); }); plan(h + 7.5, () => finish(true)); // and so the next night begins
}
function lose(t) {
  S.play('lose', t, { g: .9 }); laughs(t + 1.9, .8); plan(t, () => { lights(true, false); up.laugh(); w.dust = 1; low.slump(); w.dipV += 300; bits.puff(478, 800, 12, 1.4); say('오늘 밤은 졌다', st.cry ? '고양이가 신났어요' : '윗집이 신났어요'); }); for (const q of [.31, .62, .93, 1.9, 2.1, 2.3]) plan(t + q, () => up.r.kick({ hq: 6, q: 3, y: -150 })); plan(t + 3.3, () => finish(false));
}
function finish(won) {
  phase = 'done'; finish.won = won; const p = total(), n = st.n - 1, had = mem.open ?? 0, s = stars(p), e = $('#end'), l = score.errs, m = l.reduce((a, b) => a + Math.abs(b), 0) / Math.max(1, l.length); (mem.best ??= [])[n] = Math.max(mem.best[n] ?? 0, p); if (won) mem.open = Math.max(had, n + 1); save(); // a stage opens only when the one before it has been cleared
  e.querySelector('h2').textContent = won ? ['', '아슬아슬 통과!', '멋지게 통했다!', '완벽한 박자!'][s] : st.cry ? '오늘 밤은 고양이 승' : '오늘 밤은 윗집 승'; $('#points').textContent = p; $('#stars').innerHTML = [1, 2, 3].map(k => `<i class="${k <= s ? 'on' : ''}"></i>`).join('');
  $('#r1').textContent = `${score.fine}/${score.n}`; $('#r2').textContent = l.length ? m.toFixed(2) + '초' : '-';
  const last = n + 1 >= TRIAL, may = won || had > n, fresh = won && had <= n, full = (mem.man?.[n] ?? 0) > 1, what = last ? '이웃 퀴즈' : '다음 스테이지', next = last ? what : `${n + 2}스테이지`, y = $('#why'), b = $('#next');
  y.className = won ? '' : 'far'; y.textContent = !may ? `${st.pass - p}점 더 따면 ${next}가 열려요` : !won ? `통과까지 ${st.pass - p}점 남았어요` : fresh ? '' : last ? '이웃 퀴즈 2개만 더 풀면 끝나요' : full ? '이웃 퀴즈 2개를 풀고 가요' : '이웃 퀴즈 2개! 새로 맞히면 ♥';
  b.disabled = !may; b.innerHTML = (may && !fresh ? '' : LOCK) + what; b.className = fresh || !may ? 'big lock' : won ? 'big' : 'big plain';
  if (fresh) { plan(w.t + (calm ? 0 : .7), () => { b.classList.add('turn'); S.play('tok', 0, { g: .6 }); S.play('switch', S.now() + .24, { g: .9 }); }); plan(w.t + (calm ? .01 : 1.12), () => { b.className = 'big free'; b.textContent = what; y.textContent = last ? '이웃 퀴즈가 열렸어요!' : `${next}가 열렸어요! 퀴즈 맞히면 ♥`; S.play('pop', 0, { g: .9 }); }); } // the lock springs open before his eyes
  $('#drill').hidden = won; $('#again').className = won ? 'big plain' : 'big'; e.classList.add('on'); show('top'); layout(true); fit(e.querySelector('h2')); snug(e);
}
const rest4 = new Break({ fit, snug, S, w, bits, shouts, plan, lights, buzz, chance, st: () => st, up: () => up, low: () => low, mark(k, ok, heart) { $('#pips').children[k].className = ok ? 'ok' : 'no'; if (heart) hearts(mem.man[st.n - 1], true); } });
function quiz(n) { // a breath between two stages
  stage(n); reset(); phase = 'quiz'; $('#name').innerHTML = '<small>쉬는 시간</small>이웃 퀴즈'; $('#pips').innerHTML = '<i></i><i></i>'; $('#top').classList.remove('early'); hearts(n + 1 < STAGES.length ? mem.man?.[n] ?? 0 : 0); show('top'); layout(true); up.crowd.build(st.guests, L.s); if (st.n < STAGES.length) needs(STAGES[st.n]);
  mem.man ??= []; const book = mem.quiz ??= {}; if (mem.asks !== 3) { for (const k of mem.asks === 2 ? ['1u0', '3u0'] : ['0l1', '1u0', '1u1', '2l1', '3u0', '3u1']) delete book[k]; mem.asks = 3; } mem.half = n; save(); // asks: some questions became new ones (five, and then two more), who knew the old one has not seen them
  // half: a quiz that was left in the middle is asked first when he comes back
  rest4.open(n, { book, tell(q, ok) { const old = book[q.key] ?? [0, 0], first = ok && !old[1], had = mem.man[n] ?? 0; book[q.key] = [old[0] + 1, +(ok || !!old[1])]; mem.man[n] = Math.min(2, had + first); save(); return first ? had < 2 ? 'heart' : 'full' : ''; }, done() { mem.man[n] ??= 0; delete mem.half; save(); onward(n); } });
}
const TRIAL = 2, onward = n => n + 1 < TRIAL ? play(n + 1) : trialEnd();
function trialEnd() { S.hush(); back(); $('#demo').classList.add('on'); }
for (const [id, f] of [['demo1', () => play(0)], ['demo0', null]]) $('#' + id).addEventListener('click', () => { S.play('pop'); $('#demo').classList.remove('on'); f && wake(f); });
// ---- the last story, and the report of the night
const fin = new Finale({ S, w, plan, say, shouts, buzz });
function ending() { Promise.race([S.need(['cock', 'purr', 'mew0', 'mew2', 'bed1', 'stone0', ...Object.values(GUEST).map(l => l[0])]), new Promise(r => setTimeout(r, 2500))]).then(() => { stage(STAGES.length - 1); reset(); phase = 'finale'; $('#name').innerHTML = '<small>끝</small>그날 밤'; $('#pips').innerHTML = ''; hearts(0); $('#top').classList.add('early'); show('top', 'bot'); layout(); play.t = S.now(); fin.start(S.now() + .4, report); }); }
const RANK = (p, m) => p >= 85 && m >= 11 ? '박자도 매너도 만점' : p >= 85 ? '박자는 천재, 매너는 연습 중' : m >= 11 ? '방음재 같은 천사 이웃' : p >= 74 ? '쿵쿵 빌라 모범 주민' : '다음 생엔 단독주택';
function report() {
  if (phase !== 'finale') return; phase = 'card'; mem.seen = true; save(); fin.settle(); $('#top').classList.remove('early'); show('top'); layout(true); const l = STAGES.map((_, i) => mem.best?.[i] ?? 0), p = Math.round(l.reduce((a, b) => a + b, 0) / l.length), m = STAGES.reduce((a, _, i) => a + (mem.man?.[i] ?? 0), 0);
  $('#fin h2').textContent = RANK(p, m); $('#f1').textContent = p + '점'; $('#f2').textContent = `${m}/${STAGES.length * 2}`; row($('#fin .six'), false); $('#fin').classList.add('on'); fit($('#fin h2')); snug($('#fin'));
}
// all six in a row: on the first page they lead to their stages
const upNext = () => Math.min(mem.open ?? 0, TRIAL - 1), locked = i => i >= TRIAL || i > (mem.open ?? 0); // the stage that waits for him; those behind it are shut
const LOCK = '<svg viewBox="0 0 20 24" aria-hidden="true"><path d="M5 11V7.5a5 5 0 0 1 10 0V11" fill="none"/><rect x="3" y="11" width="14" height="10.5" rx="1.6"/></svg>';
const tell = q => { const p = $('#go p'); if (p.textContent !== q) { p.textContent = q; p.animate?.([{ opacity: 0 }, { opacity: 1 }], 260); } };
function tag(n, tried) { const z = $('#tag'), r = a => ({ transform: `rotate(${a}deg)` }); z.className = locked(n) ? 'shut' : ''; z.innerHTML = (locked(n) ? LOCK : (stars(mem.best?.[n] ?? 0, n) ? `<b class="st">${'★'.repeat(stars(mem.best[n], n))}</b>` : '<b>도전!</b>')) + `<i>${n + 1}스테이지</i>`; if (!calm) z.animate?.(tried ? [r(-9), r(-24), r(8), r(-20), r(2), r(-9)] : [{ transform: 'rotate(-9deg) scale(.4)' }, { transform: 'rotate(-9deg) scale(1)' }], tried ? { duration: 420, easing: 'ease-in-out' } : { duration: 330, easing: 'cubic-bezier(.2,1.9,.4,1)' }); }
function row(el, go) {
  el.replaceChildren(...CAST.map((who, i) => {
    const b = document.createElement(go ? 'button' : 'div'), c = document.createElement('canvas'), q = c.getContext('2d'), old = pen(), s = STAGES[i], open = !locked(i), p = mem.best?.[i]; c.width = c.height = 168; use(q); q.scale(1.4, 1.4); q.beginPath(); q.arc(60, 60, 56, 0, 7); q.save(); q.clip(); fill(oval(60, 60, 60), s.tint ?? s.wall); face(who, p != null ? 'grin' : 'sly', 58, 67, .46); if (!open) { q.globalAlpha = .4; fill(oval(60, 60, 60), C.page); q.globalAlpha = 1; } q.restore(); line(oval(60, 60, 56), 5, C.ink);
    if (!open) { fill(oval(97, 97, 21), C.page); fill(oval(97, 97, 17.5), C.navy); q.beginPath(); q.roundRect(88.5, 95, 17, 12.5, 2.5); q.fillStyle = C.page; q.fill(); q.beginPath(); q.arc(97, 94.5, 5, Math.PI, 0); q.lineWidth = 3.2; q.strokeStyle = C.page; q.stroke(); } if (old) use(old); // still shut
    const m = document.createElement('em'), t = document.createElement('span'); m.textContent = s.nick; t.textContent = !open ? s.what : p == null ? '도전!' : go ? '★'.repeat(stars(p, i)) || p + '점' : p + '점'; b.append(c, m, t); b.classList.toggle('shut', !open);
    if (go) { b.setAttribute('aria-label', `스테이지 ${i + 1}, ${s.name}` + (open ? '' : ', 잠김')); b.onclick = () => wake(open ? () => play(i) : () => { tour = null; peek(i); tag(i, true); tell(i >= TRIAL ? '정식판에서 만나요' : `${i}스테이지를 깨면 열려요`); shouts.add('아직 잠김!', 378, 1196, { size: 136, a: -.04, life: 1.8, edge: 16 }); S.play('tok', S.now() + .06, { g: .7 }); S.play('tok', S.now() + .19, { g: .5 }); plan(S.now() + 3.6, () => tell(st.line)); }); } return b;
  }));
}
// ---- the first page shows who lives here and what the night will bring. For a new player all six pass by in the poster; one who is still shut can be looked at with a touch
let tour = null, slip = null;
function peek(n) {
  if (n !== st.n - 1) { const { s, ox, oy } = L, c = peek.c ??= document.createElement('canvas'); c.width = Math.round(686 * s); c.height = Math.round(1274 * s); c.getContext('2d').drawImage(cv, -(ox + 35 * s), -(oy + 35 * s)); sample.id = null; ends &&= 1; stage(n); reset(); layout(); slip = calm ? null : wall(); Object.assign(poster, { P: 1.25, o: w.t - .5, k: .4 }); }
  if (n !== tag.n || !$('#tag').innerHTML) tag(n); tag.n = n; tell(mem.open >= STAGES.length ? '이웃을 누르면 그 스테이지를 다시 할 수 있어요' : st.line); [...$('#map').children].forEach((e, i) => e.classList.toggle('at', i === n));
}

// ---- one moment
function move(t, dt) {
  if (fin.on) { while (Q.length && Q[0].t <= t) { const e = Q.shift(); w.t = e.t > t - .05 ? e.t : t; e.f(); } w.t = t; w.shake *= Math.exp(-dt * 9); fin.move(dt); shouts.step(dt); return; }
  while (Q.length && Q[0].t <= t) { const e = Q.shift(); w.t = e.t > t - .05 ? e.t : t; e.f(); } w.t = t; if (t < w.stop) dt *= .04;
  if (cur && phase === 'play' && !cur.over) { const c = cur, q = S.now2touch(t) - c.off; for (const n of c.notes) { if (n.res == null && !n.on && q > n.t + (c.hits ? .17 : .3)) drop(c, n); if (n.on && q > n.e + .32) release(); } }
  let by = 0; up.crowd?.jump(0); w.jumps = w.jumps.filter(j => t < j.b); for (const j of w.jumps) if (t > j.a) { const u = (t - j.a) / (j.b - j.a); by = up.arc(u, !j.on, j); up.crowd?.jump(u); j.on = 1; }
  up.move(t, dt, by); if (w.rub) { const x = low.rubbing(t - w.rub.t); w.shake = Math.max(w.shake, 2.6); if (chance() < dt * 26) bits.crumbs(x, 702, 1, 60); } low.move(dt);
  if (w.turning != null) { const k = clamp((t - w.turning) / 1.35, 0, 1); w.turn = Math.PI * (k < 1 ? 1 - Math.pow(1 - k, 2.4) * Math.cos(k * 5) : 1); }
  w.lampV += (-w.lamp * 170 - w.lampV * 4) * dt; w.lamp += w.lampV * dt; w.dipV += (-w.dip * 420 - w.dipV * 15) * dt; w.dip += w.dipV * dt; w.shake *= Math.exp(-dt * 9); w.noise = .05 + (w.noise - .05) * Math.exp(-dt * 2.6); w.nv += (w.noise - w.nv) * Math.min(1, dt * (w.noise > w.nv ? 26 : 7)); w.flash = t < w.stop ? w.flash : w.flash * Math.exp(-dt * 13);
  if (cur && phase === 'play') { const b = Math.floor(beat()); if (b >= 0 && b !== cur.nod) { cur.nod = b; if (b < 4) low.bob(); else up.bob(b); } }
  if (w.last && w.last.hit == null) { const u = clamp((t - w.last.from) / (w.last.T - w.last.from), 0, 1); w.shake = Math.max(w.shake, calm ? 0 : 1 + 6 * u * u); if (low.r?.v) { low.r.v.x = low.r.to.x + Math.sin(t * 66) * 5 * u; low.r.to.by = lerp(850, 912, u); } w.noise = Math.max(w.noise, u); }
  if (w.finger && t - w.finger.t > .09) w.finger.p *= Math.exp(-dt * 13); bits.step(dt); shouts.step(dt); w.rings = w.rings.filter(r => t - r.t < .62);
}
function draw(t) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = C.page; g.fillRect(0, 0, cv.width, cv.height); const q = calm ? 0 : w.shake, blink = (now, since) => { const d = t - since; return d > .035 && d < .07 ? !now : now; }, uL = blink(w.up, w.upT), lL = blink(w.low, w.lowT); use(g); const G = seat(), p = w.punch == null || calm ? 0 : t - w.punch, z = p > 0 && p < 1 ? 1 + .1 * Math.exp(-p * 8) * Math.cos(p * 24) : 1, far = slip ? Math.max(0, 1 - (wall() - slip) / .5) ** 3 * 1326 : 0;
  if (far) { const W = 686 * G.s, H = 1274 * G.s, x = G.ox + 35 * G.s, y = G.oy + 35 * G.s; g.save(); g.beginPath(); g.rect(x, y, W, H); g.clip(); g.drawImage(peek.c, x, y - (1326 - far) * G.s); } else slip = null; // the next picture pushes the old one up and out
  g.setTransform(G.s * z, 0, 0, G.s * z, G.ox - 378 * G.s * (z - 1) + Math.sin(t * 91) * q * G.s, G.oy + far * G.s - 672 * G.s * (z - 1) + Math.cos(t * 77) * q * G.s); if (fin.on) { fin.draw(t); shouts.draw(); return; }
  if (w.tale) { tale(w.tale, t, kept, bedOf, zzz); shouts.draw(); if (far) g.restore(); return; }
  const room = (y, f) => { g.save(); g.beginPath(); g.rect(35, y, 686, 611); g.clip(); f(); g.restore(); }, turned = f => { if (!w.turn || st.roof) return f(); g.save(); g.translate(378, 340.5); g.rotate(w.turn); g.translate(-378, -340.5); f(); g.restore(); };
  room(35, () => { if (w.turn) { g.fillStyle = uL ? st.wall : C.navy; g.fillRect(35, 35, 686, 611); } turned(() => g.drawImage(up.day && kept.day || kept.up[+uL], 35, 35, 686, 611)); }); g.drawImage(kept.low[+lL], 35, 698, 686, 611); if (w.flash > .45 && !calm) { g.fillStyle = C.coral; g.fillRect(34, 34, 688, 613); g.fillStyle = C.page; g.fillRect(33, 696, 690, 615); }
  F.cracks(w.crack, clamp((t - w.crackT) / .25, .3, 1)); for (const r of w.rings) F.rings((t - r.t) / .62, { ...r, lit: lL && r.lit, up: uL && r.up });
  if (w.rule) rule(st, t - w.rule.t, w.rule.at - w.rule.t, w.rule.B, w.rule.old); else room(35, () => { if (w.gone) zzz(t, 330, 400, uL); else if (!w.dim) up.draw(uL, t); else words('쿵?', 378, 350, 150, C.pane, { a: -.06 }); }); room(698, () => { gauge(w.nv, lL, t); low.bed(lL, w); if (w.asleep) low.sleeper(t, lL, w); });
  if (w.star) { const k = (t - w.star.t) / w.star.life; if (k < 1) F.star(low.spot[0] + 12, low.spot[1] - 4, w.star.r * (k < .12 ? .7 + k * 3 : k < .55 ? 1.06 : (1 - k) * 2.35), w.star.k, w.star.c, w.star.k * .3); else w.star = null; }
  if (!w.asleep) room(638, () => low.draw(lL, t)); if (w.asleep && !w.awake) zzz(t, 262, 1060, lL);
  if (w.mute != null) muted(642, 112, lerp(1.7, 1, clamp((t - w.mute) / .15, 0, 1)));
  lane(t); if (w.count) { const k = clamp((t - w.count.t) / .14, 0, 1), s = lerp(1.45, 1, k); words(w.count.q, within(w.count.q, 212, 176, s, 20), 960, 176, C.coral, { a: -.07, edge: 20, ec: C.page, sx: s, sy: s }); }
  if (w.last) w.last.hit == null ? F.gather(t, w.last, calm) : F.burst(t - w.last.hit, w.last.best, calm);
  bits.draw(); if (phase === 'quiz') rest4.draw(t); bits.draw(true); shouts.draw(); if (w.last?.hit != null) F.bang(t - w.last.hit, w.last.best, calm); if (w.finger) finger(w.finger.x, w.finger.y, w.finger.p, t, (t - w.finger.t) / .5); if (w.big) { const k = clamp((t - w.big.t) / .22, 0, 1), s = k < .6 ? lerp(.4, 1.12, k / .6) : lerp(1.12, 1, (k - .6) / .4); words(w.big.text, 378, 128, w.big.size, C.coral, { a: -.05, edge: 20, ec: C.page, sx: s, sy: s }); }
  if (w.think) cloud(w.think.who, t - w.think.t, t, 462, 240, 580, 152, .6);
  if (far) g.restore();
}
const beds = {}, bedOf = who => beds[who] ??= new Low(env, who); // everybody of the house in his bed
const zzz = (t, x, y, lit) => { for (let i = 0; i < 3; i++) { const f = (t * .42 + i / 3) % 1, k = Math.min(1, (1 - f) * 4); words('Z', x + f * 96 + Math.sin(f * 7) * 8, y - f * 150, 22 + f * 34, lit ? C.navy : C.wire, { a: .12, sx: k, sy: k }); } };
// ---- the slab between the rooms keeps the time: four beats, the notes as big dots, and a needle that runs through them exactly with the sound
function lane(t) {
  if (!cur || phase !== 'play') return; const c = cur, b = beat(), y = 672, mine = b >= 3.6; if (b < -.5 || b > 15.6) return;
  for (let q = 0; q < 4; q++) fill(oval(X(q), y, 4), '#C9BFA4');
  for (const n of c.all) {
    const x = X(n.b), x2 = X(n.b + n.d), k = n.kind, col = n.res === 2 ? C.yellow : n.res === 1 ? C.coral : C.page, edge = n.res === 0 ? DEAD : C.navy;
    if (!mine) { if (n.seen < 0 || (!c.dot && !PET[k] && k !== 'mash')) continue; const u = clamp((t - n.seen) / .14, 0, 1), s = lerp(1.7, 1, u), run = clamp((t - n.seen) / (n.d * c.B), 0, 1); if (PET[k]) at(x, y, 0, () => pet(k, 0, 0), s); else if (k === 'mash') rush(x, x2, y, run, C.coral, C.navy); else if (n.d) pill(x, lerp(x, x2, run), y, DOT, C.coral, C.navy); else at(x, y, 0, () => dot(0, 0, C.coral, C.navy), s); continue; }
    if (k === 'mash') { if (c.dot || b > MINE + n.b - .55) rush(x, x2, y, n.count / n.need, C.yellow, edge); continue; }
    if (PET[k]) { if (c.dot || n.hit || b > 11.9) { pet(k, x, y, DOT + 1, !n.hit); if (n.hit) { line(poly([[x - 24, y + 24], [x + 24, y - 24]], false), 7, C.page); line(poly([[x - 24, y + 24], [x + 24, y - 24]], false), 4.5, C.coral); } } continue; }
    if (!c.dot && n.res == null && !n.on && b < 11.9) continue;
    if (n.d) { pill(x, x2, y, DOT, n.res ? col : C.page, edge); if (n.on) pill(x, lerp(x, x2, clamp((t - n.t) / (n.e - n.t), 0, 1)), y, DOT, C.coral, C.navy); } else { if (n.res === 2) F.star(x, y, 46, 3, C.yellow); dot(x, y, col, edge); } if (n.res === 0) cross(x, y);
    // a ring closes in on the dot: when they meet, touch
    if (n.res == null && !n.on && c.ring) { const k = (n.t - t) / (c.B * .9); if (k > -.02 && k < 1) { g.globalAlpha = clamp((1 - k) * 3, 0, 1); line(oval(x, y, DOT + 1 + 58 * Math.max(0, k)), 8.5, C.page); line(oval(x, y, DOT + 1 + 58 * Math.max(0, k)), 5.5, C.coral); g.globalAlpha = 1; } }
  }
  if (c.fit != null && b > 11.6) c.taps.forEach((q, i) => { const k = clamp((b - 11.6 - i * .08) / .16, 0, 1), x = clamp(X((q.t - c.fit - c.t0) / c.B - MINE), 42, 714); if (k > 0) { line(poly([[x, y - 25 * k], [x, y + 25 * k]], false), 9, C.page); line(poly([[x, y - 25 * k], [x, y + 25 * k]], false), 4.6, C.navy); } }); // where I touched
  const p = b < 4 ? b : b - MINE; if (c.needle && p > -.9 && p < 4 && (b < 3.9 || b > MINE - .9)) needle(X(p), y, mine ? C.navy : C.coral);
}
const needle = (x, y, c) => { line(poly([[x, y - 27], [x, y + 27]], false), 6, c); for (const s of [-1, 1]) fill(poly([[x - 13, y + s * 34], [x + 13, y + s * 34], [x, y + s * 17]]), c); };

// ---- the poster on the first page lives: a blow each second
function poster(t) {
  const P = poster.P ?? 1.25, k = (((t - (poster.o ?? 0)) % P) + P) % P, blow = k < poster.k;
  if (tour) { if (ends || !tour.t) Object.assign(tour, { k: 0, t: wall() }); else if ((blow || k > .76) && (tour.k >= (st.n > 1 ? 2 : 3) || wall() - tour.t > 6)) { tour.t = 0; return peek(st.n % STAGES.length); } } // he has been seen: the next one, please. On a slow phone the time decides
  if (blow) { low.strike(.8); w.star = { t, r: 176, k: Math.floor(t * 3) % 6, life: 1.1, c: C.coral }; w.rings.push({ t, lit: true }); up.launch(520); up.look('aah'); bits.crumbs(372, 702, 4, 200); if (tour) tour.k++; }
  poster.k = k; low.r.aim({ ...low.pose('hit'), ...low.mood('sleepy'), by: 758 }); up.r.aim({ y: 480 });
}

// ---- running
let before = null, slow = 0, frames = 0;
function frame(ms) { requestAnimationFrame(frame); if (S.fake != null || document.hidden) { before = null; return; } S.listen(); const t = S.seen(), dt = before == null ? .016 : clamp(t - before, 0, .05); if (before != null) { const d = ms - frame.ms; slow = slow * .96 + d * .04; if (++frames > 90 && slow > 23 && quality > .5) { quality *= .8; frames = 0; slow = 16; layout(); } } frame.ms = ms; before = t; if (phase === 'home') { w.t = t; poster(t); } move(t, dt); draw(t); if (ends) meter(); }
const game = $('#game'); game.addEventListener('pointerdown', e => { if (e.target.closest('button,.vol,#end,#quiz,#fin,#hold,#deep')) return; e.preventDefault(); down(e.timeStamp); }); addEventListener('pointerup', e => release(e.timeStamp)); addEventListener('pointercancel', e => release(e.timeStamp)); game.addEventListener('contextmenu', e => e.preventDefault()); addEventListener('touchmove', e => { if (!e.target.closest('.vol,#end,#quiz,#fin,#hold,#deep')) e.preventDefault(); }, { passive: false });
addEventListener('keydown', e => { if (e.code === 'Escape' && !e.repeat) return rest4.reading ? rest4.read(false) : held ? goOn() : hold(); if (held || e.repeat || (e.code !== 'Space' && e.code !== 'Enter') || e.target.closest?.('button,input')) return; e.preventDefault(); down(e.timeStamp); }); addEventListener('keyup', e => { if (e.code === 'Space' || e.code === 'Enter') release(e.timeStamp); });
const here = () => { const n = mem.open ?? 0; return !n ? ['1스테이지 시작', () => play(0)] : mem.man?.[n - 1] == null || mem.half === n - 1 ? ['이어서 하기', () => quiz(n - 1)] : n < TRIAL ? [`${n + 1}스테이지 시작`, () => play(n)] : n >= TRIAL ? ['다음 이웃은?', trialEnd] : !mem.seen ? ['마지막 이야기', ending] : ['처음부터 다시', () => play(0)]; };
const wake = f => { S.start(); Promise.race([S.awake ?? Promise.resolve(), new Promise(r => setTimeout(r, 700))]).then(() => requestAnimationFrame(() => { w.t = S.seen(); S.play('pop'); f(); })); };
$('#start').addEventListener('click', () => wake(here()[1])); $('#learn').addEventListener('click', () => wake(() => { (mem.knows ??= [])[0] = false; mem.ear = null; S.ear = null; play(0, false).then(() => { play.only = true; }); })); $('#pass').addEventListener('click', () => { S.play('pop'); phase === 'rule' && w.rule?.old ? drill() : noDrill(); }); $('#skip').addEventListener('click', () => phase === 'intro' ? skip() : phase === 'finale' && leave()); for (const id of ['tohome', 'pick']) $('#' + id).addEventListener('click', () => { S.play('pop'); S.hush(); back(); }); $('#refin').addEventListener('click', () => { S.play('pop'); ending(); }); $('#again').addEventListener('click', () => play(st.n - 1, false)); $('#next').addEventListener('click', () => { const n = st.n - 1; S.play('pop'); finish.won || mem.man?.[n] == null ? quiz(n) : onward(n); }); $('#qnext').addEventListener('click', () => { S.play('pop'); rest4.next(); }); $('#qmore').addEventListener('click', () => { S.play('pop'); rest4.read(); }); $('#deepoff').addEventListener('click', () => { S.play('pop'); rest4.read(false); });
$('#drill').addEventListener('click', () => { const n = st.n - 1; (mem.knows ??= [])[n] = false; play(n, false); });
$('#retune').addEventListener('click', () => { mem.ear = null; S.ear = null; save(); play(st.n - 1, false); });
// ---- how loud: on the first page and in the sheet. The neighbour of the page and I are heard with his band, two bars long; the bars in the button show what really comes out of the game
const vols = document.querySelectorAll('.vol'); let ends = 0, held = null;
function loud(v) { S.volume(v); mem.vol = v; if (v) loud.was = v; save(); const c = 'v' + (!v ? 0 : v < 34 ? 1 : v < 67 ? 2 : 3); for (const e of vols) { const q = e.querySelector('input'); q.value = v; q.style.setProperty('--p', v + '%'); } for (const e of document.querySelectorAll('.spk')) { e.classList.remove('v0', 'v1', 'v2', 'v3'); e.classList.add(c); if (e.id !== 'mute') e.setAttribute('aria-label', v ? '소리 끄기' : '소리 켜기'); } }
function sample() {
  if (tour) peek(upNext()); const me = sample.id = {}, first = !S.ctx; ends = performance.now() + 4000; for (const e of vols) e.querySelector('.hearit').classList.add('on');
  Promise.race([Promise.all([S.start(), needs(st)]), new Promise(r => setTimeout(r, 2500))]).then(() => requestAnimationFrame(() => {
    const at0 = phase === 'home'; if (sample.id !== me || (!at0 && !held)) return; S.hush(); const B = 60 / st.bpm, t = S.now() + .15; ends = performance.now() + (8 * B + .5) * 1000; bar(S, t, B, 0, 3, 0, st.id); bar(S, t + 4 * B, B, 2, 4, 0, st.id);
    for (let n = 0; n < 4; n++) { S.play(st.hit[n % st.hit.length], t + 2 * n * B, { g: .95 }); S.play('bonk', t + 2 * n * B, { g: .42 }); S.play(st.snd.tap[n % 3], t + (2 * n + 1) * B, { g: .98 }); }
    if (!at0) return; Q = []; shouts.l = []; w.t = S.seen(); if (first) Object.assign(w, { star: null, rings: [], upT: -9, lowT: -9 }); Object.assign(poster, { o: t, P: 2 * B, k: 0 }); $('#go p').textContent = '안 들리면 휴대폰 볼륨도 올려 주세요';
    for (let n = 0; n < 4; n++) { plan(t + 2 * n * B, () => shouts.add(st.mine[1], 170, 800, { a: -.12, size: 150, life: B * .95, edge: 14 })); plan(t + (2 * n + 1) * B, () => shouts.add(st.make[n % st.make.length], 160, 540, { a: -.08, size: 150, life: B * .95, edge: 14 })); }
    plan(t + 8 * B, () => { Object.assign(poster, { o: w.t - .3, P: 1.25, k: 0 }); shouts.add('잘 들려요?', 378, 1196, { size: 136, a: -.04, life: 2.2, edge: 16 }); }); plan(t + 8 * B + 3, () => peek(st.n - 1)); }));
}
function meter() { const on = performance.now() < ends && (phase === 'home' || held), l = meter.l = on ? Math.max(Math.min(1, (S.loud() * 14) ** .6), (meter.l ?? 0) * .88) : 0; for (const e of vols) { const b = e.querySelector('.hearit'); if (!on) { b.classList.remove('on'); continue; } b.querySelectorAll('i').forEach((q, i) => { q.style.transform = `scaleY(${Math.max(.16, l * [.6, .85, 1, .8, .55][i] * (.75 + chance() * .5)).toFixed(2)})`; }); } if (!on) ends = 0; }
for (const e of vols) { const q = e.querySelector('input'), heard = () => performance.now() < ends - 900 || sample(); q.addEventListener('input', () => { loud(+q.value); if (S.ctx?.state === 'running') heard(); }); q.addEventListener('change', heard); e.querySelector('.hearit').addEventListener('click', sample); e.querySelector('.spk').addEventListener('click', () => { loud(S.vol ? 0 : loud.was ?? 70); if (S.vol) heard(); }); }
loud(mem.vol ?? 70);
// ---- the sheet: the game stands still, and goes on with the round that was broken off
const RUN = ['intro', 'tune', 'rule', 'play', 'end', 'finale'];
function hold() {
  if (held || phase === 'home') return; held = { phase, c: cur, test, hit: w.last?.hit != null }; w.last = null; ends = 0;
  if (RUN.includes(phase)) { Q = []; S.hush(); cur = test = null; phase = 'hold'; Object.assign(w, { rule: null, tale: null, think: null, finger: null, count: null, mute: null, dim: false, jumps: [], rub: null }); shouts.l = []; if (held.phase !== 'end' && held.phase !== 'finale') { up.reset(); low.reset(); } }
  $('#hold').classList.add('on'); $('#goon').focus({ preventScroll: true });
}
const shut = () => { const h = held; held = null; ends &&= 1; sample.id = null; $('#hold').classList.remove('on'); S.hush(); return h; };
function goOn() {
  if (!held) return; const me = held; Promise.race([S.start(), new Promise(r => setTimeout(r, 700))]).then(() => requestAnimationFrame(() => {
    if (held !== me) return; const h = shut(), c = h.c; w.t = S.seen(); if (!RUN.includes(h.phase)) return; phase = h.phase; const t = S.now() + 1.15;
    if (phase === 'intro') return void play(st.n - 1); // the story from its beginning
    if (phase === 'tune') return tune(h.test?.then ?? play.go); if (phase === 'rule') return card(); if (phase === 'end') return total() >= st.pass && !h.hit ? win(t - .8) : finish(total() >= st.pass); if (phase === 'finale') return ending(); if (!c) return play.go();
    if (!c.over) return begin(c.i, t, c.teach); cur = c; c.t0 = t - LONG * c.B; next(c); }));
}
function goHome() { const h = shut(); S.play('pop'); if (h?.phase === 'end') finish(total() >= st.pass); back(); } // a stage that was over counts all the same
$('#mute').addEventListener('click', hold); $('#house').addEventListener('click', () => RUN.includes(phase) ? hold() : goHome()); $('#goon').addEventListener('click', goOn); $('#gohome').addEventListener('click', goHome);
addEventListener('resize', () => { layout(); if (phase === 'home') snug($('#go')); for (const id of ['quiz', 'fin', 'end']) if ($('#' + id).classList.contains('on')) snug($('#' + id)); }); game.addEventListener('scroll', () => { game.scrollTop = game.scrollLeft = 0; }); // nothing here scrolls, whatever gets the focus
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (RUN.includes(phase)) hold(); S.hush(); S.ctx?.suspend?.(); } else S.ctx?.resume?.(); });
function back() { Object.assign(poster, { P: 1.25, k: 0 }); stage(upNext()); reset(); phase = 'home'; w.up = false; w.low = true; tour = mem.open || calm ? null : { k: 0 }; $('#learn').hidden = !mem.open; row($('#map'), true); tag.n = null; peek(upNext()); $('#start').textContent = here()[0]; show('home'); layout(); fit($('#home h1')); fit($('#start')); snug($('#go')); }
await Promise.race([document.fonts.load('60px Cover', '쿵탁윗집'), new Promise(r => setTimeout(r, 2500))]); back(); requestAnimationFrame(frame); window.__up([document.fonts.load('60px Cover', '쿵탁윗집'), document.fonts.load('700 16px Body', '시작 1')]);
window.nb = { S, w, STAGES, total, stars, mem, get up() { return up; }, get low() { return low; }, get st() { return st; }, get cur() { return cur; }, get test() { return test; }, get phase() { return phase; }, get score() { return score; }, down, release, move, draw, play, skip, win, lose, poster, layout, reset, set(p) { phase = p; }, show, lights, begin, tune, finish, stage, back, peek, quiz, rest4, onward, ending, report, fin, strike, hold, goOn, goHome, loud, sample, get held() { return held; } };
