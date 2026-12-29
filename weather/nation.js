// Two short things besides the cover: three lines about the days to come, and the whole country in the clothes of the day.
import { SKIES, feelsLike, clock, deg, view, sumOf, kindOf } from './core.js?v=35c38659';
const ga = w => w + ((w.charCodeAt(w.length - 1) - 44032) % 28 > 0 ? '이' : '가'), word = h => clock(h % 24 || 23).split(' ')[0], num = h => (h % 24 ? clock(h).split(' ')[1] : '12시'), many = ['', '하루', '이틀', '사흘', '나흘'];

// ---- three lines: how the cold or the heat moves, what falls and when, the one thing to mind. Only numbers of the forecast, put into words by rule.
export function brief(S) {
  const D = S.map((v, d) => v?.lohi && { d, v, lo: v.lohi[0], hi: v.lohi[1], am: feelsLike(v.hourOf(8) ?? v.go), pm: v.hot, n: v.label }).filter(Boolean); if (D.length < 2) return []; const out = [];
  // 1. the greatest step from one day to the next: of the mornings, on hot days of the middays. If those hardly move, of the other of the two
  const kinds = [{ w: '아침', of: q => q.am, least: 4 }, { w: '낮', of: q => q.pm, least: 5 }]; if (Math.max(...D.map(q => q.pm)) >= 28) kinds.reverse();
  for (const m of kinds) { let i = 0; for (let k = 0; k < D.length - 1; k++) if (Math.abs(m.of(D[k + 1]) - m.of(D[k])) > Math.abs(m.of(D[i + 1]) - m.of(D[i]))) i = k;
    const b = D[i + 1], y = Math.round(m.of(b)) + 0, gap = m.of(b) - m.of(D[i]), g = Math.round(Math.abs(gap)), noon = m.w === '낮'; if (g < m.least) continue;
    const turn = q => (gap < 0 ? m.of(q) - y : y - m.of(q)) >= 4, after = D.slice(i + 2).find(q => turn(q) && (gap > 0 || m.of(q) > -6)) ?? D.slice(i + 2).find(turn), how = gap < 0 ? (noon && y >= 28 ? '덜 더워요' : g >= 8 ? '뚝 떨어져요' : noon ? (y >= 20 ? '내려가 시원해져요' : y >= 10 ? '내려가 선선해져요' : '더 추워요') : y < 5 ? '더 추워요' : y < 12 ? '더 쌀쌀해요' : y < 20 ? '내려가 선선해져요' : '내려가 시원해져요') : noon ? (y >= 28 ? '더 더워요' : y >= 20 ? '올라 따뜻해져요' : y >= 5 ? '올라 포근해져요' : '덜 추워요') : y < 0 ? '덜 추워요' : y < 12 ? '올라 포근해져요' : y < 20 ? '올라 따뜻해져요' : '올라 더워져요';
    out.push({ i: gap < 0 ? 'down' : 'up', b: `${b.n} ${m.w} 체감 ${y}°`, t: `${D[i].d ? '전날' : '오늘'}보다 ${g}° ${how}.` + (after ? ` ${after.n}${gap > 0 ? '엔 다시 내려가요' : noon && m.of(after) >= 28 ? '엔 다시 더워져요' : !noon && y < 8 ? (m.of(after) > -6 ? '엔 풀려요' : '엔 덜 추워요') : '엔 다시 올라요'}.` : '') }); break; }
  if (!out.length) { const r = f => { const a = Math.round(Math.min(...D.map(f))) + 0, b = Math.round(Math.max(...D.map(f))) + 0; return a === b ? `${a}°` : `${a}°~${b}°`; }; out.push({ i: 'same', b: `${D.at(-1).n}까지 비슷해요`, t: `체감은 아침 ${r(q => q.am)}, 낮 ${r(q => q.pm)}예요.` }); }
  // 2. rain and snow, one spell after the other. Midnight belongs to the night before it
  const hrs = []; S.forEach((v, d) => { if (v) for (let h = d ? 0 : v.hour; h < 24; h++) { const q = v.hourOf(h); if (q) hrs.push({ d, h, k: q[3], T: q[0], w: q[2], p: q[4] ?? 0, f: feelsLike(q), q }); } });
  const spells = []; hrs.forEach((q, n) => { if (q.k < 4) return; const last = spells.at(-1); if (last && n - last.to <= 3) { last.to = n; last.k.push(q.k); } else spells.push({ from: n, to: n, k: [q.k] }); });
  const kind = s => { const k = kindOf(s.k); return k === 6 ? '비나 눈' : SKIES[k]; }, day = q => S[q.d].label, real = spells.filter(s => s.k.length > 1), much = (s, wet) => { const i = wet === '눈' ? 6 : 5, n = wet === '비나 눈' ? null : sumOf(hrs.slice(s.from, s.to + 1).map(o => o.q).filter(q => q[3] > 3), i); return n >= 1 ? ' ' + Math.round(n) + (i === 6 ? 'cm' : 'mm') : ''; }, eve = q => (q.h === 0 && q.d ? { d: q.d - 1, h: 24 } : q);
  if (real.length) { const [s, more] = real, wet = kind(s), here = s.from === 0, A = eve(hrs[s.from]), Z = hrs[s.to + 1] && eve(hrs[s.to + 1]); let t = here ? '' : `${num(A.h)}쯤 시작해서 `;
    t += Z ? `${Z.d === A.d ? '' : day(Z) + ' '}${!here && Z.d === A.d && word(Z.h) === word(A.h) ? '' : word(Z.h) + ' '}${num(Z.h)}쯤 그쳐요.` : `${D.at(-1).d === A.d && !here ? '' : D.at(-1).n + ' '}밤까지 이어져요.`;
    if (more) { const M = eve(hrs[more.from]), its = kind(more); t += M.d === Z.d ? ` ${word(M.h) === word(Z.h) ? num(M.h) + '쯤' : word(M.h) + '에'} ${its === wet ? '또' : ga(its)} 와요.` : ` ${day(M)}${its !== wet ? (M.d === 1 ? '은' : '엔') : M.d === 1 ? '도' : '에도'} ${its} 소식이 있어요.`; }
    out.push({ i: wet === '눈' ? 'snow' : 'rain', b: here ? `지금 ${wet}${much(s, wet).replace(' ', ', 앞으로 ')}` : `${day(A)} ${word(A.h)}에 ${wet}${much(s, wet)}`, t }); }
  else if (spells.length) { const A = eve(hrs[spells[0].from]), wet = kind(spells[0]); out.push({ i: wet === '눈' ? 'snow' : 'rain', b: spells[0].from ? `${day(A)} ${word(A.h)}에 잠깐 ${wet}` : `지금 잠깐 ${wet}`, t: spells[0].from ? `${num(A.h)}쯤 한 시간 정도 와요.` : '한 시간쯤 뒤에 그쳐요.' }); }
  else { const p = hrs.reduce((m, q) => (q.p > m.p ? q : m)); out.push({ i: 'dry', b: '비나 눈 소식 없어요', t: p.p >= 30 ? `확률이 가장 높은 때가 ${day(p)} ${word(p.h)}, ${p.p}%예요.` : `${D.at(-1).n}까지 우산은 안 챙겨도 돼요.` }); }
  // 3. the one thing to mind, the gravest first
  const best = f => hrs.reduce((m, q) => (f(q) > f(m) ? q : m)), gale = best(q => q.w), chill = best(q => -q.f), heat = best(q => q.f), coldest = D.reduce((m, q) => (q.lo < m.lo ? q : m)), slip = real.find(s => hrs[s.from].T < 4 && hrs.slice(s.to, s.to + 12).some(q => q.T <= -2)), wide = D.reduce((m, q) => (q.hi - q.lo > m.hi - m.lo ? q : m)), bad = S.find(v => v?.dust > 2);
  if (heat.f >= 33) out.push({ i: 'mind', b: `${day(heat)} 한낮 체감 ${deg(heat.f)}`, t: '낮 12시부터 5시까지는 그늘에서 쉬어 가세요.' });
  else if (gale.w >= 9) out.push({ i: 'wind', b: `${day(gale)} 바람 조심`, t: `초속 ${Math.round(gale.w)}m로 불어요. ${chill.f <= -10 ? `체감은 ${deg(chill.f)}까지 내려가요.` : '간판이나 화분을 살펴보세요.'}` });
  else if (coldest.lo <= -10) out.push({ i: 'mind', b: '수도관 얼지 않게', t: `기온이 ${deg(coldest.lo)}까지 내려가요. 밤엔 물을 조금 틀어 두세요.` });
  else if (slip) out.push({ i: 'mind', b: `${day(eve(hrs[slip.to]))} 빙판길 조심`, t: `${ga(kind(slip))} 온 뒤 영하로 내려가요. 천천히 걸으세요.` });
  else if (bad) out.push({ i: 'mind', b: `${bad.label} 미세먼지 ${bad.dust > 3 ? '매우 ' : ''}나쁨`, t: '나갈 때 마스크를 챙기세요.' });
  else if (wide.hi - wide.lo >= 12) out.push({ i: 'mind', b: `${wide.n} 일교차 ${wide.hi - wide.lo}°`, t: '낮에 벗을 수 있게 겹쳐 입으세요.' });
  else if (D.every(q => q.v.k > 3 || q.v.big)) out.push({ i: 'rain', b: '우산은 늘 챙기세요', t: `${D.at(-1).n}까지 날마다 날이 궂어요.` });
  else { const nice = D.filter(q => q.v.k < 4 && !q.v.big).map(q => ({ q, s: (q.v.k === 1 ? 3 : q.v.k === 2 ? 2 : 0) - Math.abs(q.hi - 20) / 4 })).sort((x, y) => y.s - x.s)[0].q; out.push({ i: 'mind', b: `${nice.hi < 10 ? '볼일' : '나들이'}은 ${nice.n}`.replace('나들이은', '나들이는'), t: `${SKIES[nice.v.k]}, 낮 체감 ${deg(nice.pm)}. ${many[D.length]} 중에 제일 좋아요.` }); }
  return out;
}

// ---- the country: a person in each city, dressed for the day on show
// name, forecast cell x and y, a nudge so that nobody stands on another, the side of the label (l, r, or b for below)
export const CITIES = [['서울', 60, 127, 0, 0, 'l'], ['춘천', 73, 134, -1.5, 2, 'r'], ['강릉', 92, 131, 6, .5, 'r'], ['울릉', 113, 127, 5, -8, 'b'], ['안동', 91, 106, -1.5, 1, 'r'], ['대전', 67, 100, 1, 2.5, 'l'], ['포항', 102, 94, 1.5, 0, 'r'], ['대구', 89, 90, -.5, -1, 'l'], ['전주', 63, 89, 0, 0, 'l'], ['부산', 98, 76, 1, -1, 'r'], ['광주', 58, 74, 5, 0, 'r'], ['목포', 50, 67, -2, -3, 'l'], ['제주', 52, 45, 1, 0, 'r']];
export const LAND = 'M55.1 2.6L54.2 2.5L52.5 3.2L51.4 4.1L50.2 5.6L48.4 6.6L47.0 6.6L45.6 6.4L37.1 6.5L35.3 7.9L29.9 10.6L26.9 14.9L25.4 16.2L22.9 17.5L19.9 17.6L18.1 18.5L17.4 19.3L16.5 22.6L16.9 23.4L18.7 25.2L19.1 26.1L19.1 27.4L18.4 28.8L15.8 30.8L15.6 31.8L16.1 32.5L17.4 33.3L18.3 34.1L18.9 35.5L18.9 36.5L18.4 37.8L15.9 40.5L15.5 41.6L15.9 42.5L17.8 44.7L19.3 48.6L20.9 50.7L21.9 52.9L22.4 54.8L23.5 57.0L23.4 60.1L23.6 61.4L23.1 63.3L21.9 64.4L20.4 65.2L18.4 65.4L17.7 65.9L17.7 67.1L19.6 68.9L20.2 70.3L20.1 71.9L19.5 73.1L18.5 74.0L17.5 74.4L15.5 74.4L14.6 75.0L14.4 75.9L14.5 80.0L13.1 82.9L11.4 85.3L11.4 86.4L11.6 87.1L14.2 90.0L14.8 91.2L14.7 93.1L13.6 95.1L13.6 95.8L14.2 96.4L15.3 96.2L17.3 94.1L18.3 93.8L19.5 93.8L20.5 94.1L21.6 95.1L22.1 96.2L22.4 97.6L23.1 98.5L29.8 98.5L32.6 96.8L33.7 93.8L34.7 92.6L35.6 92.1L37.1 91.9L39.7 92.5L42.6 91.1L45.8 91.4L46.6 90.6L46.9 89.2L47.4 88.1L48.5 87.1L49.5 86.8L51.7 86.9L54.1 88.4L54.9 88.4L57.1 86.2L58.6 85.7L60.3 85.6L61.4 85.1L63.4 83.1L63.9 81.0L65.1 79.4L66.5 78.8L68.6 78.6L69.8 77.9L71.4 76.2L72.1 73.9L73.8 70.4L75.5 67.9L75.7 66.9L75.7 63.3L76.6 60.7L76.7 56.9L77.5 54.5L77.1 53.6L75.4 52.8L74.4 51.9L73.7 50.3L73.8 47.9L74.6 45.3L74.7 40.1L73.8 37.1L73.6 33.3L72.5 31.0L70.9 28.9L70.3 25.7L68.3 22.7L66.6 20.9L63.3 15.7L59.2 11.3L58.3 7.5L56.4 3.9ZM31.4 105.1L30.6 104.4L28.0 104.3L25.9 103.5L21.6 104.4L19.2 105.4L16.1 107.5L15.6 108.0L15.6 108.9L17.5 111.9L18.2 112.5L19.4 112.7L23.8 112.6L27.4 111.4L29.2 110.3L31.5 106.9L31.6 105.7ZM88.2 27.6L87.7 27.6L87.0 28.1L86.1 29.9L86.2 31.1L86.9 31.6L88.1 31.6L88.9 31.0L89.1 30.5L89.1 28.5L88.9 28.0Z';
export function nation(all, now, d) {
  return CITIES.map(([n, x, y, dx, dy, side]) => { const j = all[n], v = j && view({ ...j, name: n }, j.t0 * 1000, now, d); return v && { n, side, x: x - 30 + .5 + dx, y: 150 - y + .5 - dy, v }; }).filter(Boolean);
}
// In the voice of the magazine: who wears what, the funniest first
export function groups(list) {
  const m = new Map(); for (const c of list) { const t = c.v.title; if (!m.has(t)) m.set(t, []); m.get(t).push(c); }
  const rank = ['동태각', '이불각', '눈사람각', '날아갈각', '파전각', '우산각', '롱패딩각', '패딩각', '코트각', '니트각', '셔츠각', '반팔각', '반차각', '양파각', '물뿌릴각', '녹을각'];
  return [...m].sort((a, b) => rank.indexOf(a[0]) - rank.indexOf(b[0]));
}

// The whole country in one line
export function line(l) {
  const n = q => q.map(c => c.n).join(', '), all = (rest, w, whole = '전국이 ' + w) => (rest.length === 0 ? whole : rest.length <= 2 ? `${n(rest)}만 빼고 다 ${w}` : ''), ice = l.filter(c => c.f < 0), hot = l.filter(c => c.f >= 30), wet = l.filter(c => c.v.k > 3), s = [...l].sort((a, b) => a.f - b.f), [lo, hi] = [s[0], s.at(-1)], falls = wet.every(c => c.v.k === 5) ? '눈이 와요' : wet.some(c => c.v.k > 4 && c.v.k < 7) ? '비나 눈이 와요' : '비가 와요', few = q => q.length > 0 && q.length <= 2;
  return (ice.length && all(l.filter(c => c.f >= 0), '영하예요')) || (hot.length && all(l.filter(c => c.f < 30), '30°를 넘어요')) || (wet.length && all(l.filter(c => c.v.k <= 3), falls, '전국에 ' + falls)) || (few(wet) && `${n(wet)}에만 ${falls}`) || (few(ice) && `${n(ice)}만 영하예요`) || (lo.f === hi.f ? `전국이 ${deg(lo.f)}예요` : `${lo.n} ${deg(lo.f)}부터 ${hi.n} ${deg(hi.f)}까지`);
}
