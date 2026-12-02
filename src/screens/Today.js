// 오늘 탭 — 하루 요약, 동선, 타임라인(고치기), 오늘의 질문, 감상 기록
import React, { useMemo, useState } from 'react';
import { View, Pressable, Linking, Platform } from 'react-native';
import { useT } from '../theme';
import { T, H, Hand, Label, Icon, Card, Btn, Chip, Photo, HScroll, SectionHead, Seg, Page, Sheet, ListRow, Pill, Field, Input, Empty, IconBtn, useApp } from '../ui';
import { register, nav } from '../nav';
import { TopBar, SubText } from './common';
import { TextSheet, ChoiceSheet, confirmAsk } from './shared';
import CMap from '../map/CMap';
import { useKV, getKV, setKV, useStoreVersion } from '../lib/store';
import { tripDays, defaultDay, buildTimeline, dayStats, stayList, MODE_LABEL } from '../lib/trips';
import { useGeo } from '../lib/geo';
import { pickPhotos, storePhotoFromAsset } from '../lib/media';
import { LANDMARKS, CITY_INFO } from '../data/art';
import { toMin, fromMin, weekOf, fmtMD, fmtDot, parseYmd, uid, haversine, hhmm, fmtClock } from '../lib/util';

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
  const [dayq, setDayq] = useKV('dayq:' + trip.id, {});
  const [dict] = useKV('dictx:' + trip.id, []);
  const [appr] = useKV('appr:' + trip.id, { works: [], shows: [] });
  const [track] = useKV(`track:${trip.id}:${day}`, []);
  const [fix, setFix] = useState(null);       // 고치기 시트
  const [ask, setAsk] = useState(null);       // { kind, stay }
  const [focus, setFocus] = useState(null);
  const [songSheet, setSongSheet] = useState(false);
  const [qSheet, setQSheet] = useState(false);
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
  const q = QUESTIONS[(parseYmd(day).getDate() + idx) % QUESTIONS.length];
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
            <View style={{ width: 46, height: 46, borderRadius: t.rSm, backgroundColor: t.cover, alignItems: 'center', justifyContent: 'center' }}><View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: '#222', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(0,0,0,0.75)' }}><View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: t.cover }} /></View></View>
            <View style={{ flex: 1 }}>
              <Label>오늘의 노래</Label>
              {song ? <><T size={15} weight={600} numberOfLines={1} style={{ marginTop: 3 }}>{song.t}</T><T size={13} color="ink3" numberOfLines={1}>{song.a}{song.at ? ` · ${song.at}` : ''}</T></> : <T size={14} color="ink3" style={{ marginTop: 3 }}>오늘 들은 노래를 적어 보세요</T>}
            </View>
            {song ? <Pressable hitSlop={8} onPress={() => Linking.openURL(`https://open.spotify.com/search/${encodeURIComponent(song.t + ' ' + (song.a || ''))}`)} style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: t.sunk, alignItems: 'center', justifyContent: 'center' }}><Icon name="Play" size={16} fill={t.ink} /></Pressable> : <Icon name="Plus" size={18} color="ink3" />}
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
          <CMap key={day + withLL.length + track.length} center={withLL[0].ll} zoom={14} markers={markers} line={line} fitTo={line.length > 1 ? line : [withLL[0].ll]} height={200} interactive={false} />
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
                {it.photos && it.photos.length > 0 ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginTop: 10 }}>
                  {it.photos.slice(0, 6).map((p, k) => <Photo key={p + k} src={p} w={it.photos.length === 1 ? '100%' : (it.photos.length === 2 ? '48.5%' : '31.5%')} h={it.photos.length === 1 ? 130 : 84} />)}
                  {it.photos.length > 6 ? <T size={12} color="ink3">+{it.photos.length - 6}장 더</T> : null}
                </View> : null}
                {it.memo ? <Pressable onPress={() => setAsk({ kind: 'memo', stay: it })} style={{ marginTop: 10 }}><Hand size={15}>{it.memo}</Hand></Pressable> : null}
                {it.story ? <View style={{ marginTop: 10, flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, backgroundColor: t.accentSoft, borderRadius: t.rSm }}><Icon name="BookOpen" size={15} color="accent" /><T size={13} style={{ flex: 1 }}>오늘 만난 이야기 · {it.story}</T></View> : null}
              </Card>
            </View>
          );
        })}
        <Pressable onPress={() => setAddSheet(true)} style={{ marginLeft: 40, marginTop: 12, padding: 14, borderRadius: t.r, borderWidth: 1.5, borderStyle: 'dashed', borderColor: t.line, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
          <Icon name="Plus" size={16} color="ink2" /><T size={14} weight={500} color="ink2">여기도 갔었어요</T>
        </Pressable>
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
      <View style={{ paddingHorizontal: 16 }}>
        <Card onPress={() => setQSheet(true)}>
          <T head size={17} style={{ lineHeight: 25 }}>{q}</T>
          <View style={{ marginTop: 12, padding: 12, backgroundColor: t.sunk, borderRadius: t.rSm, minHeight: 60 }}>
            {dayq[day] ? <Hand size={16}>{dayq[day]}</Hand> : <T size={14} color="ink3">눌러서 한 줄 남겨 보세요</T>}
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
            ['PenLine', fix.memo ? '메모 고치기' : '메모 쓰기', '여기서 있었던 일을 한 줄로', () => setAsk({ kind: 'memo', stay: fix })],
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
      <TextSheet open={!!ask && ask.kind === 'memo'} title="한 줄 메모" value={ask && ask.stay && ask.stay.memo || ''} placeholder="여기서 있었던 일" multiline hand onClose={() => setAsk(null)}
        onSave={v => patch(ask.stay.id, { memo: v || undefined })} />
      <TextSheet open={qSheet} title="오늘의 질문" value={dayq[day] || ''} placeholder={q} multiline hand onClose={() => setQSheet(false)} onSave={v => setDayq({ ...dayq, [day]: v })} />
      <SongSheet open={songSheet} song={song} onClose={() => setSongSheet(false)} onSave={s => setSongs({ ...songs, [day]: s })} />
      <AddStaySheet open={addSheet} onClose={() => setAddSheet(false)} day={day} stays={dayStays} cityLL={cityLL} onAdd={s => { setStays(a => [...a, s]); toast('타임라인에 더했어요'); }} />
      <ChoiceSheet open={!!modeSheet} title="이동 수단" options={[['walk', '걸어서', 'Footprints'], ['tram', '트램', 'TramFront'], ['bus', '버스', 'Bus'], ['train', '기차 · 지하철', 'TrainFront'], ['car', '택시 · 차', 'Car']]}
        onPick={k => patch(modeSheet.id, { modeBefore: k })} onClose={() => setModeSheet(null)} />
    </View>
  );
}

function SongSheet({ open, song, onClose, onSave }) {
  const [a, setA] = useState(''), [b, setB] = useState(''), [c, setC] = useState('');
  React.useEffect(() => { if (open) { setA(song ? song.t : ''); setB(song ? song.a : ''); setC(song ? song.at || '' : ''); } }, [open]);
  return (
    <Sheet open={open} onClose={onClose} title="오늘의 노래">
      <View style={{ paddingHorizontal: 20, gap: 10 }}>
        <Field value={a} onChangeText={setA} placeholder="곡 제목" />
        <Field value={b} onChangeText={setB} placeholder="아티스트 · 작곡가" />
        <Field value={c} onChangeText={setC} placeholder="어디서 들었나요 (선택)" />
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
          {song ? <Btn kind="ghost" onPress={() => { onSave(undefined); onClose(); }} style={{ flex: 1 }}>지우기</Btn> : null}
          <Btn style={{ flex: 1.6 }} onPress={() => { if (a.trim()) { onSave({ t: a.trim(), a: b.trim(), at: c.trim() }); onClose(); } }}>저장</Btn>
        </View>
      </View>
    </Sheet>
  );
}

function AddStaySheet({ open, onClose, day, stays, cityLL, onAdd }) {
  const t = useT();
  const geo = useGeo(null, !!open);
  const [nm, setNm] = useState(''), [type, setType] = useState('명소');
  const [time, setTime] = useState(''), [end, setEnd] = useState('');
  React.useEffect(() => {
    if (!open) return; setNm(''); setType('명소');
    const last = stays[stays.length - 1];
    const s = last ? Math.min(1380, toMin(last.end) + 15) : 10 * 60;
    setTime(fromMin(s)); setEnd(fromMin(Math.min(1439, s + 45)));
  }, [open]);
  const near = useMemo(() => {
    const ref = geo.real ? geo.ll : (stays[stays.length - 1] && stays[stays.length - 1].ll) || cityLL;
    return LANDMARKS.map(l => ({ ...l, d: haversine(ref, l.ll) })).sort((a, b) => a.d - b.d).slice(0, 5);
  }, [open, geo.real]);
  const valid = s => /^\d{1,2}:\d{2}$/.test(s) && toMin(s) < 1440;
  return (
    <Sheet open={open} onClose={onClose} title="여기도 갔었어요">
      <View style={{ paddingHorizontal: 20 }}>
        <Field value={nm} onChangeText={setNm} placeholder="장소 이름" />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>{near.map(l => <Chip key={l.n} style={{ height: 30 }} onPress={() => { setNm(l.n); setType(l.t); }}>{l.n}</Chip>)}</View>
        <Label style={{ marginTop: 16, marginBottom: 8 }}>종류</Label>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>{TYPES.map(x => <Chip key={x} active={type === x} onPress={() => setType(x)} style={{ height: 30 }}>{x}</Chip>)}</View>
        <Label style={{ marginTop: 16, marginBottom: 8 }}>시간 (24시간, 예 14:30)</Label>
        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
          <Field value={time} onChangeText={setTime} placeholder="시작" style={{ flex: 1 }} maxLength={5} />
          <T color="ink3">–</T>
          <Field value={end} onChangeText={setEnd} placeholder="끝" style={{ flex: 1 }} maxLength={5} />
        </View>
        <View style={{ marginTop: 20 }}>
          <Btn full onPress={() => {
            if (!nm.trim() || !valid(time) || !valid(end)) return nav.toast('이름과 시간을 확인해 주세요');
            const lm = LANDMARKS.find(l => l.n === nm.trim());
            const ref = geo.real ? geo.ll : (stays[stays.length - 1] && stays[stays.length - 1].ll) || null;
            onAdd({ id: uid('s'), day, time: fromMin(toMin(time)), end: fromMin(Math.max(toMin(end), toMin(time) + 5)), name: nm.trim(), sub: type, type, ll: lm ? lm.ll : ref, photos: [], city: lm ? lm.city : null });
            onClose();
          }}>더하기</Btn>
        </View>
      </View>
    </Sheet>
  );
}

// ── 감상 기록 ──────────────────────────────────────────
function WorkForm({ onClose, onSave }) {
  const [f, setF] = useState({ t: '', a: '', at: '', min: '', note: '', img: null });
  const set = (k, v) => setF(x => ({ ...x, [k]: v }));
  const pickImg = async () => { try { const p = await pickPhotos({ multiple: false }); if (p[0]) set('img', await storePhotoFromAsset(p[0].uri, p[0].w)); } catch (e) { nav.toast('사진을 가져오지 못했어요'); } };
  return (
    <Sheet open onClose={onClose} title="작품 담기">
      <View style={{ paddingHorizontal: 20, gap: 10 }}>
        <Field value={f.t} onChangeText={v => set('t', v)} placeholder="작품 이름" />
        <Field value={f.a} onChangeText={v => set('a', v)} placeholder="작가 · 연도" />
        <Field value={f.at} onChangeText={v => set('at', v)} placeholder="본 곳 (미술관)" />
        <Field value={f.min} onChangeText={v => set('min', v.replace(/\D/g, ''))} placeholder="얼마나 바라봤나요 (분)" keyboardType="number-pad" />
        <Field value={f.note} onChangeText={v => set('note', v)} placeholder="한 줄 감상" />
        <Btn kind="secondary" icon="Camera" onPress={pickImg}>{f.img ? '사진 바꾸기' : '사진 붙이기'}</Btn>
        <Btn onPress={() => { if (!f.t.trim()) return nav.toast('작품 이름을 적어 주세요'); onSave(f); }}>담기</Btn>
      </View>
    </Sheet>
  );
}
function ShowForm({ onClose, onSave }) {
  const [f, setF] = useState({ t: '', kind: '오페라', by: '', at: '', when: '', note: '', seat: '' });
  const set = (k, v) => setF(x => ({ ...x, [k]: v }));
  return (
    <Sheet open onClose={onClose} title="공연 담기">
      <View style={{ paddingHorizontal: 20, gap: 10 }}>
        <Field value={f.t} onChangeText={v => set('t', v)} placeholder="공연 이름" />
        <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>{['오페라', '콘서트', '연극', '뮤지컬', '발레'].map(k => <Chip key={k} active={f.kind === k} onPress={() => set('kind', k)} style={{ height: 30 }}>{k}</Chip>)}</View>
        <Field value={f.by} onChangeText={v => set('by', v)} placeholder="작곡가 · 감독" />
        <Field value={f.at} onChangeText={v => set('at', v)} placeholder="극장" />
        <Field value={f.when} onChangeText={v => set('when', v)} placeholder="날짜와 시간 (예 11.21 19:00)" />
        <Field value={f.seat} onChangeText={v => set('seat', v)} placeholder="자리" />
        <Field value={f.note} onChangeText={v => set('note', v)} placeholder="한 줄 감상" />
        <Btn onPress={() => { if (!f.t.trim()) return nav.toast('공연 이름을 적어 주세요'); onSave(f); }}>담기</Btn>
      </View>
    </Sheet>
  );
}

function AppreciationPage({ day }) {
  const { trip, toast } = useApp();
  const t = useT();
  const [appr, setAppr] = useKV('appr:' + trip.id, { works: [], shows: [] });
  const [mode, setMode] = useState('art');
  const [form, setForm] = useState(null);
  const works = [...appr.works].sort((a, b) => (a.day < b.day ? 1 : -1));
  const shows = [...appr.shows].sort((a, b) => (a.day < b.day ? 1 : -1));
  return (
    <Page title="감상 기록">
      <View style={{ paddingHorizontal: 16, paddingTop: 4 }}><Seg options={[{ v: 'art', l: '작품' }, { v: 'show', l: '공연' }]} value={mode} onChange={setMode} /></View>
      <View style={{ padding: 16, paddingBottom: 60, gap: 10 }}>
        {mode === 'art' ? <>
          {works.length === 0 ? <Empty icon="Frame" text="아직 담은 작품이 없어요" /> : null}
          {works.map(w => (
            <Card key={w.id} pad={0}>
              <View style={{ flexDirection: 'row' }}>
                {w.img ? <Photo src={w.img} w={110} h={150} r={0} /> : null}
                <View style={{ padding: 14, flex: 1 }}>
                  <H size={18} style={{ lineHeight: 24 }}>{w.t}</H>
                  <T size={12.5} color="ink3" style={{ marginTop: 2 }}>{w.a}</T>
                  {w.at || w.min ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 8 }}><Icon name="Timer" size={13} color="ink2" /><T size={12.5} color="ink2">{w.at}{w.at && w.min ? '에서 ' : ''}{w.min ? `${w.min}분` : ''}</T></View> : null}
                  {w.note ? <Hand size={15} style={{ marginTop: 8 }}>{w.note}</Hand> : null}
                  <Pressable onPress={() => confirmAsk('지울까요?', w.t, '지우기', () => setAppr({ ...appr, works: appr.works.filter(x => x.id !== w.id) }))} style={{ marginTop: 8 }}><T size={12} color="ink3">지우기</T></Pressable>
                </View>
              </View>
            </Card>
          ))}
          <Btn full kind="ghost" icon="Plus" onPress={() => setForm('work')}>작품 담기</Btn>
        </> : <>
          {shows.length === 0 ? <Empty icon="Music" text="아직 담은 공연이 없어요" /> : null}
          {shows.map(s => (
            <Card key={s.id} pad={0}>
              {s.img ? <Photo src={s.img} h={150} r={0} /> : null}
              <View style={{ padding: 16 }}>
                <Pill>{s.kind}</Pill>
                <H size={22} style={{ marginTop: 8 }}>{s.t}</H>
                <T size={13} color="ink3" style={{ marginTop: 2 }}>{[s.by, s.at, s.when].filter(Boolean).join(' · ')}</T>
                {(s.rows || []).map(([k, v]) => <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: t.line }}><T size={14.5} color="ink2">{k}</T><T size={14.5}>{v}</T></View>)}
                {s.note ? <Hand size={16} style={{ marginTop: 12 }}>{s.note}</Hand> : null}
                <Pressable onPress={() => confirmAsk('지울까요?', s.t, '지우기', () => setAppr({ ...appr, shows: appr.shows.filter(x => x.id !== s.id) }))} style={{ marginTop: 10 }}><T size={12} color="ink3">지우기</T></Pressable>
              </View>
            </Card>
          ))}
          <Btn full kind="ghost" icon="Plus" onPress={() => setForm('show')}>공연 기록 추가</Btn>
        </>}
      </View>
      {form === 'work' ? <WorkForm onClose={() => setForm(null)} onSave={f => { setAppr({ ...appr, works: [{ id: uid('w'), ...f, t: f.t.trim(), min: +f.min || 0, day: day || trip.start }, ...appr.works] }); setForm(null); toast('작품을 담았어요'); }} /> : null}
      {form === 'show' ? <ShowForm onClose={() => setForm(null)} onSave={f => { setAppr({ ...appr, shows: [{ id: uid('sh'), t: f.t.trim(), kind: f.kind, by: f.by, at: f.at, when: f.when, rows: f.seat ? [['자리', f.seat]] : [], note: f.note, day: day || trip.start }, ...appr.shows] }); setForm(null); toast('공연을 담았어요'); }} /> : null}
    </Page>
  );
}

register({ Appreciation: AppreciationPage });
