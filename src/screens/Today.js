// 오늘 탭 — 하루 요약, 동선, 타임라인(고치기), 오늘의 질문, 감상 기록
import React, { useMemo, useState } from 'react';
import { View, Pressable, Linking, Platform } from 'react-native';
import { useT } from '../theme';
import { T, H, Hand, Label, Icon, Card, Btn, Chip, Photo, HScroll, SectionHead, Seg, Page, Sheet, ListRow, Pill, Field, Input, Empty, IconBtn, Grid, Scrim, useApp } from '../ui';
import { searchMusic, albumTracks } from '../lib/music';
import { QUESTION_GROUPS, ALL_QUESTIONS, randomQuestion } from '../data/questions';
import { register, nav } from '../nav';
import { TopBar, SubText } from './common';
import { TextSheet, ChoiceSheet, confirmAsk } from './shared';
import CMap from '../map/CMap';
import { useKV, getKV, setKV, useStoreVersion } from '../lib/store';
import { tripDays, defaultDay, buildTimeline, dayStats, stayList, MODE_LABEL } from '../lib/trips';
import { useGeo, searchPlaces } from '../lib/geo';
import { pickPhotos, storePhotoFromAsset } from '../lib/media';
import { CITY_INFO, countryOf, nearestCity } from '../data/art';
import { SPOTS } from '../data/spots';
import { toMin, fromMin, weekOf, fmtMD, fmtDot, parseYmd, uid, hhmm, fmtClock } from '../lib/util';

const MODE_ICON = { walk: 'Footprints', tram: 'TramFront', train: 'TrainFront', bus: 'Bus', car: 'Car' };
const TYPE_ICON = { '숙소': 'BedDouble', '카페': 'Coffee', '미술관': 'Frame', '공연': 'Music', '?': 'CircleHelp', '시장': 'ShoppingBasket', '교통': 'TramFront', '식당': 'Utensils', '명소': 'Landmark' };
const TYPES = ['명소', '미술관', '카페', '식당', '시장', '공연', '숙소', '교통'];
const QUESTIONS = ['오늘 가장 오래 바라본 것은 무엇이었나요?', '오늘 처음 들은 소리는?', '오늘 만난 사람 중 기억에 남는 얼굴은?', '오늘 나를 웃게 한 순간은?', '오늘의 냄새를 하나 고른다면?', '오늘 걷다가 멈춰 선 곳은 어디였나요?', '오늘 놓고 온 것, 가져온 것은?'];

function DayBar({ stays }) {
  const t = useT();
  return (
    <View>
      <View style={{ height: 26, borderRadius: 6, backgroundColor: t.sunk, overflow: 'hidden' }}>
        {stays.map(s => { const a = toMin(s.time), b = Math.max(toMin(s.end), a + 8); return <View key={s.id} style={{ position: 'absolute', top: 0, bottom: 0, left: `${a / 14.4}%`, width: `${(b - a) / 14.4}%`, backgroundColor: t.accent, opacity: s.name ? 0.85 : 0.4, borderRadius: 3 }} />; })}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 }}>{['0', '6', '12', '18', '24'].map(h => <T key={h} size={11} color="ink3">{h}</T>)}</View>
    </View>
  );
}

export function TodayTab() {
  const { trip, toast, openAppearance } = useApp();
  const t = useT();
  useStoreVersion();
  const days = tripDays(trip);
  const [day, setDay] = useState(() => defaultDay(trip));
  const [stays, setStays] = useKV('stays:' + trip.id, []);
  const [songs, setSongs] = useKV('songs:' + trip.id, {});
  const [dayq, setDayq] = useKV('dayq:' + trip.id, {});          // 예전 방식(하루 한 답)
  const [dayqa, setDayqa] = useKV('dayqa:' + trip.id, {});        // { 날짜: [{ id, q, a }] }
  const [dayqs, setDayqs] = useKV('dayqs:' + trip.id, {});        // 날짜별로 지금 고른 질문
  const [pickQ, setPickQ] = useState(false);
  const [qEdit, setQEdit] = useState(null);                       // { id | null, q, a }
  const [dict] = useKV('dictx:' + trip.id, []);
  const [appr] = useKV('appr:' + trip.id, { works: [], shows: [] });
  const [track] = useKV(`track:${trip.id}:${day}`, []);
  const [fix, setFix] = useState(null);       // 고치기 시트
  const [ask, setAsk] = useState(null);       // { kind, stay }
  const [focus, setFocus] = useState(null);
  const [songSheet, setSongSheet] = useState(false);
  const [addSheet, setAddSheet] = useState(false);
  const [modeSheet, setModeSheet] = useState(null);
  const [showHidden, setShowHidden] = useState(false);

  const dayStays = stays.filter(s => s.day === day).sort((a, b) => toMin(a.time) - toMin(b.time));
  const visible = dayStays.filter(s => !s.hidden);
  const hiddenCount = dayStays.length - visible.length;
  const tl = buildTimeline(dayStays);
  const st = dayStats(trip.id, day);
  const withLL = visible.filter(s => s.ll);
  const idx = days.indexOf(day);
  const song = songs[day];
  const legacyQ = QUESTIONS[(parseYmd(day).getDate() + idx) % QUESTIONS.length];
  const entries = [...(dayq[day] ? [{ id: 'legacy', q: legacyQ, a: dayq[day] }] : []), ...(dayqa[day] || [])];
  const leftQs = ALL_QUESTIONS.filter(x => !entries.some(e => e.q === x));
  const curQ = dayqs[day] || (leftQs.length ? leftQs[(parseYmd(day).getDate() + idx) % leftQs.length] : ALL_QUESTIONS[0]);
  const saveAnswer = v => {
    const e = qEdit; if (!e) return;
    if (e.id === 'legacy') { setDayq({ ...dayq, [day]: v || undefined }); return; }
    if (e.id) { setDayqa({ ...dayqa, [day]: (dayqa[day] || []).flatMap(x => x.id !== e.id ? [x] : (v ? [{ ...x, a: v }] : [])) }); return; }
    if (!v) return;
    setDayqa({ ...dayqa, [day]: [...(dayqa[day] || []), { id: uid('qa'), q: e.q, a: v }] });
    const nx = { ...dayqs }; delete nx[day]; setDayqs(nx);
    toast('남겼어요');
  };
  const todayDict = dict.filter(d => d.at === day && d.used);
  const dayWorks = appr.works.filter(w => w.day === day), dayShows = appr.shows.filter(w => w.day === day);

  const patch = (id, p) => setStays(a => a.map(s => s.id === id ? { ...s, ...p } : s));
  const name = (id, n, type) => patch(id, { name: n, type: type || undefined, guess: false, auto: false, ...(type ? {} : {}) });
  const merge = s => {
    const i = dayStays.findIndex(x => x.id === s.id);
    const prev = dayStays.slice(0, i).reverse().find(x => !x.hidden);
    if (!prev) return toast('합칠 앞 장소가 없어요');
    setStays(a => a.filter(x => x.id !== s.id).map(x => x.id === prev.id ? { ...x, end: s.end, photos: [...(x.photos || []), ...(s.photos || [])], memo: [x.memo, s.memo].filter(Boolean).join('\n') || undefined } : x));
    toast(`‘${prev.name || '앞 장소'}’와 합쳤어요`);
  };
  const split = s => {
    const a = toMin(s.time), b = toMin(s.end);
    if (b - a < 4) return toast('너무 짧아서 나눌 수 없어요');
    const mid = Math.round((a + b) / 2), ph = s.photos || [], h = Math.ceil(ph.length / 2);
    const second = { id: uid('s'), day: s.day, time: fromMin(mid), end: s.end, name: null, sub: s.ll ? `좌표 ${s.ll[0].toFixed(3)}, ${s.ll[1].toFixed(3)}` : '위치 정보 없음', type: '?', ll: s.ll, photos: ph.slice(h), city: s.city, candidates: s.candidates || [], auto: true };
    setStays(arr => arr.flatMap(x => x.id === s.id ? [{ ...x, end: fromMin(mid), photos: ph.slice(0, h) }, second] : [x]));
    toast('두 곳으로 나눴어요 · 뒤쪽 이름을 정해 주세요');
  };
  const addPhotos = async s => {
    try { const f = await pickPhotos({ multiple: true }); if (!f.length) return; const srcs = []; for (const x of f) srcs.push(await storePhotoFromAsset(x.uri, x.w)); patch(s.id, { photos: [...(s.photos || []), ...srcs] }); toast(`사진 ${srcs.length}장을 붙였어요`); } catch (e) { toast('사진을 붙이지 못했어요'); }
  };

  const [allPhotos, setAllPhotos] = useState(null);
  let n = 0;
  const markers = withLL.map((s, i) => ({ ll: s.ll, kind: 'num', n: i + 1, active: focus === s.id, z: focus === s.id ? 100 : 0 }));
  const line = track.length > 1 ? track.map(p => [p[0], p[1]]) : withLL.map(s => s.ll);
  const cityLL = (CITY_INFO[(trip.cities || [])[0]] || CITY_INFO['빈']).ll;

  return (
    <View>
      <TopBar art="today" title={trip.title} sub={<SubText>{idx + 1}일째 · {fmtMD(day)} {weekOf(day)}요일</SubText>} right={<IconBtn icon="SlidersHorizontal" size={36} onPress={openAppearance} />} />

      <View style={{ marginTop: 16 }}>
        <HScroll gap={8} pad={20}>
          {days.map((d, i) => {
            const on = d === day, dt = parseYmd(d);
            return (
              <Pressable key={d} onPress={() => setDay(d)} style={{ width: 58, paddingVertical: 9, borderRadius: t.r, alignItems: 'center', backgroundColor: on ? t.ink : t.surface, borderWidth: 1, borderColor: on ? 'transparent' : t.cardBorder }}>
                <T size={11} color={on ? t.bg : t.ink3}>{i + 1}일째</T>
                <T size={20} weight={700} color={on ? t.bg : 'ink'} style={{ marginTop: 1 }}>{dt.getDate()}</T>
                <T size={11} color={on ? t.bg : t.ink3}>{weekOf(d)}</T>
              </Pressable>
            );
          })}
        </HScroll>
      </View>

      <View style={{ paddingHorizontal: 16, paddingTop: 18 }}>
        <Card pad={0}>
          <Pressable onPress={() => setSongSheet(true)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderBottomWidth: 1, borderBottomColor: t.line }}>
            {song && song.art ? <Photo src={song.art} w={46} h={46} r={t.rSm} /> : <View style={{ width: 46, height: 46, borderRadius: t.rSm, backgroundColor: t.cover, alignItems: 'center', justifyContent: 'center' }}><View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: '#222', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(0,0,0,0.75)' }}><View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: t.cover }} /></View></View>}
            <View style={{ flex: 1 }}>
              <Label>오늘의 노래</Label>
              {song ? <><T size={15} weight={600} numberOfLines={1} style={{ marginTop: 3 }}>{song.t}</T><T size={13} color="ink3" numberOfLines={1}>{song.a}{song.at ? ` · ${song.at}` : ''}</T></> : <T size={14} color="ink3" style={{ marginTop: 3 }}>오늘 들은 노래를 적어 보세요</T>}
            </View>
            {song ? <Pressable hitSlop={8} onPress={() => Linking.openURL(song.url || `https://open.spotify.com/search/${encodeURIComponent(song.t + ' ' + (song.a || ''))}`)} style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: t.sunk, alignItems: 'center', justifyContent: 'center' }}><Icon name="Play" size={16} fill={t.ink} /></Pressable> : <Icon name="Plus" size={18} color="ink3" />}
          </Pressable>
          <View style={{ flexDirection: 'row', paddingVertical: 14 }}>
            {[[st.places, '머문 곳'], [st.km.toFixed(1), 'km 걸음'], [st.photos, '사진'], [st.stories, '이야기']].map(([v, l], i) => (
              <View key={l} style={{ flex: 1, alignItems: 'center', borderLeftWidth: i ? 1 : 0, borderLeftColor: t.line }}>
                <T head size={22} weight={700}>{v}</T><T size={12} color="ink3" style={{ marginTop: 2 }}>{l}</T>
              </View>
            ))}
          </View>
          <View style={{ paddingHorizontal: 16, paddingBottom: 16 }}><DayBar stays={visible} /></View>
        </Card>
      </View>

      {withLL.length > 0 ? (
        <View style={{ marginTop: 12, marginHorizontal: 16, borderRadius: t.r, overflow: 'hidden', borderWidth: 1, borderColor: t.cardBorder }}>
          <CMap key={day + withLL.length + track.length} center={withLL[0].ll} zoom={14} markers={markers} line={line} fitTo={line.length > 1 ? line : [withLL[0].ll]} height={230} />
        </View>
      ) : null}

      <SectionHead title="타임라인" />
      <View style={{ paddingHorizontal: 16 }}>
        {tl.length === 0 ? <Empty icon="Footprints" text={'이 날의 기록이 아직 없어요.\n아래 버튼으로 다녀온 곳을 추가하거나,\n가운데 깃털 버튼으로 지금을 남겨 보세요.'} /> : null}
        {tl.map((it, i) => {
          if (it.kind === 'move') return (
            <Pressable key={'m' + i} onPress={() => setModeSheet(tl[i + 1])} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginLeft: 13, paddingVertical: 2 }}>
              <View style={{ width: 2, height: 40, backgroundColor: t.line, marginRight: 14 }} />
              <Icon name={MODE_ICON[it.mode] || 'Footprints'} size={15} color="ink3" />
              <T size={13} color="ink3">{it.label} · {it.dur}{it.dist ? ` · ${it.dist}` : ''}</T>
            </Pressable>
          );
          n++;
          const unnamed = !it.name;
          return (
            <View key={it.id} style={{ flexDirection: 'row', gap: 12 }}>
              <View style={{ width: 28, alignItems: 'center', paddingTop: 14 }}>
                <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: unnamed ? 'transparent' : t.accent, borderWidth: unnamed ? 1.5 : 0, borderStyle: 'dashed', borderColor: t.accent, alignItems: 'center', justifyContent: 'center' }}>
                  <T size={13} weight={700} color={unnamed ? 'accent' : 'accentInk'}>{n}</T>
                </View>
              </View>
              <Card pad={14} style={{ flex: 1, minWidth: 0, borderStyle: unnamed ? 'dashed' : 'solid', borderColor: unnamed ? t.accent : t.cardBorder, borderWidth: unnamed ? 1.5 : 1, marginBottom: 2 }} onPress={() => setFocus(it.id)}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Icon name={TYPE_ICON[it.type] || 'MapPin'} size={14} color="ink3" /><T size={12.5} color="ink3">{it.time} – {it.end}</T>
                  <View style={{ flex: 1 }} />
                  {it.guess ? <Pill tone="sunk">숙소 추정</Pill> : null}
                  {it.show ? <Pill>공연 기록</Pill> : null}
                </View>
                {unnamed ? <>
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 5 }}><T size={16} weight={600} style={{ flex: 1 }}>여기는 어디였나요?</T><Pressable hitSlop={10} onPress={() => setFix(it)}><Icon name="Ellipsis" size={18} color="ink3" /></Pressable></View>
                  <T size={13} color="ink3" style={{ marginTop: 2 }}>{it.sub}</T>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
                    {(it.candidates || []).map(c => <Chip key={c.n} style={{ height: 32 }} onPress={() => { patch(it.id, { name: c.n, sub: (c.t || '').split(' · ')[0], type: c.type || '명소', auto: false }); toast(`‘${c.n}’(으)로 정했어요`); }}>{c.n}</Chip>)}
                    <Chip icon="Search" style={{ height: 32 }} onPress={() => setAsk({ kind: 'name', stay: it })}>직접</Chip>
                  </View>
                </> : <>
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 4 }}>
                    <T size={16} weight={600} style={{ flex: 1 }}>{it.name}</T>
                    <Pressable hitSlop={10} onPress={() => setFix(it)}><Icon name="Ellipsis" size={18} color="ink3" /></Pressable>
                  </View>
                  <T size={13} color="ink2" style={{ marginTop: 1 }}>{it.sub}</T>
                </>}
                {it.photos && it.photos.length > 0 ? (() => {
                  const ps = it.photos, vis = ps.slice(0, Math.min(3, ps.length)), more = ps.length - vis.length;
                  return (
                    <View style={{ flexDirection: 'row', gap: 5, marginTop: 10 }}>
                      {vis.map((p, k) => {
                        const last = k === vis.length - 1 && more > 0;
                        return (
                          <View key={p + k} style={{ flex: 1, minWidth: 0 }}>
                            <Photo src={p} zoom={last ? undefined : ps} w="100%" h={vis.length === 1 ? 170 : vis.length === 2 ? 130 : 100} />
                            {last ? <Pressable onPress={() => setAllPhotos(ps)} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: t.rSm, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center' }}><T size={15} weight={700} color="#fff">+{more} 더보기</T></Pressable> : null}
                          </View>
                        );
                      })}
                    </View>
                  );
                })() : null}
                {it.memo ? <Pressable onPress={() => setAsk({ kind: 'memo', stay: it })} style={{ marginTop: 10 }}><Hand size={15}>{it.memo}</Hand></Pressable> : null}
                {it.story ? <View style={{ marginTop: 10, flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, backgroundColor: t.accentSoft, borderRadius: t.rSm }}><Icon name="BookOpen" size={15} color="accent" /><T size={13} style={{ flex: 1 }}>오늘 만난 이야기 · {it.story}</T></View> : null}
              </Card>
            </View>
          );
        })}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12 }}>
          <View style={{ width: 28, alignItems: 'center' }}>{n === 0 ? <T size={12} weight={700} color="ink3">0번</T> : null}</View>
          <Pressable onPress={() => setAddSheet(true)} style={{ flex: 1, padding: 14, borderRadius: t.r, borderWidth: 1.5, borderStyle: 'dashed', borderColor: t.line, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <Icon name="Plus" size={16} color="ink2" /><T size={14} weight={500} color="ink2">여기도 갔었어요</T>
          </Pressable>
        </View>
        {hiddenCount > 0 ? (
          <View style={{ marginLeft: 40, marginTop: 14 }}>
            <Pressable onPress={() => setShowHidden(!showHidden)} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Icon name="EyeOff" size={15} color="ink3" /><T size={13.5} color="ink2" weight={500}>숨긴 장소 {hiddenCount}곳</T><Icon name={showHidden ? 'ChevronUp' : 'ChevronDown'} size={15} color="ink3" />
            </Pressable>
            {showHidden ? (
              <View style={{ marginTop: 8, padding: 12, borderRadius: t.rSm, backgroundColor: t.sunk, gap: 10 }}>
                {dayStays.filter(s => s.hidden).map(s => (
                  <View key={s.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <T size={12.5} color="ink3">{s.time}</T>
                    <T size={14.5} weight={500} style={{ flex: 1 }} numberOfLines={1}>{s.name || '이름 없는 곳'}</T>
                    <Btn small kind="secondary" onPress={() => { patch(s.id, { hidden: false }); toast('타임라인으로 되돌렸어요'); }}>되돌리기</Btn>
                  </View>
                ))}
                <T size={12} color="ink3" style={{ lineHeight: 18 }}>숨긴 곳은 타임라인 · 지도 · 통계에서만 빠져요. 지워지는 게 아니라서 언제든 되돌릴 수 있어요.</T>
              </View>
            ) : null}
          </View>
        ) : null}
      </View>

      <SectionHead title="오늘의 질문" />
      <View style={{ paddingHorizontal: 16, gap: 10 }}>
        {entries.map(e => (
          <Card key={e.id} onPress={() => setQEdit({ id: e.id, q: e.q, a: e.a })}>
            <T size={13.5} color="ink2" style={{ lineHeight: 20 }}>{e.q}</T>
            <Hand size={17} style={{ marginTop: 8, lineHeight: 26 }}>{e.a}</Hand>
          </Card>
        ))}
        <Card onPress={() => setQEdit({ id: null, q: curQ, a: '' })}>
          <Label>{entries.length ? '다른 순간도 남겨 볼까요?' : '지금 이 질문'}</Label>
          <T head size={17} style={{ lineHeight: 25, marginTop: 6 }}>{curQ}</T>
          <View style={{ marginTop: 12, padding: 12, backgroundColor: t.sunk, borderRadius: t.rSm, minHeight: 60 }}>
            <T size={14} color="ink3">눌러서 남겨 보세요</T>
          </View>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
            <Btn small kind="secondary" icon="Shuffle" style={{ flex: 1 }} onPress={() => setDayqs({ ...dayqs, [day]: randomQuestion(entries.map(e => e.q), curQ) })}>무작위로</Btn>
            <Btn small kind="secondary" icon="ListChecks" style={{ flex: 1 }} onPress={() => setPickQ(true)}>직접 고르기</Btn>
          </View>
        </Card>
      </View>
      <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 16, paddingTop: 10 }}>
        <Card pad={14} style={{ flex: 1 }} onPress={() => nav.push('Dict')}>
          <Label>오늘 써 본 말</Label>
          <T size={16} weight={600} style={{ marginTop: 8 }} numberOfLines={1}>{todayDict[0] ? todayDict[0].o : '아직 없어요'}</T>
          <T size={12.5} color="ink3" style={{ marginTop: 2 }} numberOfLines={1}>{todayDict[0] ? (todayDict[0].used || '').split(' · ')[1] || '' : '여행 표현에서 써 봤어요 를 눌러요'}</T>
        </Card>
        <Card pad={14} style={{ flex: 1 }} onPress={() => nav.push('Appreciation', { day })}>
          <Label>감상 기록</Label>
          <T size={16} weight={600} style={{ marginTop: 8 }}>작품 {dayWorks.length} · 공연 {dayShows.length}</T>
          <T size={12.5} color="ink3" style={{ marginTop: 2 }} numberOfLines={1}>{dayWorks.map(w => w.t).join(', ') || '본 것을 기록해 보세요'}</T>
        </Card>
      </View>
      <View style={{ height: 120 }} />

      {/* ⋯ 메뉴 */}
      <Sheet half open={!!fix} onClose={() => setFix(null)} title={fix ? (fix.name || '이름 없는 곳') : ''}>
        <View style={{ paddingHorizontal: 20 }}>
          {fix ? [
            ['Pencil', '이름 바꾸기', '장소 이름과 종류를 고쳐요', () => setAsk({ kind: 'name', stay: fix })],
            ['PenLine', fix.memo ? '메모 고치기' : '메모 쓰기', '여기서 있었던 일을 길게 적어도 좋아요', () => setAsk({ kind: 'memo', stay: fix })],
            ['Images', '사진 붙이기', '앨범에서 이 장소에 사진 더하기', () => addPhotos(fix)],
            ['Merge', '앞 장소와 합치기', '앞 장소와 하나로 이어 붙여요', () => merge(fix)],
            ['Split', '두 곳으로 나누기', '머문 시간을 반으로 가르고 뒤쪽 이름을 새로 정해요', () => split(fix)],
            ['Route', '이동 수단 바꾸기', '앞 장소에서 여기까지 오는 방법', () => setModeSheet(fix)],
            ['EyeOff', '숨기기', '타임라인 · 지도 · 통계에서 빼요. 지워지진 않아요', () => { patch(fix.id, { hidden: true }); toast('숨겼어요 · 타임라인 맨 아래 ‘숨긴 장소’에서 되돌릴 수 있어요'); }],
            ['Trash2', '지우기', '완전히 삭제해요 (사진은 사진 모음에 남아요)', () => confirmAsk('이 장소를 지울까요?', '이 장소와 붙어 있는 메모가 지워져요. 사진은 사진 모음에 남아요.', '지우기', () => { setStays(a => a.filter(s => s.id !== fix.id)); toast('지웠어요'); })],
          ].map(([ic, l, sub, fn], i, a) => (
            <ListRow key={l} icon={ic} title={l} sub={sub} last={i === a.length - 1} onPress={() => { const f = fn; setFix(null); setTimeout(f, 330); }} />
          )) : null}
        </View>
      </Sheet>

      <TextSheet open={!!ask && ask.kind === 'name'} title="장소 이름" value={ask && ask.stay && ask.stay.name || ''} placeholder="어디였나요?" onClose={() => setAsk(null)}
        extra={ask && ask.kind === 'name' ? <View style={{ marginTop: 12 }}><Label style={{ marginBottom: 8 }}>종류</Label><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>{TYPES.map(x => <Chip key={x} active={ask.type === x} onPress={() => setAsk({ ...ask, type: x })} style={{ height: 30 }}>{x}</Chip>)}</View></View> : null}
        onSave={v => { if (v) { patch(ask.stay.id, { name: v, type: ask.type || (ask.stay.type !== '?' ? ask.stay.type : '명소'), guess: false, auto: false }); toast(`‘${v}’(으)로 정했어요`); } }} />
      <TextSheet open={!!ask && ask.kind === 'memo'} title="메모" value={ask && ask.stay && ask.stay.memo || ''} placeholder="여기서 있었던 일을 자유롭게 적어 보세요" multiline hand onClose={() => setAsk(null)}
        onSave={v => patch(ask.stay.id, { memo: v || undefined })} />
      <TextSheet open={!!qEdit} title="오늘의 질문" value={qEdit ? qEdit.a : ''} placeholder={qEdit ? qEdit.q : ''} multiline hand onClose={() => setQEdit(null)} onSave={saveAnswer}
        extra={qEdit ? <T head size={15} color="ink2" style={{ marginTop: 12, lineHeight: 22 }}>{qEdit.q}</T> : null} />
      <QuestionPicker open={pickQ} answered={entries.map(e => e.q)} onClose={() => setPickQ(false)} onPick={x => { setDayqs({ ...dayqs, [day]: x }); setPickQ(false); }} />
      <SongSheet open={songSheet} song={song} onClose={() => setSongSheet(false)} onSave={s => setSongs({ ...songs, [day]: s })} />
      <Sheet open={!!allPhotos} onClose={() => setAllPhotos(null)} title={`사진 ${allPhotos ? allPhotos.length : 0}장`}>
        <View style={{ paddingHorizontal: 20, flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {(allPhotos || []).map((p, k) => <View key={p + k} style={{ width: '31.8%' }}><Photo src={p} zoom={allPhotos} w="100%" h={104} /></View>)}
        </View>
      </Sheet>
      <AddStaySheet open={addSheet} onClose={() => setAddSheet(false)} day={day} stays={dayStays} cityLL={cityLL} cities={trip.cities} onAdd={s => { setStays(a => [...a, s]); toast('타임라인에 더했어요'); }} />
      <ChoiceSheet open={!!modeSheet} title="이동 수단" options={[['walk', '걸어서', 'Footprints'], ['tram', '트램', 'TramFront'], ['bus', '버스', 'Bus'], ['train', '기차 · 지하철', 'TrainFront'], ['car', '택시 · 차', 'Car']]}
        onPick={k => patch(modeSheet.id, { modeBefore: k })} onClose={() => setModeSheet(null)} />
    </View>
  );
}

function QuestionPicker({ open, answered, onClose, onPick }) {
  const [g, setG] = useState(0);
  return (
    <Sheet open={open} onClose={onClose} title="질문 고르기">
      <View style={{ paddingHorizontal: 20, paddingBottom: 8 }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {QUESTION_GROUPS.map((x, i) => <Chip key={x.k} active={g === i} onPress={() => setG(i)} style={{ height: 32 }}>{x.k}</Chip>)}
        </View>
        <View style={{ marginTop: 8 }}>
          {QUESTION_GROUPS[g].qs.map((x, i, a) => <ListRow key={x} icon={answered.includes(x) ? 'Check' : 'MessageCircleQuestion'} title={x} last={i === a.length - 1} onPress={() => onPick(x)} />)}
        </View>
      </View>
    </Sheet>
  );
}

function SongRow({ x, onPress, active, last }) {
  const t = useT();
  return (
    <Pressable onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 9, borderBottomWidth: last ? 0 : 1, borderBottomColor: t.line, opacity: active === false ? 0.5 : 1 }}>
      <Photo src={x.art} w={46} h={46} r={6} mono="♪" />
      <View style={{ flex: 1 }}>
        <T size={15} weight={600} numberOfLines={1}>{x.t || x.album}</T>
        <T size={12.5} color="ink3" numberOfLines={1} style={{ marginTop: 2 }}>{x.t ? [x.a, x.album].filter(Boolean).join(' · ') : [x.a, x.year, x.n ? `${x.n}곡` : ''].filter(Boolean).join(' · ')}</T>
      </View>
      <Icon name={x.t ? 'Plus' : 'ChevronRight'} size={18} color="ink3" />
    </Pressable>
  );
}

// 오늘의 노래 — 제목 · 가수 · 앨범 이름 아무거나 입력하면 Apple Music 에서 찾아 줘요
function SongSheet({ open, song, onClose, onSave }) {
  const t = useT();
  const [q, setQ] = useState('');
  const [resAll, setRes] = useState(null);    // { songs, albums }
  const [album, setAlbum] = useState(null);   // { info, tracks }
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(false);
  const [pick, setPick] = useState(null);
  const [at, setAt] = useState('');
  const [tick, setTick] = useState(0);
  React.useEffect(() => { if (open) { setQ(''); setRes(null); setAlbum(null); setErr(false); setPick(song || null); setAt(song ? song.at || '' : ''); } }, [open]);
  React.useEffect(() => {
    if (!open || album) return;
    if (!q.trim()) return;
    let live = true;
    const id = setTimeout(() => {
      setBusy(true);
      searchMusic(q).then(r => { if (live) { setRes(r); setErr(false); setBusy(false); } }).catch(() => { if (live) { setErr(true); setBusy(false); } });
    }, 350);
    return () => { live = false; clearTimeout(id); };
  }, [q, open, album, tick]);
  const openAlbum = a => { setAlbum({ info: a, tracks: null }); albumTracks(a.cid).then(tr => setAlbum(c => (c && c.info.cid === a.cid ? { ...c, tracks: tr.map(x => ({ ...x, art: x.art || a.art })) } : c))).catch(() => { setErr(true); setAlbum(null); }); };
  const choose = x => { setPick({ t: x.t, a: x.a, album: x.album, art: x.art, url: x.url }); setAlbum(null); };
  const save = () => { if (!pick) return; onSave({ t: pick.t, a: pick.a, album: pick.album || '', art: pick.art || '', url: pick.url || '', at: at.trim() }); onClose(); };
  const has = !!q.trim();
  const res = has ? resAll : null;
  const busyNow = busy && has;
  const manual = has && !busyNow ? { t: q.trim(), a: '', album: '', art: '', url: '' } : null;
  return (
    <Sheet open={open} onClose={onClose} title="오늘의 노래">
      <View style={{ paddingHorizontal: 20, paddingBottom: 6 }}>
        {pick ? (
          <View style={{ backgroundColor: t.sunk, borderRadius: t.rSm, padding: 12, marginBottom: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Photo src={pick.art} w={58} h={58} r={8} mono="♪" />
              <View style={{ flex: 1 }}>
                <T size={16} weight={700} numberOfLines={2}>{pick.t}</T>
                <T size={13} color="ink3" numberOfLines={1} style={{ marginTop: 2 }}>{[pick.a, pick.album].filter(Boolean).join(' · ')}</T>
              </View>
              <Pressable hitSlop={8} onPress={() => setPick(null)}><Icon name="X" size={18} color="ink3" /></Pressable>
            </View>
            <Field value={at} onChangeText={setAt} placeholder="어디서 들었나요 (선택)" style={{ marginTop: 12 }} />
          </View>
        ) : null}
        <Field value={q} onChangeText={v => { setQ(v); if (album) setAlbum(null); }} placeholder="곡 제목, 가수, 앨범 이름으로 검색" autoCapitalize="none" autoCorrect={false} returnKeyType="search" />
        <T size={11.5} color="ink3" style={{ marginTop: 6 }}>Apple Music 에서 찾아 줘요. 하나만 입력해도 돼요.</T>
        {album ? (
          <View style={{ marginTop: 10 }}>
            <Pressable onPress={() => setAlbum(null)} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 6 }}><Icon name="ChevronLeft" size={16} color="ink2" /><T size={13} color="ink2">검색 결과로</T></Pressable>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 }}>
              <Photo src={album.info.art} w={64} h={64} r={8} mono="♪" />
              <View style={{ flex: 1 }}><T size={16} weight={700} numberOfLines={2}>{album.info.album}</T><T size={12.5} color="ink3" style={{ marginTop: 2 }}>{[album.info.a, album.info.year].filter(Boolean).join(' · ')}</T></View>
            </View>
            {album.tracks ? album.tracks.map((x, i) => <SongRow key={x.no + x.t} x={{ ...x, album: '' }} onPress={() => choose({ ...x, album: album.info.album })} last={i === album.tracks.length - 1} />) : <T size={13} color="ink3" style={{ padding: 16, textAlign: 'center' }}>앨범 곡을 불러오는 중…</T>}
          </View>
        ) : (
          <View style={{ marginTop: 8 }}>
            {busyNow ? <T size={13} color="ink3" style={{ padding: 12, textAlign: 'center' }}>찾는 중…</T> : null}
            {err && has ? <T size={13} color="ink3" style={{ padding: 12, textAlign: 'center' }}>검색하지 못했어요. 인터넷 연결을 확인해 주세요.  </T> : null}
            {err && has ? <Btn kind="ghost" onPress={() => setTick(x => x + 1)}>다시 시도</Btn> : null}
            {res && res.albums.length ? <>
              <Label style={{ marginTop: 8, marginBottom: 8 }}>앨범</Label>
              <HScroll pad={0} gap={10}>
                {res.albums.map(a => (
                  <Pressable key={a.cid} onPress={() => openAlbum(a)} style={{ width: 96 }}>
                    <Photo src={a.art} w={96} h={96} r={8} mono="♪" />
                    <T size={12} weight={600} numberOfLines={2} style={{ marginTop: 6 }}>{a.album}</T>
                    <T size={11} color="ink3" numberOfLines={1}>{a.a}</T>
                  </Pressable>
                ))}
              </HScroll>
            </> : null}
            {res && res.songs.length ? <>
              <Label style={{ marginTop: 14, marginBottom: 2 }}>곡</Label>
              {res.songs.map((x, i) => <SongRow key={x.cid + x.t + i} x={x} onPress={() => choose(x)} last={i === res.songs.length - 1} />)}
            </> : null}
            {res && !res.songs.length && !res.albums.length && !busyNow ? <T size={13} color="ink3" style={{ padding: 12, textAlign: 'center' }}>찾은 곡이 없어요</T> : null}
            {manual && (err || (res && !res.songs.length)) ? <Btn kind="ghost" onPress={() => choose(manual)} style={{ marginTop: 6 }}>‘{manual.t}’ 그대로 쓰기</Btn> : null}
          </View>
        )}
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
          {song ? <Btn kind="ghost" onPress={() => { onSave(undefined); onClose(); }} style={{ flex: 1 }}>지우기</Btn> : null}
          <Btn style={{ flex: 1.6 }} disabled={!pick} onPress={save}>저장</Btn>
        </View>
      </View>
    </Sheet>
  );
}

function TimeStep({ label, value, onChange }) {
  const t = useT();
  const step = d => onChange(fromMin(Math.max(0, Math.min(1439, toMin(value) + d))));
  const btn = { width: 40, height: 40, borderRadius: 20, backgroundColor: t.sunk, alignItems: 'center', justifyContent: 'center' };
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <T size={12} color="ink3">{label}</T>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 }}>
        <Pressable hitSlop={6} onPress={() => step(-15)} style={btn}><Icon name="Minus" size={16} color="ink2" /></Pressable>
        <View style={{ minWidth: 64, alignItems: 'center' }}><T size={20} weight={700}>{value}</T></View>
        <Pressable hitSlop={6} onPress={() => step(15)} style={btn}><Icon name="Plus" size={16} color="ink2" /></Pressable>
      </View>
    </View>
  );
}

function AddStaySheet({ open, onClose, day, stays, cityLL, cities, onAdd }) {
  const t = useT();
  const geo = useGeo(null, !!open);
  const [nm, setNm] = useState(''), [type, setType] = useState('명소');
  const [picked, setPicked] = useState(null), [res, setRes] = useState([]), [busy, setBusy] = useState(false), [err, setErr] = useState(false);
  const [time, setTime] = useState('10:00'), [end, setEnd] = useState('10:45');
  const lastLL = stays[stays.length - 1] && stays[stays.length - 1].ll;
  const ref = geo.real ? geo.ll : lastLL || cityLL;
  React.useEffect(() => {
    if (!open) return;
    setNm(''); setType('명소'); setPicked(null); setRes([]); setErr(false);
    const last = stays[stays.length - 1];
    const s = last ? Math.min(1380, toMin(last.end) + 15) : 10 * 60;
    setTime(fromMin(s)); setEnd(fromMin(Math.min(1439, s + 45)));
  }, [open]);
  // 이름을 치면 실제 장소를 검색해서 목록으로 보여줘요
  React.useEffect(() => {
    if (!open || picked || nm.trim().length < 2) { setRes([]); setBusy(false); return; }
    let dead = false; setBusy(true); setErr(false);
    const h = setTimeout(() => {
      searchPlaces(nm, ref).then(r => { if (!dead) { setRes(r); setBusy(false); } }).catch(() => { if (!dead) { setErr(true); setBusy(false); } });
    }, 600);
    return () => { dead = true; clearTimeout(h); };
  }, [nm, picked, open]);
  // 나라별 대표 관광지: 여행 도시의 나라 → 없으면 현재 위치에서 가까운 도시의 나라
  const spots = useMemo(() => {
    let cs = [...new Set((cities || []).map(c => countryOf(c)).filter(Boolean))];
    if (!cs.length) { const c = nearestCity(ref); if (c) cs = [countryOf(c)]; }
    const lists = cs.map(c => SPOTS[c] || []);
    const out = []; for (let i = 0; out.length < 6 && lists.some(l => i < l.length); i++) lists.forEach(l => { if (l[i] && out.length < 6) out.push(l[i]); });
    return out;
  }, [open]);
  const choose = p => { setPicked(p); setNm(p.name); setType(p.type || '명소'); setRes([]); };
  const valid = toMin(end) >= toMin(time);
  return (
    <Sheet open={open} onClose={onClose} title="여기도 갔었어요">
      <View style={{ paddingHorizontal: 20 }}>
        <Field value={nm} onChangeText={v => { setNm(v); setPicked(null); }} placeholder="장소 이름을 검색해요" autoCorrect={false} />
        {picked ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 }}><Icon name="MapPin" size={14} color="accent" /><T size={12.5} color="ink2" style={{ flex: 1 }}>{picked.sub || '지도에 정확한 위치로 표시돼요'}</T></View> : null}
        {!picked && nm.trim().length >= 2 ? (
          <View style={{ marginTop: 8, borderRadius: t.rSm, borderWidth: 1, borderColor: t.cardBorder, overflow: 'hidden' }}>
            {busy ? <T size={13} color="ink3" style={{ padding: 12 }}>찾는 중…</T> : null}
            {err ? <T size={13} color="ink3" style={{ padding: 12 }}>검색하지 못했어요. 연결을 확인해 주세요.</T> : null}
            {!busy && !err && res.length === 0 ? <T size={13} color="ink3" style={{ padding: 12 }}>검색 결과가 없어요. 이름만 적고 더해도 돼요 (지도에는 표시되지 않아요).</T> : null}
            {res.map((p, k) => (
              <Pressable key={k} onPress={() => choose(p)} style={{ paddingVertical: 10, paddingHorizontal: 12, borderTopWidth: busy || err || k ? 1 : 0, borderTopColor: t.line }}>
                <T size={14.5} weight={600} numberOfLines={1}>{p.name}</T>
                <T size={12} color="ink3" numberOfLines={1} style={{ marginTop: 1 }}>{p.sub}</T>
              </Pressable>
            ))}
          </View>
        ) : null}
        {!picked && nm.trim().length < 2 && spots.length ? <>
          <Label style={{ marginTop: 14, marginBottom: 8 }}>대표 장소</Label>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>{spots.map(l => <Chip key={l.n} style={{ height: 30 }} onPress={() => choose({ name: l.n, sub: `${l.city} · 대표 장소`, ll: l.ll, type: l.t, city: l.city })}>{l.n}</Chip>)}</View>
        </> : null}
        <Label style={{ marginTop: 16, marginBottom: 8 }}>종류</Label>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>{TYPES.map(x => <Chip key={x} active={type === x} onPress={() => setType(x)} style={{ height: 30 }}>{x}</Chip>)}</View>
        <Label style={{ marginTop: 16, marginBottom: 4 }}>시간</Label>
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8 }}>
          <TimeStep label="시작" value={time} onChange={setTime} />
          <T color="ink3">–</T>
          <TimeStep label="끝" value={end} onChange={setEnd} />
        </View>
        <View style={{ marginTop: 16 }}>
          <Btn full onPress={() => {
            if (!nm.trim()) return nav.toast('장소 이름을 적어 주세요');
            if (!valid) return nav.toast('끝나는 시간이 시작보다 빠를 수 없어요');
            onAdd({ id: uid('s'), day, time: fromMin(toMin(time)), end: fromMin(Math.max(toMin(end), toMin(time) + 5)), name: nm.trim(), sub: picked && picked.sub ? picked.sub.split(' · ')[0] : type, type, ll: picked ? picked.ll : null, photos: [], city: picked ? (picked.city || nearestCity(picked.ll)) : null });
            onClose();
          }}>더하기</Btn>
        </View>
      </View>
    </Sheet>
  );
}

// ── 감상 기록 ──────────────────────────────────────────
const NoteField = ({ value, onChange, placeholder }) => <Field value={value} onChangeText={onChange} placeholder={placeholder} multiline style={{ height: 150, paddingTop: 13, textAlignVertical: 'top' }} />;

function WorkForm({ onClose, onSave }) {
  const [f, setF] = useState({ t: '', a: '', at: '', note: '', img: null });
  const set = (k, v) => setF(x => ({ ...x, [k]: v }));
  const pickImg = async () => { try { const p = await pickPhotos({ multiple: false }); if (p[0]) set('img', await storePhotoFromAsset(p[0].uri, p[0].w)); } catch (e) { nav.toast('사진을 가져오지 못했어요'); } };
  return (
    <Sheet open onClose={onClose} title="작품 담기">
      <View style={{ paddingHorizontal: 20, gap: 10 }}>
        <Photo src={f.img} h={170} mono="＋" label="작품 사진" />
        <Btn kind="secondary" icon="Camera" onPress={pickImg}>{f.img ? '사진 바꾸기' : '사진 붙이기'}</Btn>
        <Field value={f.t} onChangeText={v => set('t', v)} placeholder="작품 이름" />
        <Field value={f.a} onChangeText={v => set('a', v)} placeholder="작가 · 연도" />
        <Field value={f.at} onChangeText={v => set('at', v)} placeholder="본 곳 (미술관)" />
        <NoteField value={f.note} onChange={v => set('note', v)} placeholder="감상 · 메모 (길게 적어도 좋아요)" />
        <Btn onPress={() => { if (!f.t.trim()) return nav.toast('작품 이름을 적어 주세요'); onSave(f); }}>담기</Btn>
      </View>
    </Sheet>
  );
}
function ShowForm({ onClose, onSave }) {
  const [f, setF] = useState({ t: '', kind: '오페라', by: '', at: '', when: '', note: '', seat: '', img: null });
  const set = (k, v) => setF(x => ({ ...x, [k]: v }));
  const pickImg = async () => { try { const p = await pickPhotos({ multiple: false }); if (p[0]) set('img', await storePhotoFromAsset(p[0].uri, p[0].w)); } catch (e) { nav.toast('사진을 가져오지 못했어요'); } };
  return (
    <Sheet open onClose={onClose} title="공연 담기">
      <View style={{ paddingHorizontal: 20, gap: 10 }}>
        <Photo src={f.img} h={170} mono="＋" label="공연 사진 · 포스터" />
        <Btn kind="secondary" icon="Camera" onPress={pickImg}>{f.img ? '사진 바꾸기' : '사진 붙이기'}</Btn>
        <Field value={f.t} onChangeText={v => set('t', v)} placeholder="공연 이름" />
        <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>{['오페라', '콘서트', '연극', '뮤지컬', '발레'].map(k => <Chip key={k} active={f.kind === k} onPress={() => set('kind', k)} style={{ height: 30 }}>{k}</Chip>)}</View>
        <Field value={f.by} onChangeText={v => set('by', v)} placeholder="작곡가 · 감독" />
        <Field value={f.at} onChangeText={v => set('at', v)} placeholder="극장" />
        <Field value={f.when} onChangeText={v => set('when', v)} placeholder="날짜와 시간 (예 11.21 19:00)" />
        <Field value={f.seat} onChangeText={v => set('seat', v)} placeholder="자리" />
        <NoteField value={f.note} onChange={v => set('note', v)} placeholder="감상 후기 (길게 적어도 좋아요)" />
        <Btn onPress={() => { if (!f.t.trim()) return nav.toast('공연 이름을 적어 주세요'); onSave(f); }}>담기</Btn>
      </View>
    </Sheet>
  );
}

// 전시 벽처럼 사진만 나란히 — 액자 하나를 누르면 자세한 내용이 열려요
function Frame({ src, h, mono, onPress }) {
  return (
    <Pressable onPress={onPress} style={{ backgroundColor: '#FBFAF6', padding: 7, borderRadius: 2, shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 6, shadowOffset: { width: 0, height: 3 }, elevation: 3 }}>
      <Photo src={src} h={h} r={0} mono={mono} />
    </Pressable>
  );
}
const DetailRow = ({ icon, children }) => <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 }}><Icon name={icon} size={16} color="ink3" /><T size={14.5} color="ink2" style={{ flex: 1 }}>{children}</T></View>;

function AppreciationPage({ day }) {
  const { trip, toast } = useApp();
  const t = useT();
  const [appr, setAppr] = useKV('appr:' + trip.id, { works: [], shows: [] });
  const [mode, setMode] = useState('art');
  const [form, setForm] = useState(null);
  const [sel, setSel] = useState(null);   // { kind: 'work' | 'show', id }
  const works = [...appr.works].sort((a, b) => (a.day < b.day ? 1 : -1));
  const shows = [...appr.shows].sort((a, b) => (a.day < b.day ? 1 : -1));
  const cur = sel ? (sel.kind === 'work' ? appr.works : appr.shows).find(x => x.id === sel.id) : null;
  const remove = () => {
    if (!cur) return;
    const w = sel.kind === 'work';
    confirmAsk('지울까요?', cur.t, '지우기', () => { setAppr(w ? { ...appr, works: appr.works.filter(x => x.id !== cur.id) } : { ...appr, shows: appr.shows.filter(x => x.id !== cur.id) }); setSel(null); });
  };
  return (
    <Page title="감상 기록">
      <View style={{ paddingHorizontal: 16, paddingTop: 4 }}><Seg options={[{ v: 'art', l: '작품' }, { v: 'show', l: '공연' }]} value={mode} onChange={setMode} /></View>
      <View style={{ padding: 16, paddingBottom: 60, gap: 14 }}>
        {mode === 'art' ? <>
          {works.length === 0 ? <Empty icon="Frame" text="아직 담은 작품이 없어요" /> : works.map((w, i) => (
            <Card key={w.id} pad={0} onPress={() => setSel({ kind: 'work', id: w.id })}>
              <View>
                {w.img ? <Photo src={w.img} h={172} r={0} /> : <View style={{ height: 120, backgroundColor: t.sunk, alignItems: 'center', justifyContent: 'center' }}><Icon name="Frame" size={28} color="ink3" /></View>}
                {t.classic && w.img ? <View pointerEvents="none" style={{ position: 'absolute', top: 8, left: 8, right: 8, bottom: 8, borderWidth: 1, borderColor: 'rgba(240,222,178,.6)' }} /> : null}
                <View style={{ position: 'absolute', left: 12, top: 12, backgroundColor: t.surface + 'EB', borderRadius: t.btnR, paddingVertical: 3, paddingHorizontal: 9 }}><T latin italic size={12} color="gilt">No. {String(i + 1).padStart(2, '0')}</T></View>
              </View>
              <View style={{ paddingHorizontal: 16, paddingTop: 13, paddingBottom: 15 }}>
                <T head weight={700} size={19} numberOfLines={2}>{w.t}</T>
                {w.a ? <T size={12.5} color="ink3" style={{ marginTop: 3 }}>{w.a}</T> : null}
                <View style={{ height: 1, backgroundColor: t.line, marginVertical: 11 }} />
                <View style={{ flexDirection: 'row', gap: 12, flexWrap: 'wrap' }}>
                  {w.at ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}><Icon name="MapPin" size={13} color="accent" /><T size={12.5} color="ink2">{w.at}</T></View> : null}
                  {w.day ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}><Icon name="Calendar" size={13} color="accent" /><T size={12.5} color="ink2">{fmtDot(w.day)}에 본 작품</T></View> : null}
                </View>
                {w.note ? <Hand size={15} style={{ marginTop: 9 }} numberOfLines={2}>{w.note}</Hand> : null}
              </View>
            </Card>
          ))}
          <Btn full kind="ghost" icon="Plus" onPress={() => setForm('work')}>작품 담기</Btn>
        </> : <>
          {shows.length === 0 ? <Empty icon="Music" text="아직 담은 공연이 없어요" /> : shows.map(x => (
            <Card key={x.id} pad={0} onPress={() => setSel({ kind: 'show', id: x.id })}>
              <View>
                {x.img ? <Photo src={x.img} h={128} r={0} /> : <View style={{ height: 96, backgroundColor: t.accentSoft, alignItems: 'center', justifyContent: 'center' }}><Icon name="Music" size={26} color="accent" /></View>}
                {x.img ? <Scrim start={0.3} max={0.65} /> : null}
                {x.when ? <T latin size={12} color={x.img ? '#FFF3DC' : 'ink2'} style={{ position: 'absolute', left: 14, bottom: 10, letterSpacing: 1.7 }}>{x.when}</T> : null}
                {x.kind ? <View style={{ position: 'absolute', right: 12, top: 12, backgroundColor: t.surface + 'EB', borderRadius: t.btnR, paddingVertical: 3, paddingHorizontal: 9 }}><T size={11} weight={700} color="accent">{x.kind}</T></View> : null}
              </View>
              <View pointerEvents="none" style={{ height: 0, borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: t.line }} />
              <View style={{ paddingHorizontal: 16, paddingTop: 13, paddingBottom: 15 }}>
                <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 10 }}>
                  <T head weight={700} size={21} style={{ flexShrink: 1 }} numberOfLines={2}>{x.t}</T>
                  {x.by ? <T latin italic size={12.5} color="ink3" numberOfLines={1} style={{ flexShrink: 1 }}>{x.by}</T> : null}
                </View>
                {x.at ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 }}><Icon name="Landmark" size={13} color="ink3" /><T size={12.5} color="ink3">{x.at}</T></View> : null}
                {(x.rows || []).length ? <View style={{ height: 1, backgroundColor: t.line, marginVertical: 11 }} /> : null}
                {(x.rows || []).map(([k, v]) => (
                  <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingVertical: 6 }}>
                    <T size={11.5} weight={600} color="gilt" style={{ letterSpacing: 1.1 }}>{k}</T><T size={13.5} style={{ textAlign: 'right', flexShrink: 1 }}>{v}</T>
                  </View>
                ))}
                {x.note ? <Hand size={16} style={{ marginTop: 9 }} numberOfLines={2}>{x.note}</Hand> : null}
              </View>
            </Card>
          ))}
          <Btn full kind="ghost" icon="Plus" onPress={() => setForm('show')}>공연 기록 추가</Btn>
        </>}
      </View>

      <Sheet open={!!cur} onClose={() => setSel(null)}>
        {cur ? <View style={{ paddingHorizontal: 20, paddingBottom: 8 }}>
          {cur.img ? <Photo src={cur.img} zoom h={sel.kind === 'work' ? 300 : 340} fit="contain" r={4} style={{ backgroundColor: t.sunk }} /> : null}
          {sel.kind === 'show' ? <View style={{ marginTop: 14, alignSelf: 'flex-start' }}><Pill>{cur.kind}</Pill></View> : null}
          <H size={24} style={{ marginTop: cur.img && sel.kind === 'work' ? 16 : 10, lineHeight: 32 }}>{cur.t}</H>
          <View style={{ marginTop: 8 }}>
            {sel.kind === 'work' ? <>
              {cur.a ? <DetailRow icon="Palette">{cur.a}</DetailRow> : null}
              {cur.at ? <DetailRow icon="MapPin">{cur.at}</DetailRow> : null}
            </> : <>
              {cur.by ? <DetailRow icon="User">{cur.by}</DetailRow> : null}
              {cur.at ? <DetailRow icon="MapPin">{cur.at}</DetailRow> : null}
              {cur.when ? <DetailRow icon="CalendarDays">{cur.when}</DetailRow> : null}
              {(cur.rows || []).map(([k, v]) => <DetailRow key={k} icon="Armchair">{k} · {v}</DetailRow>)}
            </>}
            {cur.day ? <DetailRow icon="Clock">{fmtDot(cur.day)} 기록</DetailRow> : null}
          </View>
          {cur.note ? <View style={{ marginTop: 10, paddingTop: 14, borderTopWidth: 1, borderTopColor: t.line }}>
            <Label>{sel.kind === 'work' ? '감상' : '감상 후기'}</Label>
            <Hand size={17} style={{ marginTop: 8, lineHeight: 28 }}>{cur.note}</Hand>
          </View> : null}
          <Btn full kind="ghost" icon="Trash2" onPress={remove} style={{ marginTop: 18 }}>지우기</Btn>
        </View> : null}
      </Sheet>

      {form === 'work' ? <WorkForm onClose={() => setForm(null)} onSave={f => { setAppr({ ...appr, works: [{ id: uid('w'), ...f, t: f.t.trim(), day: day || trip.start }, ...appr.works] }); setForm(null); toast('작품을 담았어요'); }} /> : null}
      {form === 'show' ? <ShowForm onClose={() => setForm(null)} onSave={f => { setAppr({ ...appr, shows: [{ id: uid('sh'), t: f.t.trim(), kind: f.kind, by: f.by, at: f.at, when: f.when, img: f.img, rows: f.seat ? [['자리', f.seat]] : [], note: f.note, day: day || trip.start }, ...appr.shows] }); setForm(null); toast('공연을 담았어요'); }} /> : null}
    </Page>
  );
}

register({ Appreciation: AppreciationPage });
