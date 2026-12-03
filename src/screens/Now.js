// 지금 탭 — 내 위치, 근처 예술 이야기, 표현, 발견
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Pressable, ScrollView, Share, Platform, Modal, StyleSheet, Linking } from 'react-native';
import * as Location from 'expo-location';
import * as Speech from 'expo-speech';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Image } from '../ui';
import { useT } from '../theme';
import { Sheet, ListRow, T, H, Hand, Label, Icon, Card, Btn, Chip, Photo, Avatar, HScroll, SectionHead, Seg, Page, Fill, Scrim, IconBtn, Pill, Empty, Field, Dot, Grid, PageHead, useApp, useTop } from '../ui';
import { register, nav } from '../nav';
import { TopBar, SubText } from './common';
import CMap from '../map/CMap';
import { ART, CITY_INFO, PAINTINGS, PAINTING_CITIES, paintingsIn, bearing, compassName } from '../data/art';
import { PHRASE_LANGS, PHRASE_SITS, PHRASES, EMERGENCY, EMERGENCY_BY_LANG, TIPS_COMMON, TIPS_LANG, TIPS_EXTRA, ENTRY_INFO, PLUG_INFO } from '../data';
import { useGeo, getLast, startWalk, stopWalk, useWalking } from '../lib/geo';
import { sourcesOf } from '../data/sources';
import { sourceSync } from '../lib/src';
import { useKV, getKV, setKV } from '../lib/store';
import { oneYearAgo, tripStatus, addMoment, MODE_LABEL, currentCity, lastStayLL } from '../lib/trips';
import { haversine, diffDays, todayYmd, fmtClock, fmtDist, fmtDot, uid, ymd } from '../lib/util';
import { takePhoto } from '../lib/media';

const shortName = n => (n || '').split(/[\s·]+/).filter(Boolean).pop() || '';
export function nearbyArt(trip, here) {
  const cities = trip.cities && trip.cities.length ? trip.cities : [];
  const pool = ART.filter(a => !cities.length || cities.includes(a.city));
  return (pool.length ? pool : ART).map(a => ({ ...a, dist: Math.round(haversine(here, a.ll)) })).sort((a, b) => a.dist - b.dist);
}

export function NowTab() {
  const { trip, openCapture, toast, openAppearance } = useApp();
  const t = useT();
  const walking = useWalking();
  const [read] = useKV('read:' + trip.id, []);
  const readIds = read.map(r => (typeof r === 'string' ? r : r.id));
  const city = currentCity(trip);
  const cityLL = (CITY_INFO[city] || CITY_INFO['빈']).ll;
  const geo = useGeo(lastStayLL(trip) || cityLL);
  // 지도는 ‘여행하는 곳’을 먼저 보여 줘요. 현재 위치 버튼을 누르면 내 위치로 바뀌어요.
  const base = lastStayLL(trip) || cityLL;
  const [me, setMe] = useState(false);
  const here = me && geo.real ? geo.ll : base;
  const all = useMemo(() => nearbyArt(trip, here), [trip.id, here[0].toFixed(4), here[1].toFixed(4)]);
  const near = all.filter(a => a.dist <= 500);
  // 반경 안의 이야기가 적어도 가까운 순으로 최대 12개까지 채워 보여 줘요
  const close = all.filter(a => a.dist <= 30000);
  const base0 = near.length >= 8 ? near : (close.length ? close : all).slice(0, 12);
  const [active, setActive] = useState(null);
  // 지도에서 고른 말풍선의 이야기가 목록 맨 앞으로 와요
  const list = active && base0.some(a => a.id === active) ? [base0.find(a => a.id === active), ...base0.filter(a => a.id !== active)] : base0;
  const act = list[0];
  const mapApi = useRef(null);
  useEffect(() => { if (active && act && mapApi.current) mapApi.current.panTo([act.ll[0] - 0.0008, act.ll[1]]); }, [active]);
  // 실제 위치를 처음 알게 되면 지도를 내 위치로 옮겨요
  useEffect(() => { if (me && geo.real && mapApi.current) mapApi.current.setView(geo.ll, 16); }, [me, geo.real]);
  useEffect(() => { setMe(false); if (mapApi.current) mapApi.current.setView(base, 15); }, [trip.id]);

  const markers = [
    ...(me && geo.real ? [{ ll: here, kind: 'me', z: 1000 }] : []),
    ...list.map(a => ({ ll: a.ll, kind: 'face', label: shortName(a.artist), src: a.face || a.img, place: !a.face, mono: a.mono || a.artist.slice(0, 1), active: act && a.id === act.id, onPress: () => setActive(a.id), z: act && a.id === act.id ? 500 : 0 })),
  ];
  const today = todayYmd();
  const inTrip = today >= trip.start && today <= trip.end;
  const sub = <>
    <Dot />
    <SubText>{inTrip ? `${diffDays(trip.start, today) + 1}일째 · ${city} · ${fmtClock()}` : `${tripStatus(trip)} · ${city}`}</SubText>
  </>;
  const spots = useMemo(() => paintingsIn(city).map(p => ({ ...p, dist: Math.round(haversine(here, p.ll)) })).sort((a, b) => a.dist - b.dist), [city, here[0].toFixed(3), here[1].toFixed(3)]);
  // 그림 속 그 자리도 지도에 핀으로 — 작은 카메라 표시가 붙어요
  const paintMarkers = spots.map(p => ({ ll: p.ll, kind: 'face', label: shortName(p.artist), src: p.img, place: true, badge: 'camera', mono: p.artist.slice(0, 1), onPress: () => nav.push('PaintingSpot', { painting: p }) }));
  const lang = (CITY_INFO[city] || {}).lang || 'de';
  const langName = PHRASE_LANGS.find(l => l.id === lang).name;
  const phrase = (PHRASES[lang]['카페'] || [])[0];
  const ago = oneYearAgo();
  const quick = [['Camera', '찍기'], ['Sparkle', '작은 순간'], ['PenLine', '한 줄 메모'], ['Footprints', walking ? '걷기 멈추기' : '걷기 모드']];
  const onQuick = async l => {
    if (l === '걷기 모드') { const ok = await startWalk(trip.id); toast(ok ? '걷기 기록을 시작했어요 · 화면을 켜 두세요' : '위치 권한이 필요해요'); }
    else if (l === '걷기 멈추기') { stopWalk(); toast('걷기 기록을 멈췄어요'); }
    else openCapture(l);
  };

  return (
    <View>
      <TopBar art="now" title={trip.title} sub={sub} right={<View style={{ flexDirection: 'row', gap: 8 }}><IconBtn icon="Search" size={36} onPress={() => nav.push('Search')} /><IconBtn icon="SlidersHorizontal" size={36} onPress={openAppearance} /></View>} />

      <View style={{ marginTop: 18, marginHorizontal: 16, borderRadius: t.r, overflow: 'hidden', borderWidth: 1, borderColor: t.cardBorder }}>
        <CMap center={[here[0] + 0.0006, here[1] + 0.0008]} zoom={16} markers={[...markers, ...paintMarkers]} height={300} radius={me && geo.real ? { ll: here, r: 500 } : undefined} onReady={a => (mapApi.current = a)} />
        <Pressable onPress={() => { setMe(false); mapApi.current && mapApi.current.setView(base, 15); }} style={{ position: 'absolute', left: 12, top: 12, backgroundColor: t.surface, borderRadius: t.btnR, paddingVertical: 7, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Icon name="Sparkles" size={14} color="accent" /><T size={13} weight={600}>{city}</T>{near.length ? <T size={12} color="ink3">· 이야기 {near.length}</T> : null}
        </Pressable>
        <Pressable onPress={async () => { setMe(true); const r = await geo.refresh(); if (r && mapApi.current) mapApi.current.setView(geo.ll, 16); else toast('현재 위치를 쓸 수 없어요 · 위치 권한을 확인해 주세요'); }} style={{ position: 'absolute', right: 12, bottom: 12, width: 40, height: 40, borderRadius: 20, backgroundColor: t.surface, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="LocateFixed" size={19} />
        </Pressable>
      </View>
      {me && !geo.real ? <Pressable onPress={geo.refresh} style={{ marginHorizontal: 20, marginTop: 8, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Icon name="MapPinOff" size={13} color="ink3" /><T size={12.5} color="ink3" style={{ flex: 1 }}>{geo.state === 'loading' ? '위치를 찾는 중이에요' : `현재 위치를 쓸 수 없어 마지막으로 머문 곳 기준으로 보여 드려요 · 눌러서 다시 시도`}</T>
      </Pressable> : null}

      <SectionHead title="근처 예술 이야기" action="오늘 만난 이야기" onAction={() => nav.push('MetStories')} />
      <HScroll key={active || 'none'}>
        {list.map(a => {
          const on = act && a.id === act.id, done = readIds.includes(a.id);
          return (
            <Pressable key={a.id} onPress={() => { setActive(a.id); nav.push('Story', { art: a }); }} style={{ width: 260 }}>
              <Photo src={a.img} mono={a.mono || a.place.slice(0, 1)} label={a.place} h={150} r={t.r} style={on ? { borderWidth: 2, borderColor: t.accent } : null}>
                <View style={{ position: 'absolute', left: 10, top: 10, backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: t.btnR, paddingVertical: 4, paddingHorizontal: 9 }}><T size={12} weight={600} color="#fff">{fmtDist(a.dist)}</T></View>
                {done ? <View style={{ position: 'absolute', right: 10, top: 10, backgroundColor: t.accent, borderRadius: t.btnR, paddingVertical: 4, paddingHorizontal: 9, flexDirection: 'row', gap: 4, alignItems: 'center' }}><Icon name="Check" size={12} color="accentInk" /><T size={12} weight={600} color="accentInk">읽음</T></View> : null}
              </Photo>
              <View style={{ flexDirection: 'row', gap: 10, marginTop: 10, alignItems: 'flex-start' }}>
                <Avatar src={a.face} mono={a.mono || a.artist.slice(0, 1)} size={30} />
                <View style={{ flex: 1 }}>
                  <T size={15} weight={600} style={{ lineHeight: 21 }}>{a.title}</T>
                  <T size={13} color="ink3" style={{ marginTop: 3 }}>{a.place} · {a.artist}, {a.year}</T>
                </View>
              </View>
            </Pressable>
          );
        })}
      </HScroll>

      <SectionHead title="이 자리 남기기" />
      <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 16 }}>
        {quick.map(([ic, l]) => (
          <Card key={l} pad={0} onPress={() => onQuick(l)} style={{ flex: 1 }}>
            <View style={{ alignItems: 'center', gap: 8, paddingTop: 14, paddingBottom: 12 }}>
              <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: t.accentSoft, alignItems: 'center', justifyContent: 'center' }}><Icon name={ic} size={20} color="accent" /></View>
              <T size={12.5} weight={500} numberOfLines={1}>{l}</T>
            </View>
          </Card>
        ))}
      </View>

      <SectionHead title="그림 속 그 자리" action={`전체 ${PAINTINGS.length}점`} onAction={() => nav.push('Paintings')} />
      {spots.length ? (
        <HScroll>{spots.map(p => <PaintingCard key={p.id} p={p} width={250} />)}</HScroll>
      ) : (
        <View style={{ paddingHorizontal: 16 }}>
          <Card onPress={() => nav.push('Paintings')}>
            <T size={15} weight={600}>{city}에는 아직 담긴 그림이 없어요</T>
            <T size={13} color="ink3" style={{ marginTop: 4, lineHeight: 20 }}>{PAINTING_CITIES.join(' · ')}에서 명화가 그려진 자리를 찾아볼 수 있어요.</T>
          </Card>
        </View>
      )}

      {phrase ? <>
        <SectionHead title="여행 표현" action={langName} onAction={() => nav.push('Phrases', { lang })} />
        <View style={{ paddingHorizontal: 16 }}>
          <Card onPress={() => nav.push('Phrases', { lang })}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Label>오늘의 표현</Label>
              <Pressable hitSlop={10} onPress={() => Speech.speak(phrase.o, { language: PHRASE_LANGS.find(l => l.id === lang).tts, rate: 0.95 })}><Icon name="Volume2" size={18} color="accent" /></Pressable>
            </View>
            <T size={22} weight={600} style={{ marginTop: 10 }}>{phrase.o}</T>
            <T size={14} color="ink2" style={{ marginTop: 4 }}>{phrase.p} · {phrase.ko}</T>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 14 }}>
              {PHRASE_SITS.slice(0, 5).map(s => <View key={s} style={{ paddingVertical: 5, paddingHorizontal: 10, borderRadius: t.btnR, backgroundColor: t.sunk }}><T size={13} color="ink2">{s}</T></View>)}
            </View>
          </Card>
        </View>
      </> : null}

      {/* 클림트·실레·바그너 이야기는 빈에서만 보여 줘요 */}
      {city === '빈' ? <>
      <SectionHead title="이 근처의 발견" />
      <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 16 }}>
        <Card pad={14} style={{ flex: 1 }} onPress={() => nav.push('Crossings')}>
          <View style={{ flexDirection: 'row' }}>
            <Avatar src="img/klimt-portrait.jpg" size={30} /><View style={{ marginLeft: -10 }}><Avatar src="img/schiele.jpg" size={30} /></View><View style={{ marginLeft: -10 }}><Avatar mono="GM" size={30} /></View>
          </View>
          <T size={15} weight={600} style={{ marginTop: 12 }}>예술가들의 교차점</T>
          <T size={12.5} color="ink3" style={{ marginTop: 2 }}>같은 장소, 같은 시대</T>
        </Card>
        <Card pad={14} style={{ flex: 1 }} onPress={() => nav.push('Footsteps')}>
          <Icon name="Footprints" size={26} color="accent" />
          <T size={15} weight={600} style={{ marginTop: 12 }}>예술가의 발자취</T>
          <T size={12.5} color="ink3" style={{ marginTop: 2 }}>클림트 · 실레 · 바그너</T>
        </Card>
      </View>
      </> : null}

      {ago ? <>
        <SectionHead title="1년 전 오늘" />
        <View style={{ paddingHorizontal: 16 }}>
          <AgoCard ago={ago} />
        </View>
      </> : null}
      <View style={{ height: 120 }} />
    </View>
  );
}

function AgoCard({ ago }) {
  const { trip: tr, day } = ago;
  const [stays] = useKV('stays:' + tr.id, []);
  const s = stays.filter(x => x.day === day);
  const img = (s.find(x => x.photos && x.photos.length) || {}).photos;
  const memo = (s.find(x => x.memo) || {}).memo;
  return (
    <Card pad={0} onPress={() => nav.push('DayPage', { tripId: tr.id, day })}>
      <View style={{ flexDirection: 'row' }}>
        <Photo src={img && img[0]} w={112} h={124} r={0} />
        <View style={{ padding: 14, flex: 1, justifyContent: 'space-between' }}>
          <View>
            <T size={12} color="ink3">{fmtDot(day)} · {tr.title}</T>
            {memo ? <Hand size={16} style={{ marginTop: 6 }} numberOfLines={3}>“{memo}”</Hand> : null}
          </View>
          <T size={13} weight={600} color="accent">그날 펼쳐 보기</T>
        </View>
      </View>
    </Card>
  );
}

// ── 검색 ───────────────────────────────────────────────
function SearchPage() {
  const { trip } = useApp();
  const [q, setQ] = useState('');
  const t = useT();
  const res = q.trim() ? ART.filter(a => (a.title + a.place + a.artist + a.city).toLowerCase().includes(q.trim().toLowerCase())) : [];
  const stays = (getKV('stays:' + trip.id, []) || []).filter(s => q.trim() && s.name && s.name.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <Page title="검색">
      <View style={{ paddingHorizontal: 16 }}>
        <Field value={q} onChangeText={setQ} placeholder="작품 · 장소 · 예술가 · 내가 다녀온 곳" autoFocus />
      </View>
      <View style={{ paddingHorizontal: 16, paddingTop: 14, gap: 8, paddingBottom: 60 }}>
        {q.trim() && !res.length && !stays.length ? <Empty icon="SearchX" text="찾는 이야기가 없어요" /> : null}
        {res.map(a => (
          <Card key={a.id} pad={10} onPress={() => nav.push('Story', { art: { ...a, dist: 0 } })} style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
            <Photo src={a.img} mono={a.mono || a.place.slice(0, 1)} label={a.place} w={56} h={56} />
            <View style={{ flex: 1 }}><T size={15} weight={600}>{a.title}</T><T size={12.5} color="ink3" style={{ marginTop: 2 }}>{a.city} · {a.place}</T></View>
          </Card>
        ))}
        {stays.map(s => (
          <Card key={s.id} pad={12} onPress={() => nav.push('DayPage', { tripId: trip.id, day: s.day })}>
            <T size={15} weight={600}>{s.name}</T><T size={12.5} color="ink3" style={{ marginTop: 2 }}>{fmtDot(s.day)} {s.time}</T>
          </Card>
        ))}
      </View>
    </Page>
  );
}

// ── 이야기 ─────────────────────────────────────────────
function MetStoriesPage() {
  const { trip } = useApp();
  const [read] = useKV('read:' + trip.id, []);
  const ids = read.map(r => (typeof r === 'string' ? r : r.id));
  const met = ids.map(id => ART.find(a => a.id === id)).filter(Boolean);
  const rest = ART.filter(a => !ids.includes(a.id) && (!trip.cities.length || trip.cities.includes(a.city)));
  const Row = ({ a, done }) => (
    <Card pad={10} onPress={() => nav.push('Story', { art: { ...a, dist: 0 } })} style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
      <Photo src={a.img} mono={a.mono || a.place.slice(0, 1)} label={a.place} w={68} h={68} />
      <View style={{ flex: 1 }}>
        <T size={15} weight={600} style={{ lineHeight: 21 }}>{a.title}</T>
        <T size={12.5} color="ink3" style={{ marginTop: 3 }}>{a.place}{done ? ' · 읽음' : ''}</T>
      </View>
      {done ? <Icon name="BookmarkCheck" size={19} color="accent" /> : null}
    </Card>
  );
  return (
    <Page title="오늘 만난 이야기">
      <View style={{ paddingHorizontal: 16, paddingTop: 4, gap: 8 }}>
        {met.length === 0 ? <T size={14} color="ink3" style={{ padding: 20, textAlign: 'center' }}>아직 읽은 이야기가 없어요</T> : null}
        {met.map(a => <Row key={a.id} a={a} done />)}
      </View>
      <SectionHead title="아직 읽지 않은 이야기" />
      <View style={{ paddingHorizontal: 16, paddingBottom: 60, gap: 8 }}>{rest.map(a => <Row key={a.id} a={a} />)}</View>
    </Page>
  );
}

function StoryPage({ art }) {
  const { markRead, read, toast } = useApp();
  const t = useT();
  const done = read.includes(art.id);
  const srcs = sourcesOf(art.id);
  const share = async () => { try { await Share.share({ message: `${art.title} — ${art.place}\n${art.body[0]}` }); } catch (e) {} };
  const top = useTop();
  return (
    <Page transparent onBack={() => nav.pop()} right={<Pressable onPress={share} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.85)', alignItems: 'center', justifyContent: 'center' }}><Icon name="Share" size={19} color="#111" /></Pressable>}
      footer={<View style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 28, backgroundColor: t.bg, borderTopWidth: 1, borderTopColor: t.line }}>
        <Btn full kind={done ? 'secondary' : 'primary'} icon={done ? 'Check' : 'BookmarkPlus'} onPress={() => { if (!done) { markRead(art.id); toast('오늘 만난 이야기에 담았어요'); } }}>{done ? '오늘 만난 이야기에 있어요' : '읽었어요 · 오늘에 담기'}</Btn>
      </View>}>
      <Photo src={art.img} mono={art.mono || art.place.slice(0, 1)} label={art.place} h={380} r={0}>
        <Scrim />
        <View style={{ position: 'absolute', left: 20, bottom: 18, flexDirection: 'row', gap: 8, alignItems: 'center' }}><Icon name="MapPin" size={15} color="#fff" /><T size={13} color="#fff">{art.place}{art.dist ? ` · 여기서 ${fmtDist(art.dist)}` : ''}</T></View>
      </Photo>
      <View style={{ paddingHorizontal: 22, paddingTop: 24, paddingBottom: 40 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Avatar src={art.face} mono={art.mono || art.artist.slice(0, 1)} size={34} />
          <T size={14} color="ink2">{art.artist} · {art.year}</T>
        </View>
        <H size={28} style={{ marginTop: 16, marginBottom: 18 }}>{art.title}</H>
        {art.body.map((p, i) => <T key={i} size={16.5} style={{ lineHeight: 30, marginBottom: 16 }}>{p}</T>)}
        {srcs.length ? <View style={{ marginTop: 8 }}>
          <Label>공식 출처</Label>
          {srcs.map(([n, u]) => <Pressable key={u} onPress={() => Linking.openURL(u).catch(() => {})} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10 }}><Icon name="ExternalLink" size={15} color="accent" /><T size={14} color="accent" style={{ flex: 1 }}>{n}</T></Pressable>)}
        </View> : null}
        <View style={{ marginTop: 24, padding: 14, backgroundColor: t.sunk, borderRadius: t.rSm, flexDirection: 'row', gap: 8 }}>
          <Icon name="Info" size={16} color="ink2" style={{ marginTop: 1 }} />
          <T size={13} color="ink2" style={{ flex: 1, lineHeight: 20 }}>소장처·운영처 등 공식 출처로 연결돼요. 개장·요금은 방문 전에 공식 사이트에서 다시 확인하세요.</T>
        </View>
      </View>
    </Page>
  );
}

// ── 그림 속 그 자리 ──────────────────────────────────────
// 한 점의 카드: 원작 + 지금 위치에서의 거리 (자리 반경 안이면 ‘이 자리예요’)
function PaintingCard({ p, width, dist }) {
  const t = useT();
  const d = dist != null ? dist : p.dist;
  const here = d != null && d <= p.r;
  return (
    <Pressable onPress={() => nav.push('PaintingSpot', { painting: p })} style={width ? { width } : null}>
      <Photo src={p.img} h={150} r={t.r}>
        {d != null ? <View style={{ position: 'absolute', left: 10, top: 10, backgroundColor: here ? t.accent : 'rgba(0,0,0,0.5)', borderRadius: t.btnR, paddingVertical: 4, paddingHorizontal: 9, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          {here ? <Icon name="MapPin" size={12} color="accentInk" /> : null}
          <T size={12} weight={600} color={here ? 'accentInk' : '#fff'}>{here ? '이 자리예요' : fmtDist(d)}</T>
        </View> : null}
      </Photo>
      <T size={15} weight={600} style={{ lineHeight: 21, marginTop: 10 }} numberOfLines={2}>{p.title}</T>
      <T size={13} color="ink3" style={{ marginTop: 3 }} numberOfLines={1}>{p.artist}, {p.year}</T>
      <T size={12.5} color="ink3" style={{ marginTop: 1 }} numberOfLines={1}>{p.place}</T>
    </Pressable>
  );
}

// 도시별로 모아 보는 전체 목록
function PaintingsPage() {
  const { trip } = useApp();
  const here = currentCity(trip);
  const cities = [...(trip.cities || []).filter(c => PAINTING_CITIES.includes(c)), ...PAINTING_CITIES.filter(c => !(trip.cities || []).includes(c))];
  return (
    <Page title="그림 속 그 자리">
      <PageHead kicker="명화가 그려진 자리" title={`${PAINTINGS.length}점의 그림, ${PAINTING_CITIES.length}개 도시`} sub="화가가 그림을 그린 바로 그 장소에 서서, 카메라 위에 원작을 겹쳐 같은 장면을 찍어 보세요." />
      {cities.map(c => (
        <View key={c}>
          <SectionHead title={c === here ? `${c} · 지금 있는 도시` : c} />
          <Grid cols={2} gap={12} rowGap={20} style={{ paddingHorizontal: 16 }}>
            {paintingsIn(c).map(p => <PaintingCard key={p.id} p={p} />)}
          </Grid>
        </View>
      ))}
      <View style={{ height: 70 }} />
    </Page>
  );
}

// 카메라 위에 그림을 겹쳐 보고, 그 자리에서 찍기
function PaintingSpotPage({ painting }) {
  const { trip, toast } = useApp();
  const t = useT();
  const [op, setOp] = useState(0.5);
  const [perm, req] = useCameraPermissions();
  const cam = useRef(null);
  const [busy, setBusy] = useState(false);
  const [info, setInfo] = useState(false);
  const [panelH, setPanelH] = useState(318);
  const top = useTop();
  const geo = useGeo(null);
  const [w, setW] = useState(0);
  const [heading, setHeading] = useState(null);
  const face = painting.look ? bearing(painting.ll, painting.look) : null;

  // 나침반 (앱에서만) — 바라볼 방향을 알려 줘요
  useEffect(() => {
    if (Platform.OS === 'web' || face == null) return undefined;
    let sub = null, dead = false;
    Location.watchHeadingAsync(h => { const v = h.trueHeading >= 0 ? h.trueHeading : h.magHeading; if (v >= 0) setHeading(v); })
      .then(s => { if (dead) s.remove(); else sub = s; }).catch(() => {});
    return () => { dead = true; if (sub) sub.remove(); };
  }, [face == null]);

  const dist = geo.real ? Math.round(haversine(geo.ll, painting.ll)) : null;
  const atSpot = dist != null && dist <= painting.r;
  const delta = face != null && heading != null ? ((face - heading + 540) % 360) - 180 : null;
  const status = dist == null
    ? (geo.state === 'loading' ? '현재 위치를 찾는 중이에요' : '위치를 켜면 자리까지의 거리를 알려 드려요')
    : atSpot ? '이 자리예요! 아래 방향대로 맞춰 보세요'
      : `자리까지 ${fmtDist(dist)} · ${compassName(bearing(geo.ll, painting.ll))}으로 가세요`;
  const go = () => Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${painting.ll[0]},${painting.ll[1]}&travelmode=walking`).catch(() => toast('지도를 열지 못했어요'));

  const shoot = async () => {
    setBusy(true);
    try {
      let uri = null, wpx;
      if (cam.current) { const r = await cam.current.takePictureAsync({ quality: 0.9 }); uri = r.uri; wpx = r.width; }
      if (!uri) { const p = await takePhoto(); if (p) { uri = p.uri; wpx = p.w; } }
      if (uri) { await addMoment(trip, { uri, w: wpx, text: `그림 속 그 자리 · ${painting.artist}, 「${painting.title}」`, ll: geo.real ? geo.ll : painting.ll }); toast('그림 속 그 자리를 남겼어요'); nav.pop(); }
    } catch (e) { toast('사진을 남기지 못했어요'); }
    setBusy(false);
  };
  const ok = perm && perm.granted;
  return (
    <Page title="" transparent bg="#000" scroll={false} right={<Pressable onPress={() => setInfo(v => !v)} hitSlop={8} style={{ width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: info ? t.accent : 'rgba(255,255,255,0.85)' }}><Icon name="Info" size={20} color={info ? 'accentInk' : '#111'} /></Pressable>}>
      <View style={{ flex: 1, backgroundColor: '#000' }}>
        {ok ? <CameraView ref={cam} style={StyleSheet.absoluteFill} facing="back" /> : (
          <View style={{ ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 30, paddingBottom: 150 }}>
           <View style={{ alignItems: 'center', gap: 14, backgroundColor: 'rgba(0,0,0,0.7)', borderRadius: 12, padding: 22 }}>
            <Icon name="Camera" size={30} color="#fff" />
            <T size={14} color="#fff" style={{ textAlign: 'center' }}>카메라를 허용하면 그림을 겹쳐 볼 수 있어요</T>
            <Btn small kind="secondary" onPress={req}>카메라 허용</Btn>
           </View>
          </View>
        )}
        <View pointerEvents="none" style={{ position: 'absolute', top: top + 70, left: 24, right: 24, bottom: panelH + 12, alignItems: 'center', justifyContent: 'center' }}>
          <Image source={sourceSync(painting.img)} resizeMode="contain" style={{ width: '100%', height: '100%', opacity: op }} />
        </View>
        <View pointerEvents="none" style={{ position: 'absolute', top: top + 70, left: 24, right: 24, bottom: panelH + 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.5)', borderRadius: 4 }}>
          {[1, 2].map(i => <View key={i} style={{ position: 'absolute', left: `${33.3 * i}%`, top: 0, bottom: 0, width: 1, backgroundColor: 'rgba(255,255,255,0.25)' }} />)}
          {[1, 2].map(i => <View key={'h' + i} style={{ position: 'absolute', top: `${33.3 * i}%`, left: 0, right: 0, height: 1, backgroundColor: 'rgba(255,255,255,0.25)' }} />)}
        </View>
        {info ? (
          <View style={{ position: 'absolute', top: top + 56, left: 16, right: 16, backgroundColor: 'rgba(0,0,0,0.82)', borderRadius: 10, padding: 16 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <T size={13} weight={600} color="#fff" style={{ flex: 1 }}>{painting.place}</T>
              <View style={{ backgroundColor: painting.exact ? t.accent : 'rgba(255,255,255,0.2)', borderRadius: 999, paddingVertical: 3, paddingHorizontal: 9 }}><T size={11.5} weight={600} color={painting.exact ? 'accentInk' : '#fff'}>{painting.exact ? '거의 그 자리' : '그 일대'}</T></View>
            </View>
            <T size={13.5} color="rgba(255,255,255,0.88)" style={{ marginTop: 8, lineHeight: 21 }}>{painting.how}</T>
            {painting.own ? <T size={12} color="rgba(255,255,255,0.6)" style={{ marginTop: 6 }}>원작 소장: {painting.own}</T> : null}
          </View>
        ) : null}
        <View onLayout={e => setPanelH(Math.round(e.nativeEvent.layout.height))} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 18, paddingHorizontal: 24, paddingBottom: 36, backgroundColor: 'rgba(0,0,0,0.7)' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Icon name={atSpot ? 'MapPin' : 'Navigation'} size={16} color={atSpot ? '#9BE3A8' : '#fff'} />
            <T size={13} weight={600} color={atSpot ? '#9BE3A8' : '#fff'} style={{ flex: 1 }}>{status}</T>
            {!atSpot ? <Pressable onPress={go} hitSlop={8} style={{ borderWidth: 1, borderColor: 'rgba(255,255,255,0.6)', borderRadius: 999, paddingVertical: 5, paddingHorizontal: 11 }}><T size={12} weight={600} color="#fff">길 찾기</T></Pressable> : null}
          </View>
          {face != null ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 }}>
              <View style={{ width: 22, height: 22, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: `${delta != null ? delta : face}deg` }] }}><Icon name="ArrowUp" size={18} color={delta != null && Math.abs(delta) < 15 ? '#9BE3A8' : '#fff'} /></View>
              <T size={12.5} color="rgba(255,255,255,0.85)" style={{ flex: 1 }}>{delta == null ? `바라볼 방향 · ${compassName(face)} (${Math.round(face)}°)` : Math.abs(delta) < 15 ? '방향이 맞아요' : `${delta > 0 ? '오른쪽' : '왼쪽'}으로 ${Math.round(Math.abs(delta))}° 돌려 보세요`}</T>
            </View>
          ) : null}
          <T size={13} color="rgba(255,255,255,0.7)" style={{ marginTop: 14 }}>{painting.artist}, {painting.year}</T>
          <T head size={19} color="#fff" style={{ marginTop: 3 }} numberOfLines={2}>{painting.title}</T>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12 }}>
            <T size={12} color="rgba(255,255,255,0.7)">지금</T>
            <View onLayout={e => setW(e.nativeEvent.layout.width)} style={{ flex: 1, height: 30, justifyContent: 'center' }}
              onStartShouldSetResponder={() => true} onMoveShouldSetResponder={() => true}
              onResponderGrant={e => w && setOp(Math.min(1, Math.max(0, e.nativeEvent.locationX / w)))}
              onResponderMove={e => w && setOp(Math.min(1, Math.max(0, e.nativeEvent.locationX / w)))}>
              <View style={{ height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.3)' }}><View style={{ width: `${op * 100}%`, height: 3, backgroundColor: '#fff' }} /></View>
              <View style={{ position: 'absolute', left: `${op * 100}%`, marginLeft: -9, width: 18, height: 18, borderRadius: 9, backgroundColor: '#fff' }} />
            </View>
            <T size={12} color="rgba(255,255,255,0.7)">원작</T>
          </View>
          <View style={{ alignItems: 'center', marginTop: 14 }}>
            <Pressable onPress={shoot} disabled={busy} style={{ width: 68, height: 68, borderRadius: 34, borderWidth: 4, borderColor: '#fff', padding: 4, opacity: busy ? 0.5 : 1 }}><View style={{ flex: 1, borderRadius: 30, backgroundColor: '#fff' }} /></Pressable>
          </View>
        </View>
      </View>
    </Page>
  );
}

// ── 여행 표현 ──────────────────────────────────────────
const TIP_TAB = '현지팁';
function PhrasesPage({ lang: lang0 }) {
  const { trip, toast } = useApp();
  const t = useT();
  const city = currentCity(trip);
  const [lang, setLang] = useState(lang0 || (CITY_INFO[city] || {}).lang || 'de');
  const [sit, setSit] = useState('카페');
  const [big, setBig] = useState(null);
  const [favOnly, setFavOnly] = useState(false);
  const [fav, setFav] = useKV('phrasefav', []);
  const [langSheet, setLangSheet] = useState(false);
  // 한 번에 최대 4개만 보여 줘요: 지금 도시의 언어 · 영어 · 고른 언어 순으로 채우고, 나머지는 ‘전체’ 버튼에서 골라요
  const cityLang = (CITY_INFO[city] || {}).lang || 'de';
  const base4 = [...new Set([cityLang, 'en', ...PHRASE_LANGS.map(l => l.id)])].slice(0, 4);
  // 보여 줄 언어 4개는 직접 고르고, 고른 목록은 저장돼요
  const [picked, setPicked] = useKV('phraselangs', null);
  const shownIds = (picked && picked.length ? picked : base4).filter(id => PHRASE_LANGS.some(l => l.id === id)).slice(0, 4);
  const shownLangs = shownIds.map(id => PHRASE_LANGS.find(l => l.id === id));
  const toggleLang = id => {
    if (shownIds.includes(id)) {
      if (shownIds.length <= 1) { toast('언어는 하나 이상 있어야 해요'); return; }
      const rest = shownIds.filter(x => x !== id); setPicked(rest);
      if (id === lang) pickLang(rest[0]);
    } else if (shownIds.length >= 4) toast('최대 4개예요 · 하나를 먼저 해제해 주세요');
    else setPicked([...shownIds, id]);
  };
  const pickLang = v => { setLang(v); setSit('카페'); };
  useEffect(() => { if (!shownIds.includes(lang)) { setLang(shownIds[0]); } }, [shownIds.join()]);
  const [dict, setDict] = useKV('dictx:' + trip.id, []);
  const L = PHRASE_LANGS.find(l => l.id === lang);
  const tipMode = sit === TIP_TAB && !favOnly;
  let list = tipMode ? [] : (PHRASES[lang] && PHRASES[lang][sit]) || [];
  if (favOnly) list = Object.values(PHRASES[lang] || {}).flat().filter(p => fav.includes(p.ko));
  const speak = (txt, slow) => { try { Speech.stop(); Speech.speak(txt, { language: L.tts, rate: slow ? 0.6 : 0.95 }); } catch (e) {} };
  const entry = p => dict.find(d => d.o === p.o);
  const isUsed = e => !!(e && e.used);
  const isSaved = e => !!(e && (e.saved === true || (e.saved === undefined && !e.used)));   // 사전에 담아 둔 말
  const where = () => { const g = getLast(); let label = currentCity(trip) || ''; if (g) { const { LANDMARKS } = require('../data/art'); let bd = 1e9, b = null; LANDMARKS.forEach(l => { const d = haversine(g.ll, l.ll); if (d < bd) { bd = d; b = l; } }); if (b && bd < 400) label = b.n; } return label; };
  // 두 버튼 모두 누를 때마다 켜고 끄는 토글. 둘 다 꺼지면 사전에서도 빠져요.
  const update = (p, patch) => {
    const e = entry(p);
    const next = { ...(e || { id: uid('d'), o: p.o, ko: p.ko, lang: L.name }), ...patch };
    const keep = isUsed(next) || next.saved === true;
    if (!keep) setDict(dict.filter(d => d.o !== p.o));
    else if (e) setDict(dict.map(d => d.o === p.o ? next : d));
    else setDict([next, ...dict]);
  };
  const toggleUsed = p => {
    const e = entry(p), now = ymd(new Date());
    if (isUsed(e)) { update(p, { used: undefined, at: undefined, saved: e.saved === undefined ? false : e.saved }); toast('‘써봤어요’를 취소했어요'); }
    else { update(p, { used: `${now.slice(5).replace('-', '.')} · ${where()}`, at: now, saved: e ? e.saved : false }); toast('써 봤어요! 사전에 기록했어요'); }
  };
  const toggleSaved = p => {
    const e = entry(p);
    if (isSaved(e)) { update(p, { saved: false }); toast('사전에서 뺐어요'); }
    else { update(p, { saved: true }); toast('나만의 여행 사전에 담았어요'); }
  };
  return (
    <Page title="여행 표현" right={<Pressable onPress={() => setFavOnly(!favOnly)} hitSlop={8} style={{ padding: 8 }}><Icon name="Star" size={20} color={favOnly ? 'accent' : 'ink'} fill={favOnly ? t.accent : 'none'} /></Pressable>}>
      <View style={{ paddingHorizontal: 16, paddingTop: 4, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Seg style={{ flex: 1 }} options={shownLangs.map(l => ({ v: l.id, l: l.name }))} value={lang} onChange={pickLang} />
        <Pressable onPress={() => setLangSheet(true)} hitSlop={6} style={{ height: 38, paddingHorizontal: 12, borderRadius: t.btnR, backgroundColor: t.sunk, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <Icon name="Languages" size={16} color="ink2" /><T size={13} weight={600} color="ink2">언어 선택</T>
        </Pressable>
      </View>
      <Sheet half open={langSheet} onClose={() => setLangSheet(false)} title={`보여 줄 언어 ${shownIds.length}/4`}>
        <View style={{ paddingHorizontal: 20 }}>
          {PHRASE_LANGS.map((l, i) => { const on = shownIds.includes(l.id); return <ListRow key={l.id} icon={on ? 'CheckCircle2' : 'Circle'} title={l.name} sub={l.id === cityLang ? '지금 있는 곳의 언어' : undefined} last={i === PHRASE_LANGS.length - 1} onPress={() => toggleLang(l.id)} right={on ? <T size={12.5} weight={600} color="accent">선택됨</T> : null} />; })}
        </View>
      </Sheet>
      {!favOnly ? <View style={{ marginTop: 14 }}><HScroll gap={8} pad={16}>{[...PHRASE_SITS, TIP_TAB].map(s => <Chip key={s} active={s === sit} onPress={() => setSit(s)}>{s}</Chip>)}</HScroll></View> : null}
      <View style={{ paddingHorizontal: 16, paddingTop: 18, paddingBottom: 60, gap: 10 }}>
        {sit === '긴급' && !favOnly ? (() => {
          const mine = (CITY_INFO[city] || {}).country;
          const cs = [...new Set([...(mine && EMERGENCY[mine] ? [mine] : []), ...(EMERGENCY_BY_LANG[lang] || [])])];
          return (
            <Card pad={16}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 }}><Icon name="Phone" size={16} color="accent" /><T size={14} weight={700}>긴급 전화번호</T></View>
              {cs.map((c, i) => { const e = EMERGENCY[c]; return (
                <View key={c} style={{ paddingVertical: 10, borderTopWidth: i ? 1 : 0, borderTopColor: t.line }}>
                  <T size={13} color="ink3">{c}{c === mine ? ' · 지금 있는 나라' : ''}</T>
                  <T size={22} weight={700} style={{ marginTop: 2 }}>{e.all}</T>
                  <T size={13} color="ink2" style={{ marginTop: 3 }}>경찰 {e.police} · 구급 {e.amb} · 소방 {e.fire}</T>
                </View>); })}
            </Card>
          );
        })() : null}
        {tipMode ? (() => {
          const lt = TIPS_LANG[lang];
          const block = (title, rows) => (
            <Card pad={16} key={title}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 }}><Icon name="Lightbulb" size={16} color="accent" /><T size={14} weight={700}>{title}</T></View>
              {rows.map(([tag, txt], i) => (
                <View key={i} style={{ paddingVertical: 9, borderTopWidth: i ? 1 : 0, borderTopColor: t.line }}>
                  <T size={12} weight={600} color="accent">{tag}</T>
                  <T size={13.5} color="ink2" style={{ marginTop: 2, lineHeight: 21 }}>{txt}</T>
                </View>))}
            </Card>
          );
          return <>
            {lt ? block(`${lt.city} 현지팁`, lt.tips) : null}
            {(TIPS_EXTRA[lang] || []).map(x => block(`${x.city} 현지팁`, x.tips))}
            {block('입국 전 준비', ENTRY_INFO.map(([a, b]) => [a, b]))}
            {block('플러그 · 전압', PLUG_INFO.map(([a, b]) => [a, b]))}
            {block('중부·서유럽 겨울 공통 현지팁', TIPS_COMMON)}
            <T size={12} color="ink3" style={{ textAlign: 'center' }}>2026년 12월 기준이에요. 요금·운영 시간은 바뀔 수 있어요.</T>
          </>;
        })() : null}
        {!tipMode && list.length === 0 ? <T size={14} color="ink3" style={{ textAlign: 'center', padding: 40 }}>{favOnly ? '즐겨찾기한 표현이 없어요' : '이 상황의 표현은 아직 준비 중이에요'}</T> : null}
        {list.map((p, i) => {
          const e = entry(p), isFav = fav.includes(p.ko);
          return (
            <Card key={p.o + i} pad={16}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}>
                <T size={14} color="ink2" style={{ flex: 1 }}>{p.ko}</T>
                <View style={{ alignItems: 'flex-end', gap: 8, marginBottom: -26 }}>
                  <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                    {isUsed(e) ? <Pill>써봤어요</Pill> : null}
                    <Pressable hitSlop={8} onPress={() => setFav(isFav ? fav.filter(x => x !== p.ko) : [...fav, p.ko])}><Icon name="Star" size={18} color={isFav ? 'accent' : 'ink3'} fill={isFav ? t.accent : 'none'} /></Pressable>
                  </View>
                  <Pressable hitSlop={8} onPress={() => toggleSaved(p)}><Icon name={isSaved(e) ? 'BookCheck' : 'BookPlus'} size={18} color={isSaved(e) ? 'accent' : 'ink3'} /></Pressable>
                </View>
              </View>
              <T size={20} weight={600} style={{ marginTop: 6, paddingRight: 30 }}>{p.o}</T>
              <T size={14} color="ink3" style={{ marginTop: 3, paddingRight: 30 }}>{p.p}</T>
              {p.reply ? <View style={{ marginTop: 12, padding: 10, backgroundColor: t.sunk, borderRadius: t.rSm }}><T size={13} color="ink2"><T size={13} weight={600} color="ink2">예상 대답</T> · {p.reply}</T></View> : null}
              {p.tip ? <View style={{ marginTop: 8, flexDirection: 'row', gap: 6 }}><Icon name="Lightbulb" size={15} color="accent" style={{ marginTop: 1 }} /><T size={13} color="ink2" style={{ flex: 1, lineHeight: 20 }}>{p.tip}</T></View> : null}
              <View style={{ flexDirection: 'row', gap: 6, marginTop: 14, flexWrap: 'wrap' }}>
                <Btn small kind="secondary" icon="Volume2" onPress={() => speak(p.o)}>듣기</Btn>
                <Btn small kind="ghost" icon="Turtle" onPress={() => speak(p.o, true)}>느리게</Btn>
                <Btn small kind="ghost" icon="Maximize2" onPress={() => setBig(p)}>크게</Btn>
                <View style={{ flex: 1 }} />
                <Btn small kind={isUsed(e) ? 'primary' : 'ghost'} icon="MessageCircleHeart" onPress={() => toggleUsed(p)} style={{ paddingHorizontal: 10 }} />
              </View>
            </Card>
          );
        })}
      </View>
      <Modal visible={!!big} animationType="fade" transparent={false} onRequestClose={() => setBig(null)} statusBarTranslucent>
        <Pressable onPress={() => setBig(null)} style={{ flex: 1, backgroundColor: t.surface, alignItems: 'center', justifyContent: 'center', padding: 30 }}>
          {big ? <>
            <T size={big.o.length > 24 ? 34 : 46} weight={700} style={{ textAlign: 'center', lineHeight: big.o.length > 24 ? 44 : 56 }}>{big.o}</T>
            <T size={20} color="ink3" style={{ textAlign: 'center', marginTop: 16 }}>{big.ko}</T>
          </> : null}
          <T size={13} color="ink3" style={{ position: 'absolute', bottom: 50 }}>눌러서 닫기</T>
        </Pressable>
      </Modal>
    </Page>
  );
}

register({ Search: SearchPage, MetStories: MetStoriesPage, Story: StoryPage, PaintingSpot: PaintingSpotPage, Paintings: PaintingsPage, Phrases: PhrasesPage });
