// The six stages of the house. Whoever has paid back is the next one to make noise; the fifth lives above the first, and the sixth is a cat.
// A number in a round is a beat on which to touch; [beat, length] is a long sound to be held; [beat, 'cat'] is a noise that must not be paid back; [beat, length, 'mash'] is a stretch to drum on as fast as one can.
import { C, fill, line, oval, poly, curve, at } from './pen.js';
import { Golfer, Jammer, Skipper, Dragger, Pounder, Low } from './cast.js';
import { Cat, Five } from './cats.js';
import { HELPS } from './guide.js';

const note = (bits, chance, x, y) => bits.add({ kind: 'note', x, y, vx: 60 + chance() * 50, vy: -110, g: -20, life: 1.1, front: true, draw: (b, k) => at(b.x, b.y, Math.sin(b.t * 7) * .25, () => { fill(oval(0, 0, 9, 7, -.35), C.navy); line(poly([[8, -2], [8, -34]], false), 4, C.navy); line(curve([[8, -34], [16, -27], [18, -16]]), 4.4, C.navy); }, Math.min(1, k * 4)) });
// Night. Somebody lies awake (tale.js draws it), has an idea, and a light goes on; three sounds, and the one below is awake too.
// wake: he cannot sleep, idea: what comes to him, two: and off he goes. way: from which floor to which the picture moves (ROWS in tale.js)
const film = o => ({ S, w, bits, shouts, chance, plan, say, buzz, lights, calm, st }, { up, low }, t, go) => {
  const hit = (q, n) => { const T = t + q; S.play(st().snd.tap[n % st().snd.tap.length], T, { g: 1 }); w.jumps.push({ a: T - .32, b: T }); plan(T, () => { up.land(1.1); w.shake = 6; w.rings.push({ t: w.t, up: true, big: 1.05 }); w.dipV += 260; bits.crumbs(378, 702, 6, 420); w.awake = n; shouts.add(o.word, n % 2 ? 176 : 560, 560, { size: o.word.length > 2 ? 84 : 100, a: n % 2 ? -.12 : .12 }); buzz(20); }); };
  const [from, to] = o.way ?? [0, 0], last = from > to, move = from === to ? 0 : 1, open = last ? 1 : move ? 1.5 : o.way ? .8 : 1.6, idea = open + 1.9, L = idea + (last ? 3.5 : 2.4); // L: the light goes on
  w.asleep = true; lights(false, false, -9); S.play('snore', t + .1, { g: .7, r: o.snore ?? 1 }); plan(t - .2, () => say(...(o.first ?? o.wake), false));
  if (o.way) { w.tale = { who: o.who, from, to, a: t + (last ? idea + 2.3 : .3), b: t + (last ? L - .1 : 1.2), open: t + open, idea: t + idea, till: t + (last ? idea + 2.3 : L), calm }; if (move) S.play('whoosh', t + (last ? idea + 2.35 : .35), { g: .7, r: last ? .7 : .8 }); S.play('tok', t + open, { g: .6, r: 1.4 }); S.play('tok', t + open + .13, { g: .45, r: 1.7 }); if (o.first) plan(t + open, () => say(...o.wake, false)); }
  else plan(t + open, () => { up.look('hum'); say(...o.wake, false); });
  [[0, 12], [.09, 16], [.18, 19], [.3, 24]].forEach(([q, m]) => S.play('mar', t + idea + q, { g: .55, r: 2 ** (m / 12) })); S.play('pop', t + idea + .3, { g: .6 }); plan(t + idea, () => { if (!o.way) w.think = { who: o.who, t: w.t }; say(...o.idea, false); }); for (const q of o.ticks ?? [.5, 1]) S.play('tick', t + open + q, { g: .28 });
  if (last) plan(t + idea + 2.3, () => say('옥상으로!', '', false));
  S.play('switch', t + L, { g: .7 }); plan(t + L, () => { w.tale = w.think = null; lights(true, false); up.look(o.face ?? 'hum'); say(...o.two, false); }); if (o.hums) for (const q of [.2, .46, .72]) plan(t + L + q, () => note(bits, chance, 442, 330));
  if (o.hums) [[.2, 57], [.45, 60], [.7, 63]].forEach(([q, m]) => S.play('bsn', t + L + q, { g: .5, r: 2 ** ((m - 45) / 12) * .5, bus: 'music' }));
  if (o.dash) { S.play('patter', t + L + .2, { g: .9, dur: 1.25 }); plan(t + L + .2, () => up.dash(w.t, w.t + 1.25)); }
  const T = L + 1.6; hit(T, 1); plan(t + T, () => say(o.word, '…?')); hit(T + 1.05, 2); hit(T + 1.38, 3); plan(t + T + 1.38, () => say(o.words, '', false));
  plan(t + T + 2.1, () => { w.asleep = false; w.awake = 0; lights(true, true); low.wake(); w.dipV += 380; bits.puff(440, 1150, 6); S.play('whoosh', 0, { g: .7 }); S.play('gasp', S.now() + .05, { g: .9, r: o.gasp ?? 1 }); say(...o.end, true); up.look('smug'); }); plan(t + T + 4.1 + (o.dash ? .7 : 0), go);
};
const down = who => class extends Low { constructor(e) { super(e, who); } };
// Every stage brings one new rule (drill: its card is shown before the stage begins, and it can be tried there) and takes exactly one help away (HELPS in guide.js); see below the list.
// awake: what the winner of this stage finds out in his bed. Without it he really sleeps.
// pass: the points that open the next stage; two, three: for two and three stars; pay: a round counts as paid back from here. hard: how closely the ear listens.
// rate: touches a second that fill a stretch of drumming. mix: how loud the whole stage is set. guests: who comes along, where he stands, in which size, and from which round on. sky: the round from which it bursts over the roof
export const STAGES = [
  { n: 1, id: 'golf', mix: 1.24, name: '골프 아저씨', nick: '아저씨', what: '퍼팅', line: '새벽 2시 쿵쿵대는 윗집, 들은 대로 톡톡톡!', bpm: 120, hard: 1.15, pass: 60, two: 76, three: 90, pay: 58, wall: '#FAB93B', Up: Golfer, Low: down('boy'), mess: '퍼팅 끝!', voice: 1, guests: [],
    awake: ['그런데 잠이 안 온다', '청년은 눈이 말똥말똥'],
    open: film({ hums: true, who: 'golf', way: [1, 1], wake: ['새벽 2시', '윗집 아저씨는 잠이 안 와요'], idea: ['내일 골프 약속!', '설레는데 딱 한 번만 쳐 볼까?'], two: ['살살 치면 괜찮겠지', '아저씨는 아무 생각이 없어요'], word: '쿵!', words: '쿵쿵!', end: ['또 윗집이다', '다 들린다고 톡톡 알려 주자!'] }),
    make: ['쿵'], long: '또르르', mine: ['톡!', '탁!'], rub: '드르륵', hit: ['knock0', 'knock1', 'knock2'], snd: { tap: ['thud0', 'thud1', 'thud2'], hold: 'roll' },
    hint: '하나 다음에 똑같이 눌러요', drill: { text: '듣고 똑같이 톡톡', card: '셋, 둘, 하나 다음에 똑같이 눌러요', notes: [0, 1, 2] }, rounds: [[0, .5, 1, 2], [0, 1, 1.5, 2, 3], [0, .5, 1, 2, 2.5], [0, .5, 1.5, 2, 3], [0, 1, 1.5, 2, 2.5, 3]] },
  { n: 2, id: 'boy', mix: 1.12, name: '신난 청년', nick: '청년', what: '콘서트', line: '새벽 2시 반, 신난 청년의 침대 콘서트', bpm: 126, hard: 1.2, pass: 62, two: 77, three: 90, pay: 60, wall: '#8FCDB4', bed: true, Up: Jammer, Low: down('sis'), mess: '콘서트 끝!', voice: 1.14,
    guests: [{ id: 'golf', x: 606, y: 484, s: .5, from: 2 }],
    awake: ['그런데 잠이 안 온다', '누나도 눈이 말똥말똥'],
    open: film({ face: 'glee', snore: 1.2, gasp: 1.25, who: 'boy', way: [1, 2], first: ['드디어 조용하다', '청년은 다시 누웠어요'], wake: ['그런데 잠이 안 온다', '박자를 맞췄더니 너무 신나요'], idea: ['기타나 한 곡 칠까?', '작게 치면 아무도 모르겠지'], two: ['딱 한 곡만!', '방금까지 당하던 청년이에요'], word: '쿵!', words: '쿵쾅!', end: ['누나가 깼다', '뚫어뻥으로 똑같이 알려 주자!'] }),
    make: ['쿵', '쾅'], long: '지이잉', mine: ['퐁!', '뽁!'], rub: '뽀드득', hit: ['pop0', 'pop1', 'pop2'], snd: { tap: ['bed0', 'bed1', 'bed2'], hold: 'jam', holdG: .62 },
    hint: '고리 없이 박자로 눌러요', drill: { text: '엇박까지 똑같이', tip: '박자가 맞아야 내 소리가 이어져요', notes: [0, 1.5, 2] }, rounds: [[0, 1.5, 2, 3], [0, .5, 1.5, 2.5, 3], [0, 1, 1.5, 2.5, 3], [0, .5, 1.5, 2, 2.5], [0, .5, 1, 1.5, 2.5, 3], [0, .5, 1.5, 2, 2.5, 3]] },
  { n: 3, id: 'sis', mix: 1.03, name: '줄넘기 누나', nick: '누나', what: '줄넘기', line: '새벽 3시, 잠 깬 누나의 단체 줄넘기', bpm: 130, hard: 1.2, pass: 64, two: 78, three: 90, pay: 60, wall: '#BDB3DD', Up: Skipper, Low: down('stu'), mess: '줄넘기 끝!', voice: 1.36,
    guests: [{ id: 'golf', x: 132, y: 606, s: .5, from: 0 }, { id: 'boy', x: 626, y: 610, s: .5, from: 2, flip: true }],
    awake: ['그런데 잠이 안 온다', '학생도 눈이 말똥말똥'],
    open: film({ face: 'glee', snore: 1.1, gasp: 1.15, who: 'sis', way: [2, 3], first: ['이제 좀 자 볼까', '누나는 다시 누웠어요'], wake: ['잠이 다 달아났다', '눈이 말똥말똥해요'], idea: ['줄넘기나 좀 할까?', '몸이 피곤하면 잠이 오겠지'], two: ['딱 백 개만!', '방금까지 못 자던 누나예요'], word: '탁!', words: '탁탁!', end: ['학생이 깼다', '뿅망치로 똑같이 알려 주자!'] }),
    make: ['탁'], long: '휘리릭', mine: ['뿅!', '뿅!'], rub: '뾰로롱', hit: ['squeak0', 'squeak1', 'squeak2'], snd: { tap: ['skip0', 'skip1', 'skip2'], hold: 'whirl', holdG: .7 },
    hint: '노래가 끊겨도 박자는 그대로!', drill: { text: '긴 소리는 꾹 누르기', tip: '소리가 끝날 때 손을 떼요', notes: [[0, 1], 2] }, rounds: [[[0, 1], 1.5, 2, 3], [0, .5, [1, 1], 2.5, 3], [[0, 1], 1.5, 2, [2.5, 1]], [[0, 1.5], 2, 2.5, 3], [0, .5, 1, [1.5, 1], 3], [0, [.5, 1], 2, 2.5, 3]] },
  { n: 4, id: 'stu', mix: 1.1, name: '의자 학생', nick: '학생', what: '의자뺏기', line: '새벽 3시 반, 공부 접은 학생의 의자 뺏기', bpm: 136, hard: 1.25, pass: 64, two: 77, three: 88, pay: 60, wall: '#9CC9DE', Up: Dragger, Low: down('gran'), mess: '의자놀이 끝!', voice: 1.22, 
    guests: [{ id: 'golf', x: 104, y: 610, s: .46, from: 0 }, { id: 'boy', x: 204, y: 574, s: .4, from: 0 }, { id: 'sis', x: 640, y: 606, s: .47, from: 2, flip: true }],
    awake: ['잠이 싹 달아났네', '할머니도 눈이 말똥말똥'],
    open: film({ face: 'hum', hums: true, snore: .9, gasp: .95, who: 'stu', way: [3, 4], first: ['휴, 끝났다', '학생은 다시 누웠어요'], wake: ['이제 와서 잠이 오나', '공부도 손에 안 잡혀요'], idea: ['의자 뺏기나 할까?', '어차피 다들 깨어 있잖아'], two: ['딱 한 판만!', '방금까지 화내던 학생이에요'], word: '덜컹!', words: '덜컹덜컹!', end: ['할머니가 깼다', '파리채로 똑같이 알려 주자!'] }),
    make: ['덜컹', '쿵'], beat: '쿵', long: '드르르륵', mine: ['착!', '찰싹!'], rub: '스스슥', hit: ['swat0', 'swat1', 'swat2'], snd: { tap: ['chair0', 'chair1', 'chair2'], hold: 'drag', holdG: .72 },
    hint: '점이 없으니 귀로 외워요', drill: { text: '쉬었다가 딱 치기', tip: '빈 박자도 속으로 세어요', notes: [0, .5, 3] }, rounds: [[0, .5, 1, 3], [0, .5, 2.5, 3], [[0, 1], 1.5, 3], [0, .5, 1, 1.5, 3], [0, [.5, 1], 2.5, 3], [0, .5, 1, 1.5, 2.5, 3]] },
  { n: 5, id: 'gran', mix: 1.0, name: '마늘 할머니', nick: '할머니', what: '김장', line: '새벽 4시, 할머니까지 나선 옥상 김장', bpm: 142, hard: 1.25, pass: 62, two: 75, three: 88, pay: 60, wall: '#FAB93B', roof: true, nightLamp: true, Up: Pounder, Low: down('golf'), mess: '김장 끝!', voice: 1.08, sky: 4, extra: ['meow', 'hiss'], animal: ['야옹', '고양이는 봐줘야죠!'],
    guests: [{ id: 'boy', x: 108, y: 606, s: .46, from: 0 }, { id: 'sis', x: 646, y: 612, s: .46, from: 0, flip: true }, { id: 'stu', x: 218, y: 574, s: .4, from: 2 }],
    open: film({ face: 'glee', gasp: .9, who: 'gran', way: [4, 0], first: ['아이고, 조용해졌네', '할머니는 다시 누웠어요'], wake: ['잠이 싹 달아났네', '한 번 깨면 다시 못 자요'], idea: ['김장이나 해 볼까?', '깬 김에 마늘부터 빻아야지'], two: ['조금만 빻자', '방금까지 못 자던 할머니예요'], word: '콩!', words: '콩콩!', end: ['아저씨만 자고 있었다', '이 모든 걸 시작한 그 골프 아저씨예요'] }),
    make: ['콩', '콩'], long: '드륵드륵', mine: ['땅!', '따앙!'], rub: '끼기긱', hit: ['putt0', 'putt1', 'putt2'], snd: { tap: ['stone0', 'stone1', 'stone2'], hold: 'grind', holdG: .75 },
    hint: '글자도 없어요. 귀를 믿어요!', drill: { text: '고양이 소리는 빼고 치기', tip: '야옹 자리는 누르지 말고 비워요', notes: [0, [1, 'cat'], 2] },
    rounds: [[0, [1, 'cat'], 2, 3], [0, .5, [1, 'cat'], 2, 3], [0, 1, [1.5, 'cat'], 2, 3], [[0, 1], [1.5, 'cat'], 2, 3], [0, .5, 1, [1.5, 'cat'], 2, 3], [0, [.5, 'cat'], 1, 1.5, 2, 3], [0, .5, [1, 'cat'], 1.5, 2, 3]] },
  { n: 6, id: 'cat', mix: 0.86, name: '새벽 고양이', nick: '고양이', what: '우다다', line: '새벽 5시, 마지막은 고양이의 우다다', bpm: 150, hard: 1.4, pass: 74, two: 84, three: 94, pay: 64, rate: 7.5, wall: '#FAB93B', roof: true, dawn: true, Up: Cat, Low: Five, mess: '우다다 끝!', won: ['귀여우니까 봐준다', '다섯 이웃이 처음으로 같이 웃었어요'], after: ['고양이도 잔다', '골골골'], voice: 1.6, sky: 9, cry: ['mew0', 'mew0', 'mew1', 'mew2'], animal: ['찍', '쥐 소리까지 쳤어요'],
    extra: ['patter', 'mouse', 'hiss', 'scratch', 'splash', 'purr', 'mew0', 'mew1', 'mew2'], guests: [],
    open: film({ face: 'glee', dash: true, gasp: .9, who: 'cat', first: ['새벽 5시', '이제 정말 다들 자려는데'], wake: ['고양이가 들어 보니', '밤새 집집마다 쿵쿵쿵'], idea: ['다들 안 자네?', '나랑 놀자는 건가 봐!'], two: ['우다다다다!', '고양이도 나쁜 뜻은 없어요'], word: '텅!', words: '텅텅!', end: ['이웃 다섯이 뭉쳤다', '처음으로 다 같이 박자를 맞춰요!'] }),
    make: ['텅', '텅'], long: '냐아앙', roll: '우다다', mine: ['탁!', '팡!'], rub: '드르륵', hit: ['pop0', 'knock0', 'squeak0', 'swat0', 'putt0'], snd: { tap: ['tank0', 'tank1', 'tank2'], hold: 'yowl', holdG: .62, roll: 'patter' },
    tint: '#8E86C2', hint: '도움은 다 사라졌어요. 귀만 믿어요!', drill: { text: '우다다는 마구 두드리기', tip: '노란 칸이 다 찰 때까지 빠르게!', notes: [0, 1, [2, 1.9, 'mash']] },
    rounds: [[0, .5, 1, [2, 1.9, 'mash']], [0, .5, 1, 2, 2.5, 3], [[0, 1], 1.5, 2, 2.5, 3], [0, .5, [1, 'mouse'], 1.5, 2, 3], [0, .5, 1.5, 2.5, 3], [0, 1, 1.5, [2, 1.9, 'mash']], [[0, 1], [1.5, 'mouse'], 2, 2.5, 3], [[0, 3.9, 'mash']]] }
];
// One help less with every stage: none is missing in the first, all five in the last. ring, dot, word: the round from which they are gone (99: never); quiet: the rounds in which the music breaks off when it is my turn (not where there is only drumming)
for (const s of STAGES) { const gone = s.gone = HELPS.slice(0, s.n - 1).map(h => h[0]), from = k => gone.includes(k) ? 0 : 99; Object.assign(s, { ring: from('ring'), dot: from('dot'), word: from('word'), needle: from('needle'), quiet: gone.includes('song') ? s.rounds.flatMap((r, i) => r.some(q => typeof q === 'number' || q.length < 3) ? [i] : []) : [] }); }
