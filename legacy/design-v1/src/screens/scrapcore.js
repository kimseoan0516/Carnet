// 스크랩북 핵심 — 아이템 만들기 · 배치 · 그리기 (스크랩북 화면과 꾸미기 스튜디오가 함께 씁니다)
import React, { useEffect, useMemo, useRef } from 'react';
import { View, Text, Animated, Easing, PanResponder, Platform } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useT, alpha, FONTS } from '../theme';
import { T, Icon, Photo } from '../ui';
import { getKV } from '../lib/store';
import { tripDays, stayList } from '../lib/trips';
import { parseYmd, seeded } from '../lib/util';
import { CITY_LATIN, CITY_INFO, COUNTRY_POST, ART } from '../data/art';

// ── 스크랩북 ───────────────────────────────────────────
// 하루(날짜별) 또는 '전체'(여행 통합) 한 장. 사진 · 한 줄 메모 · 오늘의 노래 · 티켓 · 도장 · 날짜 글씨를 자동으로 모으고,
// 끌어서 옮기기 · 크기 · 회전 · 삭제 · 메모 추가 · 다시 섞기 · 고정을 할 수 있어요.
export const CW = 340, CH = 540;
export const LAYOUTS = ['콜라주', '격자', '한 장'];
export const PAD = 10;
export const PAPERS = [
  { id: 'dot', name: '크림 도트', bg: '#F6F0E2', img: 'radial-gradient(rgba(0,0,0,0.06) 1px, transparent 1px)', size: '14px 14px' },
  { id: 'grid', name: '모눈', bg: '#F7F3EA', img: 'linear-gradient(rgba(60,90,130,0.10) 1px, transparent 1px), linear-gradient(90deg, rgba(60,90,130,0.10) 1px, transparent 1px)', size: '16px 16px' },
  { id: 'line', name: '줄지', bg: '#FAF6EC', img: 'repeating-linear-gradient(transparent 0 23px, rgba(70,52,28,0.14) 23px 24px)', size: 'auto' },
  { id: 'kraft', name: '크라프트', bg: '#C9A97A', img: 'radial-gradient(rgba(80,50,20,0.12) 1px, transparent 1.5px)', size: '7px 9px' },
  { id: 'noir', name: '먹지', bg: '#26221D', img: 'radial-gradient(rgba(255,240,210,0.05) 1px, transparent 1px)', size: '12px 12px' },
];
export const paperStyleOf = P => ({ backgroundColor: P.bg, ...(Platform.OS === 'web' ? { backgroundImage: P.img, backgroundSize: P.size } : null) });
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
export const p2 = n => String(n).padStart(2, '0');
export const ALL = 'all';
export const clip = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
// 아이템이 차지하는 대략의 크기 [가로, 세로]
function itemBox(it) {
  if (it.type === 'photo') return [it.w + 14, it.h + 25];
  if (it.type === 'note') return [it.w, Math.max(1, Math.ceil(it.text.length / 5.5)) * 25 + 26];
  if (it.type === 'stamp') return [128, 64];
  if (it.type === 'song') return [it.w, 62];
  if (it.type === 'ticket') return [it.w, 64];
  return [Math.min(CW - 2 * PAD, it.text.length * 15 + 8), 30];                 // 날짜 글씨
}
export const clampPos = (it, p) => {
  const [bw, bh] = itemBox(it);
  return [Math.min(Math.max(PAD, p[0]), Math.max(PAD, CW - bw - PAD)), Math.min(Math.max(PAD, p[1]), Math.max(PAD, CH - bh - PAD)), p[2]];
};
export const fitAll = (pos, items) => Object.fromEntries(items.map(it => [it.id, clampPos(it, pos[it.id] || [PAD, PAD, 0])]));
// 남는 공간의 비율(fx, fy)로 놓아서 어떤 크기여도 종이 밖으로 나가지 않는다
export const frac = (it, fx, fy, rot) => { const [bw, bh] = itemBox(it); return [PAD + fx * (CW - bw - 2 * PAD), PAD + fy * (CH - bh - 2 * PAD), rot]; };
// 시안과 같은 위치 [x, y, 기울기]. 시안에 없는 요소(노래 · 사진 4번째 이후 등)는 빈 자리에 흩뿌려요.
const BASE = {
  '콜라주': { p0: [24, 70, -4], p1: [150, 40, 5], p2: [180, 210, -3], tk0: [30, 300, -6], n1: [40, 395, 2], st: [250, 380, 12], dt: [200, 470, 0], sg0: [140, 328, 3] },
  '격자': { p0: [22, 50, 0], p1: [182, 50, 0], p2: [182, 196, 0], tk0: [22, 262, 0], n1: [190, 350, 0], st: [40, 360, 0], dt: [22, 480, 0], sg0: [22, 420, 0] },
  '한 장': { p0: [80, 40, -2], p1: [30, 270, 3], p2: [210, 280, -4], tk0: [180, 440, 4], n1: [30, 430, -2], st: [250, 30, 14], dt: [20, 20, 0], sg0: [150, 150, 4] },
};
export function layoutFor(name, items) {
  const out = {};
  const base = BASE[name] || BASE['콜라주'];
  let k = 0;
  items.forEach(it => {
    if (base[it.id]) { out[it.id] = base[it.id]; return; }
    const r = seeded(++k * 31 + 7);                         // 시안에 없는 요소
    out[it.id] = clampPos(it, frac(it, r(), r(), (r() - 0.5) * 12));
  });
  return out;
}
export function randomLayout(items, locked, cur, seed) {
  const r = seeded(seed), out = {};
  items.forEach(it => {
    out[it.id] = locked.includes(it.id) && cur[it.id] ? cur[it.id] : clampPos(it, frac(it, r(), r(), (r() - 0.5) * 16));
  });
  return out;
}

// 시안의 티켓: 172×64, 왼쪽 본권(장소 · 제목 · 날짜) + 점선 + 오른쪽 세로 글씨(좌석), 점선 위아래에 둥근 홈
export function TicketView({ top, title, sub, stub, bg = '#F6F0E2' }) {
  const long = String(title || '').length > 12;
  return (
    <View style={{ width: 172, height: 64, flexDirection: 'row', backgroundColor: '#F4E7C8', overflow: 'hidden', shadowColor: '#000', shadowOpacity: 0.16, shadowRadius: 4, shadowOffset: { width: 0, height: 2 } }}>
      <View style={{ width: 130, paddingVertical: 8, paddingHorizontal: 10, borderRightWidth: 1.5, borderRightColor: 'rgba(90,58,26,0.4)', borderStyle: 'dashed', overflow: 'hidden' }}>
        <Text style={{ fontFamily: FONTS.serif[400], fontSize: 7.5, letterSpacing: 1.2, color: '#5a3a1a' }} numberOfLines={1}>{top}</Text>
        <Text style={{ fontFamily: FONTS.latinUp[600], fontSize: long ? 13 : 17, fontWeight: '700', marginTop: 2, lineHeight: long ? 17 : 19, color: '#5a3a1a' }} numberOfLines={1}>{title}</Text>
        {sub ? <Text style={{ fontFamily: FONTS.serif[400], fontSize: 7.5, marginTop: 3, color: '#5a3a1a' }} numberOfLines={1}>{sub}</Text> : null}
      </View>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontFamily: FONTS.serif[400], fontSize: 8.5, letterSpacing: 0.7, color: '#5a3a1a', width: 50, textAlign: 'center', transform: [{ rotate: '90deg' }] }} numberOfLines={1}>{stub || ''}</Text>
      </View>
      <View style={{ position: 'absolute', left: 125, top: -5, width: 10, height: 10, borderRadius: 5, backgroundColor: bg }} />
      <View style={{ position: 'absolute', left: 125, bottom: -5, width: 10, height: 10, borderRadius: 5, backgroundColor: bg }} />
    </View>
  );
}
// 유물(티켓)에서 티켓에 들어갈 글을 뽑는다. 공연 티켓은 시안처럼 장소 · 작품 · 날짜와 시간 · 좌석으로.
export function ticketFields(r) {
  if (r.render === 'opera') return { top: r.venue || 'WIENER STAATSOPER', title: r.work || 'Don Giovanni', sub: r.when || '21.11.2026 · 19:00', stub: r.seat || 'Stehplatz' };
  return { top: r.venue || String(r.k || '').toUpperCase(), title: r.work || r.t, sub: r.when || r.d, stub: r.seat || String(r.k || '') };
}


// 티켓에는 그 여행에서 실제로 본 것을 써요: 공연 → 미술관 → (없으면) 모아 둔 티켓. day 가 없으면 여행 전체에서 고릅니다.
export function realTicket(tripId, day) {
  const any = !day || day === ALL;
  const appr = getKV('appr:' + tripId, { works: [], shows: [] });
  const sh = (appr.shows || []).find(x => x.t && (any || x.day === day));
  if (sh) {
    const seat = ((sh.rows || []).find(r => r[0] === '자리') || [])[1];
    return { top: String(sh.at || sh.kind || '공연').toUpperCase(), title: sh.t, sub: sh.when || '', stub: seat || sh.kind || '' };
  }
  const mu = getKV('stays:' + tripId, []).filter(x => !x.hidden && x.type === '미술관' && x.name && (any || x.day === day)).sort((a, b) => (a.day + a.time < b.day + b.time ? -1 : 1))[0];
  if (mu) return { top: 'MUSEUM', title: mu.name, sub: `${mu.day.slice(5).replace('-', '.')} · ${mu.time}`, stub: '입장' };
  const wk = (appr.works || []).find(x => x.at && (any || x.day === day));
  if (wk) return { top: 'MUSEUM', title: wk.at, sub: wk.day ? wk.day.slice(5).replace('-', '.') : '', stub: '입장' };
  return null;
}

export function ScrapItemBody({ it }) {
  const t = useT();
  if (it.type === 'photo') return <View style={{ backgroundColor: '#fff', padding: 7, paddingBottom: 18, shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 4, shadowOffset: { width: 0, height: 2 } }}>
    <View style={{ position: 'absolute', top: -10, left: '50%', marginLeft: -30, width: 60, height: 20, backgroundColor: alpha(t.accent, 0.28), opacity: 0.85, transform: [{ rotate: '-3deg' }], zIndex: 2 }} />
    <Photo src={it.src} w={it.w} h={it.h} r={0} /></View>;
  if (it.type === 'note') return <View style={{ width: it.w, backgroundColor: '#FFFBEA', paddingVertical: 10, paddingHorizontal: 12, shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 4, shadowOffset: { width: 0, height: 2 } }}><T hand size={16} color="#2b2620" style={{ lineHeight: 22 }}>{it.text}</T></View>;
  if (it.type === 'stamp') return <Postmark a={it.top} b={it.mid} c2={it.bot} accent={t.accent} />;
  if (it.type === 'song') return <View style={{ width: it.w, height: 62, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#EFE6D2', paddingHorizontal: 10, borderRadius: 3, shadowColor: '#000', shadowOpacity: 0.14, shadowRadius: 3 }}>
    <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: '#222', alignItems: 'center', justifyContent: 'center' }}><View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: t.cover }} /></View>
    <View style={{ flex: 1 }}>
      <T size={9} weight={700} color="#8a6f3b" style={{ letterSpacing: 1.2 }}>♪ 오늘의 노래</T>
      <T size={13} weight={600} color="#2b2620" numberOfLines={1} style={{ marginTop: 1 }}>{it.title}</T>
      {it.artist ? <T size={11} color="#7a6f5d" numberOfLines={1}>{it.artist}</T> : null}
    </View></View>;
  if (it.type === 'ticket') return <TicketView top={it.top} title={it.title} sub={it.sub} stub={it.stub} />;
  return <T hand size={20} color="#2b2620">{it.text}</T>;
}

export function ScrapItemView({ it, pos, scale = 1, edit, locked, selected, onMove, onToggleLock, onSelect }) {
  const x = useRef(new Animated.Value(pos[0])).current, y = useRef(new Animated.Value(pos[1])).current, rot = useRef(new Animated.Value(pos[2])).current;
  const drag = useRef(false), start = useRef([0, 0]), lastTap = useRef(0);
  const posRef = useRef(pos); posRef.current = pos;
  const lockRef = useRef(locked); lockRef.current = locked;
  const editRef = useRef(edit); editRef.current = edit;
  const cb = useRef({}); cb.current = { onMove, onToggleLock, onSelect };
  useEffect(() => {
    if (drag.current) return;
    Animated.parallel([
      Animated.timing(x, { toValue: pos[0], duration: 500, easing: Easing.out(Easing.cubic), useNativeDriver: false }),
      Animated.timing(y, { toValue: pos[1], duration: 500, easing: Easing.out(Easing.cubic), useNativeDriver: false }),
      Animated.timing(rot, { toValue: pos[2], duration: 500, useNativeDriver: false }),
    ]).start();
  }, [pos[0], pos[1], pos[2]]);
  const pan = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => editRef.current,
    onMoveShouldSetPanResponder: () => editRef.current,
    onPanResponderGrant: () => {
      const now = Date.now();
      if (now - lastTap.current < 320) { cb.current.onToggleLock(); lastTap.current = 0; } else lastTap.current = now;
      drag.current = !lockRef.current; start.current = [posRef.current[0], posRef.current[1]];
      cb.current.onSelect();
    },
    onPanResponderMove: (e, g) => { if (!drag.current) return; x.setValue(start.current[0] + g.dx); y.setValue(start.current[1] + g.dy); },
    onPanResponderRelease: (e, g) => { if (drag.current && (Math.abs(g.dx) > 3 || Math.abs(g.dy) > 3)) cb.current.onMove([start.current[0] + g.dx, start.current[1] + g.dy, posRef.current[2]]); drag.current = false; },
    onPanResponderTerminate: () => { drag.current = false; },
  }), []);
  const rotate = rot.interpolate({ inputRange: [-360, 360], outputRange: ['-360deg', '360deg'] });
  return (
    <Animated.View {...pan.panHandlers} style={{ position: 'absolute', left: x, top: y, transform: [{ rotate }, { scale }], padding: edit ? 4 : 0, borderWidth: edit ? 1 : 0, borderStyle: selected ? 'solid' : 'dashed', borderColor: selected ? '#2f6fdd' : locked ? '#8a3b2e' : 'rgba(0,0,0,0.25)' }}>
      <ScrapItemBody it={it} />
      {edit && locked ? <View style={{ position: 'absolute', right: -10, top: -10, width: 22, height: 22, borderRadius: 11, backgroundColor: '#8a3b2e', alignItems: 'center', justifyContent: 'center' }}><Icon name="Pin" size={12} color="#fff" /></View> : null}
    </Animated.View>
  );
}

// day: 'YYYY-MM-DD' 또는 'all'(여행 전체). extra: 직접 추가한 글씨 · 메모
export function buildScrapItems(tripId, day, extra = []) {
  const trip = getKV('trips', []).find(x => x.id === tripId);
  const items = [];
  const allPhotos = getKV('photos:' + tripId, []).slice().sort((a, b) => a.ts - b.ts);
  const relics = getKV('relics:' + tripId, []);
  const songs = getKV('songs:' + tripId, {});
  const notes = getKV('daynote:' + tripId, {});
  const sizes = [[150, 190], [180, 130], [130, 130], [140, 170], [160, 120]];
  if (day === ALL) {
    const days = trip ? tripDays(trip) : [];
    const stays = getKV('stays:' + tripId, []).filter(s => !s.hidden);
    const pick = [];                                         // 날짜가 고르게 퍼지도록 최대 5장
    const n = Math.min(4, allPhotos.length);
    for (let i = 0; i < n; i++) pick.push(allPhotos[Math.round(i * (allPhotos.length - 1) / Math.max(1, n - 1))]);
    [...new Map(pick.map(p => [p.id, p])).values()].forEach((p, i) => items.push({ id: 'p' + i, type: 'photo', src: p.src, w: sizes[i % 5][0], h: sizes[i % 5][1] }));
    const noteDays = Object.keys(notes).filter(d => notes[d]).sort();
    const picked = noteDays.length ? [noteDays[noteDays.length - 1]] : [];
    if (!picked.length) { const m = stays.find(s => s.memo); if (m) items.push({ id: 'n1', type: 'note', text: clip(m.memo, 34), w: 130 }); }
    picked.forEach((d, i) => items.push({ id: 'n' + (i + 1), type: 'note', text: clip(notes[d], 34), w: 130 }));
    const sd = Object.keys(songs).filter(d => songs[d]).sort();
    [sd[sd.length - 1]].filter(Boolean).forEach((d, i) => items.push({ id: 'sg' + i, type: 'song', title: songs[d].t, artist: songs[d].a, w: 176 }));
    const rtA = realTicket(tripId, ALL);
    if (rtA) items.push({ id: 'tk0', type: 'ticket', ...rtA, w: 172 });
    else relics.slice(0, 1).forEach((r, i) => items.push({ id: 'tk' + i, type: 'ticket', ...ticketFields(r), w: 172 }));
    const s0 = trip ? parseYmd(trip.start) : new Date(), s1 = trip ? parseYmd(trip.end) : s0;
    const cs = (trip && trip.cities) || [];
    items.push({ id: 'st', type: 'stamp', w: 74, h: 74, top: (CITY_LATIN[cs[0]] || cs[0] || 'CARNET').slice(0, 10).toUpperCase(), mid: `${days.length || 1}일`, bot: String(s0.getFullYear()) });
    items.push({ id: 'dt', type: 'date', text: `${s0.getMonth() + 1}월 ${s0.getDate()}일 – ${s1.getMonth() + 1}월 ${s1.getDate()}일`, w: 160 });
  } else {
    const photos = allPhotos.filter(p => p.day === day);
    const stays = stayList(tripId, day).filter(s => !s.hidden);
    const note = notes[day] || (stays.find(s => s.memo) || {}).memo;
    const city = (stays.find(s => s.city) || {}).city || (trip && trip.cities[0]) || '';
    const d = parseYmd(day);
    photos.slice(0, 3).forEach((p, i) => items.push({ id: 'p' + i, type: 'photo', src: p.src, w: sizes[i][0], h: sizes[i][1] }));
    if (note) items.push({ id: 'n1', type: 'note', text: clip(note, 34), w: 130 });
    const sg = songs[day];
    if (sg) items.push({ id: 'sg0', type: 'song', title: sg.t, artist: sg.a, w: 176 });
    const md = `${p2(d.getMonth() + 1)}.${p2(d.getDate())}`;
    const tk = relics.find(r => r.d === md && r.k === '티켓') || relics.find(r => r.d === md);
    const rtD = realTicket(tripId, day);
    if (rtD) items.push({ id: 'tk0', type: 'ticket', ...rtD, w: 172 });
    else if (tk) items.push({ id: 'tk0', type: 'ticket', ...ticketFields(tk), w: 172 });
    items.push({ id: 'st', type: 'stamp', w: 74, h: 74, top: (CITY_LATIN[city] || city || 'CARNET').slice(0, 10).toUpperCase(), mid: `${d.getDate()}.${ROMAN[d.getMonth()]}`, bot: String(d.getFullYear()) });
    items.push({ id: 'dt', type: 'date', text: `${d.getMonth() + 1}월 ${d.getDate()}일${city ? ', ' + city : ''}`, w: 120 });
  }
  return [...items, ...extra];
}

export const scrapKey = (tripId, day) => `scrap:${tripId}:${day}`;
// 저장본(없으면 기본)에서 화면에 쓸 상태를 만든다
export function loadScrap(tripId, day) {
  const sv = getKV(scrapKey(tripId, day), null) || {};
  const extra = sv.extra || [], hidden = sv.hidden || [];
  const items = buildScrapItems(tripId, day, extra).filter(i => !hidden.includes(i.id));
  const layout = sv.layout || '콜라주';
  const base = layoutFor(layout, items);
  const pos = { ...base, ...(sv.pos ? fitAll(Object.fromEntries(Object.entries(sv.pos).filter(([k]) => items.some(i => i.id === k))), items.filter(i => sv.pos[i.id])) : {}) };
  return { layout, pos, locked: sv.locked || [], hidden, extra, scales: sv.scales || {} };
}


// ── 소인: 물결 줄 + 둥근 도장 (시안의 postmark) ─────────────
export function Postmark({ a, b, c2, accent }) {
  const t = useT();
  const ink = accent || t.accent;
  const f = { color: ink, fontWeight: '700', fontFamily: FONTS.latinUp[600] };
  return (
    <View pointerEvents="none" style={{ width: 128, height: 64, opacity: 0.8, ...(Platform.OS === 'web' ? { mixBlendMode: 'multiply' } : null) }}>
      <Svg width={128} height={64} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
        {[20, 29, 38, 47].map(y => <Path key={y} d={`M58 ${y} q8 -5 16 0 t16 0 t16 0 t16 0`} fill="none" stroke={ink} strokeWidth={1.6} strokeLinecap="round" />)}
      </Svg>
      <View style={{ position: 'absolute', left: 0, top: 2, width: 60, height: 60, borderRadius: 30, borderWidth: 1.8, borderColor: ink, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={[f, { fontSize: 8, letterSpacing: 1.1 }]} numberOfLines={1}>{a}</Text>
        <View style={{ width: 40, height: 1, backgroundColor: ink, marginVertical: 3 }} />
        <Text style={[f, { fontSize: 12 }]}>{b}</Text>
        <View style={{ width: 40, height: 1, backgroundColor: ink, marginVertical: 3 }} />
        <Text style={[f, { fontSize: 8, letterSpacing: 0.8 }]}>{c2}</Text>
      </View>
    </View>
  );
}

// ── 여행 한 장 ─────────────────────────────────────────
export const TRIP_SCRAP_MAX = 7;
const MONTHS_FR = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const cap = w => (w ? w.charAt(0) + w.slice(1).toLowerCase() : w);
// 여행의 날짜별 정보: [{ date, d(일), city('A → B'), img }]
export function tripDayInfos(trip) {
  const stays = getKV('stays:' + trip.id, []).filter(x => !x.hidden);
  const photos = getKV('photos:' + trip.id, []).slice().sort((x, y) => x.ts - y.ts);
  return tripDays(trip).map(date => {
    const st = stays.filter(x => x.day === date).sort((x, y) => (x.time < y.time ? -1 : 1));
    const cs = st.map(x => x.city).filter(Boolean).filter((c, i, arr) => arr.indexOf(c) === i);
    const city = cs.length ? cs.join(' → ') : ((trip.cities && trip.cities[0]) || '');
    const ph = photos.find(x => x.day === date);
    const last = cs[cs.length - 1] || (trip.cities && trip.cities[0]);
    const art = ART.find(x => x.img && x.city === last);
    return { date, d: parseYmd(date).getDate(), city, img: ph ? ph.src : (art ? art.img : null) };
  });
}
export function buildTripScrap(days, trip, seed = 1) {
  const n = days.length;
  const cols = n <= 2 ? n : n <= 4 ? 2 : 3;
  const rows = Math.ceil(n / cols);
  const w = n === 1 ? 168 : n === 2 ? 130 : n <= 4 ? 116 : rows === 2 ? 90 : 68;   // 3줄(7일)일 때도 사진 틀끼리 겹치지 않게
  const ph = w * 0.86 + 32;                // 폴라로이드 높이
  const top = 128, bottom = 418;           // 사진 영역
  const cellW = 316 / cols, cellH = (bottom - top) / rows;
  const r = seeded(seed * 31 + n);
  const els = []; let z = 0;
  const push = (id, d, x, y, rot, sc = 1) => els.push({ id, d, x, y, r: rot, s: sc, z: z++, lock: false });
  const d0 = parseYmd(days[0].date), d1 = parseYmd(days[n - 1].date);
  const range = d0.getMonth() === d1.getMonth() ? `${d0.getDate()} – ${d1.getDate()} ${MONTHS_FR[d1.getMonth()]} ${d1.getFullYear()}`
    : `${d0.getDate()} ${MONTHS_FR[d0.getMonth()]} – ${d1.getDate()} ${MONTHS_FR[d1.getMonth()]} ${d1.getFullYear()}`;
  const lastCity = days[n - 1].city.split(' → ').pop();
  const cp = COUNTRY_POST[(CITY_INFO[lastCity] || {}).country] || { land: 'CARNET', val: ['1,00'] };
  const rom = d => ROMAN[d.getMonth()];

  // 제목 쪽지 (왼쪽 위, 테이프)
  push('tt', { kind: 'paperTitle', title: trip.title, n, range }, 18, 24, -1.5);
  // 우표 한 장 + 그 모서리를 덮는 소인 하나 (실제 엽서처럼)
  push('ps', { kind: 'postage', src: days[n - 1].img, val: cp.val[0], land: cp.land }, 254, 22, 4);
  push('pm', { kind: 'postmark', a: CITY_LATIN[lastCity] || lastCity, b: `${d1.getDate()}.${rom(d1)}`, c2: String(d1.getFullYear()) }, 216, 58, -8);
  // 날짜별 폴라로이드: 격자 기준 + 살짝 흐트러짐, 서로 조금씩 겹침
  days.forEach((day, i) => {
    const row = Math.floor(i / cols);
    const inRow = Math.min(cols, n - row * cols);
    const col = i % cols;
    const rowOffset = (cols - inRow) * cellW / 2;           // 마지막 줄 가운데 정렬
    const cx = 12 + rowOffset + cellW * col + cellW / 2 + (r() - 0.5) * 8;
    const cy = top + cellH * row + cellH / 2 + (r() - 0.5) * 6;
    const dd = parseYmd(day.date);
    const cityName = day.city.split(' → ').pop();
    push('dp' + day.date, { kind: 'dayPolaroid', src: day.img, w, no: i + 1, city: cap(CITY_LATIN[cityName]) || cityName, date: `${dd.getDate()}.${rom(dd)}`, tape: (r() - 0.5) * 16 }, cx - (w + 10) / 2, cy - ph / 2, (r() - 0.5) * 9);
  });
  // 아래: 티켓 + 찢은 메모, 서로 다른 칸에
  const real = realTicket(trip.id, null);
  const relic = getKV('relics:' + trip.id, [])[0];
  const tk = real ? { kind: 'tripTicket', ...real }
    : relic ? { kind: 'tripTicket', ...ticketFields(relic) }
    : { kind: 'tripTicket', top: 'CARNET · ' + (CITY_LATIN[(trip.cities || [])[0]] || 'VOYAGE'), title: trip.title, sub: range, stub: 'Souvenir' };
  push('tk', tk, 18, 448, -3);
  const placeNames = [...new Set(days.map(x => x.city.split(' → ').pop()).filter(Boolean))].slice(0, 2).join(' · ');
  push('ln', { kind: 'typedStrips', lines: [placeNames ? `${placeNames}에서` : '이 여행에서', `보낸 ${n}일.`] }, 212, 450, 0);
  return { els, paper: 'dot' };
}
