// 수첩 · 하루 · 머문 곳 — 데이터 모델과 사진으로 하루 만들기
import { getKV, setKV, delKV, kvKeys, useKV } from './store';
import { storePhotoFromAsset } from './media';
import { delSrc } from './blobs';
import { reverseGeocode } from './geo';
import { LANDMARKS, nearestCity, CITY_INFO } from '../data/art';
import { FOOTSTEPS } from '../data/culture';
import { haversine, ymd, todayYmd, rangeDays, diffDays, uid, hhmm, toMin, fromMin, fmtDur, fmtDist, timeOfDay, addDays } from './util';

// kv 키: trips · stays:<trip> · photos:<trip> · track:<trip>:<day> …
export const useTrips = () => useKV('trips', []);
export const useStays = id => useKV('stays:' + id, []);
export const usePhotos = id => useKV('photos:' + id, []);

export function tripDays(t) { return t ? rangeDays(t.start, t.end) : []; }
export function tripStatus(t) {
  const today = todayYmd();
  if (today < t.start) return '예정';
  if (today <= t.end) return '여행 중';
  return getKV('retro:' + t.id, null) && getKV('retro:' + t.id, {}).done ? '회고 완료' : '지난 여행';
}
export function defaultDay(t) {
  const today = todayYmd();
  if (today >= t.start && today <= t.end) return today;
  return today < t.start ? t.start : t.end;
}
export function tripCities(t) { return t.cities && t.cities.length ? t.cities : []; }

export function createTrip({ title, cities, cover, start, end, photo }) {
  const t = { id: uid('t'), title, cities, sub: cities.join(' · '), start, end, cover, photo: photo || null, created: Date.now() };
  setKV('trips', [t, ...getKV('trips', [])]);
  return t;
}
export function updateTrip(id, patch) {
  setKV('trips', getKV('trips', []).map(t => t.id === id ? { ...t, ...patch, sub: (patch.cities || t.cities || []).join(' · ') } : t));
}
export function deleteTrip(id) {
  // 이 수첩이 쓰던 사진 · 소리 파일을 먼저 지워 저장 공간을 돌려줘요 (번들 사진 'img/…' 은 건드리지 않아요)
  const srcs = new Set();
  const add = s => { if (typeof s === 'string' && /^(f:|db:)/.test(s)) srcs.add(s); };
  getKV('photos:' + id, []).forEach(p => add(p.src));
  getKV('relics:' + id, []).forEach(r => add(r.src));
  getKV('sounds:' + id, []).forEach(s => { add(s.src); add(s.img); });
  getKV('scrapimgs:' + id, []).forEach(add);
  getKV('stays:' + id, []).forEach(s => (s.photos || []).forEach(add));
  // 다른 수첩이 같은 파일을 쓰고 있으면 남겨 둬요
  const others = new Set();
  getKV('trips', []).filter(t => t.id !== id).forEach(t => {
    getKV('photos:' + t.id, []).forEach(p => others.add(p.src));
    getKV('relics:' + t.id, []).forEach(r => others.add(r.src));
    getKV('sounds:' + t.id, []).forEach(s => others.add(s.src));
    getKV('stays:' + t.id, []).forEach(s => (s.photos || []).forEach(x => others.add(x)));
  });
  srcs.forEach(s => { if (!others.has(s)) Promise.resolve(delSrc(s)).catch(() => {}); });
  setKV('trips', getKV('trips', []).filter(t => t.id !== id));
  for (const p of ['stays:', 'photos:', 'read:', 'questions:', 'dialog:', 'dialogd:', 'daynote:', 'retro:', 'relics:', 'sounds:', 'songs:', 'dayq:', 'dayqa:', 'dayqs:', 'firsts:', 'exhibit:', 'scrap:', 'scrapimgs:', 'scraptrip:', 'dictx:', 'appr:', 'courage:', 'future:'])
    delKV(p + id);
  kvKeys('track:' + id + ':').forEach(delKV);
  kvKeys('scrap:' + id).forEach(delKV);
  kvKeys('scrapdeco:' + id).forEach(delKV);
}

// ── 머문 곳 → 타임라인(이동 포함) ───────────────────────
export function stayList(tripId, day) {
  return getKV('stays:' + tripId, []).filter(s => s.day === day).sort((a, b) => toMin(a.time) - toMin(b.time));
}
export function modeFor(distM, min) {
  const kmh = min > 0 ? distM / 1000 / (min / 60) : 0;
  if (distM < 1500 || kmh < 6.5) return 'walk';
  if (kmh < 22) return 'tram';
  return 'train';
}
export const MODE_LABEL = { walk: '걸어서', tram: '트램', bus: '버스', train: '기차', car: '택시' };
export function buildTimeline(stays) {
  const out = [];
  stays.forEach((s, i) => {
    if (i > 0 && !s.hidden) {
      const prev = [...stays.slice(0, i)].reverse().find(x => !x.hidden);
      if (prev) {
        const dist = prev.ll && s.ll ? haversine(prev.ll, s.ll) : 0;
        const min = Math.max(0, toMin(s.time) - toMin(prev.end));
        const mode = s.modeBefore || modeFor(dist, min);
        out.push({ kind: 'move', mode, label: MODE_LABEL[mode], dur: fmtDur(min), dist: dist ? fmtDist(dist) : '', distM: dist, min });
      }
    }
    if (!s.hidden) out.push({ kind: 'stay', ...s });
  });
  return out;
}

export function dayStats(tripId, day) {
  const stays = stayList(tripId, day).filter(s => !s.hidden);
  const tl = buildTimeline(stays);
  const track = getKV(`track:${tripId}:${day}`, []);
  let walkM = 0;
  if (track.length > 1) for (let i = 1; i < track.length; i++) walkM += haversine(track[i - 1], track[i]);
  else tl.filter(m => m.kind === 'move' && m.mode === 'walk').forEach(m => { walkM += m.distM || 0; });
  const photos = getKV('photos:' + tripId, []).filter(p => p.day === day).length;
  const read = getKV('read:' + tripId, []).filter(r => (typeof r === 'string' ? false : r.day === day)).length;
  return { places: stays.length, km: walkM / 1000, steps: Math.round(walkM / 0.75), photos, stories: read };
}
export function tripStats(t) {
  const days = tripDays(t);
  let places = 0, km = 0, steps = 0;
  days.forEach(d => { const s = dayStats(t.id, d); places += s.places; km += s.km; steps += s.steps; });
  const photos = getKV('photos:' + t.id, []).length;
  const stays = getKV('stays:' + t.id, []);
  const cities = new Set(stays.map(s => s.city).filter(Boolean));
  (t.cities || []).forEach(c => cities.add(c));
  return { days: days.length, cities: cities.size, places, km, steps, photos, stories: getKV('read:' + t.id, []).length };
}

// ── 사진 → 머문 곳 묶기 ─────────────────────────────────
const STAY_RADIUS = 160, STAY_GAP_MIN = 50;

function clusterDay(photos) {
  const sorted = [...photos].sort((a, b) => a.ts - b.ts);
  const clusters = [];
  for (const p of sorted) {
    const c = clusters[clusters.length - 1];
    if (c) {
      const gapMin = (p.ts - c.photos[c.photos.length - 1].ts) / 60000;
      const near = p.ll && c.ll ? haversine(p.ll, c.ll) <= STAY_RADIUS : !p.ll || !c.ll;   // 위치 없는 사진은 앞뒤 시각이 가까우면 합침
      if (gapMin <= STAY_GAP_MIN && near) {
        c.photos.push(p);
        if (!c.ll && p.ll) c.ll = p.ll;
        else if (c.ll && p.ll) { const n = c.photos.filter(x => x.ll).length; c.ll = [(c.ll[0] * (n - 1) + p.ll[0]) / n, (c.ll[1] * (n - 1) + p.ll[1]) / n]; }
        continue;
      }
    }
    clusters.push({ photos: [p], ll: p.ll || null });
  }
  return clusters;
}

const TYPE_DEFAULT = '?';
function nearLandmarks(ll, city, max = 3) {
  if (!ll) return [];
  return LANDMARKS.map(l => ({ ...l, d: haversine(ll, l.ll) })).filter(l => l.d < 400).sort((a, b) => a.d - b.d).slice(0, max);
}

// 새로 만든 머문 곳에 이름 붙이기: 랜드마크가 80m 안이면 바로, 아니면 지도 서비스, 그래도 모르면 후보만
async function nameCluster(st, { useNet }) {
  const near = nearLandmarks(st.ll, st.city);
  st.candidates = near.map(l => ({ n: l.n, t: `${l.t} · ${Math.round(l.d / 10) * 10}m`, type: l.t }));
  if (near[0] && near[0].d <= 80) { st.name = near[0].n; st.type = near[0].t; st.sub = near[0].t; return; }
  if (useNet && st.ll) {
    const g = await reverseGeocode(st.ll);
    if (g) {
      if (g.name) { st.name = g.name; st.type = g.type; st.sub = g.sub || g.type; return; }
      if (g.sub) st.sub = g.sub;
      if (g.type && g.type !== '명소') st.candidates.push({ n: g.sub || g.type, t: `${g.type} · 근처`, type: g.type });
    }
  }
  st.name = null; st.type = TYPE_DEFAULT;
  if (!st.sub) st.sub = st.ll ? `좌표 ${st.ll[0].toFixed(3)}, ${st.ll[1].toFixed(3)}` : '위치 정보 없음';
}

export async function importPhotos(trip, files, { onProgress, useNet = true } = {}) {
  const exist = getKV('photos:' + trip.id, []);
  const seen = new Set(exist.map(p => p.key));
  const newPhotos = [];
  let i = 0;
  for (const f of files) {
    i++; onProgress && onProgress({ phase: 'read', done: i, total: files.length });
    const ts = f.ts || f.lastModified || Date.now();
    const key = `${f.name}|${f.size}|${ts}`;
    if (seen.has(key)) continue;
    const src = await storePhotoFromAsset(f.uri, f.w);
    newPhotos.push({ id: uid('p'), key, src, ts, ll: f.ll || null, day: ymd(new Date(ts)), tags: [], hadTime: !!f.ts });
  }
  if (!newPhotos.length) return { photos: 0, stays: 0, days: 0, trip };

  // 여행 기간을 사진 날짜까지 넓히기
  const days = [...new Set(newPhotos.map(p => p.day))].sort();
  let start = trip.start, end = trip.end;
  if (days[0] < start) start = days[0];
  if (days[days.length - 1] > end) end = days[days.length - 1];
  // 도시 추정
  const cs = new Set(trip.cities || []);
  newPhotos.forEach(p => { if (p.ll) { const c = nearestCity(p.ll); if (c) cs.add(c); } });
  onProgress && onProgress({ phase: 'stay' });

  const byDay = {};
  newPhotos.forEach(p => (byDay[p.day] = byDay[p.day] || []).push(p));
  const stays = getKV('stays:' + trip.id, []);
  const made = [];
  for (const [day, ps] of Object.entries(byDay)) {
    for (const c of clusterDay(ps)) {
      const t0 = new Date(c.photos[0].ts), t1 = new Date(c.photos[c.photos.length - 1].ts);
      let a = toMin(hhmm(t0)), b = toMin(hhmm(t1));
      if (b - a < 10) b = Math.min(1439, a + 10);
      const st = { id: uid('s'), day, time: fromMin(a), end: fromMin(b), name: null, sub: '', type: TYPE_DEFAULT, ll: c.ll, photos: c.photos.map(p => p.src), city: c.ll ? nearestCity(c.ll) : null, auto: true };
      c.photos.forEach(p => { p.stay = st.id; });
      made.push(st);
    }
  }
  let k = 0;
  for (const st of made) {
    k++; onProgress && onProgress({ phase: 'name', done: k, total: made.length });
    await nameCluster(st, { useNet });
  }
  // 사진 태그 (서랍용 자동 태그)
  const stById = Object.fromEntries(made.map(s => [s.id, s]));
  newPhotos.forEach(p => {
    const st = stById[p.stay]; const h = new Date(p.ts).getHours();
    p.tags = [st && st.city, st && st.type && st.type !== '?' ? st.type : null, timeOfDay(h)].filter(Boolean);
  });
  // 겹치는 시간대의 기존 머문 곳과 합치기는 하지 않고 시각순으로 둡니다
  setKV('stays:' + trip.id, [...stays, ...made]);
  setKV('photos:' + trip.id, [...exist, ...newPhotos]);
  const nt = { start, end, cities: [...cs] };
  if (!trip.photo) nt.photo = newPhotos[0].src;
  updateTrip(trip.id, nt);
  onProgress && onProgress({ phase: 'done' });
  return { photos: newPhotos.length, stays: made.length, days: days.length, named: made.filter(s => s.name).length };
}

// ── 지금 남기기: 사진 · 메모를 머문 곳에 붙이거나 새 머문 곳 만들기 ──
export async function addMoment(trip, { uri, w, text, tags = [], ll, kind = 'moment' }) {
  const now = new Date(), day = ymd(now), mins = toMin(hhmm(now));
  let src = null;
  if (uri) {
    src = await storePhotoFromAsset(uri, w);
    const ph = getKV('photos:' + trip.id, []);
    setKV('photos:' + trip.id, [...ph, { id: uid('p'), src, ts: now.getTime(), ll: ll || null, day, tags: [...tags], hadTime: true }]);
  }
  let stays = getKV('stays:' + trip.id, []);
  // 같은 날, 시간이 겹치거나 40분 안에 있고 100m 안쪽인 머문 곳 찾기
  let target = stays.find(s => s.day === day && !s.hidden && mins >= toMin(s.time) - 40 && mins <= toMin(s.end) + 40 && (!ll || !s.ll || haversine(ll, s.ll) < 150));
  if (!target) {
    target = { id: uid('s'), day, time: hhmm(now), end: fromMin(Math.min(1439, mins + 10)), name: null, sub: '', type: TYPE_DEFAULT, ll: ll || null, photos: [], city: (ll && nearestCity(ll)) || (trip.cities && trip.cities.length === 1 ? trip.cities[0] : null), auto: true };
    await nameCluster(target, { useNet: getKV('settings', {}).geo !== false });
    stays = [...stays, target];
  } else if (mins > toMin(target.end)) target = { ...target, end: hhmm(now) };
  const upd = { ...target, photos: src ? [...(target.photos || []), src] : target.photos || [] };
  if (text) upd.memo = upd.memo ? upd.memo + '\n' + text : text;
  if (mins > toMin(upd.end)) upd.end = hhmm(now);
  setKV('stays:' + trip.id, stays.some(s => s.id === upd.id) ? stays.map(s => s.id === upd.id ? upd : s) : [...stays, upd]);
  if (tags.includes('#작은용기')) {
    const c = getKV('courage:' + trip.id, []);
    setKV('courage:' + trip.id, [{ id: uid('c'), t: text || '작은 용기', at: `${upd.name || '이름 없는 곳'} · ${day.slice(5).replace('-', '.')} ${hhmm(now)}`, img: src, ts: now.getTime() }, ...c]);
  }
  if (tags.includes('#궁금해요') && text) {
    const q = getKV('questions:' + trip.id, []);
    setKV('questions:' + trip.id, [{ id: uid('q'), q: text, at: `${upd.name || '이름 없는 곳'} · ${day.slice(5).replace('-', '.')}`, s: 0 }, ...q]);
  }
  return upd;
}

export function oneYearAgo() {
  const t = new Date(); const md = ymd(t).slice(5);
  for (const trip of getKV('trips', [])) {
    for (const d of tripDays(trip)) {
      if (d.slice(5) === md && d.slice(0, 4) < String(t.getFullYear()) && stayList(trip.id, d).length) return { trip, day: d };
    }
  }
  return null;
}
export { CITY_INFO };

// 위치를 알 수 없을 때 기준점: 오늘(또는 기본 날짜)의 마지막 머문 곳 → 가장 최근 머문 곳 → null
export function lastStayLL(t) {
  const stays = getKV('stays:' + t.id, []).filter(s => s.ll && !s.hidden);
  const day = defaultDay(t);
  const todays = stays.filter(s => s.day === day).sort((a, b) => toMin(a.time) - toMin(b.time));
  if (todays.length) return todays[todays.length - 1].ll;
  if (stays.length) return stays.slice().sort((a, b) => (a.day + a.time < b.day + b.time ? 1 : -1))[0].ll;
  return null;
}

// 지금 있는 도시: 오늘(또는 기본 날짜)의 마지막 머문 곳 → 아무 머문 곳 → 수첩의 첫 도시
export function currentCity(t) {
  const stays = getKV('stays:' + t.id, []).filter(s => s.city);
  const day = defaultDay(t);
  const todays = stays.filter(s => s.day === day).sort((a, b) => toMin(a.time) - toMin(b.time));
  if (todays.length) return todays[todays.length - 1].city;
  if (stays.length) return stays.slice().sort((a, b) => (a.day + a.time < b.day + b.time ? 1 : -1))[0].city;
  return (t.cities && t.cities[0]) || '빈';
}

// 내 동선(머문 곳)이 예술가의 발자취 장소 150m 안에 있으면 '가 본 곳' 으로 자동 표시
export function autoVisitedFootsteps() {
  const out = {};
  const all = getKV('trips', []).flatMap(tr => getKV('stays:' + tr.id, []));
  Object.values(FOOTSTEPS).forEach(a => a.places.forEach(p => { if (all.some(s => s.ll && !s.hidden && haversine(s.ll, p.ll) < 150)) out[p.n] = true; }));
  return out;
}
export function footstepsVisitedCount() {
  const manual = getKV('foot', {}), auto = autoVisitedFootsteps();
  const names = new Set(Object.values(FOOTSTEPS).flatMap(a => a.places.map(p => p.n)));
  let n = 0; names.forEach(k => { if (k in manual ? manual[k] : auto[k]) n++; });
  return n;
}
