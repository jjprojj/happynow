// The weather sense of 날씨한장. Nothing is drawn in here.
// ---- What the hours of a day mean. This part is the same, word for word, in the widget and in the app. An hour is [temperature, humidity, wind in m/s, sky, chance of rain], and while something falls [.., rain in mm, snow in cm] of that hour, null where nobody says.
const HOUR = 3600000, DAY = 86400000, OFF = 9 * HOUR, OUT = 8, HOME = 19; // OUT and HOME: the hours of going out and of coming home. Korea has no summer time
const SKIES = ["", "맑음", "구름많음", "흐림", "비", "눈", "비/눈", "소나기"]; // the weather office's own words. From 4 on something falls
const TITLES = { snow: "패딩각", blue: "패딩각", ivory: "패딩각", green: "패딩각", yellow: "패딩각", gift: "패딩각", santa: "패딩각", black: "롱패딩각", white: "롱패딩각", ibul: "이불각", navy: "코트각", beige: "코트각", eve: "코트각", rain: "우산각", rain2: "우산각", rain3: "우산각", knit: "니트각", shirt: "셔츠각", tee: "반팔각", melt: "녹을각", water: "물뿌릴각", ice: "동태각", wind: "날아갈각", pajeon: "파전각", snowman: "눈사람각", onion: "양파각", half: "반차각" };
const WEAR = [["이불", -16], ["롱패딩", -9], ["패딩", 4], ["코트", 9], ["니트", 17], ["셔츠", 22.5], ["반팔", 99]]; // the clothes from cold to hot, each up to this feeling
const dayOf = ms => Math.floor((ms + OFF) / DAY), startOf = day => day * DAY - OFF, clampTo = (v, a, b) => Math.max(a, Math.min(b, v));
const partsOf = day => { const d = new Date(day * DAY); return { iso: d.toISOString().slice(0, 10), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay(), week: "일월화수목금토"[d.getUTCDay()] }; };
const isDark = (h, month) => h < [7, 7, 7, 6, 6, 5, 5, 6, 6, 7, 7, 7][month - 1] || h >= [18, 18, 19, 19, 20, 20, 20, 20, 19, 18, 18, 18][month - 1]; // about sunrise and sunset in Seoul
const deg = v => Math.round(v) + 0 + "°", clock = h => (h < 6 ? "새벽 " + (h || 12) : h < 12 ? "오전 " + h : h === 12 ? "낮 12" : h < 18 ? "오후 " + (h - 12) : h < 22 ? "저녁 " + (h - 12) : "밤 " + (h - 12)) + "시";

// How cold or hot it feels, in °C, by the office's formulas. Up to 10°: wind chill, from 1.3 m/s on. In the heat: by the wet bulb. Between: a light wind correction.
function feelsLike([t, h, w]) {
  const cold = w >= 1.3 ? 13.12 + 0.6215 * t - 11.37 * (w * 3.6) ** 0.16 + 0.3965 * (w * 3.6) ** 0.16 * t : t;
  const wb = t * Math.atan(0.151977 * Math.sqrt(h + 8.313659)) + Math.atan(t + h) - Math.atan(h - 1.67633) + 0.00391838 * h ** 1.5 * Math.atan(0.023101 * h) - 4.686035;
  const hot = -0.2442 + 0.55399 * wb + 0.45535 * t - 0.0022 * wb * wb + 0.00278 * wb * t + 3, mild = t - clampTo((w - 1.3) * 0.7, 0, 4) * clampTo((25 - t) / 15, 0, 1);
  return t <= 10 ? Math.min(t, cold) : t < 13 ? mild + (Math.min(t, cold) - mild) * (13 - t) / 3 : t <= 23 ? mild : t < 27 ? mild + (hot - mild) * (t - 23) / 4 : hot;
}
// Which cover. A special day gets a funny one, any other day the clothes that going out and coming home ask for.
function coverOf(s, day) {
  const { month, n, weekday } = partsOf(day), xmas = month === 12 && (n === 24 || n === 25), work = weekday > 0 && weekday < 6;
  if (s.rain > 1 || (s.rain && s.mm >= 5)) return (s.rain > 4 || s.mm >= 20) && s.wear > 2 ? "pajeon" : s.wear <= 9 ? "rain" : s.wear <= 20 ? "rain2" : "rain3"; // it rains for long or much; else a winter rain, a spring rain, a summer shower
  if (s.cold <= -20) return "ice";
  if (s.wear <= -16) return "ibul";
  if (s.snow > 4 || s.cm >= 3) return "snowman";
  if (s.gale > 1) return "wind";
  if (s.hot >= 33) return "melt";
  if (s.hot >= 30) return "water";
  if (s.wear <= -9) return s.snow > 1 ? "white" : "black";
  if (s.wear <= 4) return s.snow > 1 ? "snow" : xmas ? (n === 24 ? "santa" : "gift") : s.cloudy ? "green" : ["blue", "ivory", "yellow"][day % 3];
  if (work && s.clear && s.high >= 18 && s.high <= 26 && s.wear > 11 && (day % 3 === 0 || weekday === 5)) return "half"; // a perfect working day, not each time
  if (s.high - s.low >= 12 && s.high >= 12 && s.high <= 27) return "onion";
  if (s.wear <= 9) return s.snow > 1 ? "snow" : xmas && n === 24 ? "eve" : s.cloudy ? "navy" : "beige";
  return s.wear <= 17 ? "knit" : s.wear <= 22.5 ? "shirt" : "tee";
}
// How much of it falls in these hours, i = 5: rain in mm, 6: snow in cm. Null where most of them do not say.
const sumOf = (l, i) => { const q = l.filter(h => h[i] != null); return q.length * 2 > l.length ? q.reduce((a, h) => a + h[i], 0) : null; };
// What a stretch of wet hours is: snow or rain if it is that for more than 60% of the time, else both (6).
const kindOf = l => { const n = k => l.filter(q => q === k).length, most = l.length * 0.6; return n(5) > most ? 5 : n(4) + n(7) > most ? (n(7) > n(4) ? 7 : 4) : 6; };
const gusty = w => (w >= 17 ? "걷기 힘든 바람, 되도록 나가지 마요" : w >= 11 ? "우산이 뒤집히는 바람, 모자 조심해요" : "바람이 세요, 모자 조심해요");
// One day, d days from today, out of the hours v. d0 is the index of today's midnight, hour the hour that runs. Null where the forecast does not reach.
function readDay(v, d0, hour, today, d) {
  const at = (k, h) => v[d0 + k * 24 + h] ?? null, p = at(d, d ? OUT : hour);
  if (!p || (d && !at(d, HOME))) return null;
  const all = [...Array(24).keys()], from = d ? OUT - 1 : hour, sky = h => at(d, h)?.[3] ?? 0, wet = all.filter(h => h >= from && h < 23 && sky(h) > 3), noon = all.slice(8, 19).map(sky).filter(Boolean), span = (a, b, f) => all.slice(a, b).map(h => at(d, h)).filter(Boolean).map(f);
  const go = at(d, OUT) ?? p, back = at(d, HOME) ?? p, wear = (feelsLike(go) + feelsLike(back)) / 2, hot = Math.max(...span(9, 19, feelsLike), feelsLike(p));
  const mm = sumOf(span(d ? 0 : hour, 24, q => q).filter(q => q[3] > 3 && q[3] !== 5), 5), cm = sumOf(span(0, 24, q => q).filter(q => q[3] === 5 || q[3] === 6), 6), blows = span(d ? 7 : Math.max(7, hour), 22, q => q[2]), blow = Math.max(...blows, p[2]); // the rain that is still to come, the snow of the whole day, the wind from now on
  const snowDay = kindOf(wet.map(sky)) === 5 && !(mm >= 5), name = coverOf({ mm, cm, wear, hot, cold: Math.min(feelsLike(go), feelsLike(back)), rain: snowDay ? 0 : wet.filter(h => sky(h) !== 5).length, snow: all.filter(h => h < 21 && sky(h) === 5).length, gale: blows.filter(w => w >= 7.5).length, cloudy: noon.filter(k => k > 2).length * 2 > noon.length, clear: noon.length > 8 && noon.filter(k => k === 1).length > 8, high: Math.max(...span(11, 18, q => q[0]), -99), low: Math.min(...span(6, 10, q => q[0]), 99) }, today + d);
  // First the weather itself. On a later day the sky of most of the day.
  const rainy = TITLES[name] === "우산각" || name === "pajeon", kind = l => { const k = kindOf(l.map(sky)); return rainy && k === 5 ? 6 : k; };
  const f = feelsLike(p), T = Math.round(p[0]), n = T - Math.round(f), most = [1, 2, 3].map(k => noon.filter(q => q === k).length), k = !d ? p[3] : wet.length > 1 || (wet.length && mm >= 5) ? kind(wet) : most.indexOf(Math.max(...most)) + 1, heat = name === "melt" || name === "water";
  // Then what it means.
  const why = n >= 2 ? (T < 23 ? "바람 때문에 " : "건조해서 ") : n <= -2 ? "습해서 " : "", means = heat && (d || hot - f >= 2) ? (d ? "낮 체감 " + deg(hot) + "까지 올라요" : "지금 체감 " + deg(f) + ", 낮엔 " + deg(hot)) : d ? "아침 체감 " + deg(f) + ", 저녁 " + deg(feelsLike(back)) : n === 0 ? "체감도 " + deg(f) : why + "체감 " + deg(f);
  const was = at(d - 1, d ? OUT : hour), gap = was ? f - feelsLike(was) : 0, g = Math.round(Math.abs(gap)), than = ["어제", "오늘 아침", "전날"][Math.min(d, 2)];
  const compare = !was ? "" : g < 2 ? than + (than === "어제" ? "랑" : "이랑") + " 비슷해요" : than + "보다 " + g + "° " + (gap < 0 ? (f >= 20 ? "시원해요" : "추워요") : f >= 20 ? "더워요" : f < 8 ? "덜 추워요" : "포근해요");
  // Last the one thing to know besides, long and short: what falls and until when, what to wear on a funny day, a cold evening, else yesterday.
  const zone = WEAR.findIndex(w => wear <= w[1]), clothes = "옷은 " + WEAR[zone][0], drop = Math.round(f - feelsLike(back)), rise = Math.round(hot - feelsLike(go));
  const grave = name === "wind" ? blow >= 17 : name === "snowman" ? cm >= 10 : rainy && (mm >= 80 || blow >= 17 || (mm >= 20 && blow >= 14)), end = grave ? ", 되도록 나가지 마요" : rainy && blow >= 11 ? ", 바람도 세요" : ""; // grave: a day to stay in
  let falls = "", more = compare, less = compare, again = false;
  // The stretch that the cover is about, else the first one: from when, until when, or on and off.
  const runs = []; wet.forEach((h, i) => { if (i && wet[i - 1] === h - 1) runs[runs.length - 1].push(h); else runs.push([h]); });
  const mine = runs.filter(r => r.some(h => (rainy ? sky(h) !== 5 : name !== "snowman" || sky(h) === 5 || sky(h) === 6))), run = mine[0] ?? runs[0];
  if (run) {
    const a = run[0], e = a + run.length, k = kind(run), what = k === 6 ? "비나 눈" : SKIES[k]; again = a === from && e < 22 && mine.slice(1).some(r => r.length > 1);
    falls = again ? what + (k === 5 || k === 6 ? "이" : "가") + " 오다 말다 해요" : a > from ? clock(a) + (e - a > 1 ? "부터 " : "쯤 ") + what : e >= 22 ? (e - a >= 10 ? "종일 " : "밤늦게까지 ") + what : clock(e) + "까지 " + what;
  }
  const FUNNY = { ice: ["나가야 하면 다 껴입어요", "옷은 다 껴입어요"], ibul: [["오늘은", "내일은", "이날은"][Math.min(d, 2)] + " 집이 답이에요"], wind: [gusty(blow), "모자 조심해요"], melt: ["옷은 반팔, 물 자주 마셔요", "물 자주 마셔요"], water: ["옷은 반팔, 그늘로 다녀요", "그늘로 다녀요"], half: [clothes + ", 놀기 딱 좋아요", "놀기 딱 좋아요"], onion: ["낮엔 " + rise + "° 올라요, 겹쳐 입어요", "낮엔 " + rise + "° 올라요"], pajeon: [falls + (end || (mm === null || mm >= 10 ? ", 장화가 좋아요" : "")), falls], snowman: [falls + (falls && ", ") + (grave ? "되도록 나가지 마요" : "길이 미끄러워요"), falls || "길이 미끄러워요"] }[name];
  if (FUNNY) [more, less = more] = FUNNY; else if (falls) { less = falls; more = rainy ? falls + end : falls + (cm >= 1 && !again ? " " + Math.round(cm) + "cm" : ""); }
  else if (!d && hour > 4 && hour < 17 && drop >= 5) more = less = "저녁엔 " + drop + "° 더 추워요";
  else if (name === "gift") more = less = "메리 크리스마스";
  else if (name === "eve" || name === "santa") more = less = "크리스마스이브 표지";
  // What the cover is about stands largest on it: the rain, the snow, the wind. Null: how it feels
  const big = rainy && mm !== null ? { kind: "rain", n: mm } : name === "snowman" && cm !== null ? { kind: "snow", n: cm } : name === "wind" ? { kind: "wind", n: blow } : null;
  return { name, title: TITLES[name], big, grave, gap: was ? gap : null, than, mm, cm, blow, k, night: !d && isDark(hour, partsOf(today).month), T, f, means, more, less, falls, heat, wear, zone, hot, go, back, at };
}
// ---- end of the part that both share

// The scale of the clothes, each as wide as the other: where a feeling lies on it, 0 to 1.
const placeOf = f => { const i = WEAR.findIndex(w => f <= w[1]), lo = i ? WEAR[i - 1][1] : -24, hi = i < 6 ? WEAR[i][1] : 36; return (i + clampTo((f - lo) / (hi - lo), 0.04, 0.96)) / WEAR.length; };
// Each cover for the page: the colour that goes with the clothes, and for the plain ones the title: white or not, its size and its top in % of the width. A funny title is a picture (p). Last the colour of the shade at the foot, by season.
const COVERS = {
  ibul: ["#C03A66", 1, 36, 12.32, "8,48,130"], black: ["#1B4FB3", 1, 26.5, 19.18, "8,48,130"], white: ["#C2447A", 1, 26.5, 18.82, "8,48,130"], snow: ["#C9481F", 1, 35.5, 11.91, "8,48,130"], blue: ["#2A6FB5", 1, 36, 13.25, "8,48,130"], ivory: ["#C4202B", 1, 36, 13.29, "8,48,130"], green: ["#2F7D36", 1, 36, 13.11, "8,48,130"],
  yellow: ["#946800", 1, 36, 13.59, "8,48,130"], gift: ["#C4202B", 1, 36, 13.38, "8,48,130"], santa: ["#C4202B", 1, 36, 12.84, "14,30,104"], navy: ["#2B3E7A", 1, 36, 13.25, "8,48,130"], beige: ["#9A5F1E", 1, 36, 13.29, "8,48,130"], eve: ["#B3292B", 1, 36, 13.15, "14,30,104"], rain: ["#6A44A8", 1, 36, 11.86, "0,72,104"],
  rain2: ["#0E7F6C", 1, 36, 11.8, "0,72,104"], rain3: ["#CF3F35", 1, 36, 11.74, "0,72,104"], knit: ["#BC4316", 1, 36, 13.4, "122,58,6"], shirt: ["#2F70B8", 1, 36, 13.29, "150,40,92"], tee: ["#1D7F68", 1, 36, 12.36, "0,82,74"], melt: ["#CC4560", 1, "p", "0,82,74"], water: ["#1F74B0", 1, "p", "0,82,74"],
  ice: ["#1C6CA8", 1, "p", "8,48,130"], wind: ["#B4292F", 1, "p", "20,58,120"], pajeon: ["#97640A", 1, "p", "0,72,104"], snowman: ["#C4202B", 1, "p", "8,48,130"], onion: ["#B2560F", 1, "p", "122,58,6"], half: ["#2B4A8F", 1, "p", "150,40,92"]
};
// All kinds: the clothes from cold to hot, then the special days, funniest wish first.
const PLAIN = [["이불각", "제일 추운 날", ["ibul"]], ["롱패딩각", "추운 겨울날", ["black", "white"]], ["패딩각", "보통 겨울날", ["blue", "ivory", "yellow", "green", "snow", "santa", "gift"]], ["코트각", "초겨울, 초봄", ["beige", "navy", "eve"]], ["니트각", "봄, 가을", ["knit"]], ["셔츠각", "늦봄, 초가을", ["shirt"]], ["반팔각", "여름", ["tee"]]];
const SPECIAL = [["melt", "체감 33° 이상"], ["water", "체감 30° 이상"], ["ice", "체감 -20° 이하"], ["wind", "바람 초속 8m 이상"], ["pajeon", "비가 20mm 넘거나 오래 오는 날"], ["snowman", "눈이 3cm 넘거나 오래 오는 날"], ["onion", "일교차가 큰 날"], ["half", "날씨 너무 좋은 평일"], ["rain3", "잠깐 비 오는 날"]];
// What a cover would say on its day, for a look at it out of season: sky, temperature, feeling, last line, how much falls or blows.
const SAMPLES = { melt: [1, 34, 36, "옷은 반팔, 물 자주 마셔요"], water: [2, 31, 32, "옷은 반팔, 그늘로 다녀요"], ice: [1, -14, -22, "나가야 하면 다 껴입어요"], wind: [2, 4, -3, "우산이 뒤집히는 바람, 모자 조심해요", 14], pajeon: [4, 17, 16, "종일 비, 장화가 좋아요", 45], snowman: [5, -2, -5, "저녁 7시까지 눈, 길이 미끄러워요", 8], onion: [1, 7, 6, "낮엔 14° 올라요, 겹쳐 입어요"], half: [1, 21, 21, "옷은 셔츠, 놀기 딱 좋아요"], rain: [4, 6, 3, "오후 3시까지 비", 7], rain2: [4, 14, 12, "저녁 6시까지 비", 12], rain3: [7, 28, 30, "오후 4시부터 소나기", 15], ibul: [1, -13, -18, "오늘은 집이 답이에요"], black: [1, -8, -13, "어제보다 5° 추워요"], white: [5, -7, -12, "오후 2시까지 눈 2cm"], blue: [1, 1, -3, "저녁엔 6° 더 추워요"], ivory: [1, 0, -4, "어제보다 3° 추워요"], yellow: [2, 2, -1, "어제랑 비슷해요"], green: [3, 1, -2, "어제보다 2° 추워요"], snow: [5, -1, -4, "저녁 7시까지 눈 1cm"], santa: [2, 1, -2, "크리스마스이브 표지"], gift: [1, 0, -4, "메리 크리스마스"], beige: [1, 9, 7, "어제보다 3° 포근해요"], navy: [3, 8, 6, "어제랑 비슷해요"], eve: [1, 8, 6, "크리스마스이브 표지"], knit: [1, 15, 14, "저녁엔 6° 더 추워요"], shirt: [2, 21, 20, "어제보다 2° 더워요"], tee: [1, 27, 28, "어제보다 3° 더워요"] };
// Fine dust as AirKorea grades it, 1 to 4, the worse of the two kinds: today what the nearest station measures, later what the office expects for the region. Null where nobody says.
const dustOf = ({ air }, iso, d) => { const g = (!d && air?.g) || air?.f?.[iso]; return g ? Math.max(...g) : null; };
const KINDS = { rain: "rain", rain2: "rain", rain3: "rain", pajeon: "rain", snowman: "snow", wind: "wind" }; // which of the three a cover is about
const view = (city, t0, now, d) => { const today = dayOf(now), hour = Math.floor((now - startOf(today)) / HOUR), v = readDay(city.v, Math.round((startOf(today) - t0) / HOUR), hour, today, d); if (!v) return null; const day = partsOf(today + d), temps = [...Array(24).keys()].map(h => v.at(d, h)).filter(Boolean).map(q => q[0]); return { ...v, d, hour, day, date: `${day.month}월 ${day.n}일 ${day.week}요일`, label: d === 0 ? "오늘" : d === 1 ? "내일" : day.week + "요일", lohi: city.lohi[day.iso] ?? (temps.length > 12 ? [Math.min(...temps), Math.max(...temps)] : null), dust: dustOf(city, day.iso, d), now: !v.at(d, OUT) || !v.at(d, HOME), hourOf: h => v.at(d, h), next: h => v.at(d + Math.floor(h / 24), h % 24) }; };
// A day beyond the hours, from the weather office's ten-day forecast: its lowest and highest temperature, the sky and the chance of the morning and of the afternoon. It says nothing of wind and damp, so a quiet day is put in for the feeling.
const farOf = (city, now, d) => { const at = dayOf(now) + d, day = partsOf(at), q = city.far?.[day.iso]; if (!q) return null; const [lo, hi, a, b, pa, pb] = q, feel = p => feelsLike([lo + (hi - lo) * p, 60, 2]), wet = k => k > 3, sky = wet(a) || wet(b) ? Math.max(...[a, b].filter(wet)) : b, some = f => [a, b].filter(f).length, rain = some(k => wet(k) && k !== 5) * 2;
  const name = coverOf({ mm: null, cm: null, wear: (feel(.15) + feel(.6)) / 2, hot: feel(1), cold: feel(.15), rain, snow: some(k => k === 5) * 2, gale: 0, cloudy: b > 2, clear: a === 1 && b === 1, high: hi, low: lo }, at); return { d, day, name, title: TITLES[name], k: sky, lohi: [lo, hi], pop: Math.max(pa, pb), label: d === 1 ? "내일" : day.week + "요일", far: true }; };
export { farOf, HOUR, DAY, OFF, OUT, HOME, SKIES, TITLES, WEAR, COVERS, PLAIN, SPECIAL, SAMPLES, KINDS, sumOf, kindOf, dayOf, startOf, partsOf, clampTo, feelsLike, placeOf, isDark, clock, deg, view };
