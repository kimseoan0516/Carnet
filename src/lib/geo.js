// 현재 위치 · 걷기 기록 · 장소 이름 찾기 (expo-location)
import { useEffect, useState } from 'react';
import * as Location from 'expo-location';
import { getKV, setKV } from './store';
import { haversine, todayYmd } from './util';

let last = null;                     // { ll, acc, at, real }
const subs = new Set();
const emit = () => subs.forEach(f => f());
export const getLast = () => last;

async function ensurePerm() {
  try {
    const p = await Location.getForegroundPermissionsAsync();
    if (p.granted) return true;
    if (!p.canAskAgain) return false;
    return (await Location.requestForegroundPermissionsAsync()).granted;
  } catch (e) { return false; }
}

const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);

export async function locate() {
  if (!(await ensurePerm())) return null;
  try {
    // 위치 서비스가 꺼져 있으면 영원히 기다릴 수 있어서 12초 뒤에는 포기해요 (마지막으로 알던 위치가 있으면 그걸 써요)
    const p = await withTimeout(Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }), 12000).catch(async () => Location.getLastKnownPositionAsync());
    if (!p) return null;
    last = { ll: [p.coords.latitude, p.coords.longitude], acc: p.coords.accuracy, at: Date.now(), real: true }; emit();
    return last;
  } catch (e) { return null; }
}

// 위치 감시는 앱 전체에서 하나만 켜고, 쓰는 화면이 하나도 없으면 꺼요.
let watchSub = null, watchUsers = 0, watchStarting = false;
async function startWatch() {
  if (watchSub || watchStarting) return;
  watchStarting = true;
  try {
    const sub = await Location.watchPositionAsync({ accuracy: Location.Accuracy.Balanced, distanceInterval: 15, timeInterval: 15000 }, p => {
      last = { ll: [p.coords.latitude, p.coords.longitude], acc: p.coords.accuracy, at: Date.now(), real: true }; emit();
    });
    if (watchUsers > 0) watchSub = sub; else sub.remove();
  } catch (e) {}
  watchStarting = false;
}
function stopWatch() { if (watchSub) { watchSub.remove(); watchSub = null; } }

// enabled=false 이면 위치를 묻지도, 감시하지도 않아요 (열려 있을 때만 쓰는 시트용)
export function useGeo(fallbackLL, enabled = true) {
  const [, force] = useState(0);
  const [state, setState] = useState(last ? 'ok' : 'loading');
  useEffect(() => {
    const f = () => force(x => x + 1); subs.add(f);
    return () => { subs.delete(f); };
  }, []);
  useEffect(() => {
    if (!enabled) return undefined;
    let live = true;
    watchUsers++;
    (async () => {
      const r = await locate();
      if (!live) return;
      setState(r ? 'ok' : 'denied');
      if (r) startWatch();
    })();
    return () => { live = false; watchUsers = Math.max(0, watchUsers - 1); if (watchUsers === 0) stopWatch(); };
  }, [enabled]);
  const real = !!(last && last.real);
  return { ll: real ? last.ll : fallbackLL, real, state, acc: last && last.acc, refresh: () => locate().then(r => { setState(r ? 'ok' : 'denied'); if (r) startWatch(); return r; }) };
}

// ── 걷기 모드 (이동 경로 기록) ─────────────────────────
let walkSub = null;
const walkSubs = new Set();
export const isWalking = () => walkSub != null;
export const trackKey = (trip, day) => `track:${trip}:${day}`;

export async function startWalk(tripId) {
  if (walkSub) return true;
  if (!(await ensurePerm())) return false;
  try {
    walkSub = await Location.watchPositionAsync({ accuracy: Location.Accuracy.High, distanceInterval: 10, timeInterval: 5000 }, p => {
      if (p.coords.accuracy > 60) return;
      const k = trackKey(tripId, todayYmd()), arr = getKV(k, []);
      const pt = [+p.coords.latitude.toFixed(6), +p.coords.longitude.toFixed(6), Date.now()];
      const prev = arr[arr.length - 1];
      if (prev && haversine(prev, pt) < 8) return;
      setKV(k, [...arr, pt]);
      last = { ll: [pt[0], pt[1]], acc: p.coords.accuracy, at: Date.now(), real: true }; emit();
    });
  } catch (e) { return false; }
  walkSubs.forEach(f => f());
  return true;
}
export function stopWalk() { if (walkSub) { walkSub.remove(); walkSub = null; } walkSubs.forEach(f => f()); }
export function useWalking() {
  const [w, setW] = useState(isWalking());
  useEffect(() => { const f = () => setW(isWalking()); walkSubs.add(f); return () => walkSubs.delete(f); }, []);
  return w;
}

// ── 장소 이름 찾기 (Nominatim) ─────────────────────────
const TYPE_MAP = [
  [/museum|gallery|artwork/, '미술관'], [/cafe|coffee/, '카페'], [/restaurant|fast_food|bar|pub|biergarten|food_court/, '식당'],
  [/theatre|opera|concert|arts_centre|cinema/, '공연'], [/hotel|hostel|guest_house|apartment|lodging/, '숙소'],
  [/station|tram_stop|bus_stop|subway|railway/, '교통'], [/marketplace|supermarket|mall|shop|bakery|market/, '시장'],
  [/park|garden|castle|church|cathedral|monument|attraction|viewpoint|memorial|palace/, '명소'],
];
export function guessType(cls, typ) { const s = `${cls || ''} ${typ || ''}`; for (const [re, t] of TYPE_MAP) if (re.test(s)) return t; return '명소'; }

let lastReq = 0;
const geoCache = new Map();

// 장소 검색: 이름으로 찾은 실제 장소 목록(정확한 좌표 포함)을 돌려줘요. near=[lat,lng] 가 있으면 그 근처를 먼저 보여줘요.
const searchCache = new Map();
export async function searchPlaces(q, near) {
  q = (q || '').trim(); if (q.length < 2) return [];
  const key = q + '|' + (near ? near.map(x => x.toFixed(1)).join(',') : '');
  if (searchCache.has(key)) return searchCache.get(key);
  const wait = Math.max(0, lastReq + 1100 - Date.now()); lastReq = Date.now() + wait;
  if (wait) await new Promise(r => setTimeout(r, wait));
  const view = near ? `&viewbox=${near[1] - 1.5},${near[0] + 1.5},${near[1] + 1.5},${near[0] - 1.5}` : '';
  const r = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=8&addressdetails=1&accept-language=ko${view}&q=${encodeURIComponent(q)}`);
  if (!r.ok) throw new Error('search');
  const arr = await r.json();
  const out = arr.map(j => {
    const a = j.address || {};
    const name = j.name || (j.display_name || '').split(',')[0];
    const city = a.city || a.town || a.village || a.municipality || a.county || '';
    const sub = [a.road, a.house_number].filter(Boolean).join(' ') || a.suburb || a.city_district || city;
    return { name, sub: [sub, a.country].filter(Boolean).join(' · '), ll: [parseFloat(j.lat), parseFloat(j.lon)], type: guessType(j.category, j.type), city };
  }).filter(p => p.name && isFinite(p.ll[0]) && isFinite(p.ll[1]));
  searchCache.set(key, out); return out;
}
export async function reverseGeocode(ll) {
  const key = ll.map(x => x.toFixed(4)).join(',');
  if (geoCache.has(key)) return geoCache.get(key);
  const wait = Math.max(0, lastReq + 1100 - Date.now()); lastReq = Date.now() + wait;
  if (wait) await new Promise(r => setTimeout(r, wait));
  try {
    const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=18&addressdetails=1&accept-language=ko&lat=${ll[0]}&lon=${ll[1]}`);
    if (!r.ok) throw 0;
    const j = await r.json(); const a = j.address || {};
    const sub = [a.road, a.house_number].filter(Boolean).join(' ') || a.suburb || a.city_district || a.city || '';
    const out = { name: j.name || null, sub, type: guessType(j.category, j.type), city: a.city || a.town || a.village || '' };
    geoCache.set(key, out); return out;
  } catch (e) { return null; }
}
