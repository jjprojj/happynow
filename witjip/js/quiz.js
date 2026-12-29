// Between two stages: two questions, one for those who live above and one for those below. The rooms show the loud way while it is asked, and the quiet way once it is answered.
// Every stage has two of each kind. First come those that were never asked, then those that went wrong, and only then the ones he knows already (choose()).
// A question that is answered right for the first time is a heart: one failed round of the next stage is let pass. Asked again it is only practice.
// Each fact was looked up in official papers (December 2026); deep.js names them and tells more (home: also where the office is). pic: what comes to help the one below (HELP), with its own words if need be
import { C, TAU, clamp, lerp, fill, line, oval, poly, curve, at, words, pen } from './pen.js';
import { pawprint } from './cat.js';
import { leaf } from './deep.js';
export const QUIZ = [
  { up: [
      { ask: '큰 쿵 소리, 몇 번부터 기준 초과일까?', good: '1시간에 3번', bad: ['1시간에 10번', '하룻밤에 30번'], num: '3번이면 넘은 거예요', tip: '밤에는 52데시벨이 넘는 쿵 소리가 1시간에 3번 나면 기준 초과예요.', src: '공동주택 층간소음 기준' },
      { ask: '밤 기준은 낮보다 얼마나 엄격할까?', good: '5데시벨 더 엄격하다', bad: ['낮과 똑같다', '20데시벨 더 엄격하다'], num: '낮 39, 밤 34데시벨', tip: '1분 평균으로 재요. 밤은 10시에 시작해서 아침 6시에 끝나요.', src: '공동주택 층간소음 기준' }],
    low: [
      { ask: '천장을 몇 달이나 두드린 아랫집, 결과는?', good: '스토킹으로 유죄를 받았다', bad: ['주의만 듣고 끝났다', '윗집도 같이 벌금을 냈다'], num: '한밤중에 몇 달을 쿵쿵', tip: '이웃 여럿이 이사를 갈 만큼 되풀이했어요. 천장 두드리기는 게임에서만!', src: '대법원 2023년 12월 판결', pic: 'guilty' },
      { ask: '항의가 지나쳐 접근 금지, 어기면 얼마?', good: '한 번에 30만 원', bad: ['한 번에 3만 원', '말로만 주의를 받는다'], num: '1~2분마다 수십 번 전화', tip: '문 앞을 서성이고 조롱하는 문자도 보냈어요. 항의는 관리사무소를 통해서 해요.', src: '대법원 2021년 9월 결정', pic: 'bell' }] },
  { up: [
      { ask: '어른 실내 슬리퍼, 밑창은 몇 cm가 좋을까?', good: '3cm쯤 되는 두꺼운 것', bad: ['1cm쯤 되는 얇은 것', '두께는 상관없다'], num: '발소리는 밑창이 받아 줘요', tip: '서울시 층간소음 상담실이 어른 발소리를 줄이려면 신으라고 권하는 두께예요.', src: '서울시 층간소음 상담실' },
      { ask: '밤에 크게 노래하다 신고되면?', good: '벌금 10만 원까지 낼 수 있다', bad: ['층간소음 기준으로 잰다', '집 안이라 괜찮다'], num: '층간소음 말고 경범죄', tip: '노랫소리와 고함은 층간소음 기준에 없어요. 대신 경범죄 처벌법으로 다뤄요.', src: '경범죄 처벌법 제3조' }],
    low: [
      { ask: '아파트에서 도움받는 순서는?', good: '관리사무소 먼저, 이웃사이센터', bad: ['이웃사이센터 먼저, 관리사무소', '경찰서 먼저, 관리사무소'], num: '관리사무소가 첫 단계', tip: '관리사무소가 먼저 중재하고, 그래도 계속되면 대표로 이웃사이센터에 상담을 신청해 줘요.', src: '정책브리핑', home: 1, pic: 'office' },
      { ask: '관리사무소가 할 수 있는 일은?', good: '윗집 안을 확인하고 조사한다', bad: ['윗집에 과태료를 매긴다', '윗집의 전기를 끊는다'], num: '법에 적힌 일이에요', tip: '사실을 확인하고, 소리를 멈추거나 줄이라고 권할 수 있어요.', src: '공동주택관리법 제20조', pic: 'office' }] },
  { up: [
      { ask: '매트를 깔아도 거의 그대로인 소리는?', good: '높은 데서 뛰어내리는 소리', bad: ['드르륵 의자 끄는 소리', '뒤꿈치로 쿵쿵 걷는 소리'], num: '겨우 1~2데시벨 감소', tip: '큰 충격은 매트로도 못 막아요. 침대에서 뛰어내리는 것만큼은 말려야 해요.', src: '한국소비자원 매트 시험, 2025년' },
      { ask: '대각선 아랫집이 시끄럽다고 해요', good: '대각선 집도 층간소음이다', bad: ['바로 아랫집만 층간소음이다', '옆집까지만 층간소음이다'], num: '옆집, 대각선 집까지', tip: '법은 벽 너머 옆집과 대각선 집에 들리는 소리도 층간소음으로 봐요.', src: '공동주택관리법 제20조' }],
    low: [
      { ask: '이웃사이센터는 소리를 얼마나 잴까?', good: '길게는 24시간 이어서', bad: ['찾아온 자리에서 5분만', '한 달 동안 매일 밤'], num: '재는 데 돈은 안 들어요', tip: '전화 상담과 방문 상담을 받고도 계속되면 신청해요. 1시간 이상 이어서 재요.', src: '생활법령정보', home: 1, pic: 'center' },
      { ask: '이웃사이센터가 상담해 주지 않는 소리는?', good: '세탁기 돌아가는 소리', bad: ['쿵쿵 걷는 발소리', '크게 틀어 둔 TV 소리'], num: '기계 소리는 빠져요', tip: '에어컨과 냉장고, 싸우는 소리, 집 고치는 소리도 상담 대상이 아니에요.', src: '정책브리핑', home: 1, pic: 'center' }] },
  { up: [
      { ask: '새 아파트는 바닥 소리를 언제 검사할까?', good: '다 짓고 입주하기 전에', bad: ['짓기 전에 설계도로만', '살다가 민원이 생기면'], num: '결과를 꼭 알려 줘야 해요', tip: '2022년 8월 4일부터 새로 짓겠다고 신청한 아파트가 대상이에요. 이사 전에 결과를 물어봐요.', src: '주택법 제41조의2' },
      { ask: '계속 바닥을 쿵쿵 친 윗집, 재판 결과는?', good: '한 사람에 250만 원씩 배상', bad: ['벌금 3만 원으로 끝', '참고 살라는 판결'], num: '네 식구에게 모두 1,000만 원', tip: '경찰이 아랫집에 와 있는 동안에도 2~3초마다 쿵 소리가 5분 넘게 났어요.', src: '서울북부지법 2023년 5월 판결' }],
    low: [
      { ask: '법원이 배상액을 정할 때 본 것은?', good: '시달린 기간과 소리 종류', bad: ['항의하러 찾아간 횟수', '집값이 떨어진 정도'], num: '적어 두면 근거가 돼요', tip: '소리의 크기, 줄이려고 애썼는지도 함께 봤어요. 날짜와 시각을 그때그때 적어요.', src: '서울북부지법 2023년 5월 판결', pic: 'diary' },
      { ask: '층간소음 위원회가 꼭 있는 아파트는?', good: '700세대 이상인 아파트', bad: ['100세대 이상인 아파트', '3,000세대 이상인 아파트'], num: '700세대부터 의무', tip: '관리사무소가 나서도 계속되면 이 위원회에 조정을 신청해요.', src: '공동주택관리법 시행령', pic: 'office', say: ['딩동! 위원회예요', '양쪽 이야기를 들어 볼게요'] }] },
  { up: [
      { ask: '층간소음 기준에 들어가지 않는 소리는?', good: '화장실 물 내리는 소리', bad: ['콩콩 마늘 찧는 소리', '밤늦게 켠 TV 소리'], num: '물소리는 빠져요', tip: '욕실과 화장실에서 물을 쓰고 내리는 소리는 기준에 없어요. 그래도 밤에는 살살!', src: '공동주택 층간소음 기준' },
      { ask: '추석이 지나면 층간소음 상담은?', good: '33%쯤 늘어난다', bad: ['평소와 똑같다', '절반으로 줄어든다'], num: '하루 111건에서 148건으로', tip: '식구가 모이는 날은 더 조심해요. 손님이 오기 전에 이웃에게 미리 말해 둬요.', src: '기후에너지환경부 2026년 9월 발표' }],
    low: [
      { ask: '윗집은 조용하다는데 계속 쿵쿵, 왜?', good: '다른 집 소리일 수 있다', bad: ['윗집이 숨기는 게 틀림없다', '내가 잘못 들은 것이다'], num: '쿵 소리는 벽을 타요', tip: '옆집이나 대각선 집에서 난 소리가 벽을 타고 우리 집까지 오기도 해요.', src: '국토교통부, LH 가이드북', pic: 'house' },
      { ask: '소음 측정은 누가 신청할까?', good: '소리를 듣는 집', bad: ['소리를 내는 집', '아파트 관리사무소'], num: '듣는 집에서 재요', tip: '방문 상담을 받은 뒤에도 계속될 때, 소리를 듣는 집이 신청해요.', src: '정책브리핑', home: 1, pic: 'center' }] },
  { up: [
      { ask: '새벽에 뛰는 고양이, 밥은 언제 많이 줄까?', good: '밤에 실컷 놀아 준 다음', bad: ['새벽에 깨서 울 때마다', '아침에 일어나자마자'], num: '놀이 먼저, 그다음 밥', tip: '하루 중 가장 많은 밥을 자기 전에 주면 밤에 덜 뛰어요.', src: '샌프란시스코 동물보호협회 안내' },
      { ask: '관리사무소가 멈춰 달라고 하면 윗집은?', good: '협조해야 한다고 법에 있다', bad: ['듣지 않아도 상관없다', '바로 벌금을 내야 한다'], num: '윗집의 의무예요', tip: '바로 벌금은 아니에요. 하지만 재판까지 가면 소리를 줄이려고 했는지도 봐요.', src: '공동주택관리법 제20조' }],
    low: [
      { ask: '강아지 짖는 소리, 이웃사이센터에 물으면?', good: '상담 대상이 아니다', bad: ['찾아와서 소리를 재 준다', '주인에게 벌금을 매긴다'], num: '동물 소리는 예외', tip: '관리사무소에 먼저 알려요. 서울에는 이웃분쟁조정센터도 있어요.', src: '정책브리핑', home: 1, pic: 'note' },
      { ask: '관리사무소가 나서도 계속된다면?', good: '분쟁조정위원회에 신청한다', bad: ['구청이 이사를 시켜 준다', '더는 할 수 있는 일이 없다'], num: '재판 전에 가는 곳', tip: '전문가가 양쪽 말을 듣고 합의안을 만들어 줘요. 중앙위원회 신청비는 1만 원이에요.', src: '생활법령정보', home: 1, pic: 'office', say: ['조정위원회예요', '같이 풀어 봅시다'] }] }
];
// Which question is next? book: { '0u1': [how often asked, 1 if it was ever answered right] }
export function choose(book, n, side) { const l = QUIZ[n][side], key = i => n + side[0] + i, of = i => book[key(i)] ?? [0, 0], i = l.map((_, i) => i).sort((a, b) => (of(a)[0] > 0) - (of(b)[0] > 0) || of(a)[1] - of(b)[1] || of(a)[0] - of(b)[0] || a - b)[0]; return { ...l[i], key: key(i), known: !!of(i)[1] }; }
// ---- what comes to help the one below
const card = (x, y, a, w, h, f, c = C.page) => at(x, y, a, () => { const s = new Path2D(); s.roundRect(-w / 2 + 7, -h / 2 + 9, w, h, 16); fill(s, 'rgba(18,41,62,.35)'); const p = new Path2D(); p.roundRect(-w / 2, -h / 2, w, h, 16); fill(p, c); line(p, 4); f(); });
const HELP = {
  guilty: () => at(386, 930, -.14, () => { for (const [r, l] of [[134, 13], [112, 5]]) line(oval(0, 0, r), l, C.coral); const b = new Path2D(); b.rect(-152, -44, 304, 88); fill(b, C.page); line(b, 6, C.coral); words('유죄!', 0, 5, 92, C.coral); }),
  office: (t, q) => { const [a, b] = q.say ?? ['딩동! 관리사무소예요', '조금만 조용히 부탁드려요']; at(674, 300, 0, () => { const p = new Path2D(); p.roundRect(-20, -34, 40, 68, 7); fill(p, C.page); line(p, 2.8); for (const y of [-20, -12, -4]) line(poly([[-9, y], [9, y]], false), 2.4); fill(oval(0, 17, 7), t % .5 < .25 ? C.coral : C.yellow); line(oval(0, 17, 7), 2.2); }, .8, 1); const p = curve([[96, 60, 1], [600, 60, 1], [600, 168, 1], [636, 214, 1], [560, 172, 1], [96, 172, 1]], true); fill(p, C.page); line(p, 4); words(a, 348, 94, 40, C.coral, {}); words(b, 348, 142, 34, C.navy, { font: 'Body' }); },
  center: t => card(300, 930, -.1 + Math.sin(t * 40) * .012, 232, 330, () => { const s = new Path2D(); s.roundRect(-98, -132, 196, 236, 8); fill(s, C.navy); words('이웃사이센터', 0, -92, 30, C.page, { font: 'Body' }); words('1661', 0, -36, 70, C.yellow); words('2642', 0, 28, 70, C.yellow); fill(oval(0, 78, 17), '#66B08F'); line(oval(0, 78, 17), 3); fill(oval(0, 134, 11), C.navy); }),
  diary: () => card(290, 930, -.08, 300, 300, () => { for (let i = 0; i < 7; i++) { line(poly([[-118 + i * 39, -164], [-118 + i * 39, -136]], false), 7, C.navy); } words('소음 일지', 0, -96, 46, C.coral); [['2일', '02:10', '쿵쿵'], ['5일', '01:40', '드르륵'], ['9일', '03:25', '덜컹']].forEach((r, i) => { const y = -36 + i * 52; line(poly([[-126, y + 24], [126, y + 24]], false), 2, C.peach); r.forEach((q, j) => words(q, [-90, -6, 84][j], y, 31, C.navy, { font: 'Body' })); }); }),
  // the bell of the door above, struck through
  bell: () => card(296, 930, -.07, 250, 300, () => { const p = new Path2D(); p.roundRect(-58, -118, 116, 178, 16); fill(p, C.peach); line(p, 4.4); for (const y of [-92, -78, -64]) line(poly([[-28, y], [28, y]], false), 4.4); fill(oval(0, 2, 34), C.page); line(oval(0, 2, 34), 4.4); fill(oval(0, 2, 20), C.yellow); line(oval(0, 2, 20), 3.6); for (const [w, c] of [[24, C.page], [14, C.coral]]) { line(oval(0, -28, 104), w, c); line(poly([[-73, -101], [73, 45]], false), w, c); } words('접근 금지', 0, 112, 48, C.coral); }),
  // the sound can come from more than one flat: mine is the one in the middle below
  house: t => card(296, 926, -.05, 320, 330, () => { words('어느 집일까?', 0, -124, 44, C.coral); const k = Math.floor(t * 1.8) % 4, H = [[0, 0], [2, 0], [1, 1], [1, 3]]; for (let y = 0; y < 4; y++) for (let x = 0; x < 3; x++) { const p = new Path2D(), X = (x - 1) * 88, Y = -64 + y * 54, me = x === 1 && y === 2, on = H[k][0] === x && H[k][1] === y; p.roundRect(X - 38, Y - 21, 76, 42, 7); fill(p, me ? C.coral : on ? C.yellow : C.skin); line(p, 3.4); words(me ? '우리 집' : on ? '쿵?' : '', X, Y + 2, me ? 23 : 30, me ? C.page : C.navy, { font: me ? 'Body' : 'Cover' }); } }),
  note: () => card(296, 926, -.07, 300, 312, () => { fill(oval(0, -138, 10), C.coral); line(oval(0, -138, 10), 3); words('집사 알림', 0, -88, 54, C.coral); ['새벽 우다다', '정말 죄송해요', '자기 전에 꼭', '놀아 줄게요'].forEach((q, i) => words(q, -8, -30 + i * 43, 33, C.navy, { font: 'Body' })); pawprint(106, 92, 34, C.coral, .3); })
};
export const heart = (x, y, r, c = C.coral, a = 0) => at(x, y, a, () => { const p = curve([[0, r * .95, 1], [-r * .62, r * .3], [-r, -r * .28], [-r * .55, -r * .82], [0, -r * .36, 1], [r * .55, -r * .82], [r, -r * .28], [r * .62, r * .3]], true); fill(p, c); line(p, Math.max(2, r * .12)); });

export class Break {
  constructor(g) { this.g = g; this.el = document.querySelector('#quiz'); this.id = 0; }
  // n: the stage that was just played, book: what was asked before, hearts: how many he has already. tell(question, right) is called after each answer, done() when both are answered
  open(n, { book, tell, done }) {
    const { S, plan } = this.g; Object.assign(this, { n, book, tell, done }); this.k = 0; this.help = null; this.id++; this.ask(0, S.now() + .45); this.el.classList.add('on'); plan(S.now() + .1, () => S.play('whoosh', 0, { g: .5 }));
  }
  // '상세 더보기': a page over everything, with the whole story and the official papers
  read(on = true) { const p = document.querySelector('#deep'); if (on && !this.el.classList.contains('told')) return; if (!on && !this.reading) return; this.reading = on; if (on) { p.classList.add('on'); leaf(p.querySelector('.leaf'), this.q); p.querySelector('.leaf').focus({ preventScroll: true }); } else { p.classList.remove('on'); this.$('#qmore').focus({ preventScroll: true }); } }
  close() { this.read(false); this.id++; this.el.classList.remove('on'); this.help = null; const u = this.g.up(); u.soft = u.day = this.g.w.gone = false; }
  $(s) { return this.el.querySelector(s); }
  ask(k, t) {
    const { w, lights } = this.g, up = this.g.up(), low = this.g.low(), q = this.q = choose(this.book, this.n, k ? 'low' : 'up'), l = [q.good, ...q.bad].map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]); this.k = k; this.id++; this.help = null; this.picked = this.hold = w.gone = false;
    up.still(false); up.look('glee'); up.crowd.upto(9); w.asleep = !k; w.awake = 0; w.jumps = []; if (k) { low.reset(); low.go('aim', 'mad'); lights(true, true); } else lights(true, false); this.soft = false; this.loop(t, this.id);
    this.el.classList.remove('told'); this.$('.tag').textContent = k ? '아랫집이라면' : '윗집이라면'; this.$('.tag').className = 'tag' + (k ? ' lo' : ''); this.$('h3').textContent = q.ask; this.g.fit(this.$('h3')); this.$('p').textContent = ''; this.$('b').textContent = ''; this.$('small').textContent = '';
    this.el.querySelectorAll('.opt').forEach((b, i) => { b.textContent = l[i]; b.className = 'opt'; b.disabled = false; b.onclick = () => this.pick(b, l[i] === q.good); }); this.g.snug(this.el);
  }
  // the neighbour goes on with his noise, bar after bar, until someone knows better
  loop(t, id) {
    const { S, w, plan, st, chance } = this.g, B = .6; [0, 1, 1.5].forEach((q, i) => { const T = t + q * B; plan(T - .3, () => { if (id !== this.id || this.hold || this.reading) return; w.jumps.push({ a: T - .28, b: T }); if (!this.soft) S.play(st().snd.tap[i], T, { g: .55 }); else S.play('tok', T, { g: .16, r: .7 }); }); plan(T, () => id === this.id && !this.hold && !this.reading && this.step(i)); }); plan(t + 3.4 * B, () => id === this.id && this.loop(t + 4 * B, id));
  }
  step(i) {
    const { w, shouts, bits, st } = this.g, up = this.g.up(), low = this.g.low(); up.land(this.soft ? .5 : .9); const x = i % 2 ? 176 : 566;
    if (this.soft) { w.noise = Math.max(w.noise, .13); shouts.add({ 3: '쭉', 6: '골골' }[st().n] ?? '폭', x, 566, { size: 54, c: C.navy, ec: C.page, a: i % 2 ? -.12 : .12 }); return; }
    w.noise = Math.max(w.noise, .34 + st().n * .14); w.shake = 4; w.rings.push({ t: w.t, up: true, big: 1 }); w.dipV += 200; bits.crumbs(378, 702, 3, 420); shouts.add(st().make[i % st().make.length], x, 560, { size: 84, a: i % 2 ? -.12 : .12 }); if (w.asleep) w.awake = 1 + (i % 2); else low.shudder(1);
  }
  pick(b, ok) {
    if (this.picked) return; this.picked = true; const { S, w, plan, buzz, lights } = this.g, q = this.q, id = this.id, k = this.k, t = S.now(); this.el.querySelectorAll('.opt').forEach(o => { o.disabled = true; o.classList.add(o.textContent === q.good ? 'good' : 'bad'); }); const news = this.tell(q, ok), last = this.n + 1 >= QUIZ.length; // news: 'heart', 'full' or nothing
    if (ok) for (const [d, r] of [[0, 1], [.09, 1.26], [.18, 1.5], [.30, 2]]) S.play('mar', t + d, { g: .8, r }); else { S.play('bonk', t, { g: .7, r: .6 }); b.classList.add('shake'); } buzz(ok ? [12, 40, 12] : 60);
    plan(t + (ok ? .55 : 1), () => { if (id !== this.id) return; this.el.classList.add('told'); this.$('.tag').textContent = !ok ? '땡! 정답은' : q.known ? '정답! 전에 맞힌 문제' : last ? '정답!' : news === 'heart' ? '정답! 봐주기 ♥ 하나' : '정답! ♥는 이미 가득'; this.$('.tag').className = 'tag ' + (ok ? 'yes' : 'no'); this.$('h3').textContent = q.good; this.g.fit(this.$('h3')); this.$('b').textContent = q.num; this.g.fit(this.$('b')); this.$('p').textContent = q.tip; this.$('small').textContent = '출처: ' + q.src + (q.home ? ' · 홈페이지는 상세 더보기에' : ''); const go = this.$('#qnext'); go.textContent = k ? (last ? '그날 아침' : '다음 스테이지로') : '다음'; this.g.fit(go); this.g.snug(this.el); this.g.mark(k, ok, news === 'heart' && !last); });
    const calm = () => { if (id !== this.id) return; this.hold = false; this.soft = true; this.help = null; w.jumps = []; w.asleep = true; w.awake = 0; S.play('snore', 0, { g: .35 }); if (k) { this.hold = true; w.gone = true; lights(false, false); S.play('switch', 0, { g: .6 }); } else { this.g.up().still(true, true); lights(true, false); } }; // above: he goes on, but quietly. Below: both sleep
    this.hold = true; w.jumps = []; if (!k) plan(t + .6, () => { S.play('pop', 0, { g: .7 }); calm(); }); else plan(t + .6, () => { if (id !== this.id) return; this.help = w.t; const ring = q.pic === 'office'; S.play(ring ? 'tick' : 'conk', 0, { g: .6 }); if (ring) S.play('tick', S.now() + .3, { g: .6, r: .8 }); this.g.up().look(this.n > 3 ? 'smug' : 'oh'); this.g.low().go('rest', this.n > 3 ? 'joy' : 'listen'); w.shake = 6; plan(w.t + 2.6, calm); });
  }
  next() { if (!this.k) return this.ask(1, this.g.S.now() + .5); const f = this.done; this.close(); f(); }
  draw(t) { if (this.help == null) return; const k = clamp((t - this.help) / .16, 0, 1), s = lerp(1.5, 1, k); at(378, 672, 0, () => { const g = pen(); g.translate(-378, -672); g.globalAlpha = k; HELP[this.q.pic](t, this.q); g.globalAlpha = 1; }, s); }
}
