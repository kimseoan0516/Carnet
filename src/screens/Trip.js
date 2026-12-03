// 여행 탭 — 한 권의 요약, 날짜별 페이지, 되돌아보기, 스크랩북, 모음, 내보내기
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Pressable, PanResponder, Animated, Easing, Platform, useWindowDimensions } from 'react-native';
import { useT, COVERS } from '../theme';
import { setScrollLock, canvasTouch, T, H, Hand, Label, Icon, Card, Btn, Chip, Photo, HScroll, SectionHead, Seg, Page, ListRow, Pill, Field, Empty, IconBtn, BookCover, Scrim, Grid, OrnLabel, useApp } from '../ui';
import { register, nav } from '../nav';
import { TopBar, SubText } from './common';
import { TripEditSheet } from './Shelf';
import { TextSheet } from './shared';
import { ExportSheet } from './Tweaks';
import CMap from '../map/CMap';
import { useKV, getKV, useStoreVersion } from '../lib/store';
import { tripDays, tripStats, dayStats, stayList, buildTimeline, footstepsVisitedCount } from '../lib/trips';
import { CROSSINGS } from '../data/culture';
import { saveViewAsImage } from '../lib/exporter';
import { DecoView, StudioEl, makeTools, ElToolbar, ElEditSheet } from './ScrapStudio';
import { storePhotoFromAsset, pickPhotos } from '../lib/media';
import { TRIP_SCRAP_MAX, buildTripScrap, tripDayInfos, PAPERS, paperStyleOf, CW, CH, PAD, LAYOUTS, ALL, ScrapItemBody, ScrapItemView, buildScrapItems, loadScrap, layoutFor, randomLayout, clampPos, frac, scrapKey, clip } from './scrapcore';
import { CITY_INFO, ART } from '../data/art';
import { COLLECT } from '../data';
import { LEGACY_QUESTIONS } from '../data/questions';
import { fmtRange, fmtMD, fmtMDdot, weekOf, parseYmd, fmtDot, seeded, uid, toMin } from '../lib/util';

export function useDayPhotos(tripId) {
  const [photos] = useKV('photos:' + tripId, []);
  return photos;
}

const DAY_COLORS = ['#B8741F', '#3F8C63', '#3B5BA8', '#7B2B25', '#7B4A8C', '#2D6A6A', '#A8465A'];
const ICONS = { prologue: 'Clapperboard', footsteps: 'Footprints', cross: 'GitMerge', dict: 'BookA', q: 'MessageCircleQuestion', courage: 'Flame', future: 'Mail', relic: 'Ticket', firsts: 'Sparkles', postcard: 'AudioLines' };
const SCREEN = { prologue: 'Prologue', footsteps: 'Footsteps', cross: 'Crossings', dict: 'Dict', q: 'Questions', courage: 'Courage', future: 'Future', relic: 'Relics', firsts: 'Firsts', postcard: 'SoundPostcard' };
const HEART = [
  { id: 'Dialog', ic: 'MessagesSquare', t: '나와의 대화', s: '출발 전부터 돌아온 뒤까지 이어지는 질문' },
  { id: 'Soundtrack', ic: 'Disc3', t: '여행 사운드트랙', s: '하루 한 곡 앨범' },
  { id: 'FirstLast', ic: 'BookOpenText', t: '도시의 첫 장과 마지막 장', s: '도시마다 처음과 끝의 사진' },
  { id: 'Drawer', ic: 'Archive', t: '기억의 서랍', s: '태그를 겹쳐 사진 찾기' },
];

function useCounts(trip) {
  useStoreVersion();
  const id = trip.id, g = (k, d) => getKV(k, d);
  const films = g('films', {}), foot = g('foot', {});
  return {
    prologue: `보고 싶어요 ${Object.values(films).filter(v => v.s === 'want').length}`,
    footsteps: `${footstepsVisitedCount()}곳`,
    cross: `${Object.keys(CROSSINGS).length}곳`,
    dict: g('dictx:' + id, []).length,
    q: g('questions:' + id, []).length,
    courage: g('courage:' + id, []).length,
    future: g('future:' + id, []).length,
    relic: g('relics:' + id, []).length,
    firsts: `${g('firsts:' + id, []).filter(x => x.done).length}`,
    postcard: g('sounds:' + id, []).length,
  };
}

// ── 발견과 수집: 처음엔 몇 가지만 · 편집(숨기기 · 순서 바꾸기) ──────────
const { style: canvasTouchStyle, ...canvasTouchProps } = canvasTouch;
const COLLECT_FIRST = 4, ROW_H = 62;
function EditRow({ c, idx, shift, dragging, dy, onDrag, onDrop, onToggle, hidden }) {
  const t = useT();
  const ref = useRef({});
  ref.current = { idx, onDrag, onDrop, id: c.id };
  const pan = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: () => ref.current.onDrag(ref.current.id, 0),
    onPanResponderMove: (_, g) => ref.current.onDrag(ref.current.id, g.dy),
    onPanResponderRelease: (_, g) => ref.current.onDrop(ref.current.id, g.dy),
    onPanResponderTerminate: (_, g) => ref.current.onDrop(ref.current.id, g.dy),
  }), []);
  return (
    <View style={{ height: ROW_H, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, backgroundColor: dragging ? t.sunk : t.surface, borderBottomWidth: 1, borderBottomColor: t.line, opacity: hidden ? 0.6 : 1,
      transform: [{ translateY: dragging ? dy : shift }], zIndex: dragging ? 10 : 0, ...(dragging ? { shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 4 } : null) }}>
      <Icon name={ICONS[c.id]} size={20} color="accent" />
      <View style={{ flex: 1, minWidth: 0 }}><T size={15} weight={600} numberOfLines={1}>{c.t}</T></View>
      <Pressable onPress={() => onToggle(c.id)} hitSlop={6} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 6, paddingHorizontal: 9, borderRadius: 999, borderWidth: 1, borderColor: t.line }}>
        <Icon name={hidden ? 'Eye' : 'EyeOff'} size={14} color="ink2" /><T size={12.5} color="ink2">{hidden ? '보이기' : '숨기기'}</T>
      </Pressable>
      {hidden ? null : <View {...pan.panHandlers} style={{ width: 36, height: ROW_H, alignItems: 'center', justifyContent: 'center', ...(Platform.OS === 'web' ? { cursor: 'grab', touchAction: 'none', userSelect: 'none' } : null) }}><Icon name="Menu" size={22} color="ink3" /></View>}
    </View>
  );
}

function CollectSection({ counts }) {
  const t = useT();
  const [stored, setStored] = useKV('collectcfg', { order: [], hidden: [] });
  // 저장이 끝나기 전에도 화면은 바로 새 순서로 보이게 (놓는 순간 제자리로 튀지 않도록)
  const [local, setLocal] = useState(null);
  useEffect(() => { setLocal(null); }, [stored]);
  const cfg = local || stored;
  const setCfg = v => { setLocal(v); setStored(v); };
  const [editing, setEditing] = useState(false);
  const [more, setMore] = useState(false);
  const [drag, setDrag] = useState(null);   // { id, dy }
  const ids = COLLECT.map(c => c.id);
  const order = [...cfg.order.filter(i => ids.includes(i)), ...ids.filter(i => !cfg.order.includes(i))];
  const hiddenIds = cfg.hidden.filter(i => ids.includes(i));
  const byId = Object.fromEntries(COLLECT.map(c => [c.id, c]));
  const visible = order.filter(i => !hiddenIds.includes(i));
  const save = (o, h) => setCfg({ order: o, hidden: h });
  const toggle = id => save(order, hiddenIds.includes(id) ? hiddenIds.filter(x => x !== id) : [...hiddenIds, id]);
  const fromIdx = drag ? visible.indexOf(drag.id) : -1;
  const target = drag ? Math.max(0, Math.min(visible.length - 1, Math.round(fromIdx + drag.dy / ROW_H))) : -1;
  const clampDy = (id, dy) => { const f = visible.indexOf(id); return Math.max(-f * ROW_H, Math.min((visible.length - 1 - f) * ROW_H, dy)); };
  const onDrag = (id, dy) => setDrag({ id, dy: clampDy(id, dy) });
  const onDrop = (id, dy) => {
    const from = visible.indexOf(id), to = Math.max(0, Math.min(visible.length - 1, Math.round(from + clampDy(id, dy) / ROW_H)));
    if (from < 0 || from === to) { setDrag(null); return; }
    const v = visible.slice(); v.splice(from, 1); v.splice(to, 0, id);
    save([...v, ...order.filter(i => hiddenIds.includes(i))], hiddenIds);
    setDrag(null);
  };
  const shiftOf = i => { if (!drag || i === fromIdx) return 0; if (fromIdx < target && i > fromIdx && i <= target) return -ROW_H; if (fromIdx > target && i < fromIdx && i >= target) return ROW_H; return 0; };
  const shown = more ? visible : visible.slice(0, COLLECT_FIRST);
  return (
    <View>
      <SectionHead title="발견과 수집" action={editing ? '완료' : '편집'} onAction={() => { setEditing(!editing); setDrag(null); }} />
      <View style={{ paddingHorizontal: 16 }}>
        {editing ? <>
          <T size={12.5} color="ink3" style={{ marginBottom: 8, lineHeight: 18 }}>오른쪽 ≡ 를 잡고 위아래로 끌어 순서를 바꾸고, 필요 없는 기능은 숨기세요. 숨겨도 기록은 그대로 남아요.</T>
          <Card pad={0}><View style={{ overflow: 'visible' }}>
            {visible.map((id, i) => <EditRow key={id} c={byId[id]} idx={i} shift={shiftOf(i)} dragging={!!drag && drag.id === id} dy={drag ? drag.dy : 0} onDrag={onDrag} onDrop={onDrop} onToggle={toggle} />)}
          </View></Card>
          {hiddenIds.length ? <>
            <T size={12.5} color="ink3" style={{ marginTop: 16, marginBottom: 8 }}>숨긴 기능 {hiddenIds.length}개</T>
            <Card pad={0}>{hiddenIds.map(id => <EditRow key={id} c={byId[id]} idx={0} shift={0} hidden onDrag={() => {}} onDrop={() => {}} onToggle={toggle} />)}</Card>
          </> : null}
        </> : <>
          {visible.length ? <Card pad={0}><View style={{ paddingHorizontal: 16 }}>
            {shown.map((id, i) => { const c = byId[id]; return <ListRow key={id} icon={ICONS[id]} title={c.t} sub={c.s} last={i === shown.length - 1} onPress={() => nav.push(SCREEN[id])} right={<T size={13} color="ink3">{counts[id]}</T>} />; })}
          </View></Card> : <T size={13.5} color="ink3" style={{ paddingVertical: 8 }}>모든 기능을 숨겼어요 · 편집에서 다시 보이게 할 수 있어요</T>}
          {visible.length > COLLECT_FIRST ? <Btn full kind="ghost" onPress={() => setMore(!more)} style={{ marginTop: 8 }}>{more ? '접기' : `더보기 · ${visible.length - COLLECT_FIRST}개`}</Btn> : null}
        </>}
      </View>
    </View>
  );
}

export function TripTab() {
  const { trip, openAppearance } = useApp();
  const t = useT();
  useStoreVersion();
  const [edit, setEdit] = useState(false);
  const [exp, setExp] = useState(false);
  const [stays] = useKV('stays:' + trip.id, []);
  const [retro] = useKV('retro:' + trip.id, {});
  const photos = useDayPhotos(trip.id);
  const s = tripStats(trip);
  const days = tripDays(trip);
  const counts = useCounts(trip);
  const scrapDay = days.find(d => photos.some(p => p.day === d)) || trip.start;

  // 도시별 머문 날 수
  const cityDays = {};
  stays.forEach(x => { if (x.city) (cityDays[x.city] = cityDays[x.city] || new Set()).add(x.day); });
  (trip.cities || []).forEach(c => { if (!cityDays[c]) cityDays[c] = new Set(); });
  const cityList = Object.keys(cityDays).filter(c => CITY_INFO[c]);
  // 날짜 순으로 도시를 이은 선
  const order = [];
  stays.slice().sort((a, b) => (a.day + a.time < b.day + b.time ? -1 : 1)).forEach(x => { if (x.city && CITY_INFO[x.city] && order[order.length - 1] !== x.city) order.push(x.city); });
  // 도시마다 말풍선 · 방문 순서 · 머문 날 수
  const firstIdx = c => { const i = order.indexOf(c); return i < 0 ? 999 : i; };
  const markers = cityList.slice().sort((a, b) => firstIdx(a) - firstIdx(b)).map((c, i) => ({ ll: CITY_INFO[c].ll, kind: 'city', label: c, sub: cityDays[c].size ? `${cityDays[c].size}일` : '', n: cityList.length > 1 ? i + 1 : 0, z: i * 10 }));
  const line = order.length > 1 ? order.map(c => CITY_INFO[c].ll) : null;
  const fit = cityList.map(c => CITY_INFO[c].ll);

  const dayCard = d => {
    const ph = photos.find(p => p.day === d);
    const st = dayStats(trip.id, d);
    const city = [...new Set(stays.filter(x => x.day === d && x.city).sort((a, b) => (a.time < b.time ? -1 : 1)).map(x => x.city))].join(' → ');
    return { d, img: ph && ph.src, st, city };
  };

  return (
    <View>
      <TopBar art="trip" title={trip.title} sub={<SubText>{fmtRange(trip.start, trip.end)}</SubText>} right={<View style={{ flexDirection: 'row', gap: 8 }}><IconBtn icon="Share" size={36} onPress={() => setExp(true)} /><IconBtn icon="SlidersHorizontal" size={36} onPress={openAppearance} /></View>} />

      <View style={{ flexDirection: 'row', gap: 18, paddingHorizontal: 20, paddingTop: 22 }}>
        <Pressable onPress={() => setEdit(true)} style={{ transform: [{ rotate: t.style === 'modern' ? '0deg' : '-2deg' }] }}><BookCover title={trip.title} sub={trip.sub} cover={trip.cover} photo={trip.photo || (photos[0] && photos[0].src)} w={116} h={156} /></Pressable>
        <View style={{ flex: 1, minWidth: 0, justifyContent: 'space-between', paddingBottom: 4 }}>
          <View>
            <OrnLabel>PERIOD · 여행 기간</OrnLabel>
            <T latin italic size={19} style={{ marginTop: 8 }} numberOfLines={1}>{fmtMDdot(trip.start)} — {fmtMDdot(trip.end)}</T>
            <T size={12.5} color="ink3" style={{ marginTop: 3 }} numberOfLines={1}>{Math.max(0, s.days - 1)}박 {s.days}일{trip.sub ? ` · ${trip.sub}` : ''}</T>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 12 }}>
            {[[s.days, '일'], [s.cities, '도시'], [s.places, '머문 곳'], [s.photos, '사진'], [s.km.toFixed(1), 'km 걸음'], [s.stories, '이야기']].map(([v, l]) => (
              <View key={l} style={{ width: '33.33%' }}><T head size={20} weight={700} style={{ lineHeight: 22 }}>{v}</T><T size={10.5} color="ink3" style={{ marginTop: 4, letterSpacing: t.style === 'gallery' ? 1 : 0, textTransform: t.style === 'gallery' ? 'uppercase' : 'none' }}>{l}</T></View>
            ))}
          </View>
        </View>
      </View>

      {cityList.length > 0 ? (
        <View style={{ marginTop: 20, marginHorizontal: 16, backgroundColor: t.surface, borderRadius: t.r, overflow: 'hidden', borderWidth: 1, borderColor: t.cardBorder }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: t.line }}>
            <T head weight={700} size={13.5}>머문 도시</T>
            <T size={12} color="ink3" style={{ flex: 1 }} numberOfLines={1}>{order.length ? order.join(' · ') : cityList.join(' · ')}</T>
          </View>
          <CMap key={cityList.join()} center={fit[0]} zoom={cityList.length > 1 ? 7 : 11} markers={markers} line={line} fitTo={fit.length > 1 ? fit : [fit[0]]} height={210} interactive={false} />
        </View>
      ) : null}

      <SectionHead title="날짜별 페이지" />
      <HScroll gap={10}>
        {days.map((d, i) => {
          const c = dayCard(d);
          return (
            <Pressable key={d} onPress={() => nav.push('DayPage', { tripId: trip.id, day: d })} style={{ width: 132 }}>
              <Photo src={c.img} h={150} r={t.r}>
                <Scrim start={0.45} max={0.6} />
                <View style={{ position: 'absolute', left: 10, bottom: 9 }}>
                  <T size={22} weight={700} color="#fff" style={{ lineHeight: 24 }}>{parseYmd(d).getDate()}<T size={12} color="rgba(255,255,255,0.8)"> {weekOf(d)}</T></T>
                  <T size={12} color="rgba(255,255,255,0.9)" style={{ marginTop: 3 }}>{c.city || `${i + 1}일째`}</T>
                </View>
                <View style={{ position: 'absolute', left: 10, top: 10, width: 8, height: 8, borderRadius: 4, backgroundColor: DAY_COLORS[i % DAY_COLORS.length], borderWidth: 1.5, borderColor: '#fff' }} />
                {!c.img ? <View style={{ position: 'absolute', top: 24, left: 10 }}><Icon name="Image" size={18} color="ink3" /></View> : null}
              </Photo>
              <T size={12} color="ink3" style={{ marginTop: 6 }}>{c.st.places}곳 · {c.st.steps.toLocaleString()}걸음</T>
            </Pressable>
          );
        })}
      </HScroll>

      <SectionHead title="되돌아보기" />
      <View style={{ paddingHorizontal: 16, gap: 10 }}>
        <Card pad={0} onPress={() => nav.push('Retro')} style={{ backgroundColor: t.cover, borderWidth: 0 }}>
          <View style={{ padding: 18, paddingVertical: 20 }}>
            <T size={12} color="rgba(255,255,255,0.7)">여행이 끝나면</T>
            <T head size={21} color="#fff" style={{ marginTop: 6, lineHeight: 29 }}>{retro.done ? '회고를 마쳤어요' : '이번 여행을 한 장으로\n정리해 볼까요?'}</T>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 16 }}><T size={14} weight={600} color="#fff">{retro.done ? '회고 카드 보기' : '질문 3개 · 약 2분'}</T><Icon name="ArrowRight" size={16} color="#fff" /></View>
            {photos[0] ? <View style={{ position: 'absolute', right: -6, top: 14, transform: [{ rotate: '8deg' }], width: 92, height: 112, backgroundColor: '#fff', padding: 6 }}><Photo src={retro.photo || photos[0].src} w={80} h={78} r={0} /></View> : null}
          </View>
        </Card>
        <Card pad={0} onPress={() => nav.push('Scrapbook', { day: scrapDay })}>
          <View style={{ height: 150, backgroundColor: t.sunk, overflow: 'hidden', alignItems: 'center' }}>
            <MiniScrap tripId={trip.id} day={scrapDay} />
          </View>
          <View style={{ padding: 14, flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ flex: 1 }}><T size={15.5} weight={600}>스크랩북</T><T size={13} color="ink3" style={{ marginTop: 2 }}>하루 {days.length}쪽 · 자동으로 만들어 두었어요</T></View>
            <Btn small kind="secondary" onPress={() => nav.push('Scrapbook', { day: scrapDay, initialScope: 'trip' })}>여행 한 장</Btn>
          </View>
        </Card>
      </View>

      <CollectSection counts={counts} />

      <SectionHead title="마음과 시간" />
      <View style={{ paddingHorizontal: 16 }}>
        <Card pad={0}><View style={{ paddingHorizontal: 16 }}>
          {HEART.map((c, i) => <ListRow key={c.id} icon={c.ic} title={c.t} sub={c.s} last={i === HEART.length - 1} onPress={() => nav.push(c.id)} />)}
        </View></Card>
      </View>

      <SectionHead title="내보내기" />
      <Grid cols={2} gap={10} style={{ paddingHorizontal: 16 }}>
        {[['Printer', '여행 한 권', '인쇄 · PDF', 'BookPrint'], ['GalleryVerticalEnd', '나만의 전시회', '이미지 · HTML', 'Exhibition']].map(([ic, ti, su, pg]) => (
          <Card key={ti} pad={14} onPress={() => nav.push(pg)}>
            <Icon name={ic} size={20} color="accent" /><T size={15} weight={600} style={{ marginTop: 10 }}>{ti}</T><T size={12.5} color="ink3" style={{ marginTop: 2 }}>{su}</T>
          </Card>
        ))}
      </Grid>
      <View style={{ paddingHorizontal: 16, paddingTop: 10 }}>
        <Card pad={14} onPress={() => nav.push('Backup')} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Icon name="Archive" size={20} color="accent" />
          <View style={{ flex: 1, minWidth: 0 }}><T size={15} weight={600}>백업 · 데이터</T><T size={12.5} color="ink3" style={{ marginTop: 2 }}>파일 1장으로 옮기기 · JSON · CSV</T></View>
          <Icon name="ChevronRight" size={17} color="ink3" />
        </Card>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, paddingTop: 26, paddingHorizontal: 30 }}><Icon name="Lock" size={13} color="ink3" /><T size={12} color="ink3">모든 기록은 이 기기에만 저장돼요</T></View>
      <View style={{ height: 130 }} />
      <TripEditSheet trip={edit ? trip : null} onClose={() => setEdit(false)} />
      <ExportSheet open={exp} onClose={() => setExp(false)} />
    </View>
  );
}

// ── 하루 페이지 ────────────────────────────────────────
const Sec = ({ title, children }) => <View style={{ paddingHorizontal: 22, paddingTop: 26 }}><Label>{title}</Label><View style={{ marginTop: 10 }}>{children}</View></View>;
function DayPage({ tripId, day }) {
  const { toast } = useApp();
  const t = useT();
  useStoreVersion();
  const trip = getKV('trips', []).find(x => x.id === tripId);
  const [notes, setNotes] = useKV('daynote:' + tripId, {});
  const [edit, setEdit] = useState(false);
  const photos = getKV('photos:' + tripId, []).filter(p => p.day === day);
  const st = dayStats(tripId, day);
  const stays = stayList(tripId, day).filter(s => !s.hidden);
  const idx = trip ? tripDays(trip).indexOf(day) : 0;
  const memo = notes[day] || (stays.find(s => s.memo) || {}).memo;
  const city = (stays.find(s => s.city) || {}).city || (trip && trip.cities[0]) || '';
  // 그날 남긴 모든 기록
  const song = getKV('songs:' + tripId, {})[day];
  const legacyA = getKV('dayq:' + tripId, {})[day];
  const qas = [...(legacyA ? [{ id: 'legacy', q: LEGACY_QUESTIONS[(parseYmd(day).getDate() + Math.max(0, idx)) % LEGACY_QUESTIONS.length], a: legacyA }] : []), ...(getKV('dayqa:' + tripId, {})[day] || [])];
  const words = getKV('dictx:' + tripId, []).filter(d => d.at === day && d.used);
  const appr = getKV('appr:' + tripId, { works: [], shows: [] });
  const works = appr.works.filter(w => w.day === day), shows = appr.shows.filter(w => w.day === day);
  const photoSrcs = photos.map(x => x.src);
  return (
    <Page transparent>
      <Photo src={photos[0] && photos[0].src} zoom={photos.map(x => x.src)} h={320} r={0}>
        <Scrim start={0.3} max={0.65} />
        <View style={{ position: 'absolute', left: 22, bottom: 20 }}>
          <T size={13} color="rgba(255,255,255,0.8)">{idx + 1}일째 · {fmtMD(day)} {weekOf(day)}요일</T>
          <T head size={30} color="#fff" style={{ marginTop: 4 }}>{city || '이날'}</T>
        </View>
      </Photo>
      <View style={{ flexDirection: 'row', paddingHorizontal: 16, paddingTop: 18 }}>
        {[[st.places, '머문 곳'], [st.steps.toLocaleString(), '걸음'], [st.photos, '사진']].map(([v, l], i) => (
          <View key={l} style={{ flex: 1, alignItems: 'center', borderLeftWidth: i ? 1 : 0, borderLeftColor: t.line }}><T head size={22} weight={700}>{v}</T><T size={12} color="ink3">{l}</T></View>
        ))}
      </View>
      <Pressable onPress={() => setEdit(true)} style={{ paddingHorizontal: 22, paddingTop: 22 }}>
        <Label>그날의 메모</Label>
        <View style={{ marginTop: 8 }}>{memo ? <Hand size={19} style={{ lineHeight: 30 }}>{memo}</Hand> : <T size={14} color="ink3">눌러서 그날의 이야기를 남겨 보세요</T>}</View>
      </Pressable>
      {stays.length > 0 ? <View style={{ paddingHorizontal: 22, paddingTop: 22 }}>
        <Label>다녀온 곳</Label>
        {stays.map((s, i) => <View key={s.id} style={{ flexDirection: 'row', gap: 10, paddingVertical: 9, borderBottomWidth: i < stays.length - 1 ? 1 : 0, borderBottomColor: t.line }}>
          <T size={13} color="ink3" style={{ width: 44 }}>{s.time}</T><View style={{ flex: 1 }}><T size={15} weight={500}>{s.name || '이름 없는 곳'}</T>{s.memo ? <Hand size={15} style={{ marginTop: 4, lineHeight: 23 }}>{s.memo}</Hand> : null}</View></View>)}
      </View> : null}
      {song ? <Sec title="오늘의 노래">
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          {song.art ? <Photo src={song.art} w={52} h={52} r={6} zoom /> : <View style={{ width: 52, height: 52, borderRadius: 6, backgroundColor: t.sunk, alignItems: 'center', justifyContent: 'center' }}><Icon name="Music" size={20} color="ink3" /></View>}
          <View style={{ flex: 1 }}><T size={15.5} weight={600}>{song.t}</T><T size={13} color="ink3" style={{ marginTop: 2 }}>{[song.a, song.at].filter(Boolean).join(' · ')}</T></View>
        </View>
      </Sec> : null}
      {qas.length > 0 ? <Sec title="오늘의 질문과 답">
        {qas.map((e, i) => <View key={e.id} style={{ paddingVertical: 12, borderTopWidth: i ? 1 : 0, borderTopColor: t.line }}>
          <T size={13.5} color="ink2" style={{ lineHeight: 20 }}>{e.q}</T>
          <Hand size={17} style={{ marginTop: 6, lineHeight: 27 }}>{e.a}</Hand>
        </View>)}
      </Sec> : null}
      {words.length > 0 ? <Sec title="오늘 써 본 말">
        {words.map((d, i) => <View key={d.id} style={{ paddingVertical: 9, borderTopWidth: i ? 1 : 0, borderTopColor: t.line }}>
          <T size={16} weight={600}>{d.o}</T>
          <T size={13} color="ink3" style={{ marginTop: 2 }}>{[d.ko, d.lang].filter(Boolean).join(' · ')}</T>
        </View>)}
      </Sec> : null}
      {works.length + shows.length > 0 ? <Sec title="감상 기록">
        {[...works.map(w => ({ ...w, _t: 'work' })), ...shows.map(w => ({ ...w, _t: 'show' }))].map((w, i) => <View key={w.id} style={{ flexDirection: 'row', gap: 12, paddingVertical: 10, borderTopWidth: i ? 1 : 0, borderTopColor: t.line }}>
          {w.img ? <Photo src={w.img} zoom w={64} h={80} r={2} /> : null}
          <View style={{ flex: 1 }}>
            <T size={15.5} weight={600} style={{ lineHeight: 22 }}>{w.t}</T>
            <T size={12.5} color="ink3" style={{ marginTop: 2 }}>{(w._t === 'work' ? [w.a, w.at] : [w.kind, w.by, w.at]).filter(Boolean).join(' · ')}</T>
            {w.note ? <Hand size={15.5} style={{ marginTop: 6, lineHeight: 24 }}>{w.note}</Hand> : null}
          </View>
        </View>)}
      </Sec> : null}
      {photos.length > 0 ? <Grid cols={3} gap={4} style={{ padding: 16, paddingTop: 22, paddingBottom: 60 }}>
        {photos.map(p => <Photo key={p.id} src={p.src} zoom={photoSrcs} h={110} r={4} />)}
      </Grid> : <View style={{ height: 60 }} />}
      <TextSheet open={edit} title="그날의 메모" value={notes[day] || ''} placeholder="그날의 이야기를 자유롭게" multiline hand onClose={() => setEdit(false)} onSave={v => setNotes({ ...notes, [day]: v })} />
    </Page>
  );
}

// ── 회고 ───────────────────────────────────────────────
const WORDS = ['금빛', '느림', '처음', '겨울빛', '쉼', '걸음'];
function RetroPage() {
  const { trip, toast } = useApp();
  const t = useT();
  const [retro, setRetro] = useKV('retro:' + trip.id, {});
  const photos = useDayPhotos(trip.id);
  const s = tripStats(trip);
  const [step, setStep] = useState(retro.done ? 3 : 0);
  const [word, setWord] = useState(retro.word || '');
  const [photo, setPhoto] = useState(retro.photo || null);
  const [next, setNext] = useState(retro.next || '');
  const cardRef = useRef(null);
  const total = 3, q = ['이번 여행을 한 단어로 하면?', '가장 오래 머문 장면은?', '다음에 다시 온다면 하고 싶은 것'];
  const go = () => {
    if (step === 0 && !word.trim()) return toast('한 단어를 골라 주세요');
    if (step === 2) { setRetro({ word: word.trim(), photo: photo || (photos[0] && photos[0].src) || null, next: next.trim(), done: true, at: Date.now() }); setStep(3); return; }
    setStep(step + 1);
  };
  const done = step >= 3;
  const r = getKV('retro:' + trip.id, retro);
  return (
    <Page title={done ? '회고 카드' : `${step + 1} / ${total}`}>
      {!done ? <View style={{ paddingHorizontal: 22, paddingTop: 8 }}>
        <View style={{ height: 3, backgroundColor: t.sunk, borderRadius: 2 }}><View style={{ height: 3, width: `${(step + 1) / total * 100}%`, backgroundColor: t.accent, borderRadius: 2 }} /></View>
        <H size={26} style={{ marginTop: 34, marginBottom: 26, lineHeight: 36 }}>{q[step]}</H>
        {step === 0 ? <>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{WORDS.map(o => <Chip key={o} active={word === o} onPress={() => setWord(o)} style={{ height: 44, paddingHorizontal: 18 }} textStyle={{ fontSize: 16 }}>{o}</Chip>)}</View>
          <View style={{ marginTop: 14 }}><Field value={WORDS.includes(word) ? '' : word} onChangeText={setWord} placeholder="직접 쓰기" maxLength={10} /></View>
        </> : null}
        {step === 1 ? (photos.length ? <Grid cols={2} gap={8}>
          {photos.slice(0, 24).map(p => <Pressable key={p.id} onPress={() => setPhoto(p.src)}>
            <Photo src={p.src} h={140} style={photo === p.src ? { borderWidth: 3, borderColor: t.accent } : null} />
            {photo === p.src ? <View style={{ position: 'absolute', right: 8, top: 8, width: 24, height: 24, borderRadius: 12, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center' }}><Icon name="Check" size={14} color="accentInk" /></View> : null}
          </Pressable>)}
        </Grid> : <Empty icon="Image" text="아직 사진이 없어요. 건너뛰어도 괜찮아요." />) : null}
        {step === 2 ? <View style={{ backgroundColor: t.surface, borderWidth: 1, borderColor: t.cardBorder, borderRadius: t.r, padding: 16, minHeight: 120 }}>
          <Field hand value={next} onChangeText={setNext} placeholder="다음엔 —" multiline style={{ borderWidth: 0, backgroundColor: 'transparent', minHeight: 100, textAlignVertical: 'top', height: undefined }} />
        </View> : null}
        <View style={{ marginTop: 40, flexDirection: 'row', gap: 8 }}>
          {step > 0 ? <Btn kind="ghost" onPress={() => setStep(step - 1)} style={{ flex: 1 }}>이전</Btn> : null}
          <Btn onPress={go} style={{ flex: 2 }}>{step === 2 ? '회고 카드 만들기' : '다음'}</Btn>
        </View>
      </View> : <View style={{ paddingHorizontal: 22, paddingTop: 10, paddingBottom: 40 }}>
        <View ref={cardRef} collapsable={false} style={{ backgroundColor: t.cover, borderRadius: t.r, padding: 22 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><T size={12} color="rgba(255,255,255,0.75)">CARNET</T><T size={12} color="rgba(255,255,255,0.75)">{fmtRange(trip.start, trip.end)}</T></View>
          <T head size={44} color="#fff" style={{ marginTop: 18, marginBottom: 4, lineHeight: 52 }}>{r.word}</T>
          <T size={14} color="rgba(255,255,255,0.8)">{trip.title}{trip.sub ? ` · ${trip.sub}` : ''}</T>
          {r.photo ? <View style={{ marginVertical: 18, backgroundColor: '#fff', padding: 8, paddingBottom: 30, transform: [{ rotate: '-1.5deg' }] }}>
            <Photo src={r.photo} h={190} r={0} /><T hand size={20} color="#333" style={{ marginTop: 6, textAlign: 'center' }}>가장 오래 머문 장면</T>
          </View> : <View style={{ height: 18 }} />}
          <View style={{ flexDirection: 'row', borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.25)', paddingTop: 14 }}>
            {[[s.days, '일'], [s.places, '곳'], [s.km.toFixed(1), 'km'], [s.photos, '장']].map(([v, l]) => <View key={l} style={{ flex: 1 }}><T size={20} weight={700} color="#fff">{v}</T><T size={11} color="rgba(255,255,255,0.7)">{l}</T></View>)}
          </View>
          {r.next ? <T hand size={22} color="#fff" style={{ marginTop: 16 }}>다음엔 — {r.next}</T> : null}
        </View>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 18 }}>
          <Btn kind="secondary" icon="Download" style={{ flex: 1 }} onPress={async () => { try { await saveViewAsImage(cardRef, `carnet-retro-${trip.start}.png`); toast('이미지로 저장했어요'); } catch (e) { toast('저장하지 못했어요'); } }}>저장</Btn>
          <Btn kind="ghost" icon="RotateCcw" style={{ flex: 1 }} onPress={() => setStep(0)}>다시 쓰기</Btn>
        </View>
        <View style={{ marginTop: 8 }}><Btn full icon="BookImage" onPress={() => { nav.pop(); setTimeout(() => nav.push('Scrapbook', { day: trip.start }), 320); }}>스크랩북 열기</Btn></View>
      </View>}
    </Page>
  );
}

const decoKey = (tripId, day) => `scrapdeco:${tripId}:${day}`;
const canvasPaper = paperStyleOf(PAPERS[0]);

function MiniScrap({ tripId, day }) {
  useStoreVersion();
  const t = useT();
  const deco = getKV(decoKey(tripId, day), null);
  const st = loadScrap(tripId, day);
  const items = buildScrapItems(tripId, day, st.extra).filter(i => !st.hidden.includes(i.id));
  const k = 0.6;
  return (
    <View pointerEvents="none" style={{ width: CW * k, height: 140, marginTop: 10, overflow: 'hidden' }}>
      <View style={{ width: CW, height: CH, borderRadius: 4, transform: [{ scale: k }], transformOrigin: 'top left', overflow: 'hidden' }}>
        {deco ? <DecoView deco={deco} accent={t.accent} /> : <View style={[{ width: CW, height: CH }, canvasPaper]}>
          {items.map(it => { const p = st.pos[it.id] || [10, 10, 0]; return <View key={it.id} style={{ position: 'absolute', left: p[0], top: p[1], transform: [{ rotate: p[2] + 'deg' }, { scale: st.scales[it.id] || 1 }] }}><ScrapItemBody it={it} /></View>; })}
        </View>}
      </View>
    </View>
  );
}

function ScrapbookPage({ day: day0, initialScope = 'day' }) {
  const { trip, toast } = useApp();
  const t = useT();
  const { width: W } = useWindowDimensions();
  const days = tripDays(trip);
  const infos = useMemo(() => tripDayInfos(trip), [trip.id]);
  const [scope, setScope] = useState(initialScope);
  const [day, setDay] = useState(day0 || trip.start);
  const key = scope === 'trip' ? 'trip' : day;
  // 하루 한 장 (자동 배치)
  const [st, setSt] = useState(() => loadScrap(trip.id, day0 || trip.start));
  const [edit, setEdit] = useState(false);
  const [seed, setSeed] = useState(3);
  // 여행 한 장: 고른 기간(최대 7일)
  const [tinfo, setTinfo] = useKV(`scraptrip:${trip.id}`, null);
  const lastIdx = Math.max(0, days.length - 1);
  const range = tinfo && tinfo.range ? [Math.min(tinfo.range[0], lastIdx), Math.min(tinfo.range[1], lastIdx)] : [0, Math.min(days.length, TRIP_SCRAP_MAX) - 1];
  const tSeed = (tinfo && tinfo.seed) || 1;
  const [pick, setPick] = useState(null);                 // 시작일을 고르는 중
  const picked = infos.slice(range[0], range[1] + 1);
  const autoTrip = useMemo(() => buildTripScrap(picked, trip, tSeed), [range[0], range[1], tSeed, trip.title, trip.id, infos]);
  // 직접 꾸민 페이지(하루/여행 한 장 공통 저장소)
  const [deco, setDeco] = useKV(decoKey(trip.id, key), null);
  const [sel, setSel] = useState(null);
  const ref = useRef(null);
  const items = useMemo(() => buildScrapItems(trip.id, day, st.extra).filter(i => !st.hidden.includes(i.id)), [trip.id, day, st.extra, st.hidden]);
  const editable = true;                                   // 하루 한 장도 여행 한 장도 눌러서 바로 옮기고 지울 수 있어요
  const autoDayEls = useMemo(() => items.map((it, i) => { const q = st.pos[it.id] || [20, 20, 0]; return { id: it.id, d: { kind: 'base', it }, x: q[0], y: q[1], r: q[2], s: st.scales[it.id] || 1, z: i, lock: st.locked.includes(it.id) }; }), [items, st.pos, st.scales, st.locked]);
  const baseEls = deco ? deco.els : (scope === 'trip' ? autoTrip.els : autoDayEls);
  const [els, setEls] = useState(baseEls);
  const elsRef = useRef(els); elsRef.current = els;
  useEffect(() => { setEls(baseEls); }, [deco, autoTrip, autoDayEls, key, scope]);
  const paperId = (deco && deco.paper) || 'dot';
  const P = PAPERS.find(x => x.id === paperId) || PAPERS[0];
  const persist = next => { setEls(next); setDeco({ paper: paperId, els: next }); };
  const changeDay = d => { setDay(d); setSt(loadScrap(trip.id, d)); setSel(null); setEdit(false); };
  const commitLayout = n => { setSt(n); setKV2(scrapKey(trip.id, day), { layout: n.layout, pos: n.pos, locked: n.locked, hidden: n.hidden, extra: n.extra, scales: n.scales }); };
  const applyLayout = l => { const n = layoutFor(l, items); st.locked.forEach(id => { if (st.pos[id]) n[id] = st.pos[id]; }); commitLayout({ ...st, layout: l, pos: n }); };
  const toggleLock = id => commitLayout({ ...st, locked: st.locked.includes(id) ? st.locked.filter(x => x !== id) : [...st.locked, id] });
  const tapDay = i => {
    if (pick === null) { setPick(i); setTinfo({ range: [i, i], seed: tSeed }); setDeco(null); return; }
    let a2 = Math.min(pick, i), b2 = Math.max(pick, i);
    if (b2 - a2 + 1 > TRIP_SCRAP_MAX) { b2 = a2 + TRIP_SCRAP_MAX - 1; toast(`한 장에는 최대 ${TRIP_SCRAP_MAX}일까지 담을 수 있어요`); }
    setTinfo({ range: [a2, b2], seed: tSeed }); setPick(null); setDeco(null); setSel(null);
  };
  const shuffle = () => {
    if (scope === 'trip') { setDeco(null); setTinfo({ range, seed: tSeed + 1 }); setSel(null); return; }
    setSeed(seed + 7); commitLayout({ ...st, pos: randomLayout(items, st.locked, st.pos, seed) });
  };
  const scale = Math.min(1, (W - 32) / CW);
  const idx = days.indexOf(day);
  const title = scope === 'trip' ? '스크랩북 · 여행 한 장' : `스크랩북 · ${idx + 1}일째`;
  const isDeco = !!deco;
  const hasContent = scope === 'trip' || items.some(i => i.type === 'photo') || (deco && deco.els.length > 0);
  const [editEl, setEditEl] = useState(null);
  const tools = makeTools({ els, sel, commit: persist, setSel, onEdit: setEditEl });
  const autoEls = () => autoDayEls;
  const openStudio = () => {
    const init = deco ? { els: deco.els, paper: deco.paper } : scope === 'trip' ? { els: autoTrip.els, paper: 'dot' } : { els: autoEls(), paper: 'dot' };
    nav.push('ScrapStudio', { tripId: trip.id, day: key, initial: init });
  };
  const paste = async () => {
    try {
      let src = null;
      if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.read) {
        const cl = await navigator.clipboard.read();
        for (const c of cl) { const ty = c.types.find(x => x.startsWith('image/')); if (ty) { const blob = await c.getType(ty); src = await storePhotoFromAsset(URL.createObjectURL(blob)); break; } }
      } else {
        const r = await pickPhotos({ multiple: false });
        if (r && r[0]) src = await storePhotoFromAsset(r[0].uri, r[0].w);
      }
      if (!src) { toast('붙여넣을 사진이 없어요'); return; }
      const base = deco ? deco.els : scope === 'trip' ? autoTrip.els : autoEls();
      const id = 'e' + Date.now().toString(36);
      const z = base.reduce((m, e) => Math.max(m, e.z), 0) + 1;
      setDeco({ paper: paperId, els: [...base, { id, d: { kind: 'base', it: { id, type: 'photo', src, w: 150, h: 120 } }, x: 90, y: 200, r: -3, s: 1, z, lock: false }] });
      toast('사진을 붙였어요');
    } catch (e) { toast('붙여넣을 사진이 없어요'); }
  };
  const live = (id, patch) => setEls(es => es.map(e => (e.id === id ? { ...e, ...patch } : e)));
  return (
    <Page title={title} footer={sel && tools.length ? <View style={{ paddingTop: 8, paddingBottom: 22, backgroundColor: t.bg }}><ElToolbar tools={tools} /></View> : null} right={<Pressable onPress={async () => { try { setSel(null); await new Promise(r => setTimeout(r, 60)); await saveViewAsImage(ref, `carnet-scrap-${key}.png`); toast('이미지로 저장했어요'); } catch (e) { toast('저장하지 못했어요'); } }} style={{ paddingHorizontal: 6 }}><T size={15} weight={600} color="accent">저장</T></Pressable>}>
      <View style={{ paddingHorizontal: 16, paddingTop: 4 }}>
        <Seg options={[{ v: 'day', l: '하루 한 장' }, { v: 'trip', l: '여행 한 장' }]} value={scope} onChange={v => { setScope(v); setEdit(false); setSel(null); setPick(null); }} />
      </View>

      {scope === 'day' ? <View style={{ paddingTop: 12 }}><HScroll gap={8} pad={16}>
        {days.map((d, i) => <Chip key={d} active={d === day} onPress={() => changeDay(d)}>{i + 1}일째 · {parseYmd(d).getMonth() + 1}/{parseYmd(d).getDate()}</Chip>)}
      </HScroll></View> : null}

      {scope === 'trip' ? <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
        <Card pad={12}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <Label>담을 기간</Label>
            <T size={12.5} color="ink3">{pick !== null ? '마지막 날을 골라 주세요' : `${picked.length}일 · 최대 ${TRIP_SCRAP_MAX}일`}</T>
          </View>
          <View style={{ flexDirection: 'row', marginTop: 10 }}>
            {days.slice(0, 14).map((d, i) => {
              const dd = parseYmd(d), inR = i >= range[0] && i <= range[1], edge = i === range[0] || i === range[1];
              const cityName = (infos[i] ? infos[i].city.split(' → ').pop() : '');
              return (
                <Pressable key={d} onPress={() => tapDay(i)} style={{ flex: 1, paddingVertical: 8, alignItems: 'center', backgroundColor: inR ? t.accentSoft : 'transparent',
                  borderTopLeftRadius: i === range[0] ? t.rSm : 0, borderBottomLeftRadius: i === range[0] ? t.rSm : 0, borderTopRightRadius: i === range[1] ? t.rSm : 0, borderBottomRightRadius: i === range[1] ? t.rSm : 0 }}>
                  <T size={11} color={inR ? 'accent' : 'ink3'}>{i + 1}일째</T>
                  <View style={{ width: 34, height: 34, marginTop: 3, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: edge ? t.accent : 'transparent', borderWidth: pick === i ? 2 : 0, borderColor: t.accent }}>
                    <T size={16} weight={700} color={edge ? 'accentInk' : 'ink'} style={{ width: 34, height: 34, lineHeight: 34, textAlign: 'center', textAlignVertical: 'center', includeFontPadding: false }}>{dd.getDate()}</T>
                  </View>
                  <T size={10.5} color="ink3" style={{ marginTop: 3, paddingHorizontal: 2 }} numberOfLines={1}>{cityName}</T>
                </Pressable>
              );
            })}
          </View>
          <View style={{ flexDirection: 'row', gap: 6, marginTop: 10, alignItems: 'flex-start' }}>
            <Icon name="Info" size={13} color="ink3" style={{ marginTop: 2 }} /><T size={12} color="ink3" style={{ flex: 1, lineHeight: 18 }}>날짜를 두 번 눌러 시작과 끝을 정해요. 일주일이 넘는 여행은 여러 장으로 나눠 만들 수 있어요.</T>
          </View>
        </Card>
      </View> : null}

      {scope === 'day' && !deco ? <View style={{ paddingHorizontal: 16, paddingTop: 12 }}><Seg options={LAYOUTS} value={st.layout} onChange={applyLayout} /></View> : null}
      {isDeco ? <View style={{ paddingHorizontal: 20, paddingTop: 12, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Icon name="Sparkles" size={15} color="accent" /><T size={13} color="ink2">직접 꾸민 페이지예요</T>
        <Pressable onPress={() => { setDeco(null); setSel(null); }} style={{ marginLeft: 'auto' }}><T size={13} color="ink3" style={{ textDecorationLine: 'underline' }}>자동 배치로 되돌리기</T></Pressable>
      </View> : null}

      <View style={{ alignItems: 'center', paddingTop: 16, paddingBottom: 10 }}>
        <View {...canvasTouchProps} style={[{ width: CW * scale, height: CH * scale }, canvasTouchStyle]}>
          <View ref={ref} collapsable={false} style={[{ width: CW, height: CH, borderRadius: 4, overflow: 'hidden', transform: [{ scale }], transformOrigin: 'top left', position: 'absolute', left: 0, top: 0, shadowColor: '#000', shadowOpacity: 0.28, shadowRadius: 14, shadowOffset: { width: 0, height: 8 } }, paperStyleOf(P)]}>
            {editable ? <>
              <Pressable onPress={() => setSel(null)} style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 }} />
              {[...els].sort((x, y) => x.z - y.z).map(el => (
                <StudioEl key={key + el.id} el={el} selected={el.id === sel} scale={scale} accent={t.accent} paperBg={P.bg}
                  onSelect={() => setSel(el.id)}
                  onLive={patch => live(el.id, patch)}
                  onCommitStart={() => {}}
                  onCommitEnd={changed => { if (changed) persist(elsRef.current); }} />
              ))}
              {!hasContent ? <View pointerEvents="none" style={{ position: 'absolute', top: 200, left: 0, right: 0, alignItems: 'center' }}><T size={13} color="#8a857c">이 날의 사진이 아직 없어요</T></View> : null}
            </> : <>
              {items.map(it => <ScrapItemView key={day + it.id} it={it} pos={st.pos[it.id] || [20, 20, 0]} scale={st.scales[it.id] || 1} edit={edit} locked={st.locked.includes(it.id)} selected={false}
                onSelect={() => {}}
                onMove={q => commitLayout({ ...st, pos: { ...st.pos, [it.id]: clampPos(it, q) } })}
                onToggleLock={() => toggleLock(it.id)} />)}
              {!hasContent ? <View style={{ position: 'absolute', top: 200, left: 0, right: 0, alignItems: 'center' }}><T size={13} color="#8a857c">이 날의 사진이 아직 없어요</T></View> : null}
            </>}
          </View>
        </View>
      </View>
      <ElEditSheet el={editEl} onClose={() => setEditEl(null)} onSave={d => { persist(els.map(e => (e.id === editEl.id ? { ...e, d } : e))); setEditEl(null); }} />
      <T size={12.5} color="ink3" style={{ textAlign: 'center', height: 40, paddingTop: 12 }}>요소를 끌어 바로 옮기고, 눌러서 지우거나 크기와 글씨를 바꿔요</T>
      <View style={{ paddingHorizontal: 16, paddingTop: 10 }}><Btn full icon="Sticker" onPress={openStudio}>스티커로 꾸미기</Btn></View>
      <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 50 }}>
        {!isDeco ? <Btn kind="secondary" icon="Shuffle" onPress={shuffle} style={{ flex: 1 }}>다시 섞기</Btn> : null}
        <Btn kind="ghost" icon="ClipboardPaste" onPress={paste} style={{ paddingHorizontal: 16, flex: isDeco ? 1 : undefined }}>{isDeco ? '사진 붙여넣기' : null}</Btn>
      </View>
    </Page>
  );
}
import { setKV as setKV2 } from '../lib/store';

register({ DayPage, Retro: RetroPage, Scrapbook: ScrapbookPage });
