// Sound and time. The clock of the game is the clock of the sound card, less the time that a sound takes to the ear.
const FIRST = ['thud0', 'thud1', 'thud2', 'knock0', 'knock1', 'knock2', 'bonk', 'tok', 'tick', 'roll', 'rub', 'boing0', 'boing1', 'boing2', 'yelp0', 'yelp1', 'yelp2', 'yelp3', 'switch', 'pop', 'bass', 'pizz', 'pizzhi', 'snap', 'shake', 'kick', 'hat', 'clap', 'bsn', 'mar', 'stabA', 'stabE', 'crumb', 'gasp', 'snore'];
const LATER = ['haha', 'plaster', 'crack', 'whoosh', 'wobble', 'slideup', 'slidedn', 'crash', 'conk', 'roll2', 'win', 'lose', 'charge', 'smash'];
const TRIM = { squeak0: .64, squeak1: .67, squeak2: .78, pop0: .74, pop1: .72, pop2: .73, putt0: .8, putt1: .82, putt2: .88, mouse: .8, mew2: .75, win: .8, bed0: .93 }; // sounds that stuck out: none is to be much louder than the others
const HAND = .012, SHOW = .030; // seconds: a usual hand against the beat that it hears, and from the page to the eye
export class Sound {
  constructor() { this.raw = {}; this.b = {}; this.vol = 70; this.mix = 1; this.off = null; this.ear = null; this.hand = HAND; this.lag = null; this.live = new Set(); this.fetching = this.fetchAll(); }
  async fetchAll() { await this.need(FIRST); await this.need(LATER); }
  need(l) { this.asked ??= new Map(); return Promise.all(l.map(n => { if (!this.asked.has(n)) this.asked.set(n, fetch('snd/' + n + '.wav').then(r => r.ok ? r.arrayBuffer() : null).catch(() => null).then(a => { if (!a) return void this.asked.delete(n); this.raw[n] = a; if (this.ctx) return this.decode(n); })); return this.asked.get(n); })); } // a stage asks for its own sounds when it comes near
  decode(n) { const a = this.raw[n]; if (!a || this.b[n]) return Promise.resolve(); delete this.raw[n]; return new Promise(r => this.ctx.decodeAudioData(a, b => { this.b[n] = b; r(); }, () => r())); }
  // to be called from a tap
  start() {
    if (this.ctx) return Promise.resolve(this.ctx.resume?.()).catch(() => {});
    const A = window.AudioContext ?? window.webkitAudioContext; if (!A) return Promise.resolve();
    try { this.ctx = new A({ latencyHint: 'interactive' }); } catch { return Promise.resolve(); }
    const c = this.ctx, awake = this.awake = Promise.resolve(c.resume?.()).catch(() => {}); this.main = c.createGain(); const lim = c.createDynamicsCompressor(); lim.threshold.value = -9; lim.knee.value = 8; lim.ratio.value = 6; lim.attack.value = .002; lim.release.value = .12; this.main.connect(lim); this.main.gain.value = this.level();
    const half = c.createGain(), soft = c.createWaveShaper(); half.gain.value = .5; soft.curve = Float32Array.from({ length: 4097 }, (_, i) => { const x = i / 1024 - 2, a = Math.abs(x); return a < .8 ? x : Math.sign(x) * (.8 + .18 * Math.tanh((a - .8) / .18)); }); lim.connect(half); half.connect(soft); soft.connect(c.destination); this.probe = c.createAnalyser(); this.probe.fftSize = 512; soft.connect(this.probe); // the very peaks are rounded, never cut
    this.music = c.createGain(); this.music.gain.value = .8; this.music.connect(this.main); this.fx = c.createGain(); this.fx.connect(this.main);
    const b = c.createBufferSource(); b.buffer = c.createBuffer(1, 1, 22050); b.connect(c.destination); b.start(); // wakes the sound on some phones
    return Promise.all([awake, ...Object.keys(this.raw).map(n => this.decode(n))]);
  }
  level() { return .39 * this.mix * (this.vol / 70) ** 1.4; } // mix: the stages lie near each other, so that what is set on the first page holds for all
  volume(v) { this.vol = v; if (this.ctx) this.main.gain.setTargetAtTime(this.level(), this.ctx.currentTime, .02); }
  loud() { if (!this.probe) return 0; const l = this.wave ??= new Float32Array(512); this.probe.getFloatTimeDomainData(l); let q = 0; for (const v of l) q += v * v; return Math.sqrt(q / 512); } // how loud it is just now
  // ---- Time. The card is ahead of the ear by `out` (its buffers, the way to the speaker): what the phone says of itself, or what the ear test found.
  // My own hand is a third clock: `hand` is how far my touches usually lie from the beat that I hear. It is learned in play and only ever used to judge.
  // The pictures hang on the ear alone. (Once they followed the hand too: whoever went by the picture then ran after a target that ran away.)
  card(p = performance.now() / 1000) { // the time on the card at the moment p of the page. It is read in steps, so the furthest reading of the last half second counts
    if (this.fake != null) return this.fake; const q = performance.now() / 1000;
    if (!this.ctx || this.ctx.state !== 'running') { this.off = null; this.last = (this.last ?? 0) + Math.min(.1, q - (this.lp ?? q)); this.lp = q; return this.last; }
    const d = this.ctx.currentTime - q; if (this.off == null) { this.off = this.hi = this.hi0 = d; this.ht = q; } if (q - this.ht > .3) { this.hi0 = this.hi; this.hi = d; this.ht = q; } this.hi = Math.max(this.hi, d);
    const m = Math.max(this.hi, this.hi0); this.off = Math.abs(m - this.off) > .06 ? m : this.off + (m - this.off) * .12; this.lp = q; return this.last = p + this.off;
  }
  now() { return this.card(); }
  listen() { // once in every picture: how far is the ear behind
    const c = this.ctx; if (!c || c.state !== 'running' || this.fake != null) return; const ok = (v, m) => (v > 0 && v < m ? v : 0); let l = ok(c.baseLatency, .3) + ok(c.outputLatency, .6);
    try { const s = c.getOutputTimestamp?.(); if (s && s.contextTime > .1 && s.performanceTime > 0) { const q = s.performanceTime / 1000 + this.off - s.contextTime; if (q > .003 && q < .6) l = Math.max(l, q); } } catch { /* it cannot tell */ }
    l ||= .045; this.lag = this.lag == null ? l : this.lag + (l - this.lag) * (Math.abs(l - this.lag) > .08 ? .02 : .05);
  }
  get out() { return this.fake != null ? 0 : this.ear ?? this.lag ?? .045; } // card to ear
  seen() { return this.card() - this.out + (this.fake != null ? 0 : SHOW); } // the time that the picture shows: it reaches the eye when the sound reaches the ear
  touch(ms) { const n = performance.now(), p = ms > 0 && Math.abs(n - ms) < 1500 ? ms : n; return this.card(p / 1000) - this.out - (this.fake != null ? 0 : this.hand); } // the time of a touch, by the clock of the event itself
  now2touch(t) { return t - (this.fake != null ? 0 : SHOW + this.hand + .05); } // which touches have surely arrived when the picture shows t
  tested(rest) { this.ear = Math.max(0, Math.min(.5, this.out + this.hand + rest - HAND)); this.hand = HAND; } // the ear test found this rest
  learn(rest) { this.hand = Math.max(-.32, Math.min(.32, this.hand + Math.max(-.12, Math.min(.12, rest * .7)))); }
  play(n, at = 0, { g = 1, r = 1, bus = 'fx', dur = 0, loop = false } = {}) {
    if (!this.ctx || !this.b[n]) return null; const c = this.ctx, s = c.createBufferSource(), v = c.createGain(), u = c.createGain(), t = Math.max(at || 0, c.currentTime + .001);
    g *= TRIM[n] ?? 1; s.buffer = this.b[n]; s.playbackRate.value = r; s.loop = loop; v.gain.value = g; s.connect(v); v.connect(u); u.connect(this[bus]); s.start(t); if (dur) { v.gain.setValueAtTime(g, t + Math.max(0, dur - .05)); v.gain.linearRampToValueAtTime(0, t + dur); s.stop(t + dur + .02); }
    const h = { at: t, stop: (f = .05) => { try { u.gain.cancelScheduledValues(c.currentTime); u.gain.setTargetAtTime(0, c.currentTime, f / 3); s.stop(c.currentTime + f * 2); } catch { /* it had ended */ } }, level: (k, f = .012) => { u.gain.cancelScheduledValues(c.currentTime); u.gain.setTargetAtTime(k, c.currentTime, f); } }; this.live.add(h); s.onended = () => this.live.delete(h); return h;
  }
  hush() { for (const h of this.live) h.stop(.08); this.live.clear(); this.cut(); }
  cut(a, b) { // the band is silent from a to b. With nothing said: it plays again
    if (!this.ctx) return; const v = this.music.gain, n = this.ctx.currentTime; v.cancelScheduledValues(0); if (a == null) return void v.setTargetAtTime(.8, n, .02); a = Math.max(n + .002, a); v.setValueAtTime(.8, a); v.linearRampToValueAtTime(0, a + .03); v.setValueAtTime(0, Math.max(a + .04, b)); v.linearRampToValueAtTime(.8, Math.max(a + .04, b) + .02);
  }
}
// ---- The band plays in bars of four: he makes noise, I count in, I answer, both feel it. The chords lead home on the last bar.
// Each neighbour has a band of his own, but the pulse is the same for all: a soft tick on every beat, a snap on two and four, and three rising notes to count me in.
const up = (m, base) => 2 ** ((m - base) / 12);
const CH = { A: [45, [57, 60, 64], 'stabA', 1], D: [38, [62, 65, 69], 'stabA', up(62, 57)], E: [40, [56, 59, 64], 'stabE', 1], F: [41, [57, 60, 65], 'stabA', up(53, 57)], G: [43, [55, 59, 62], 'stabE', up(59, 56)], C: [48, [55, 60, 64], 'stabA', 1] };
export const BAND = { golf: [], boy: ['gtr', 'gtrl'], sis: ['ohat', 'syn'], stu: ['chip', 'chipl'], gran: ['jd', 'jk', 'gaya'], cat: ['reed', 'tuba'] };
const ROAD = { golf: 'ADEA', boy: 'AGEA', sis: 'AFEA', stu: 'ADGC', gran: 'AAEA', cat: 'CGGC' };
export function bar(S, t0, B, k, lv, r = 0, id = 'golf') { // k: 0 he, 1 count, 2 me, 3 rest. lv: how many of them play, 0 to 7
  const p = (n, q, g, v = 1, o) => S.play(n, t0 + q * B, { g, r: v, bus: 'music', ...o }), [root, c, st, sr] = CH[ROAD[id][k]], alt = r % 2, each = (l, f) => l.forEach(f);
  for (let q = 0; q < 4; q++) p('shake', q, .62); for (const q of [1, 3]) p('snap', q, .6); if (lv > 0) for (let q = 0; q < 4; q++) p('shake', q + .5, .3);
  if (k === 1) { each([[1, 69], [2, 72], [3, 76]], ([q, m]) => { p('mar', q, .9, up(m, 69)); p('clap', q, .34); }); if (lv > 2 && id !== 'gran') for (const q of [3.5, 3.75]) p('hat', q, .5); }
  if (k === 2) for (const q of [1, 3]) p('clap', q, lv > 3 ? .5 : .3);
  if (id === 'boy') { // rock: he chugs on eighths
    p('kick', 0, .62); p('kick', 2, .62); if (lv > 3) p('kick', 2.5, .4); if (k === 1) { p('gtrl', 0, .5, up(root, 45)); each([38, 40, 41, 43], (m, q) => q && p('bass', q, .4, up(m, 45))); return; }
    for (let q = 0; q < 8; q++) p('gtr', q / 2, k === 2 ? .20 : q % 2 ? .24 : .34, up(root, 45)); if (k === 3 || lv > 4) p('gtrl', k === 3 ? 0 : 3, .34, up(root + (k === 3 ? 0 : 5), 45)); p('bass', 0, .5, up(root, 45)); p('bass', 2, .44, up(root, 45)); if (lv > 3) for (const q of [.5, 1.5, 2.5, 3.5]) p('hat', q, .45); return; }
  if (id === 'sis') { // disco: a kick on every beat, the bass jumps octaves
    for (let q = 0; q < 4; q++) { p('kick', q, k === 2 ? .46 : .6); p('ohat', q + .5, lv > 2 ? .6 : .42); } if (k === 1) { each([45, 45, 47, 40], (m, q) => p('syn', q, .34, up(m, 45))); return; }
    for (let q = 0; q < 8; q++) p('syn', q / 2, q % 2 ? .24 : .34, up(root + (q % 2 ? 12 : 0), 45)); if (lv > 2) for (const q of [1.5, 3.5]) p(st, q, .22, sr); if (lv > 4 && k !== 2) each([0, 1, 2, 1], (i, q) => p('pizzhi', q + .5, .2, up(c[i] + 12, 69))); return; }
  if (id === 'stu') { // what runs in his headphones: an old game
    p('kick', 0, .5); p('kick', 2, .5); if (k === 1) { each([36, 38, 40, 43], (m, q) => p('chipl', q, .4, up(m + 12, 57))); return; }
    p('chipl', 0, .5, up(root + (root > 44 ? 0 : 12), 57)); p('chipl', 1.5, .34, up(root + (root > 44 ? 0 : 12), 57)); p('chipl', 2, .46, up(root + (root > 44 ? 0 : 12), 57)); const l = k === 2 ? [0, 2, 1, 2] : [0, 1, 2, 1, 2, 1, 0, 2]; each(l, (i, q) => p('chip', q * 4 / l.length, k === 2 ? .2 : .34, up(c[i] + 12, 69))); if (lv > 3 && k !== 2) each(alt ? [76, 74, 72] : [72, 74, 76], (m, q) => p('chip', q + .75, .26, up(m, 69))); if (lv > 3) for (const q of [.5, 1.5, 2.5, 3.5]) p('hat', q, .4); return; }
  if (id === 'gran') { // a janggu, and a zither in five notes
    each(k === 1 ? [[0, 'jd'], [1, 'jk'], [2, 'jk'], [3, 'jk'], [3.5, 'jk']] : [[0, 'jd'], [1, 'jk'], [1.5, 'jk'], [2, 'jd'], [3, 'jk'], [3.5, 'jk']], ([q, n]) => p(n, q, n === 'jd' ? .62 : k === 2 ? .4 : .56)); if (k === 1) { p('gaya', 0, .5, up(45, 57)); return; }
    p('gaya', 0, .46, up(root, 57)); if (k === 2) { p('gaya', 2, .3, up(root + 12, 57)); return; } each((alt ? [[0, 69], [1, 67], [1.5, 64], [2, 62], [3, 64]] : [[0, 57], [.5, 60], [1, 62], [2, 64], [2.5, 67], [3, 69]]).slice(k === 3 ? 0 : 0, lv > 1 ? 9 : 4), ([q, m]) => p('gaya', q, k ? .42 : .3, up(m, 57))); return; }
  if (id === 'cat') { // a can-can (Offenbach, 1858): the tuba on the beat, the chord behind it, and a reed that runs away with the tune as soon as nobody has to listen
    if (k === 1) { each([43, 45, 47, 48], (m, q) => p('tuba', q, .52, up(m, 41))); p('kick', 0, .5); return; }
    for (let q = 0; q < 4; q++) { p('tuba', q, k === 2 ? .40 : .52, up(q % 2 ? (root > 45 ? 43 : 38) : root, 41)); if (k !== 2 || lv > 1) for (const m of c) p('pizz', q + .5, k === 2 ? .12 : .17, up(m, 57)); }
    p('kick', 0, .52); p('kick', 2, .52); if (lv > 2) for (const q of [.5, 1.5, 2.5, 3.5]) p('hat', q, .42); if (k === 3) each(alt ? [[0, 74, 1], [1, 74, 1], [2, 74], [2.5, 77], [3, 76], [3.5, 74]] : [[0, 72], [.5, 84], [1, 83], [1.5, 81], [2, 79], [2.5, 77], [3, 76], [3.5, 74]], ([q, m, l]) => p('reed', q, .40, up(m, 72), { dur: (l ?? .5) * B * .86 })); return; }
  // the sneaking one of the first stage
  p('bass', 0, .52, up(root, 45)); if (k !== 1) { p('bass', 2, .44, up(k === 2 ? 44 : root === 45 ? 40 : root + 7, 45)); if (lv > 1) p('bass', 1.5, .2, up(root + 12, 45)); }
  else each([38, 40, 41, 42], (m, q) => q && p('bass', q, .42, up(m, 45))); // it walks up while I count
  if (k !== 1) for (const q of [1, 3]) for (const m of c) p('pizz', q, lv > 0 ? .2 : .13, up(m, 57));
  if (lv > 2) { p('kick', 0, .5); p('kick', 2, .5); } if (lv > 3 && k !== 1) for (const q of [.5, 1.5, 2.5, 3.5]) p('hat', q, .42);
  if (lv > 2 && k !== 1) each([0, 1, 2, 1, 2, 1, 0, 1], (i, q) => p('pizzhi', q / 2, .15, up(c[i] + 12, 69)));
  if (lv > 4 && (k === 0 || k === 3)) for (const [q, m] of alt ? [[0, 57], [1, 60], [1.5, 59], [2, 57], [3, 52]] : [[0, 45], [.5, 52], [1, 57], [2, 56], [2.5, 57]]) p('bsn', q, .26, up(m, 45));
  if (lv > 5 && k !== 1) { p(st, 1, .22, sr); p(st, 3, .22, sr); }
}
