import { brief, nation, groups, line, LAND } from './nation.js?v=35c38659';
// One place, one day on show. Everything on the page is drawn from these two.
import { farOf, HOUR, DAY, OUT, HOME, SKIES, TITLES, WEAR, COVERS, PLAIN, SPECIAL, SAMPLES, KINDS, sumOf, dayOf, startOf, feelsLike, isDark, clock, deg, view } from './core.js?v=35c38659';
const API = 'https://app.1030life.com/wx/api.php'; // our own server. It keeps what the weather office gives
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const phone = window.Nalssi, toss = !!phone?.toss; // what lies around this page, if anything: the Android app, or Toss (toss/entry.js), which has a few functions of the same name
const read = k => { try { return JSON.parse(localStorage.getItem(k) ?? 'null'); } catch { return null; } }, write = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { /* a private window */ } };
const saved = read('nalssi-demo') ?? {}, keep = o => { write('nalssi-demo', Object.assign(saved, o)); phone?.keep?.(JSON.stringify(saved)); }; // padding-gak: how the page was called until December 2026
saved.places = (saved.places ?? []).filter(p => p?.n && p.x && p.y); // the districts someone chose: {n: 역삼1동, a: 서울 강남구, x, y}. The first is on show
const now = () => { const wish = new URLSearchParams(location.search).get('at') ?? window.at; return wish ? Date.parse(wish) : Date.now(); }, hourNow = () => new Date(now() + 9 * HOUR).getUTCHours();
const PIC = '?v=2b94a869'; // web.sh writes the version of the pictures here, so that a repaired picture replaces the old one in every browser
const NEAR = [0, 1, 2, 3, 4], WEEK = 7; // the days that are known hour by hour, each with a cover of its own; the days of the strip
let place = saved.places[0] ?? null, city = null, to = 0, day = hourNow() >= 21 ? 1 : 0, V = null, S = null; // from 21:00 on tomorrow's cover lies on top

// ---- the weather of a district: first what the phone still has, then what the server gives
const key = p => 'wx-' + p.x + '-' + p.y, usable = j => !!j && now() - j.at * 1000 < DAY / 2 && !!view({ ...j, name: '' }, j.t0 * 1000, now(), 0), kept = p => { const j = read(key(p)); return usable(j) ? j : null; };
async function load(p, push) { // push: somebody pressed. The server then asks the weather office again, even when its value of right now is only a minute old
  const r = await fetch(`${API}?x=${p.x}&y=${p.y}${push ? '&now=1' : ''}`, { cache: 'no-store', signal: AbortSignal.timeout?.(15000) }); if (!r.ok) throw new Error('weather ' + r.status);
  const j = await r.json(); if (!Array.isArray(j.v)) throw new Error('weather: no hours'); write(key(p), j); try { phone?.data?.(p.x, p.y, JSON.stringify(j)); } catch { /* the widget loads its own */ } return j;
}
// of the stations near by the one in the own district, or else the nearest
const airOf = (p, air) => { const q = air?.near?.find(s => s[1] && p.a.split(' ').includes(s[1])); return q ? { ...air, st: q[0], at: q[2], v: [q[3], q[4]], g: [q[5], q[6]] } : air; };
const cityOf = (p, j) => ({ ...j, name: p.n, air: airOf(p, j.air) });

// ---- the small drawings of the sky
const P = { low: 'M5 17.4C3.3 17.4 2 16.1 2 14.4C2 12.9 3.1 11.6 4.6 11.4C5.3 9.6 7 8.4 9 8.4C11.4 8.4 13.3 10.1 13.7 12.4C14.9 12.7 15.8 13.7 15.8 14.9C15.8 16.3 14.7 17.4 13.3 17.4Z', mid: 'M5.6 15.6C3.7 15.6 2.2 14.1 2.2 12.2C2.2 10.5 3.5 9 5.2 8.8C6 6.4 7.9 4.6 10.2 4.6C12.9 4.6 15.1 6.8 15.5 9.6C16.9 9.9 17.8 11.2 17.8 12.6C17.8 14.3 16.6 15.6 15 15.6Z', high: 'M5.6 12.4C3.7 12.4 2.2 10.9 2.2 9C2.2 7.3 3.5 5.8 5.2 5.6C6 3.6 7.9 2.2 10.2 2.2C12.9 2.2 15.1 4.2 15.5 6.8C16.9 7.1 17.8 8.2 17.8 9.6C17.8 11.2 16.6 12.4 15 12.4Z', behind: 'M9.4 6.8C9.9 5.2 11.4 4.2 13 4.2C15.1 4.2 16.8 5.9 16.8 8C16.8 9.1 16.3 10.1 15.6 10.8C15.3 10.7 15.1 10.6 14.9 10.6C14 8.4 11.9 6.9 9.4 6.8Z', beams: 'M13 1V2.2M17.9 3.1L17.1 3.9M20 8H18.8M8.1 3.1L8.9 3.9', moon: 'M10.4 6.9C10.5 4.6 11.9 2.7 13.9 2C13.5 4.9 15.6 7.6 18.6 7.7C18.1 9.3 16.9 10.5 15.4 11C15.2 10.9 15.1 10.8 14.9 10.7C14.1 8.7 12.4 7.3 10.4 6.9Z', full: 'M11.6 2.6A7.6 7.6 0 1 0 17.6 12.9A6.3 6.3 0 0 1 11.6 2.6Z' };
const rays = [...Array(8).keys()].map(i => { const a = i * Math.PI / 4, c = Math.cos(a), s = Math.sin(a), q = r => (10 + r * c).toFixed(2) + ' ' + (10 + r * s).toFixed(2); return `M${q(6.6)}L${q(8.6)}`; }).join('');
const fill = (d, c) => `<path d="${d}" fill="var(--${c})"/>`, rule = (d, c, w) => `<path d="${d}" fill="none" stroke="var(--${c})" stroke-width="${w}" stroke-linecap="round"/>`;
const isNight = h => isDark(h % 24, V?.day.month ?? 1), icon = (k, night) => `<svg class="i" viewBox="0 0 20 20" role="img" aria-label="${SKIES[k]}">${k === 1 ? (night ? fill(P.full, 'sun') : `<circle cx="10" cy="10" r="4.5" fill="var(--sun)"/>` + rule(rays, 'sun', 1.6)) : k === 2 ? fill(P.low, 'cloud') + fill(night ? P.moon : P.behind, 'sun') + (night ? '' : rule(P.beams, 'sun', 1.25)) : k === 3 ? fill(P.mid, 'cloud') : fill(P.high, 'cloud') + (k === 5 ? rule('M6 15.2v.01M10 15.2v.01M14 15.2v.01M8 17.9v.01M12 17.9v.01', 'cloud', 2) : k === 6 ? rule('M6.4 14.6l-1 3.2M14.4 14.6l-1 3.2', 'drop', 1.6) + rule('M10 16.4v.01', 'cloud', 2.2) : rule('M6.4 14.6l-1 3.2M10.4 14.6l-1 3.2M14.4 14.6l-1 3.2', 'drop', 1.6))}</svg>`;

// ---- the cover: the street, the title, and before it what stands in front (the head, the umbrella). A funny title is a picture that plays along.
// The numbers are told apart everywhere by a name plate: the air (기온) plain, the feeling (체감) in the colour of the cold or the heat, and on a day of rain, snow or wind that one, largest of all.
const hue = f => (f < 10 ? 'f1' : f < 20 ? 'f2' : f < 28 ? 'f3' : 'f4'), AIRS = '<i class="tag">기온</i>', FEELS = f => `<i class="tag f ${hue(f)}">체감</i>`, words = n => (n < 0 ? `영하 ${-n}도` : `${n + 0}도`);
const airAt = v => (v.heat && v.lohi ? v.lohi[1] : v.T), atHour = v => (v.heat ? '한낮' : v.d ? '아침 8시' : ''); // the air at the hour that the feeling is of
const AI = toss ? '<small class="ai">AI 그림</small>' : ''; // a rule of Toss: a picture made by an AI says so
const WET = { snow: 1, white: 1, snowman: 1, rain: 0, rain2: 0, rain3: 0, pajeon: 0 };
function cover(v) {
  const e = document.createElement('div'), t = TITLES[v.name], [, w, size, top] = COVERS[v.name], b = main(v); e.className = 'cover' + (w ? ' w' : ''); e.style.setProperty('--sh', COVERS[v.name].at(-1));
  const title = size === 'p' ? `<h1 class="hide">${t}</h1><div class="t"><img class="fx-${v.name}" src="covers/${v.name}_t.webp${PIC}" alt="" decoding="async"></div>` : `<h1 style="font-size:${size}vw;font-size:${size}cqw;top:${top}vw;top:${top}cqw" aria-label="${t}">${[...t].map((c, n) => `<span style="--n:${n}" aria-hidden="true">${c}</span>`).join('')}</h1>`;
  e.innerHTML = `<img src="covers/${v.name}.jpg${PIC}" alt="" decoding="async">${title}<img class="f" src="covers/${v.name}.webp${PIC}" alt="" decoding="async"><canvas></canvas><div class="shade"></div><div class="fact new"><b>${icon(v.k, v.night)}${SKIES[v.k]}${atHour(v) && v.label ? `<small>${atHour(v)} 기준</small>` : ''}</b>${b.kind ? `<div class="two both">${AIRS}<span>${words(airAt(v))}</span>${FEELS(feel(v).f)}<span class="${hue(feel(v).f)}">${words(feel(v).f)}</span></div>` : `<div class="two">${AIRS}<span>${words(airAt(v))}</span></div>`}<div class="two"><i class="tag ${b.cls}">${b.tag}</i>${figure(b)}</div><p>${v.more}</p></div>${AI}`;
  e.classList.toggle('drips', ['ice', 'hot', 'rain'].includes(b.look));
  const kind = WET[v.name] ?? (v.k > 3 ? +(v.k === 5) : null); if (kind !== null) weather(e.querySelector('canvas'), kind, e);
  return e;
}
// snow or rain over the picture, only while it is in sight
function weather(c, snow, e) {
  if (still) return;
  const g = c.getContext('2d'), n = snow ? 70 : 90, R = Math.random, a = [...Array(n)].map(() => ({ x: R(), y: R(), z: .35 + R() * .65, s: R() * 6.3 })); let t = 0, seen = true;
  new IntersectionObserver(q => { seen = q[0].isIntersecting; }).observe(e);
  const step = now => { if (!e.isConnected) return; requestAnimationFrame(step); const dt = Math.min(.05, (now - t) / 1000); t = now; if (!seen || document.hidden) return; const r = Math.min(2, devicePixelRatio), W = c.clientWidth, H = c.clientHeight; if (c.width !== Math.round(W * r)) { c.width = Math.round(W * r); c.height = Math.round(H * r); } g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, W, H);
    for (const p of a) if (snow) { p.y += dt * (.05 + .09 * p.z); p.s += dt; p.x += dt * .012 * Math.sin(p.s); if (p.y > 1.02) { p.y = -.02; p.x = R(); } g.globalAlpha = .35 + .5 * p.z; g.fillStyle = '#fff'; g.beginPath(); g.arc(p.x * W, p.y * H, 1 + 2.4 * p.z * p.z, 0, 7); g.fill(); } else { p.y += dt * (1.1 + .9 * p.z); p.x -= dt * .06; if (p.y > 1.05) { p.y = -.08; p.x = R() * 1.1; } g.globalAlpha = .16 + .22 * p.z; g.strokeStyle = '#fff'; g.lineWidth = .8 + .7 * p.z; g.beginPath(); g.moveTo(p.x * W, p.y * H); g.lineTo(p.x * W - 2.5 * p.z, p.y * H + 22 * p.z); g.stroke(); } g.globalAlpha = 1; };
  requestAnimationFrame(q => { t = q; step(q); });
}
const stage = $('#stage'); let page = null;
function show(way, quiet) {
  const next = cover(V), prev = page; next.dataset.n = [V.name, next.className].join(); // the same picture with other numbers: only the words are changed, nothing flickers
  if (prev && quiet && !way && prev.isConnected && prev.dataset.n === next.dataset.n) { const f = next.querySelector('.fact'), was = prev.querySelector('.fact'); if (f.innerHTML !== was.innerHTML) { f.classList.add('pop'); was.replaceWith(f); } return; }
  page = next; $('#bar').className = COVERS[V.name][1] ? 'w' : '';
  if (!prev || still || !way) { stage.prepend(next); prev?.remove(); if (!still && !quiet) next.classList.add('drop'); return; }
  $$('.cover').filter(e => e !== prev).forEach(e => e.remove());
  if (way > 0) { prev.before(next); prev.className += ' turn'; prev.addEventListener('animationend', q => q.animationName === 'turn' && prev.remove()); } // the old page turns away
  else { prev.after(next); next.className += ' back'; next.addEventListener('animationend', q => { if (q.animationName === 'turn') { next.classList.remove('back'); prev.remove(); } }); } // the page before comes back
}
addEventListener('scroll', () => { if (!still) stage.style.setProperty('--sink', Math.min(60, Math.max(0, scrollY) * .13).toFixed(1) + 'px'); }, { passive: true });

// ---- the words below
const DUST = ['', '좋음', '보통', '나쁨', '매우 나쁨'];
const josa = (w, a, b) => w + ((w.charCodeAt(w.length - 1) - 44032) % 28 ? a : b);
function forecast(v) {
  const from = v.d ? 6 : v.hour, hs = v.d ? [6, 9, 12, 15, 18, 21, 24] : [v.hour, ...[...Array(12).keys()].map(i => (Math.floor(v.hour / 3) + 1 + i) * 3)].slice(0, 7), cells = hs.map(h => ({ h, q: v.next(h) })).filter(c => c.q);
  const pop = Math.max(...[...Array(24).keys()].filter(h => h >= from).map(h => v.hourOf(h)?.[4] ?? 0)), some = (n, unit) => (n < 1 ? '조금' : Math.round(n) + unit), damp = ['습도', v.hourOf(v.d ? OUT : v.hour)[1] + '%'], both = v.lohi && (v.d || v.hour < 18);
  const falls = v.cm >= 1 && v.big?.kind !== 'rain' ? ['눈의 양', some(v.cm, 'cm')] : v.mm !== null ? ['비의 양', some(v.mm, 'mm')] : v.cm !== null ? ['눈의 양', some(v.cm, 'cm')] : damp;
  $('#where').textContent = `${place.a} ${city.name}, ${v.date}`.trim();
  $('#basic').innerHTML = [both ? ['최저 기온', deg(v.lohi[0])] : ['기온', deg(v.T)], both ? ['최고 기온', deg(v.lohi[1])] : ['체감', deg(v.f)], ['바람', `초속 ${Math.round(v.blow)}m`], ['비·눈 확률', pop + '%'], falls, v.dust ? ['미세먼지', DUST[v.dust]] : damp].map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('');
  // what falls from one column to the next
  const name = h => (h % 24 === 0 ? '밤 12시' : (h % 24) + '시'), wet = cells.some(c => c.q[4] >= 30), row = (cls, head, f) => `<span class="n">${head}</span>` + cells.map((c, i) => `<span class="${cls}">${f(c, i)}</span>`).join('') + '<span></span>'.repeat(7 - cells.length);
  const fell = (i, of) => { const l = []; for (let h = cells[i].h; h < (cells[i + 1]?.h ?? cells[i].h + 3); h++) { const q = v.next(h); if (q && of(q[3])) l.push(q); } return l; }, rains = cells.map((c, i) => sumOf(fell(i, k => k > 3 && k !== 5), 5)), snows = cells.map((c, i) => sumOf(fell(i, k => k === 5 || k === 6), 6)), much = (l, unit) => (c, i) => (l[i] === null ? '' : some(l[i], unit));
  $('#hours').innerHTML = row('h', '', c => (!v.d && c.h === v.hour ? '지금' : c.h % 24 === 0 ? '0시' : name(c.h))) + row('s', '', c => icon(c.q[3], isNight(c.h % 24))) + row('t', '기온', c => deg(c.q[0])) + row('f', '체감', c => `<em class="${hue(feelsLike(c.q))}">${deg(feelsLike(c.q))}</em>`) + row('w', '바람', c => `<i class="${c.q[2] >= 7.5 ? 'hard' : ''}">${Math.round(c.q[2])}m</i>`)
    + (wet ? row('p', '확률', c => (c.q[4] >= 30 ? c.q[4] + '%' : '')) : '') + (rains.some(n => n !== null) ? row('p', '비', much(rains, 'mm')) : '') + (snows.some(n => n > 0) ? row('p', '눈', much(snows, 'cm')) : '');
}
const isAre = w => w + ((w.charCodeAt(w.length - 1) - 44032) % 28 ? '이에요' : '예요'), into = w => { const n = (w.charCodeAt(w.length - 1) - 44032) % 28; return w + (n && n !== 8 ? '으로' : '로'); };
// ---- why this cover: the real temperature, what the wind or the damp makes of it, how that feels, and so these clothes. The hour is that of the cover
const DRAWN = { wind: '<path d="M3 9h11.5a3 3 0 1 0-3-3M3 13.5h15.5a3 3 0 1 1-3 3M3 18h7a2.4 2.4 0 1 1-2.4 2.4"/>', wet: '<path d="M12 3.2c3.6 4.3 5.8 7.2 5.8 10.3a5.8 5.8 0 0 1-11.6 0C6.2 10.4 8.4 7.5 12 3.2Z"/>', sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.5 1.5M17.2 17.2l1.5 1.5M18.7 5.3l-1.5 1.5M6.8 17.2l-1.5 1.5"/>' };
function why(v) {
  const z = v.zone, all = [...Array(24).keys()].filter(v.hourOf), W = n => words(Math.round(n)), b = main(v), am = feelsLike(v.go), pm = feelsLike(v.back), hours = f => all.filter(h => h < 23 && f(v.hourOf(h)[3])).length, peak = all.filter(h => h > 8 && h < 19).reduce((a, h) => (a && feelsLike(v.hourOf(a)) >= feelsLike(v.hourOf(h)) ? a : h), 0), wet = v.d || v.big?.kind === 'snow' ? v.label + ' 하루' : '앞으로';
  // which hour is looked at: that of the cover; on the hottest and the coldest days the one that decides
  const hot = v.heat && peak, ice = v.name === 'ice' && !v.now, onion = v.name === 'onion' && peak && !v.now, h = hot ? peak : ice ? (am <= pm ? OUT : HOME) : v.d ? OUT : v.hour, q = v.hourOf(h) ?? v.go, f = feelsLike(q), T = Math.round(q[0]), F = Math.round(f), n = T - F, t = q[0], calm = feelsLike([t, q[1], 0]), air = t < 23 || (n > 0 && calm - f >= t - calm) || (n === 0 && q[2] >= 7.5), when = onion ? '' : hot ? `한낮 ${clock(h)}` : ice ? (h === OUT ? '아침 8시' : '저녁 7시') : v.d ? '아침 8시' : '지금';
  const first = { wind: `바람이 ${b.text}까지 불어서`, pajeon: `${v.mm >= 1 ? `${wet} 비가 ${b.text}` : `비가 ${hours(k => k > 3 && k !== 5)}시간`} 와서`, snowman: `${v.cm >= 1 ? `${wet} 눈이 ${b.text}` : `눈이 ${hours(k => k === 5)}시간`} 와서`, half: `맑고 낮 기온이 ${W(Math.max(...all.map(h => v.hourOf(h)[0])))}인 평일이라` }[v.name] ?? (v.title === '우산각' ? `${v.mm >= 1 ? `${wet} 비가 ${b.text}` : '비가 조금'} 와서` : '');
  // the three lines of the graph: [name, small, from, to, what it says]
  const from = onion ? Math.round(am) : T, to = onion ? Math.round(v.hot) : F, by = onion ? ['sun', '낮이 되면', '', `${to - from}도 올라서`] : air ? ['wind', n > 0 ? '바람 때문에' : q[2] < 4 ? '바람이' : '바람은', `초속 ${Math.round(q[2])}m`, n > 0 ? t < 23 ? `${n}도 더 ${t < 10 ? '추워서' : '서늘해서'}` : `${n}도 덜 더워서` : q[2] < 4 ? '약해서 그대로' : '기온 그대로'] : ['wet', n ? '습도 때문에' : '습도는', Math.round(q[1]) + '%', n < 0 ? `${-n}도 더 더워서` : n > 0 ? `${n}도 덜 더워서` : '기온 그대로'];
  const names = onion ? ['아침 체감은', '한낮 체감은'] : ['실제 기온은', '체감은'], zone = WEAR.findIndex(w => f <= w[1]), own = hot || ice || onion;
  const rule = onion ? '겹쳐 입고 나가서, 더우면 벗으세요' : !own && zone !== z && !v.now ? `${when === '지금' ? '지금' : '아침'}만 보면 ${WEAR[zone][0]}인데, ${when === '지금' ? '아침 8시와 저녁 7시는' : '저녁에는'} ${v.wear < f ? (z < 4 ? '더 추워서' : '더 서늘해서') : z < 4 ? '덜 추워서' : '더 따뜻해서'} ${into(WEAR[z][0])} 골랐어요` : '';
  const end = `<div class="end"><small>${first ? '그래서 옷은' : '그래서'}</small><b>${own ? isAre(v.title) : z || first ? isAre(z ? WEAR[z][0] : '이불') : '이불각이에요'}</b></div>${rule ? `<p class="also">${rule}</p>` : ''}`, sign = `<svg viewBox="0 0 24 24" class="w" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${DRAWN[by[0]]}</svg>`;
  $('#whyt').textContent = `왜 ${v.title}이냐면`; const top = (first ? `<p class="lead">${first} ${isAre(v.title)}.</p>` : '') + (when ? `<p class="when">${v.d && !hot ? v.label + ' ' : ''}${when} 날씨로 보면</p>` : '');
  // bars: what is there, what comes on top, both together. The longer the more, warm or, below zero, cold; where the two lie on both sides of zero, a line shows it
  const sgn = to < 0 ? -1 : 1, both = Math.min(from, to) < 0 && Math.max(from, to) >= 0, lo = Math.min(0, sgn * from, sgn * to), hi = Math.max(sgn * from, sgn * to, 1), X = t => (sgn * t - lo) / (hi - lo) * 100, bar = (a, b, cls) => { const l = Math.min(X(a), X(b)), r = Math.max(X(a), X(b)); return `<div class="bar ${cls}">${both ? `<u style="left:${X(0).toFixed(1)}%">${cls === 'a' ? '<small>0도</small>' : ''}</u>` : ''}${cls === 'b' ? `<s style="left:${X(a).toFixed(1)}%"></s><s class="d" style="left:${X(b).toFixed(1)}%"></s>` : ''}${a === b ? '' : `<i style="left:${l.toFixed(1)}%;width:${(r - l).toFixed(1)}%"></i>`}</div>`; };
  $('#scale').innerHTML = `${top}<div class="sum ${hue(to)}${both ? ' both' : ''}"><span>${names[0]}</span>${bar(0, from, 'a')}<strong>${W(from)}</strong><span>${by[1]}${by[2] ? `<small>${sign}${by[2]}</small>` : ''}</span>${bar(from, to, 'b')}<strong class="mid">${by[3]}</strong><span>${names[1]}</span>${bar(0, to, 'c')}<strong class="fin">${W(to)}</strong></div>${end}`;
}
// ---- three lines about the days to come
const DRAW = (() => { const l = (d, c = 'currentColor', w = 3.2) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`, tube = c => l('M11 23.5V7a4 4 0 0 1 8 0v16.5a7 7 0 1 1-8 0Z') + `<circle cx="15" cy="29" r="3.6" fill="${c}"/>`, blue = 'var(--drop)', red = '#e0452f', flake = 'M20 5v30M7 12.5l26 15M33 12.5l-26 15M20 11l-4-3.5M20 11l4-3.5M20 29l-4 3.5M20 29l4 3.5';
  return { down: tube(blue) + l('M15 28V20', blue) + l('M30 9v20M24 23.5l6 6 6-6', blue), up: tube(red) + l('M15 28V12', red) + l('M30 30V10M24 15.5l6-6 6 6', red), same: tube('currentColor') + l('M15 28V17') + l('M26 16h9M26 24h9'), snow: l(flake, blue, 3), rain: l('M20 7C11 7 5 13.5 5 20.5h30C35 13.5 29 7 20 7ZM20 4v3M20 20.5V31a4 4 0 0 1-8 0', blue), dry: l('M20 9C12 9 7 14.5 7 20.5h26C33 14.5 28 9 20 9ZM20 6v3M20 20.5V31a4 4 0 0 1-8 0', 'var(--cloud)') , wind: l('M4 15h20a5 5 0 1 0-5-5M4 22h27a5 5 0 1 1-5 5M4 29h12a4 4 0 1 1-4 4'), mind: l('M20 6L36 33H4ZM20 16v8') + '<circle cx="20" cy="28.6" r="2" fill="currentColor"/>' }; })();
function news() { const q = brief(S); $('#brief').hidden = !q.length; $('#brief ul').innerHTML = q.map(o => `<li><svg viewBox="0 0 40 40" aria-hidden="true">${DRAW[o.i]}</svg><div><b>${o.b.replace('°', '<i>°</i>')}</b><p>${o.t.split(/(?<=\.) /).map(t => `<span>${t}</span>`).join(' ')}</p></div></li>`).join(''); }
// ---- the country in the clothes of the day
let land = read('wx-nation'); // {at: when it came, all: the cities}. It comes after the own district, and not more often than every ten minutes
async function roam() {
  if (land && Math.abs(now() - land.at) < 600000) return;
  try { const r = await fetch(API + '?a=nation', { signal: AbortSignal.timeout?.(20000) }), all = r.ok ? await r.json() : {}; if (Object.keys(all).length < 8) return; land = { at: now(), all }; write('wx-nation', land); if (V) country(V); } catch (e) { console.warn(String(e)); }
}
function country(v) {
  const l = land && now() - land.at < DAY / 2 ? nation(land.all, now(), v.d) : []; $('#nation').hidden = l.length < 8; if (l.length < 8) return;
  const hot = l.filter(c => c.v.heat).length, mid = [...l].sort((a, b) => feel(a.v).f - feel(b.v).f)[l.length >> 1]; $('#nation .sub').innerHTML = `${FEELS(feel(mid.v).f)}${hot === l.length ? (v.d ? v.label + ' ' : '') + '한낮' : (v.d ? `${v.label} 아침 8시` : '지금') + (hot ? '(더운 곳은 한낮)' : '')}, 도시를 누르면 보낼 사진이 나와요`; $('#say').textContent = line(l.map(c => ({ ...c, f: feel(c.v).f })));
  $('#map').innerHTML = `<svg viewBox="0 0 100 116" aria-hidden="true"><path d="${LAND}" transform="translate(-1 -1)"/></svg>` + l.map((c, i) => `<button class="${c.side}" data-c="${i}" style="left:${(c.x - 1).toFixed(1)}%;top:${((c.y - 1) / 1.16).toFixed(1)}%" aria-label="${c.n} 체감 ${deg(feel(c.v).f)}, ${c.v.title}"><img src="face/${c.v.name}.jpg${PIC}" alt=""><span>${c.n}<b class="${hue(feel(c.v).f)}">${deg(feel(c.v).f)}</b></span></button>`).join('');
  $('#who').innerHTML = groups(l).map(([t, q]) => `<li><b>${t}</b>${q.map(c => c.n).join(', ')}</li>`).join(''); country.l = l;
}
$('#map').addEventListener('click', e => { const b = e.target.closest('button'); if (b) visit(country.l[+b.dataset.c]); });
const TIP = { ibul: ['되도록 집에 계세요.', '그냥 집에 있자.'], black: ['꽁꽁 싸매고 나가세요.', '꽁꽁 싸매고 나와.'], white: ['눈길 조심하세요.', '눈길 조심해.'], snow: ['눈 오니까 미끄러지지 않게 조심하세요.', '눈 온대. 미끄러지지 말고!'], gift: ['따뜻하게 입고 나가세요. 메리 크리스마스!', '따뜻하게 입어. 메리 크리스마스!'], santa: ['따뜻하게 입고 나가세요. 메리 크리스마스!', '따뜻하게 입어. 메리 크리스마스!'], eve: ['따뜻하게 입고 나가세요. 메리 크리스마스!', '따뜻하게 입어. 메리 크리스마스!'], rain: ['우산 꼭 챙기세요.', '우산 챙겨!'], rain2: ['우산 꼭 챙기세요.', '우산 챙겨!'], rain3: ['우산 꼭 챙기세요.', '우산 챙겨!'], navy: ['목도리도 하시고요.', '목도리도 해.'], beige: ['목도리도 하시고요.', '목도리도 해.'], knit: ['겉옷 하나 챙기세요.', '겉옷 하나 챙겨.'], shirt: ['나들이하기 좋겠어요.', '놀러 가자.'], tee: ['물 자주 드세요.', '더우니까 물 자주 마셔.'],
  melt: ['한낮엔 나가지 마시고 물 자주 드세요.', '한낮엔 나가지 마. 녹아!'], water: ['그늘로 다니시고 물 자주 드세요.', '그늘로 다녀. 물도 챙기고!'], ice: ['되도록 집에 계세요.', '나가면 동태 된다.'], wind: ['모자 날아가지 않게 조심하세요.', '모자 꽉 잡아!'], pajeon: ['우산 꼭 챙기세요. 파전도 좋고요.', '우산 챙겨. 저녁은 파전!'], snowman: ['미끄러우니 조심하세요.', '눈사람 만들자!'], onion: ['겉옷 겹쳐 입고 나가세요.', '겉옷 챙겨. 낮엔 덥대.'], half: ['바람 쐬러 나가 보세요.', '반차 쓰고 놀자!'] };
const WARM = ['따뜻하게 입고 나가세요.', '따뜻하게 입고 나와.'];
// Less cold than the day before but still cold, or less hot but still hot: the advice begins with 'even so'
const evenSo = v => { const g = Math.round(v.gap ?? 0), q = TIP[v.name] ?? WARM; if (v.big || v.heat || Math.abs(g) < 2) return null; if (v.name === 'tee') return g < 0 ? ['그래도 물 자주 드세요.', '그래도 더우니까 물 자주 마셔.'] : null; return g < 0 || !['패딩각', '롱패딩각', '이불각', '동태각', '코트각'].includes(v.title) || v.name === 'snow' || v.name === 'white' ? null : v.name === 'navy' || v.name === 'beige' ? ['그래도 목도리는 하세요.', '그래도 목도리는 해.'] : q.map(t => '그래도 ' + t); };
// far: the name of another place. Its weather goes to somebody who lives there
const head = (v, far) => (to ? `${far ? far + ' ' : ''}${v.label} ${v.title}이래.` : `${far ? josa(far, '은', '는') + ' ' + v.label : josa(v.label, '은', '는')} ${v.title}이래요.`), tip = v => (v.grave ? ['되도록 집에 계세요.', '웬만하면 나가지 마.'] : evenSo(v) ?? TIP[v.name] ?? WARM)[to];
// How much colder or warmer than the day before at that hour: the same number as on the cover. Not on a day of rain, snow or wind, and not in the heat, where the number is that of noon
const versus = v => { const g = Math.round(Math.abs(v.gap ?? 0)); if (v.big || v.heat || g < 2) return null; return [`${v.than}보다 `, `${g}도`, ' ' + (v.gap < 0 ? (v.f >= 20 ? ['시원하대요.', '시원하대!'] : v.f >= 10 ? ['더 쌀쌀하대요.', '더 쌀쌀하대!'] : ['더 춥대요.', '더 춥대!']) : v.f >= 20 ? ['더 덥대요.', '더 덥대!'] : v.f < 8 ? ['덜 춥대요.', '덜 춥대!'] : ['포근하대요.', '포근하대!'])[to]]; };
const letter = (v, far) => { const b = main(v); if (b.kind) return `${head(v, far)} ${{ rain: ['비가', '비'], snow: ['눈이', '눈'], wind: ['바람이', '바람'] }[b.kind][to]} ${b.text}${to ? '!' : b.kind === 'wind' ? '예요.' : ' 와요.'} ${tip(v)}`;
  const f = Math.round(v.heat ? v.hot : v.f), cold = `${v.heat ? '한낮 ' : v.d ? '아침 ' : ''}체감 ${f < 0 ? '영하 ' + -f : f}도`; return `${head(v, far)} ${cold}${to ? '!' : '예요.'} ${versus(v) ? versus(v).join('') + ' ' : ''}${tip(v)}`; };
// The greeting goes out as one picture with the words in it: KakaoTalk drops a text that comes along with a picture.
const pic = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
// The number on it says at once how cold or hot: ice far below zero, a thin frost just below, melting from 28° on, and between them the colour of the air. On a day of rain, snow or wind it is how much of that.
// Each drawn letter (num/ice.py and num/fall.py make them): [left, top, width, height, step to the next], in em from the pen on the foot line. m: 영하, d: 도, u: the unit mm, cm or m, s: 조금, c: 초속
const NUM = {icem:[-.0067,-.8383,1.6767,1.1483,1.567],iced:[-.0033,-.81,.8467,1.0883,.795],ice0:[-.035,-.8067,.7567,1.1033,.684],ice1:[.02,-.7883,.7,1.085,.684],ice2:[-.0333,-.8067,.7433,1.125,.684],ice3:[-.0067,-.8067,.7417,1.1433,.684],ice4:[-.045,-.7883,.7917,.9933,.684],ice5:[-.0033,-.7883,.7267,1.1167,.684],ice6:[-.025,-.8067,.7433,1.0833,.684],ice7:[.01,-.7883,.71,.925,.684],ice8:[-.015,-.8067,.7333,1.1383,.684],ice9:[-.0167,-.8067,.7333,1.0917,.684],coldm:[.0017,-.8383,1.675,.965,1.567],coldd:[.0017,-.81,.8367,.8983,.795],cold1:[.02,-.7883,.7,.91,.684],cold2:[-.0167,-.8067,.7267,.925,.684],cold3:[.0033,-.8067,.7133,.9333,.684],cold4:[-.0383,-.7883,.785,.855,.684],cold5:[-.0033,-.7883,.7267,.8983,.684],cold6:[-.0167,-.8067,.735,.92,.684],cold7:[.015,-.7883,.6917,.85,.684],cold8:[-.015,-.8067,.7333,.9467,.684],cold9:[-.0167,-.8067,.7333,.9117,.684],hotd:[-.0067,-.81,.845,1.095,.795],hot0:[-.0183,-.8067,.74,1.0617,.684],hot1:[.02,-.7883,.7,.97,.684],hot2:[-.0167,-.8067,.735,1.1083,.684],hot3:[.0033,-.8067,.7133,1.0967,.684],hot4:[-.0383,-.7883,.7867,1.0083,.684],hot5:[-.0033,-.7883,.7333,1.0067,.684],hot6:[-.0167,-.8067,.735,1.0067,.684],hot7:[.015,-.7883,.73,1.1067,.684],hot8:[-.015,-.8067,.7317,1.01,.684],hot9:[-.0167,-.8067,.735,1.04,.684],
  rainu:[.0017,-.675,2.0083,.9917,1.96],rains:[.0017,-.8083,1.65,1.115,1.59],rain0:[-.0183,-.8067,.7583,1.075,.684],rain1:[.02,-.7883,.7,.9967,.684],rain2:[-.0183,-.8067,.7283,.9817,.684],rain3:[.0033,-.8067,.7133,1.0067,.684],rain4:[-.0383,-.7883,.785,1.075,.684],rain5:[-.0033,-.7883,.7267,1.0167,.684],rain6:[-.0167,-.8067,.7467,.9983,.684],rain7:[0,-.7883,.7067,.9617,.684],rain8:[-.015,-.8067,.7317,1.055,.684],rain9:[-.0167,-.8067,.7333,1.0983,.684],snowu:[-.0217,-.7733,1.5583,.8483,1.486],snows:[.0017,-.9067,1.6317,.965,1.59],snow0:[-.0183,-.8883,.74,.9633,.684],snow1:[.0183,-.87,.7017,.9283,.684],snow2:[-.0167,-.8933,.7267,.9517,.684],snow3:[.0033,-.9017,.7133,.9767,.684],snow4:[-.0383,-.875,.785,.9333,.684],snow5:[-.0033,-.8767,.7267,.9517,.684],snow6:[-.0167,-.8767,.735,.9517,.684],snow7:[.0117,-.8833,.695,.9417,.684],snow8:[-.0167,-.8867,.735,.9617,.684],snow9:[-.0167,-.875,.7333,.95,.684],windu:[-.3133,-.675,1.44,.7317,.98],windc:[-.3383,-.8367,2.0683,.8933,1.59],wind0:[-.305,-.805,1.125,.88,.684],wind1:[-.3217,-.7883,1.0733,.845,.684],wind2:[-.3033,-.805,1.1233,.8617,.684],wind3:[-.3267,-.805,1.1433,.8783,.684],wind4:[-.36,-.7883,1.17,.845,.684],wind5:[-.245,-.7883,1.0617,.8617,.684],wind6:[-.3067,-.805,1.135,.88,.684],wind7:[-.185,-.7883,1.03,.845,.684],wind8:[-.3233,-.805,1.1317,.8783,.684],wind9:[-.32,-.805,1.1283,.8783,.684]};
const AIR = [[9, '#D6F0FF', '#6FC3F4'], [19, '#E9F8C9', '#93D67F'], [99, '#FFF0A8', '#FFC22E']], digit = q => /\d/.test(q); // digits are drawn 1.17 times as large, to be as high as the words
const feel = v => { const f = Math.round(v.heat ? v.hot : v.f) + 0; return { f, look: f <= -10 ? 'ice' : f < 0 ? 'cold' : f >= 28 ? 'hot' : '', num: f < 0 ? `영하 ${-f}도` : f + '도' }; };
// What stands largest: {kind, tag: its name plate, text, short: the same for a small place, look: which drawn letters, keys: those letters}. Without drawn letters (mild air) the text itself is set
const PLATE = { rain: ['비', 'mm'], snow: ['눈', 'cm'], wind: ['바람', 'm'] };
const main = v => { if (!v.big) { const q = feel(v); return { kind: '', tag: '체감', cls: 'f ' + hue(q.f), look: q.look, f: q.f, text: q.num, short: deg(q.f), keys: [...(q.f < 0 ? ['m', ' '] : []), ...String(Math.abs(q.f)), 'd'] }; }
  const { kind, n } = v.big, [tag, unit] = PLATE[kind], r = String(Math.round(n)), few = n < 1; return { kind, tag, cls: kind, look: kind, f: 0, text: few ? '조금' : (kind === 'wind' ? '초속 ' : '') + r + unit, short: few ? '조금' : r + unit, keys: few ? ['s'] : [...(kind === 'wind' ? ['c', ' '] : []), ...r, 'u'] }; };
const clockOf = v => (v.heat ? '한낮' : v.d ? '아침 8시' : clock(v.hour)), hourOf = v => (!v.big ? clockOf(v) : v.d || v.big.kind === 'snow' ? '' : clock(v.hour) + '부터'); // the hour of the large number. Rain and wind count from now on, or for the whole of a later day
const parts = (v, far) => ({ ...main(v), when: `${v.date} ${hourOf(v)}`.trim(), head: head(v, far), tip: tip(v), vs: versus(v) });
const stepOf = (look, k) => (k === ' ' ? .22 : NUM[look + k][4]);
function figure(b) {
  let x = 0; const [, p, q] = AIR.find(r => b.f <= r[0]);
  let inner = b.look ? b.keys.map(k => { const at = x; x += stepOf(b.look, k); if (k === ' ') return ''; const [l, t, w] = NUM[b.look + k]; return `<img src="num/${b.look}${k}.webp${PIC}" alt="" style="left:${(at + l).toFixed(3)}em;top:${(t + .84).toFixed(3)}em;width:${w}em">`; }) : [...b.text].map(c => { x += digit(c) ? .684 : c === ' ' ? .22 : .795; return digit(c) ? `<i>${c}</i>` : c; });
  if (b.look === 'wind') inner = inner.reverse(); // the streaks of a letter lie under the letter before it
  return `<div class="num ${b.look || 'air'}" role="img" aria-label="${b.text}" style="--w:${x.toFixed(3)};${b.look ? '' : `--a:${p};--b:${q}`}">${inner.join('')}</div>`;
}
const NAME = '날씨한장 앱';
async function card(v, where, far = false, link = '') { // link: a line at the foot with the address, for when the app is out
  const low = v.name === 'wind', W = 1080, H = 1350, M = 60, UP = low ? 132 : 92, c = document.createElement('canvas'), g = c.getContext('2d'), [, white, size, top] = COVERS[v.name], t = TITLES[v.name], funny = size === 'p', p = parts(v, far && where); c.width = W; c.height = H;
  const small = `${where} · 기상청 예보 ${SKIES[v.k]}${v.heat && v.lohi ? ', 낮 최고 기온 ' + deg(v.lohi[1]) : `, ${p.kind && v.d ? '아침 ' : ''}기온 ${deg(v.T)}`}${p.kind ? ', 체감 ' + deg(feel(v).f) : ''}${toss ? ' · AI 그림' : ''}`;
  const [logo, back, front, title, ...num] = await Promise.all([toss ? null : pic(`num/logo.webp${PIC}`).catch(() => null), pic(`covers/${v.name}.jpg${PIC}`), pic(`covers/${v.name}.webp${PIC}`), funny ? pic(`covers/${v.name}_t.webp${PIC}`) : null, ...p.keys.map(k => (p.look && k !== ' ' ? pic(`num/${p.look}${k}.webp${PIC}`).catch(() => 0) : null)), document.fonts.load('400 99px Cover', t + p.text + NAME), document.fonts.load('700 60px Body', p.head + p.when + p.tip + (p.vs ?? []).join('') + link), document.fonts.load('500 32px Body', small)]);
  const look = p.keys.some((k, i) => num[i] === 0) ? '' : p.look, signs = look ? p.keys : [...p.text]; // a letter did not come: plain ones then
  const lay = i => g.drawImage(i, 0, -UP, W, i.naturalHeight * W / i.naturalWidth); lay(back); // no clock on it, so all moves up
  if (funny) lay(title); else { // set as on the page: each letter a little closer to the next, the line two hundredths left of the middle
    const px = size / 100 * W; g.font = `400 ${px}px Cover`; g.fillStyle = white ? '#fff' : '#13151a'; g.save(); g.shadowColor = `rgba(${COVERS[v.name].at(-1)},.3)`; g.shadowBlur = px * .1; const m = g.measureText(t), w = [...t].map(q => g.measureText(q).width - .045 * px), y = top / 100 * W - UP + (px + m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2; let x = W * .48 - w.reduce((a, b) => a + b) / 2;
    [0, 1].forEach(k => { let X = x; if (k) g.shadowColor = 'transparent'; [...t].forEach((q, i) => { g.fillText(q, X, y); X += w[i]; }); }); g.restore();
  }
  lay(front);
  // The words, reckoned from the foot up: whose weather, what to do, how it feels, for which day and hour, what to wear
  const room = W - 2 * M, body = (px, w = 700) => { g.font = `${w} ${px}px Body, sans-serif`; }, wide = q => g.measureText(q).width, fit = (q, px) => { for (body(px); px > 44 && wide(q) > room; body(px)) px -= 2; return px; };
  const big = q => { g.font = `400 ${digit(q) ? 117 : 100}px Cover`; }, step = q => (look ? stepOf(look, q) : q === ' ' ? .22 : (big(q), wide(q) / 100 - (digit(q) ? .018 : .045))), steps = signs.map(step), long = steps.reduce((a, b) => a + b);
  body(62); const tips = wide(p.tip) > room ? p.tip.split(/(?<=[.!?]) /) : [p.tip], lab = wide(p.tag) + 26, N = Math.min(low ? 186 : 236, (room - lab) / long); // the one who flies away lies across the middle: lower words there
  const vs = p.vs; if (vs) tips.splice(0, 9, p.tip); const gapY = vs ? 78 : 84; // with the comparison the advice is one line, a little smaller
  const foot = H - 56 - (link ? 52 : 0), one = foot - 72 - gapY * (tips.length - 1 + (vs ? 1 : 0)), base = one - ({ ice: 126, hot: 126, rain: 120, cold: 112 }[look] ?? 98) + (low ? 14 : 0), up = base - .8 * N, tag = up - (low ? 108 : 116), head = tag - (low ? 28 : 34), from = head - (low ? 250 : 420), G = g.createLinearGradient(0, from, 0, H);
  [[0, 0], [.13, .04], [.26, .17], [.38, .38], [.5, .55], [.68, .72], [1, .88]].forEach(([a, o]) => G.addColorStop(a, `rgba(${COVERS[v.name].at(-1)},${o})`)); g.fillStyle = G; g.fillRect(0, from, W, H - from);
  g.save(); g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 16; body(fit(p.head, 62)); g.fillText(p.head, M, head); g.restore(); g.fillStyle = '#fff';
  body(46); const w = wide(p.when) + 52, h = 82; g.beginPath(); g.moveTo(M + 16, tag); [[w, 0, w, h], [w, h, 0, h], [0, h, 0, 0], [0, 0, w, 0]].forEach(([a, b, c, d]) => g.arcTo(M + a, tag + b, M + c, tag + d, 16)); g.fill(); g.fillStyle = '#13151a'; g.fillText(p.when, M + 26, tag + 57); // the day and the hour on a white label. Older phones have no roundRect
  g.fillStyle = '#fff'; body(62); g.fillText(p.tag, M, base - 2); g.save(); let x = M + lab; const F = g.createLinearGradient(0, up, 0, base), [, a, b] = AIR.find(q => p.f <= q[0]); F.addColorStop(0, a); F.addColorStop(1, b); if (!look) { g.fillStyle = F; g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 18; g.shadowOffsetY = 4; }
  const put = signs.map((q, i) => { const at = x; x += steps[i] * N; return [q, i, at]; }); if (look === 'wind') put.reverse(); // as on the page
  put.forEach(([q, i, x]) => { if (q === ' ') return; if (look) { const [l, t, w, h] = NUM[look + q]; g.drawImage(num[i], x + l * N, base + t * N, w * N, h * N); } else { g.font = `400 ${(digit(q) ? 1.17 : 1) * N}px Cover`; g.fillText(q, x, base); } }); g.restore();
  if (vs) { const px = fit(vs.join(''), 62), mark = v.gap < 0 ? '#8FD6FF' : '#FFD27A'; body(px); let x = M; vs.forEach((q, i) => { g.fillStyle = i === 1 ? mark : '#fff'; g.fillText(q, x, one); x += wide(q); }); g.fillStyle = '#fff'; body(fit(p.tip, 54)); g.fillText(p.tip, M, one + gapY); }
  else { body(Math.min(...tips.map(q => fit(q, 62)))); tips.forEach((q, i) => g.fillText(q, M, one + 84 * i)); } if (link) { body(35); g.fillText(link, M + 1, H - 56, room); } let free = room;
  // Whose picture this is, small in the corner at the right: people who get it see that it comes from a weather app. The small line at the left keeps clear of it. Not yet in Toss: there it will say how to find it
  if (!toss) { g.save(); g.font = '400 47px Cover'; const w = wide(NAME), n = 66, x = W - 46 - w - (logo ? n + 13 : 0), y = H - 104, r = 16; g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 12; g.fillText(NAME, W - 46 - w, H - 53); g.shadowColor = 'transparent'; free = x - 26 - M;
    if (logo) { g.beginPath(); g.moveTo(x + r, y); [[n, 0, n, n], [n, n, 0, n], [0, n, 0, 0], [0, 0, n, 0]].forEach(([a, b, c, d]) => g.arcTo(x + a, y + b, x + c, y + d, r)); g.clip(); g.imageSmoothingQuality = 'high'; g.drawImage(logo, x, y, n, n); } g.restore(); }
  g.globalAlpha = .85; let px = 33; for (body(px, 500); px > 27 && wide(small) > free; body(px, 500)) px--; g.fillText(small, M + 1, foot, free);
  return new Promise((ok, no) => c.toBlob(b => (b ? ok(b) : no(new Error('no picture'))), 'image/jpeg', .92));
}
let gift = { key: '' }, away = { key: '' };
// made ahead of the tap, once for each day, place and reader
function pack(had, v, where, far) {
  const text = letter(v, far && where), key = [v.name, text, hourOf(v), v.date, where, v.k, v.T].join('|'); if (had.key === key) return had;
  const g = { key, text }; g.done = card(v, where, far).then(b => { g.blob = b; g.url = URL.createObjectURL(b); return g; }); g.done.catch(() => { g.key = ''; }); return g;
}
const put = (img, g, old, now) => g.done.then(() => { if (now() !== g) return; img.src = g.url; if (old.url && old !== g) setTimeout(() => URL.revokeObjectURL(old.url), 2000); });
function send() { clearTimeout(send.t); send.t = setTimeout(() => { const old = gift; gift = pack(gift, V, city.name); gift.done.catch(() => {}); if (old.url && old !== gift && old !== away) URL.revokeObjectURL(old.url); }, 350); } // the picture is ready before somebody asks for it
// all kinds: the clothes from cold to hot, then the special days. A tap shows the cover as it looks on its day.
function all() {
  $('#faces').innerHTML = ['melt', 'ice', 'pajeon', 'snowman', 'onion', 'half'].map(n => `<img src="face/${n}.jpg${PIC}" alt="">`).join(''); const here = S.filter(Boolean), badge = names => { const v = here.find(q => names.includes(q.name)); return v ? `<small>${v.label}</small>` : ''; }, first = names => { const v = here.find(q => names.includes(q.name)); return v ? [v.name, ...names.filter(n => n !== v.name)] : names; };
  $('#plain').innerHTML = PLAIN.map(([t, when, names], i) => { const set = first(names), lo = i && Math.round(WEAR[i - 1][1]), range = i === 0 ? '체감 -16° 이하' : i === 6 ? `체감 ${lo}° 이상` : `체감 ${lo}° ~ ${Math.round(WEAR[i][1])}°`; return `<li><div><h3>${t}${badge(names)}</h3><p><b>${range}</b><br>${when}</p></div><div>${set.slice(0, 3).map(n => `<button data-n="${n}" aria-label="${t} 표지 크게 보기"><img src="mini/${n}.jpg${PIC}" alt="" loading="lazy"></button>`).join('')}</div></li>`; }).join('');
  $('#fun').innerHTML = SPECIAL.map(([n, when]) => `<button data-n="${n}" aria-label="${TITLES[n]} 표지 크게 보기"><img src="mini/${n}.jpg${PIC}" alt="" loading="lazy"><b>${TITLES[n]}${badge(n === 'rain3' ? ['rain', 'rain2', 'rain3'] : [n])}</b>${when}</button>`).join('');
}
const look = $('#look');
$('#all').addEventListener('click', e => { const b = e.target.closest('button[data-n]'); if (!b) return; const n = b.dataset.n, [k, T, f, more, much] = SAMPLES[n], c = cover({ name: n, title: TITLES[n], k, T, f, more, big: KINDS[n] ? { kind: KINDS[n], n: much } : null, night: false, d: 0 }); c.classList.add('drop'); $('#full').replaceChildren(c); look.showModal(); });
look.addEventListener('click', () => look.close()); look.addEventListener('close', () => $('#full').replaceChildren());
// ---- draw
// The colour of the clothes, as it is on white and lighter on black, and a breath of each for the ground
const mix = (a, b, p) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * p + parseInt(b.slice(i, i + 2), 16) * (1 - p)).toString(16).padStart(2, '0')).join('');
const tone = c => { const d = mix(c, '#ffffff', .72), e = document.documentElement.style; e.setProperty('--tone', c); e.setProperty('--tone-d', d); e.setProperty('--tint-l', mix(c, '#ffffff', .13)); e.setProperty('--tint-d', mix(d, '#0f1115', .13)); };
function draw(way = 0, quiet = false) {
  if (!city) return; const t0 = city.t0 * 1000, t = now(); S = NEAR.map(d => view(city, t0, t, d)); if (!S[day]) day = 0; if (!S[day]) return; V = S[day];
  const old = Math.floor((t - city.at * 1000) / HOUR); if (old >= 4) S.forEach(v => { if (v) v.more = old + '시간 전 예보예요'; }); // the server could not be reached for long
  document.body.className = busy ? 'on busy' : 'on'; tone(COVERS[V.name][0]);
  $('#place span').textContent = city.name; $('#date').textContent = V.date; show(way, quiet);
  week();
  live(); news(); forecast(V); why(V); country(V); send(); all(); foot(); bars(); offer();
  setTimeout(() => S.forEach(v => v && [`${v.name}.jpg`, `${v.name}.webp`, ...(COVERS[v.name][2] === 'p' ? [`${v.name}_t.webp`] : [])].forEach(f => { new Image().src = 'covers/' + f + PIC; })), 400); // the next pages, before they are turned to
}
// ---- the week in one strip: the days with a cover, and after them those of the ten-day forecast
const wetOf = v => { const l = [...Array(24).keys()].filter(h => v.d || h >= v.hour).map(v.hourOf).filter(q => q && q[3] > 3 && q[4] >= 50); return v.d && v.k < 4 && l.length > 1 ? l[0][3] : v.k; }; // snow in the night or before dawn belongs to its day, too
function week() {
  const l = [...Array(WEEK).keys()].map(d => S[d] ?? farOf(city, now(), d)).filter(Boolean); week.l = l;
  $('#rack').style.setProperty('--n', l.length); $('#rack').innerHTML = l.map(v => { const w = v.day.weekday, off = redDay(v) ? 'sun' : w === 6 ? 'sat' : '', k = v.far ? v.k : wetOf(v), s = v.d === 0 ? '오늘' : v.d === 1 ? '내일' : v.day.week; return `<button data-d="${v.d}" aria-pressed="${v.d === day}" aria-label="${v.label}, ${v.title}, ${SKIES[k]}${v.lohi ? `, 최고 ${deg(v.lohi[1])}, 최저 ${deg(v.lohi[0])}` : ''}"><b class="${off}">${s}</b><img src="face/${v.name}.jpg${PIC}" alt="">${icon(k, v.night)}${v.lohi ? `<em class="hi">${deg(v.lohi[1])}</em><em class="lo">${deg(v.lohi[0])}</em>` : ''}</button>`; }).join('');
}
// A red day: Sundays and the holidays, those of the moon by the old calendar that the browser knows
const MOON = (() => { try { return new Intl.DateTimeFormat('en-u-ca-dangi', { month: 'numeric', day: 'numeric', timeZone: 'UTC' }); } catch { return null; } })(), moon = n => (MOON ? MOON.formatToParts(new Date(n * DAY)).filter(p => p.type === 'month' || p.type === 'day').map(p => p.value).join('/') : '');
const redDay = v => { const n = dayOf(now()) + v.d; return v.day.weekday === 0 || ['1/1', '3/1', '5/5', '6/6', '8/15', '10/3', '10/9', '12/25'].includes(v.day.month + '/' + v.day.n) || ['1/1', '1/2', '4/8', '8/14', '8/15', '8/16'].includes(moon(n)) || moon(n + 1) === '1/1'; };
// ---- right now: the last measured temperature, when it came, and the way to ask for it again
const tenth = n => { const t = Math.abs(n).toFixed(1); return (n < 0 && +t ? '영하 ' : '') + t + '도'; }, minute = ms => { const d = new Date(ms + 9 * HOUR); return clock(d.getUTCHours()).replace('시', '') + ':' + String(d.getUTCMinutes()).padStart(2, '0'); };
const nowT = () => city?.v[Math.floor((now() - city.t0 * 1000) / HOUR)]?.[0];
let busy = false, just = 0;
function live() {
  const T = nowT(), e = $('#live'); if (T === undefined) return; const m = city.nt * 1000, fresh = m > 0 && now() - m < 40 * 60000, b = $('#live b'), text = '지금 기온 ' + tenth(T), was = live.T;
  if (b.textContent !== text) { b.textContent = text; e.classList.remove('up', 'down'); if (was !== undefined && live.of === place && was !== T) { e.offsetWidth; e.classList.add(T > was ? 'up' : 'down'); } } live.T = T; live.of = place;
  e.classList.toggle('stale', !fresh); $('#live span').textContent = busy ? '받는 중' : Date.now() - just < 4000 ? '방금' : fresh ? minute(m) : city.ob * 1000 > now() - 2 * HOUR ? clock(new Date(city.ob * 1000 + 9 * HOUR).getUTCHours()) : '예보';
}
// hand: pressed or pulled down. It spins for a moment in any case, so that one sees that something was done, and says what came of it
async function renew(hand) {
  if (!place || busy) return; const p = place, was = nowT(), t = Date.now(); asked = t; if (hand) { busy = true; document.body.classList.add('busy'); live(); }
  let j = null; try { j = await load(p, hand); } catch (e) { console.warn(String(e)); }
  if (hand) { await new Promise(r => setTimeout(r, Math.max(0, 750 - (Date.now() - t)))); busy = false; document.body.classList.remove('busy'); if (j) just = Date.now(); pulled(0); setTimeout(live, 4100); }
  if (j && p === place) arrived(p, j); else live(); if (!hand) { if (!j) later(p); return; }
  const T = nowT(); note(!j ? '인터넷이 안 돼서 못 받았어요' : was !== undefined && was !== T ? `방금 ${tenth(T)}로 바뀌었어요` : `방금 확인했어요. 지금 ${tenth(T)}`);
}
$('#live').addEventListener('click', () => renew(true));
// pulled down from the very top: the round arrow comes along, and lets go of a new look at the weather
const FAR = 64, pulled = (n, drag) => { const e = $('#pull'); e.classList.toggle('drag', !!drag); e.style.transform = n ? `translateY(${n + 14}px)` : ''; e.style.opacity = n ? Math.min(1, n / 34) : 0; if (!busy) e.firstElementChild.style.transform = `rotate(${n * 4}deg)`; };
let hold = null;
addEventListener('touchstart', e => { hold = scrollY <= 0 && !busy && V && document.body.className.includes('on') && e.touches.length === 1 && !document.querySelector('dialog[open]') ? { x: e.touches[0].clientX, y: e.touches[0].clientY, n: 0 } : null; }, { passive: true });
addEventListener('touchmove', e => { if (!hold) return; const dy = e.touches[0].clientY - hold.y, dx = Math.abs(e.touches[0].clientX - hold.x); if (!hold.n && (dy < 10 || dx > dy)) { if (dx > 14 || dy < -6) hold = null; return; } if (scrollY > 0) { pulled(0); hold = null; return; } hold.n = Math.max(1, Math.min(96, (dy - 10) * .5)); pulled(hold.n, true); }, { passive: true });
const letGo = () => { if (!hold) return; const n = hold.n; hold = null; if (n >= FAR) { pulled(FAR); renew(true); } else pulled(0); };
addEventListener('touchend', letGo); addEventListener('touchcancel', () => { if (hold) { hold = null; pulled(0); } });

const go = d => { if (d > 1) { note('모레부터는 정식판에서 만나요'); return; } if (d === day || !S?.[d]) return; const way = Math.sign(d - day); day = d; draw(way); };
$('#rack').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const v = week.l.find(q => q.d === +b.dataset.d); go(+b.dataset.d); });
let down = null; stage.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; }); stage.addEventListener('pointerup', e => { if (!down) return; const dx = e.clientX - down[0], dy = e.clientY - down[1]; down = null; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) go(day - Math.sign(dx)); }); stage.addEventListener('pointercancel', () => { down = null; });
addEventListener('keydown', e => { if (document.querySelector('dialog[open]')) return; if (e.key === 'ArrowRight') go(day + 1); if (e.key === 'ArrowLeft') go(day - 1); });
const note = t => { const n = $('#note'); (document.querySelector('dialog[open]') ?? document.body).append(n); n.offsetWidth; n.textContent = t; n.classList.add('on'); // inside the open sheet, or it would lie under it
  clearTimeout(note.t); note.t = setTimeout(() => n.classList.remove('on'), 2600); };
const base64 = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.slice(r.result.indexOf(',') + 1)); r.onerror = no; r.readAsDataURL(b); });
if (phone?.save && !navigator.canShare) $$('#town .go').forEach(b => b.insertAdjacentHTML('afterend', '<p class="step">사진을 저장한 다음 보낼 곳을 골라요</p>')); // Toss asks both, one after the other
async function deliver(done) {
  let g; try { g = await done; } catch { note('사진을 못 만들었어요. 다시 눌러 주세요'); return; }
  if (phone?.share) { phone.share(await base64(g.blob)); return; }
  const f = new File([g.blob], 'nalssihanjang.jpg', { type: 'image/jpeg' });
  if (navigator.canShare?.({ files: [f] })) try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; }
  if (phone?.save) { const t = Date.now(); try { await phone.save(await base64(g.blob)); } catch (e) { console.warn(String(e)); if (Date.now() - t < 900) note('사진을 저장하지 못했어요. 다시 눌러 주세요'); } return; } // Toss saves it, and then its own sheet asks whom to send it to
  $('#town').close(); const i = new Image(); i.src = URL.createObjectURL(g.blob); i.alt = g.text; i.className = 'whole'; const p = document.createElement('p'); p.textContent = '사진을 길게 눌러 보내거나 저장해 주세요'; $('#full').replaceChildren(i, p); look.showModal(); // no way to share from here: the picture itself, to press and hold
}
// ---- the sheet for sending: the picture as it will arrive, and one button. For the own place from the cover, for a city from the map
const town = $('#town'); let whom = null;
function visit(q) {
  whom = q; $('#town .sub').textContent = `${q.n}, ${q.v.label} ${hourOf(q.v)}`.trim();
  const old = away, img = $('#town img'), here = q.n + q.v.date + q.v.name; if (img.dataset.of !== here) { img.dataset.of = here; img.src = `mini/${q.v.name}.jpg${PIC}`; }
  away = pack(q.own ? gift : away, q.v, q.n, !q.own); if (q.own) gift = away; put(img, away, old === gift ? {} : old, () => away).catch(() => note('사진을 못 만들었어요. 다시 눌러 주세요')); img.alt = away.text; if (!town.open) town.showModal();
}
$('#share').addEventListener('click', () => { if (V) visit({ n: city.name, v: V, own: true }); });
town.addEventListener('click', e => { if (e.target === town || e.target.closest('.x')) town.close();  });
$('#open').addEventListener('click', () => { const on = $('#all').classList.toggle('on'); $('#open').setAttribute('aria-expanded', on); $('#open span').textContent = on ? '접기' : '더보기'; if (!on) $('#all').scrollIntoView({ block: 'nearest' }); });
// In the app: the strip behind the phone's clock takes the colour of the sky on the cover, and the widget is offered right under the days.
const TOPS = { beige: '#70abe4', black: '#6ca8e2', blue: '#76afe6', eve: '#0f68c1', gift: '#75aee6', green: '#6ca9e4', half: '#94a7c9', ibul: '#68a6e2', ice: '#5fa2e3', ivory: '#6da9e3', knit: '#939fa3', melt: '#6d919c', navy: '#95bee4', onion: '#8f9ca3', pajeon: '#8cd9ee', rain: '#88d9ee', rain2: '#8ad9ee', rain3: '#93dbee', santa: '#0763bb', shirt: '#96a7c8', snow: '#75aee5', snowman: '#7db2e5', tee: '#759eaf', water: '#6e939e', white: '#76b1e9', wind: '#5692cc', yellow: '#74ade5' };
function bars() {
  if (!phone?.bars) return; const off = !document.body.classList.contains('on'), paper = matchMedia('(prefers-color-scheme:dark)').matches ? '#0f1115' : '#ffffff', a = scrollY > stage.offsetHeight - 30 ? paper : TOPS[off || !V ? 'blue' : V.name], b = off ? '#0b2f78' : paper;
  if (bars.k !== a + b) { bars.k = a + b; phone.bars(a, b); }
}
addEventListener('scroll', bars, { passive: true });
const offer = () => { $('#pin').hidden = !phone?.pin || phone.hasWidget(); }; $('#pin').addEventListener('click', () => phone.pin());
function foot() {
  const tm = city.tm, at = new Date(city.ob * 1000 + 9 * HOUR), nt = city.nt * 1000, said = `${+tm.slice(4, 6)}월 ${+tm.slice(6, 8)}일 ${clock(+tm.slice(8, 10))} 발표`;
  const far = week.l?.some(v => v.far), more = nt ? `${minute(nt)}에 받은 지금 값` : city.ob ? `${clock(at.getUTCHours())}에 잰 값` : ''; $('#foot').textContent = `기상청 단기예보(${said})${far ? '와 중기예보' : ''}${more ? (far ? ', ' : '와 ') + more : ''}${far && !more ? '예요' : '이에요'}. 체감은 기상청 계산식, ${city.air ? `미세먼지는 한국환경공단 에어코리아${city.air.st ? `(${city.air.st} 측정소가 ${clock(new Date(city.air.at * 1000 + 9 * HOUR).getUTCHours())}에 잰 값)` : ' 예보'}, ` : ''}날씨한장 체험판이에요. 표지 사진은 모두 AI로 만든 그림이에요.${toss ? ' 표지 사진은 모두 AI로 만든 그림이에요.' : ''}${phone?.version ? ` 날씨한장 앱 ${phone.version()}판` : ''}`;
}

// ---- no weather on show yet: the first cover asks for the district, or says what is going on
function plain(title, size, top, inner) {
  const e = document.createElement('div'); e.className = 'cover drop w'; e.innerHTML = `<img src="covers/blue.jpg${PIC}" alt=""><h1 style="font-size:${size}vw;font-size:${size}cqw;top:${top}vw;top:${top}cqw" aria-label="${title}">${[...title].map((c, n) => `<span style="--n:${n}" aria-hidden="true">${c}</span>`).join('')}</h1><img class="f" src="covers/blue.webp${PIC}" alt=""><div class="shade"></div><div class="fact">${inner}</div>`;
  $$('.cover').forEach(q => q.remove()); page = e; stage.prepend(e); document.body.className = 'off'; $('#bar').className = 'w'; bars();
}
const PIN = '<svg viewBox="0 0 20 20" width="19" height="19" aria-hidden="true"><path d="M10 18.2C6.4 14.2 4.2 11.2 4.2 8.1a5.8 5.8 0 0 1 11.6 0c0 3.1-2.2 6.1-5.8 10.1Z" fill="currentColor"/><circle cx="10" cy="8" r="2.3" fill="var(--hole)"/></svg>', LENS = '<svg viewBox="0 0 20 20" width="19" height="19" aria-hidden="true"><circle cx="8.6" cy="8.6" r="5.4" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M12.8 12.8L17 17" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
const welcome = () => plain('무슨각?', 26.5, 19, `<b class="ask">어디 날씨를 볼까요?</b><div class="tw">${grid()}</div>`);
const waiting = () => plain('무슨각?', 26.5, 19, `<b class="ask">${place.n}</b><p>날씨를 보고 표지를 고르고 있어요</p>`);
const failed = () => plain('무슨각?', 26.5, 19, `<b class="ask">날씨를 못 가져왔어요</b><p>인터넷을 확인하고 다시 눌러 주세요</p><button class="big" data-do="again">다시 가져오기</button>`);
stage.addEventListener('click', e => { const c = e.target.closest('button[data-t]'); if (c) { choose(TOWNS[+c.dataset.t]); return; } const b = e.target.closest('button[data-do]'); if (!b) return; if (b.dataset.do === 'here') here(b); else if (b.dataset.do === 'find') open(true); else start(); });

// ---- the district on show
let asked = 0, begun = false;
async function start(quiet = false) {
  begun = true;
  if (!place) { welcome(); return; }
  try { phone?.place?.(JSON.stringify(place)); } catch { /* not in the app */ } // the widget shows the same district
  const p = place, had = kept(p); if (had) { city = cityOf(p, had); draw(0, quiet); } else { city = null; waiting(); }
  asked = Date.now(); clearTimeout(later.t);
  miss = 0; try { arrived(p, await load(p)); } catch (e) { console.warn(String(e)); if (p === place && !had) failed(); later(p); }
}
function arrived(p, j) {
  if (p !== place) return; const c = cityOf(p, j), same = city && V && JSON.stringify(S) === JSON.stringify(NEAR.map(d => view(c, j.t0 * 1000, now(), d))) && JSON.stringify(city.far) === JSON.stringify(c.far), quiet = !!city; city = c; if (same) { foot(); live(); } else draw(0, quiet); setTimeout(roam, 300);
}
// Nothing came: ask again by itself, each time a little later. A phone says that it is online before the net really works.
let miss = 0;
function later(p) { clearTimeout(later.t); if (miss < 5) later.t = setTimeout(async () => { if (p !== place) return; try { arrived(p, await load(p)); } catch { later(p); } }, [3, 8, 20, 45, 90][miss++] * 1000); }
function choose(p) {
  saved.places = [p, ...saved.places.filter(q => q.n !== p.n || q.a !== p.a)].slice(0, 6); keep({}); place = saved.places[0]; day = hourNow() >= 21 ? 1 : 0;
  if ($('#cities').open) $('#cities').close(); scrollTo({ top: 0 }); start();
}
// Back on the page after a minute, or five minutes in front of it, or a new hour: look again by itself. Not before the page has begun, or it would ask twice.
const again = gap => { if (!begun || !place || document.hidden || busy) return; const hour = V && hourNow() !== V.hour, since = Date.now() - asked; if (hour && since > 5000) start(true); else if (!hour && since > gap) renew(false); };
document.addEventListener('visibilitychange', () => again(60000)); addEventListener('pageshow', () => again(60000)); addEventListener('online', () => again(0));
setInterval(() => { again(5 * 60000); if (V && !document.hidden) live(); }, 20000);

// ---- the list of districts: search, the place where one stands, or step by step from the province down
const TOWNS = [{"n": "서울", "a": "", "x": 60, "y": 127}, {"n": "춘천", "a": "강원", "x": 73, "y": 134}, {"n": "강릉", "a": "강원", "x": 92, "y": 131}, {"n": "울릉", "a": "경북", "x": 127, "y": 127}, {"n": "안동", "a": "경북", "x": 91, "y": 106}, {"n": "대전", "a": "", "x": 67, "y": 100}, {"n": "포항", "a": "경북", "x": 102, "y": 94}, {"n": "대구", "a": "", "x": 89, "y": 90}, {"n": "전주", "a": "전북", "x": 63, "y": 89}, {"n": "부산", "a": "", "x": 98, "y": 76}, {"n": "광주", "a": "", "x": 58, "y": 74}, {"n": "목포", "a": "전남", "x": 50, "y": 67}, {"n": "제주", "a": "", "x": 52, "y": 38}], grid = () => TOWNS.map((q, i) => `<button data-t="${i}">${q.n}</button>`).join('');
let tree = null, flat = null, path = [];
const districts = async () => { tree ??= (await Promise.reject(0)).default; flat ??= tree.flatMap(([s, cs]) => cs.flatMap(([c, ds]) => ds.map(([n, x, y, la, lo, also]) => ({ n, a: c === '세종특별자치시' ? '세종' : `${s} ${c}`, x, y, la: la / 1000, lo: lo / 1000, bare: n.replace(/[\d·]/g, ''), also: also ? also.split(' ') : [] })))); return flat; };
const pick = q => ({ n: q.n, a: q.a, x: q.x, y: q.y });
function here(b) {
  if (!phone?.locate && !navigator.geolocation) { note('위치를 쓸 수 없어요. 동 이름으로 찾아 주세요'); open(); return; }
  if (b.getAttribute('aria-busy') === 'true') return; b.setAttribute('aria-busy', 'true'); const done = () => b.removeAttribute('aria-busy'), ask = (ok, no, o) => (phone?.locate ? phone.locate().then(coords => ok({ coords }), no) : navigator.geolocation.getCurrentPosition(ok, no, o));
  ask(async g => { const { latitude: la, longitude: lo } = g.coords, k = Math.cos(la * Math.PI / 180), far = q => (q.la - la) ** 2 + ((q.lo - lo) * k) ** 2; let best = null; for (const q of await districts()) if (!best || far(q) < far(best)) best = q; done(); if (far(best) > .25) { note('우리나라 밖인 것 같아요. 동 이름으로 찾아 주세요'); open(); return; } choose(pick(best)); note(`${best.a} ${best.n} 날씨예요`); },
    e => { done(); note(e?.message === 'denied' ? '괜찮아요. 동 이름으로 찾아 주세요' : '위치를 못 찾았어요. 동 이름으로 찾아 주세요'); open(); }, { timeout: 12000, maximumAge: 600000 });
}
// Every word must be found somewhere in the name. First those whose own name begins with the last word.
function search(text) {
  const words = text.trim().split(/\s+/), last = words.at(-1), out = [];
  for (const q of flat) {
    const alias = q.also.find(t => t.startsWith(last)), own = q.n.startsWith(last) || q.bare.startsWith(last); if (!words.every(w => q.a.includes(w) || q.n.includes(w) || q.bare.includes(w) || q.also.some(t => t.startsWith(w)))) continue;
    out.push({ q: own || !alias ? q : { ...q, n: alias }, r: q.n === last || q.bare === last || alias === last ? 0 : own ? 1 : alias ? 2 : q.n.includes(last) ? 3 : 4 });
  }
  return out.sort((a, b) => a.r - b.r).filter((o, i, all) => all.findIndex(p => p.q.n === o.q.n && p.q.a === o.q.a) === i).slice(0, 60).map(o => o.q);
}
let shown = [];
function lists() {
  const text = $('#q').value.trim(), row = (q, i) => `<button class="row" data-i="${i}"><b>${q.n}</b><span>${q.a}</span></button>`;
  $('#mine').hidden = !!text || !saved.places.length || path.length > 0; $('#crumb').hidden = !!text || !path.length;
  if (text) { shown = search(text); $('#list').className = 'rows'; $('#list').innerHTML = shown.length ? shown.map(row).join('') : `<p class="none">‘${text.replace(/[<&]/g, '')}’ 이름의 동네를 못 찾았어요.<br>동 이름만 짧게 적어 보세요.</p>`; return; }
  const level = path.length, items = level === 0 ? tree.map(t => t[0]) : level === 1 ? tree[path[0]][1].map(c => c[0]) : tree[path[0]][1][path[1]][1].map(d => d[0]);
  $('#crumb').innerHTML = `<button data-l="0">전국</button>` + (level > 0 ? `<i>›</i><button data-l="1">${tree[path[0]][0]}</button>` : '') + (level > 1 ? `<i>›</i><button data-l="2">${tree[path[0]][1][path[1]][0]}</button>` : '');
  $('#list').className = 'grid g' + level; $('#list').innerHTML = items.map((n, i) => `<button data-s="${i}">${n}</button>`).join('');
}
// The chosen districts with their weather, and a way to let one go.
function mine() {
  $('#mine').innerHTML = saved.places.map((p, i) => { const j = kept(p), v = j && view(cityOf(p, j), j.t0 * 1000, now(), 0); return `<div class="my"><button data-m="${i}" aria-pressed="${p === place}"><b>${p.n}</b><span>${p.a}</span>${v ? `<em>${icon(v.k, v.night)}${main(v).tag} ${main(v).short}<small>${v.title}</small></em>` : ''}</button>${saved.places.length > 1 ? `<button data-x="${i}" aria-label="${p.n} 지우기"><svg viewBox="0 0 20 20" width="16" height="16"><path d="M4 4l12 12M16 4L4 16" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button>` : ''}</div>`; }).join('');
}
async function open() { $('#list').className = 'tw'; $('#list').innerHTML = grid(); if (!$('#cities').open) $('#cities').showModal(); }
$('#place').addEventListener('click', () => { if (place) open(); }); $('#shut').addEventListener('click', () => $('#cities').close());
$('#q').addEventListener('input', () => { if (flat) lists(); });
$('#here').addEventListener('click', e => here(e.currentTarget));
$('#crumb').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { path = path.slice(0, +b.dataset.l); lists(); } });
$('#mine').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.x) { const gone = saved.places.splice(+b.dataset.x, 1)[0]; keep({}); if (gone === place) choose(saved.places[0]); else mine(); } else choose(saved.places[+b.dataset.m]); });
$('#list').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.t) { choose(TOWNS[+b.dataset.t]); return; } if (b.dataset.i) { choose(pick(shown[+b.dataset.i])); return; }
  const i = +b.dataset.s; if (path.length < 2) { path.push(i); if (path.length === 1 && tree[i][1].length === 1) path.push(0); lists(); $('#cities').scrollTop = 0; return; }
  const c = tree[path[0]][1][path[1]], n = c[1][i][0]; choose(pick(flat.find(q => q.n === n && q.x === c[1][i][1] && q.y === c[1][i][2] && (c[0] === '세종특별자치시' ? q.a === '세종' : q.a === `${tree[path[0]][0]} ${c[0]}`)))); });
$('#cities').addEventListener('click', e => { const q = $('#cities'), r = q.getBoundingClientRect(); if (e.target === q && (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right)) q.close(); }); // a tap beside it closes it, one on its empty part does not

// In Toss the arrow at the top and the phone's own way back go one step back in the history, and out of the app from its first step. An open sheet is one step.
if (toss) {
  history.scrollRestoration = 'manual'; $$('dialog').forEach(d => { const show = d.showModal; d.showModal = () => { show.call(d); if (!history.state?.sheet) history.pushState({ sheet: 1 }, ''); }; d.addEventListener('close', () => { if (history.state?.sheet && !document.querySelector('dialog[open]')) history.back(); }); });
  addEventListener('popstate', () => document.querySelectorAll('dialog[open]').forEach(d => d.close()));
}
await Promise.race([document.fonts.load('60px Cover', '패딩각'), new Promise(r => setTimeout(r, 2500))]); 
// What the Android app may ask: a day from the widget, the way back, a look after a while, the widget is there.
window.app = { go, draw, start, day: n => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); scrollTo({ top: 0 }); if (S?.[n]) go(n); else day = n; }, close: () => { const d = document.querySelector('dialog[open]'); d?.close(); return !!d; }, back: () => { again(60000); if (V) offer(); }, pinned: () => { offer(); note('바탕화면에 놓았어요'); } };
if (phone?.ready?.() === 1) day = 1;
start();
window.__up([document.fonts.load('60px Cover', '무슨각'), ...[...stage.querySelectorAll('img')].map(i => i.decode())]);
