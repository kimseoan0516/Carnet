// 마음과 시간 · 공통 — 대화 · 사운드트랙 · 첫 장/마지막 장 · 서랍 · 전시회 · 한 권 · 백업 · 설정 · 오프라인
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Pressable, Animated, Easing, Linking, Platform, Image } from 'react-native';
import { useT, COVERS, STYLE_PRESETS } from '../theme';
import Svg, { Line, Ellipse, Polygon, Rect } from 'react-native-svg';
import { T, H, Hand, Label, Icon, Card, Btn, Chip, Photo, HScroll, SectionHead, Seg, Page, Sheet, ListRow, Pill, Field, Input, Empty, PageHead, Toggle, Scrim, Grid, OrnLabel, Avatar, useApp } from '../ui';
import { register, nav } from '../nav';
import { TextSheet, confirmAsk } from './shared';
import { useKV, getKV, setKV } from '../lib/store';
import { usage as blobUsage, readBase64 } from '../lib/blobs';
import { tripDays, stayList, tripStats, dayStats, deleteTrip } from '../lib/trips';
import { exportBackup, importBackup, exportJson, exportCsv, eraseEverything } from '../lib/backup';
import { saveViewAsImage, saveText, printHtml } from '../lib/exporter';
import { useSettings } from '../settings';
import { CITY_INFO } from '../data/art';
import { todayYmd, diffDays, addDays, fmtDot, fmtMD, fmtRange, fmtMDdot, parseYmd, weekOf, uid, toMin } from '../lib/util';

// ── 나와의 대화 ───────────────────────────────────────
const STAGES = [
  { k: 'pre', when: '출발 전', q: '이번 여행에서 무엇을 내려놓고 싶나요?' },
  { k: 'first', when: '첫날', q: '도착해서 처음 든 생각은?' },
  { k: 'mid', when: '중반', q: '출발 전의 나에게 한마디 한다면?' },
  { k: 'last', when: '마지막 날', q: '집에 가져가고 싶은 습관 하나는?' },
  { k: 'after', when: '귀국 후', q: '돌아와서, 여행의 나에게' },
];
function unlocked(trip, k) {
  const today = todayYmd(), mid = addDays(trip.start, Math.floor(diffDays(trip.start, trip.end) / 2));
  return { pre: true, first: today >= trip.start, mid: today >= mid, last: today >= trip.end, after: today > trip.end }[k];
}
function DialogPage() {
  const { trip, toast } = useApp();
  const t = useT();
  const [ans, setAns] = useKV('dialog:' + trip.id, {});
  const [dates, setDates] = useKV('dialogd:' + trip.id, {});
  const open = STAGES.filter(s => unlocked(trip, s.k));
  const target = open.find(s => !ans[s.k]) || open[open.length - 1];
  const [sel, setSel] = useState(target.k);
  const [text, setText] = useState('');
  const cur = STAGES.find(s => s.k === sel);
  useEffect(() => { setText(ans[sel] || ''); }, [sel]);
  const submit = () => { if (!text.trim()) return; setAns({ ...ans, [sel]: text.trim() }); setDates({ ...dates, [sel]: dates[sel] || todayYmd() }); toast('대화에 남겼어요'); };
  return (
    <Page title="나와의 대화" footer={
      <View style={{ paddingHorizontal: 16, paddingTop: 10, paddingBottom: 28, backgroundColor: t.bg, borderTopWidth: 1, borderTopColor: t.line }}>
        <View style={{ flexDirection: 'row', gap: 6, marginBottom: 8 }}>{open.map(s => <Chip key={s.k} active={sel === s.k} onPress={() => setSel(s.k)} style={{ height: 28 }}>{s.when}{ans[s.k] ? ' ✓' : ''}</Chip>)}</View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Field hand value={text} onChangeText={setText} placeholder={`${cur.when}의 대답`} style={{ flex: 1, height: 48 }} onSubmitEditing={submit} />
          <Btn icon="ArrowUp" onPress={submit} style={{ width: 48, height: 48, paddingHorizontal: 0 }} />
        </View>
      </View>}>
      <PageHead sub="출발 전부터 돌아온 뒤까지, 같은 사람과 이어지는 하나의 대화예요." />
      <View style={{ padding: 16, paddingTop: 22 }}>
        {STAGES.map(s => {
          const ok = unlocked(trip, s.k);
          return (
            <View key={s.k} style={{ marginBottom: 22, opacity: ok ? 1 : 0.45 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <View style={{ flex: 1, height: 1, backgroundColor: t.line }} /><T size={12} weight={600} color="ink3">{s.when} · {ok ? (dates[s.k] ? fmtMDdot(dates[s.k]) : '지금') : '아직 열리지 않아요'}</T><View style={{ flex: 1, height: 1, backgroundColor: t.line }} />
              </View>
              <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}>
                <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: t.sunk, alignItems: 'center', justifyContent: 'center' }}><Icon name={ok ? 'BookOpen' : 'Lock'} size={14} color="ink2" /></View>
                <View style={{ backgroundColor: t.surface, borderWidth: 1, borderColor: t.cardBorder, borderTopLeftRadius: 18, borderTopRightRadius: 18, borderBottomRightRadius: 18, borderBottomLeftRadius: 6, paddingVertical: 10, paddingHorizontal: 14, maxWidth: '78%' }}><T size={15} style={{ lineHeight: 22 }}>{s.q}</T></View>
              </View>
              {ans[s.k] ? <View style={{ flexDirection: 'row', justifyContent: 'flex-end', marginTop: 8 }}>
                <Pressable onPress={() => setSel(s.k)} style={{ backgroundColor: t.accent, borderTopLeftRadius: 18, borderTopRightRadius: 18, borderBottomLeftRadius: 18, borderBottomRightRadius: 6, paddingVertical: 10, paddingHorizontal: 14, maxWidth: '80%' }}>
                  {s.k === 'mid' && ans.pre ? <View style={{ borderLeftWidth: 2, borderLeftColor: t.accentInk, paddingLeft: 8, marginBottom: 4 }}><T size={11.5} color="accentInk" style={{ opacity: 0.75 }} numberOfLines={1}>출발 전의 나: {ans.pre}</T></View> : null}
                  <Hand size={16} color="accentInk">{ans[s.k]}</Hand>
                </Pressable>
              </View> : null}
            </View>
          );
        })}
      </View>
    </Page>
  );
}

// ── 여행 사운드트랙 ───────────────────────────────────
// 앨범 표지 가운데를 채우는 악보 — 오선 위에 여덟분음표 한 쌍과 사분음표
function StaffArt({ color = '#fff' }) {
  const head = (cx, cy) => <Ellipse cx={cx} cy={cy} rx={5.6} ry={4} fill={color} transform={`rotate(-22 ${cx} ${cy})`} />;
  return (
    <Svg width={154} height={72} viewBox="0 0 154 72">
      {[12, 22, 32, 42, 52].map(y => <Line key={y} x1={0} y1={y} x2={154} y2={y} stroke={color} strokeOpacity={0.45} strokeWidth={1} />)}
      <Rect x={0} y={12} width={1.4} height={40} fill={color} fillOpacity={0.6} />
      <Rect x={147} y={12} width={1} height={40} fill={color} fillOpacity={0.6} />
      <Rect x={150.5} y={12} width={3} height={40} fill={color} fillOpacity={0.75} />
      {head(46, 47)}{head(78, 37)}{head(110, 27)}
      <Line x1={51} y1={46} x2={51} y2={13} stroke={color} strokeWidth={1.4} />
      <Line x1={83} y1={36} x2={83} y2={5} stroke={color} strokeWidth={1.4} />
      <Polygon points="51,13 83,5 83,10 51,18" fill={color} />
      <Line x1={104.6} y1={28} x2={104.6} y2={60} stroke={color} strokeWidth={1.4} />
    </Svg>
  );
}

function SoundtrackPage() {
  const { trip } = useApp();
  const t = useT();
  const [songs] = useKV('songs:' + trip.id, {});
  const tracks = Object.entries(songs).filter(([, v]) => v).sort(([a], [b]) => (a < b ? -1 : 1)).map(([d, v]) => ({ d, ...v }));
  const [play, setPlay] = useState(tracks.length - 1);
  const spin = useRef(new Animated.Value(0)).current;
  useEffect(() => { const a = Animated.loop(Animated.timing(spin, { toValue: 1, duration: 6000, easing: Easing.linear, useNativeDriver: Platform.OS !== 'web' })); a.start(); return () => a.stop(); }, []);
  const cur = tracks[play];
  const open = (app) => { if (!cur) return; const q = encodeURIComponent(`${cur.t} ${cur.a || ''}`); Linking.openURL(app === 'apple' ? (cur.url || `https://music.apple.com/search?term=${q}`) : `https://open.spotify.com/search/${q}`); };
  return (
    <Page title="여행 사운드트랙">
      <View style={{ alignItems: 'center', paddingTop: 10 }}>
        <View style={{ width: 264, height: 226 }}>
          <Animated.View style={{ position: 'absolute', right: 0, top: 18, width: 192, height: 192, borderRadius: 96, backgroundColor: '#1d1b18', alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 16, shadowOffset: { width: 0, height: 10 }, transform: [{ rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }}>
            {[8, 14, 20, 26].map(p => <View key={p} style={{ position: 'absolute', width: 192 * (100 - 2 * p) / 100, height: 192 * (100 - 2 * p) / 100, borderRadius: 96, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)' }} />)}
            <View style={{ width: 66, height: 66, borderRadius: 33, backgroundColor: t.cover, borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center' }}>
              <T size={8} color="rgba(255,255,255,0.9)" style={{ letterSpacing: 1.5 }}>CARNET</T>
            </View>
          </Animated.View>
          <View style={{ position: 'absolute', left: 0, top: 0, width: 196, height: 196, borderRadius: t.classic ? 4 : t.r > 14 ? 16 : 14, overflow: 'hidden', backgroundColor: t.cover, borderWidth: 1, borderColor: t.line, shadowColor: '#000', shadowOpacity: 0.4, shadowRadius: 16, shadowOffset: { width: 0, height: 12 } }}>
            {trip.photo ? <Photo src={trip.photo} h={196} r={0} /> : null}
            <Scrim start={0.3} max={0.72} />
            {t.classic ? <View pointerEvents="none" style={{ position: 'absolute', top: 8, left: 8, right: 8, bottom: 8, borderWidth: 1, borderColor: 'rgba(240,222,178,.6)' }} /> : null}
            <View style={{ position: 'absolute', left: 16, right: 14, top: 14, flexDirection: 'row', justifyContent: 'space-between' }}>
              <T latin size={10} color="rgba(255,248,232,0.85)" style={{ letterSpacing: 2.2 }}>CARNET RECORDS</T>
              <T latin size={10} color="rgba(255,248,232,0.85)">{(trip.start || '').slice(0, 4)}</T>
            </View>
            <View style={{ position: 'absolute', left: 16, right: 14, bottom: 14 }}>
              <T head weight={700} size={21} color="#FFF6E6" style={{ lineHeight: 27 }} numberOfLines={2}>{trip.title}</T>
              <T latin italic size={12} color="rgba(255,246,230,0.85)" style={{ marginTop: 4 }}>Side A · 하루 한 곡, {tracks.length}일</T>
            </View>
          </View>
        </View>
      </View>
      <View style={{ padding: 16, paddingTop: 24 }}>
        <OrnLabel style={{ paddingHorizontal: 4, marginBottom: 10 }}>TRACKLIST · 하루 한 곡</OrnLabel>
        {tracks.length === 0 ? <Empty icon="Disc3" text={'아직 곡이 없어요.\n오늘 탭의 ‘오늘의 노래’에서 하루에 한 곡씩 적어 보세요.'} /> : <Card pad={0}><View style={{ paddingHorizontal: 16 }}>
          {tracks.map((x, i) => (
            <Pressable key={x.d} onPress={() => setPlay(i)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13, borderBottomWidth: i < tracks.length - 1 ? 1 : 0, borderBottomColor: t.line }}>
              <View style={{ width: 24, alignItems: 'center' }}>{play === i ? <Icon name="AudioLines" size={17} color="accent" /> : <T latin italic size={15} color="ink3">{i + 1}</T>}</View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
                  <T size={11} weight={600} color="gilt">{parseYmd(x.d).getDate()}일</T>
                  <T size={15} weight={600} color={play === i ? 'accent' : 'ink'} numberOfLines={1} style={{ flex: 1 }}>{x.t}</T>
                </View>
                <T size={12} color="ink3" style={{ marginTop: 2 }} numberOfLines={1}>{x.a}{x.at ? ` · ${x.at}` : ''}</T>
              </View>
              <Icon name={play === i ? 'Pause' : 'Play'} size={16} color={play === i ? 'accent' : 'ink3'} fill={play === i ? t.accent : 'none'} />
            </Pressable>
          ))}
        </View></Card>}
      </View>
      <View style={{ flexDirection: 'row', gap: 8, padding: 16, paddingBottom: 60 }}>
        <Btn kind="ink" icon="Music" style={{ flex: 1 }} disabled={!cur} onPress={() => open('apple')}>Apple Music</Btn>
        <Btn kind="secondary" icon="Disc3" style={{ flex: 1 }} disabled={!cur} onPress={() => open('spotify')}>Spotify</Btn>
      </View>
    </Page>
  );
}

// ── 도시의 첫 장과 마지막 장 ──────────────────────────
function FirstLastPage() {
  const { trip } = useApp();
  const [photos] = useKV('photos:' + trip.id, []);
  const [stays] = useKV('stays:' + trip.id, []);
  const stayOf = Object.fromEntries(stays.map(s => [s.id, s]));
  const by = {};
  photos.forEach(p => { const s = stayOf[p.stay]; const c = s && s.city; if (c) (by[c] = by[c] || []).push({ ...p, name: s.name }); });
  const pairs = Object.entries(by).map(([city, ps]) => { const o = ps.slice().sort((a, b) => a.ts - b.ts); return { city, a: o[0], b: o[o.length - 1] }; });
  const clock = ts => { const d = new Date(ts); return `${fmtMDdot(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`)} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  return (
    <Page title="도시의 첫 장과 마지막 장">
      <View style={{ padding: 16, paddingTop: 4, paddingBottom: 60, gap: 26 }}>
        {pairs.length === 0 ? <Empty icon="BookOpenText" text="도시가 확인된 사진이 있으면 첫 장과 마지막 장을 보여 드려요" /> : null}
        {pairs.map(p => (
          <View key={p.city}>
            <H size={22} style={{ paddingHorizontal: 4, paddingBottom: 10 }}>{p.city}</H>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {[['첫 장', p.a], ['마지막 장', p.b]].map(([l, x]) => (
                <View key={l} style={{ flex: 1 }}>
                  <Photo src={x.src} zoom h={190}><View style={{ position: 'absolute', left: 8, top: 8 }}><Pill tone="ink">{l}</Pill></View></Photo>
                  <T size={12} color="ink3" style={{ marginTop: 6 }}>{clock(x.ts)}</T>
                  {x.name ? <Hand size={14} style={{ marginTop: 2 }}>{x.name}</Hand> : null}
                </View>
              ))}
            </View>
          </View>
        ))}
      </View>
    </Page>
  );
}

// ── 기억의 서랍 ───────────────────────────────────────
function DrawerPage() {
  const { trip, toast } = useApp();
  const t = useT();
  const [photos, setPhotos] = useKV('photos:' + trip.id, []);
  const [sel, setSel] = useState([]);
  const [view, setView] = useState(null);
  const [newTag, setNewTag] = useState('');
  const [q, setQ] = useState('');
  const [stays] = useKV('stays:' + trip.id, []);
  const TIMES = ['새벽', '아침', '낮', '오후', '저녁', '밤'];
  const TYPES = ['미술관', '카페', '식당', '시장', '공연', '숙소', '교통', '명소'];
  const all = [...new Set(photos.flatMap(p => p.tags || []))];
  const mine = all.filter(x => !(x in CITY_INFO) && !TYPES.includes(x) && !TIMES.includes(x));
  const groups = [['내 태그', mine], ['자동 · 도시', all.filter(x => x in CITY_INFO)], ['자동 · 장소', all.filter(x => TYPES.includes(x))], ['자동 · 시간대', all.filter(x => TIMES.includes(x))]].filter(([g, a]) => a.length || g === '내 태그');
  const countOf = x => photos.filter(p => (p.tags || []).includes(x)).length;
  const stayName = Object.fromEntries(stays.map(x => [x.id, x.name || '']));
  const words = q.trim().toLowerCase().split(/s+/).filter(Boolean);
  // 글자로 찾기: 태그 · 장소 이름 · 날짜(예: 11.21)에서 찾아요. 여러 단어는 모두 맞아야 해요.
  const hay = p => [...(p.tags || []), stayName[p.stay] || '', p.day || '', (p.day || '').slice(5).replace('-', '.')].join(' ').toLowerCase();
  const res = photos.filter(p => sel.every(x => (p.tags || []).includes(x)) && words.every(w => hay(p).includes(w)));
  const cur = view && photos.find(p => p.id === view);
  const setTags = (id, fn) => setPhotos(photos.map(p => p.id === id ? { ...p, tags: fn(p.tags || []) } : p));
  return (
    <Page title="기억의 서랍">
      <View style={{ paddingHorizontal: 16, paddingTop: 4 }}>
        <View style={{ minHeight: 46, borderRadius: t.btnR === 999 ? 23 : t.rSm, backgroundColor: t.surface, borderWidth: 1, borderColor: t.cardBorder, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, flexWrap: 'wrap', paddingVertical: 6 }}>
          <Icon name="Search" size={17} color="ink3" />
          <Input value={q} onChangeText={setQ} placeholder="태그 · 장소 · 날짜로 찾기" autoCapitalize="none" autoCorrect={false} returnKeyType="search" style={{ flex: 1, minWidth: 120, height: 34, paddingVertical: 0, paddingTop: 0, paddingBottom: 0, textAlignVertical: 'center', includeFontPadding: false }} />
          {q ? <Pressable hitSlop={8} onPress={() => setQ('')}><Icon name="X" size={16} color="ink3" /></Pressable> : null}
        </View>
        {sel.length ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>{sel.map(x => <Pressable key={x} onPress={() => setSel(a => a.filter(y => y !== x))}><Pill tone="ink">{x} ✕</Pill></Pressable>)}</View> : null}
      </View>
      <View style={{ padding: 16, paddingBottom: 0 }}>
        {photos.length === 0 ? <T size={13} color="ink3">사진을 넣으면 도시 · 장소 · 시간대 태그가 자동으로 붙어요.</T> : null}
        {groups.map(([g, ts]) => (
          <View key={g} style={{ marginBottom: 12 }}>
            <Label style={{ marginBottom: 7 }}>{g}</Label>
            <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>{ts.length === 0 ? <T size={13} color="ink3">사진을 눌러 나만의 태그를 달면 여기에 떠요.</T> : null}{ts.map(x => <Chip key={x} active={sel.includes(x)} onPress={() => setSel(s => s.includes(x) ? s.filter(y => y !== x) : [...s, x])} style={{ height: 30 }}>{x} {countOf(x)}</Chip>)}</View>
          </View>
        ))}
      </View>
      <T size={13} color="ink2" style={{ paddingHorizontal: 20, paddingBottom: 10 }}>{[...sel, ...(q.trim() ? [`‘${q.trim()}’`] : [])].join(' + ')}{sel.length || q.trim() ? ' · ' : ''}{res.length}장</T>
      <Grid cols={3} gap={3} style={{ paddingHorizontal: 16, paddingBottom: res.length ? 60 : 0 }}>
        {res.map(p => <Pressable key={p.id} onPress={() => setView(p.id)}><Photo src={p.src} h={110} r={4} /></Pressable>)}
      </Grid>
      {res.length === 0 ? <View style={{ paddingBottom: 60 }}><Empty icon="Archive" text="겹치는 기억이 없어요" /></View> : null}
      <Sheet open={!!cur} onClose={() => setView(null)} title="사진">
        {cur ? <View style={{ paddingHorizontal: 20 }}>
          <Photo src={cur.src} zoom h={260} fit="contain" style={{ backgroundColor: t.sunk }} />
          <T size={12.5} color="ink3" style={{ marginTop: 8 }}>{new Date(cur.ts).toLocaleString('ko-KR')}</T>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 12 }}>
            {(cur.tags || []).map(x => <Pressable key={x} onPress={() => setTags(cur.id, a => a.filter(y => y !== x))}><Pill tone="sunk">{x} ✕</Pill></Pressable>)}
          </View>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
            <Field value={newTag} onChangeText={setNewTag} placeholder="내 태그 (예: 금빛)" style={{ flex: 1, height: 44 }} onSubmitEditing={() => { if (newTag.trim()) { setTags(cur.id, a => [...new Set([...a, newTag.trim()])]); setNewTag(''); } }} />
            <Btn small onPress={() => { if (newTag.trim()) { setTags(cur.id, a => [...new Set([...a, newTag.trim()])]); setNewTag(''); } }} style={{ height: 44 }}>달기</Btn>
          </View>
        </View> : null}
      </Sheet>
    </Page>
  );
}

// ── 나만의 여행 전시회 ────────────────────────────────
function ExhibitionPage() {
  const { trip, toast } = useApp();
  const [st] = useSettings();
  const [photos] = useKV('photos:' + trip.id, []);
  const [stays] = useKV('stays:' + trip.id, []);
  const [ex, setEx] = useKV('exhibit:' + trip.id, null);
  const ref = useRef(null);
  const [edit, setEdit] = useState(null);       // { i } | 'title' | 'add'
  const stayOf = Object.fromEntries(stays.map(s => [s.id, s]));
  const caption = p => { const s = stayOf[p.stay]; const d = fmtMDdot(p.day); return st.city ? `${(s && s.city) || (trip.cities[0] || '')}, ${d}` : `${(s && s.name) || ''}${s && s.name ? ', ' : ''}${d}`; };
  const init = () => {
    if (!photos.length) return { title: trip.title, works: [] };
    const n = Math.min(6, photos.length), step = photos.length / n;
    return { title: trip.title, works: Array.from({ length: n }, (_, i) => { const p = photos[Math.floor(i * step)]; return { src: p.src, t: '', c: caption(p) }; }) };
  };
  const base = ex || init();
  const live = new Set(photos.map(p => p.src));
  const cur = { ...base, works: base.works.filter(w => live.has(w.src)) };
  const save = patch => setEx({ ...cur, ...patch });
  const exportHtml = async () => {
    const parts = [];
    for (let i = 0; i < cur.works.length; i++) { const w = cur.works[i]; const b = await readBase64(w.src).catch(() => null); parts.push(`<figure><div class="mat"><img src="${b ? `data:${b.mime};base64,${b.b64}` : ''}"/></div><figcaption><span>${esc(w.t || '무제')}</span><i>No. ${String(i + 1).padStart(2, '0')}</i></figcaption><small>${esc(w.c)}</small></figure>`); }
    const html = `<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(cur.title)}</title><style>body{margin:0;background:#F7F5F0;color:#151412;font-family:'Noto Serif KR',serif;padding:48px 28px;max-width:560px;margin:auto}h1{font-weight:400;font-size:34px;line-height:1.2}.k{font-size:11px;letter-spacing:.3em;color:#8a857c}hr{border:0;border-top:1px solid #d9d4ca;margin:26px 0}figure{margin:0 0 40px}.mat{background:#fff;padding:14px;box-shadow:0 10px 30px -10px rgba(0,0,0,.15)}img{width:100%;display:block}figcaption{display:flex;justify-content:space-between;margin-top:12px;font-size:17px}figcaption i{font-size:11px;color:#8a857c;font-style:normal}small{color:#8a857c}</style><body><div class="k">EXHIBITION · ${trip.start.slice(0, 4)}</div><h1>${esc(cur.title)}</h1><div style="font-size:13px;color:#6b665e">사진 ${cur.works.length}점 · ${fmtRange(trip.start, trip.end)}</div><hr>${parts.join('')}</body></html>`;
    await saveText(`carnet-exhibition-${trip.start}.html`, html, 'text/html'); toast('HTML로 내보냈어요');
  };
  return (
    <Page title="" bg="#F7F5F0" right={<Pressable onPress={exportHtml} style={{ paddingHorizontal: 6 }}><T size={15} weight={600} color="#111">내보내기</T></Pressable>}>
      <View ref={ref} collapsable={false} style={{ backgroundColor: '#F7F5F0', paddingHorizontal: 28, paddingTop: 10, paddingBottom: 40 }}>
        <T size={11} color="#8a857c" style={{ letterSpacing: 3 }}>EXHIBITION · {trip.start.slice(0, 4)}</T>
        <Pressable onPress={() => setEdit('title')}><T head size={34} color="#151412" style={{ fontWeight: '400', marginTop: 14, marginBottom: 8, lineHeight: 42 }}>{cur.title}</T></Pressable>
        <T size={13} color="#6b665e">사진 {cur.works.length}점 · {fmtRange(trip.start, trip.end)}</T>
        <View style={{ height: 1, backgroundColor: '#d9d4ca', marginVertical: 26 }} />
        {cur.works.length === 0 ? <T size={14} color="#8a857c" style={{ paddingVertical: 30 }}>사진을 넣으면 전시회가 만들어져요.</T> : null}
        {cur.works.map((w, i) => (
          <View key={w.src + i} style={{ marginBottom: 40 }}>
            <View style={{ backgroundColor: '#fff', padding: 14, shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 14, shadowOffset: { width: 0, height: 8 } }}><Photo src={w.src} zoom={cur.works.map(x => x.src)} zoomIndex={i} h={i % 2 ? 220 : 280} r={0} /></View>
            <Pressable onPress={() => setEdit({ i })}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 12 }}><T head size={17} color="#151412" style={{ fontWeight: '400' }}>{w.t || '무제'}</T><T size={11} color="#8a857c">No. {String(i + 1).padStart(2, '0')}</T></View>
            <T size={12.5} color="#8a857c" style={{ marginTop: 3 }}>{w.c}</T>
            </Pressable>
          </View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: 8, padding: 16, paddingBottom: 60 }}>
        <Btn kind="secondary" icon="ImagePlus" style={{ flex: 1 }} onPress={() => setEdit('add')}>작품 고르기</Btn>
        <Btn kind="secondary" icon="Download" style={{ flex: 1 }} onPress={async () => { try { await saveViewAsImage(ref, 'carnet-exhibition.png'); toast('이미지로 저장했어요'); } catch (e) { toast('저장하지 못했어요'); } }}>이미지</Btn>
      </View>
      <TextSheet open={edit === 'title'} title="전시회 이름" value={cur.title} onClose={() => setEdit(null)} onSave={v => v && save({ title: v })} />
      <WorkSheet open={edit && edit.i != null} work={edit && edit.i != null ? cur.works[edit.i] : null} onClose={() => setEdit(null)}
        onSave={w => save({ works: cur.works.map((x, i) => i === edit.i ? { ...x, ...w } : x) })} onDel={() => save({ works: cur.works.filter((_, i) => i !== edit.i) })} />
      <Sheet open={edit === 'add'} onClose={() => setEdit(null)} title="작품 고르기">
        <Grid cols={3} gap={3} style={{ paddingHorizontal: 16 }}>
          {photos.map(p => { const on = cur.works.some(w => w.src === p.src); return (
            <Pressable key={p.id} onPress={() => save({ works: on ? cur.works.filter(w => w.src !== p.src) : [...cur.works, { src: p.src, t: '', c: caption(p) }] })}>
              <Photo src={p.src} h={100} r={4} style={on ? { borderWidth: 3, borderColor: '#8a3b2e' } : null} />
            </Pressable>); })}
        </Grid>
      </Sheet>
    </Page>
  );
}
const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function WorkSheet({ open, work, onClose, onSave, onDel }) {
  const [a, setA] = useState(''), [b, setB] = useState('');
  useEffect(() => { if (open && work) { setA(work.t); setB(work.c); } }, [open]);
  return (
    <Sheet open={!!open} onClose={onClose} title="작품 정보">
      <View style={{ paddingHorizontal: 20, gap: 10 }}>
        <Field value={a} onChangeText={setA} placeholder="작품 이름 (예: 금빛 22분)" />
        <Field value={b} onChangeText={setB} placeholder="캡션 (장소, 날짜)" />
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}><Btn kind="ghost" icon="Trash2" onPress={() => { onDel(); onClose(); }} style={{ flex: 1 }}>빼기</Btn><Btn style={{ flex: 1.5 }} onPress={() => { onSave({ t: a.trim(), c: b.trim() }); onClose(); }}>저장</Btn></View>
      </View>
    </Sheet>
  );
}

// ── 여행 한 권 ────────────────────────────────────────
function bookPages(trip) {
  const days = tripDays(trip), pages = [{ type: 'cover' }];
  const photos = getKV('photos:' + trip.id, []);
  days.forEach(d => {
    const ps = photos.filter(p => p.day === d), stays = stayList(trip.id, d).filter(s => !s.hidden);
    if (!ps.length && !stays.length) return;
    const memo = getKV('daynote:' + trip.id, {})[d] || (stays.find(s => s.memo) || {}).memo || '';
    pages.push({ type: 'day', d, photos: ps.slice(0, 2).map(p => p.src), memo, stays });
    for (let i = 2; i < ps.length; i += 4) pages.push({ type: 'grid', d, photos: ps.slice(i, i + 4).map(p => p.src) });
  });
  return pages;
}
function BookPrintPage() {
  const { trip, toast } = useApp();
  const t = useT();
  const [pg, setPg] = useState(0);
  const [busy, setBusy] = useState(false);
  const pages = useMemo(() => bookPages(trip), [trip.id]);
  const p = pages[pg];
  const doPrint = async () => {
    setBusy(true);
    try {
      const imgs = {};
      for (const pp of pages) for (const s of pp.photos || []) if (!imgs[s]) { const b = await readBase64(s).catch(() => null); imgs[s] = b ? `data:${b.mime};base64,${b.b64}` : ''; }
      const img = s => `<img src="${imgs[s] || ''}"/>`;
      const body = pages.map(pp => pp.type === 'cover'
        ? `<section class="cv"><h1>${esc(trip.title)}</h1><p>${esc(trip.sub || '')}</p><p>${fmtRange(trip.start, trip.end)}</p></section>`
        : pp.type === 'day'
          ? `<section><small>${fmtMD(pp.d)} ${weekOf(pp.d)}요일</small><h2>${esc((pp.stays.find(s => s.city) || {}).city || '')}</h2><div class="ph">${pp.photos.map(img).join('')}</div>${pp.memo ? `<p class="m">${esc(pp.memo)}</p>` : ''}<ol>${pp.stays.map(s => `<li><b>${s.time}</b> ${esc(s.name || '이름 없는 곳')}</li>`).join('')}</ol></section>`
          : `<section><div class="gr">${pp.photos.map(img).join('')}</div></section>`).join('');
      const html = `<!doctype html><html lang="ko"><meta charset="utf-8"><title>${esc(trip.title)}</title><style>@page{size:A5;margin:0}*{box-sizing:border-box}body{margin:0;font-family:'Noto Serif KR',serif;color:#222}section{width:148mm;height:210mm;padding:14mm;page-break-after:always;overflow:hidden}.cv{background:${COVERS[trip.cover].c};color:#fff;display:flex;flex-direction:column;justify-content:flex-end}.cv h1{font-size:28px}small{color:#999}h2{margin:4px 0 10px}.ph img{width:100%;height:60mm;object-fit:cover;margin-bottom:4mm}.m{font-size:15px}.gr{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:4mm;height:100%}.gr img{width:100%;height:100%;object-fit:cover}ol{padding-left:18px;font-size:12px}</style><body>${body}</body></html>`;
      const ok = await printHtml(html, `carnet-book-${trip.start}.html`);
      toast(ok ? (Platform.OS === 'web' ? '인쇄 창에서 PDF 로 저장할 수 있어요' : 'HTML 파일을 공유했어요') : '팝업이 막혀 있어요. 허용해 주세요');
    } catch (e) { console.warn(e); toast('만들지 못했어요'); }
    setBusy(false);
  };
  const PageView = () => {
    if (!p) return null;
    if (p.type === 'cover') return (
      <View style={{ flex: 1, backgroundColor: COVERS[trip.cover].c, paddingVertical: 28, paddingHorizontal: 22, alignItems: 'center' }}>
        <View pointerEvents="none" style={{ position: 'absolute', top: 12, left: 12, right: 12, bottom: 12, borderWidth: 1, borderColor: 'rgba(240,222,178,.65)' }} />
        <T latin size={9.5} color="rgba(255,243,220,0.8)" style={{ letterSpacing: 4 }}>EST. MMXXVI</T>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          {trip.photo ? <View style={{ width: 112, height: 112, overflow: 'hidden' }}><Photo src={trip.photo} w={112} h={112} r={0} /></View> : null}
          <T head weight={700} size={24} color="#FFF3DC" style={{ marginTop: 16, lineHeight: 31, textAlign: 'center' }} numberOfLines={3}>{trip.title}</T>
          <T latin italic size={13} color="rgba(255,243,220,0.8)" style={{ marginTop: 6 }}>a travelling notebook</T>
        </View>
        <T size={10} color="rgba(255,243,220,0.85)">◆</T>
        <T latin size={12} color="#FFF3DC" style={{ marginTop: 8 }}>{fmtRange(trip.start, trip.end)}</T>
      </View>
    );
    if (p.type === 'day') return <View style={{ flex: 1, backgroundColor: '#FBF6EA', padding: 20 }}><View style={{ borderBottomWidth: 1, borderBottomColor: '#D8CBAA', paddingBottom: 6 }}><T latin size={12} color="#8A6D2F" style={{ letterSpacing: 1.8 }}>{fmtMD(p.d)} {weekOf(p.d)}요일</T></View><T head size={18} color="#222" style={{ marginVertical: 6 }}>{(getKV('stays:' + trip.id, []).find(s => s.day === p.d && s.city) || {}).city || ''}</T>{p.photos[0] ? <Photo src={p.photos[0]} h={150} r={0} /> : null}{p.memo ? <T hand size={16} color="#222" style={{ marginTop: 10 }} numberOfLines={5}>{p.memo}</T> : null}</View>;
    return <View style={{ flex: 1, backgroundColor: '#FBF6EA', padding: 20, flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>{p.photos.map(s => <View key={s} style={{ width: '48%', height: '48%' }}><Photo src={s} h="100%" r={0} /></View>)}</View>;
  };
  return (
    <Page title="여행 한 권">
      <OrnLabel center style={{ marginTop: 18 }}>{p ? ({ cover: '표지', day: `${pg}일째`, photos: '사진들' }[p.type] || '') : ''}</OrnLabel>
      <View style={{ alignItems: 'center', paddingTop: 12 }}><View><View style={{ width: 238, height: 336, borderTopLeftRadius: 2, borderBottomLeftRadius: 2, borderTopRightRadius: 6, borderBottomRightRadius: 6, overflow: 'hidden', borderWidth: 1, borderColor: t.line, shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 18, shadowOffset: { width: 0, height: 12 } }}><PageView /></View>
        <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 8, backgroundColor: 'rgba(0,0,0,0.14)', borderTopLeftRadius: 2, borderBottomLeftRadius: 2 }} /></View></View>
      <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 16, marginTop: 16 }}>
        <Pressable onPress={() => setPg(Math.max(0, pg - 1))} style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: t.sunk, alignItems: 'center', justifyContent: 'center' }}><Icon name="ChevronLeft" size={18} /></Pressable>
        <T size={13} color="ink2">{pg + 1} / {pages.length}쪽</T>
        <Pressable onPress={() => setPg(Math.min(pages.length - 1, pg + 1))} style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: t.sunk, alignItems: 'center', justifyContent: 'center' }}><Icon name="ChevronRight" size={18} /></Pressable>
      </View>
      <View style={{ padding: 16, paddingTop: 20 }}><Card pad={0}><View style={{ paddingHorizontal: 16 }}>
        {[['판형', 'A5 세로'], ['포함', '하루 페이지 · 사진 모음'], ['쪽수', `${pages.length}쪽`]].map(([k, v], i) => <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 14, borderBottomWidth: i < 2 ? 1 : 0, borderBottomColor: t.line }}><T size={15} color="ink2">{k}</T><T size={15} weight={500}>{v}</T></View>)}
      </View></Card></View>
      <View style={{ flexDirection: 'row', gap: 8, padding: 16, paddingBottom: 60 }}>
        <Btn kind="secondary" icon="FileDown" style={{ flex: 1 }} disabled={busy} onPress={doPrint}>PDF</Btn>
        <Btn icon="Printer" style={{ flex: 1 }} disabled={busy} onPress={doPrint}>인쇄</Btn>
      </View>
      <T size={12} color="ink3" style={{ paddingHorizontal: 20, paddingBottom: 40 }}>웹에서는 인쇄 창이 열리고, ‘PDF로 저장’을 고르면 파일이 돼요.</T>
    </Page>
  );
}

// ── 백업 · 내보내기 ───────────────────────────────────
const MB = n => `${(n / 1048576).toFixed(n > 10485760 ? 0 : 1)}MB`;
function BackupPage() {
  const { toast } = useApp();
  const t = useT();
  const [u, setU] = useState(null);
  const [last] = useKV('lastBackup', null);
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState(false);
  useEffect(() => { blobUsage().then(setU); }, [busy]);
  const total = u ? u.photo + u.relic + u.sound : 0;
  const rec = JSON.stringify(Object.fromEntries([])).length;
  const run = async fn => { setBusy(true); try { await fn(); } catch (e) { console.warn(e); toast(e.message || '실패했어요'); } setBusy(false); };
  const parts = u ? [['사진', u.photo, t.accent], ['유물', u.relic, '#b8802a'], ['소리', u.sound, '#5f8a6a']] : [];
  return (
    <Page title="백업 · 데이터">
      <View style={{ paddingHorizontal: 16, paddingTop: 4 }}>
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: t.accentSoft, alignItems: 'center', justifyContent: 'center' }}><Icon name="HardDrive" size={22} color="accent" /></View>
          <View style={{ flex: 1 }}><T size={15.5} weight={600}>이 기기에 {u ? MB(total) : '…'}</T><T size={13} color="ink3" style={{ marginTop: 2 }}>{last ? `마지막 백업 · ${new Date(last).toLocaleDateString('ko-KR')}` : '아직 백업한 적이 없어요'}</T></View>
        </Card>
        <View style={{ height: 8, borderRadius: 4, backgroundColor: t.sunk, overflow: 'hidden', flexDirection: 'row', marginTop: 14, marginHorizontal: 4 }}>
          {parts.map(([l, v, c]) => <View key={l} style={{ width: `${total ? v / total * 100 : 0}%`, backgroundColor: c }} />)}
        </View>
        <View style={{ flexDirection: 'row', gap: 12, paddingHorizontal: 4, paddingTop: 6 }}>{parts.map(([l, v, c]) => <View key={l} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}><View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: c }} /><T size={11.5} color="ink3">{l} {total ? Math.round(v / total * 100) : 0}%</T></View>)}</View>
      </View>
      <SectionHead title="가져가기 · 들여오기" />
      <View style={{ paddingHorizontal: 16 }}><Card pad={0}><View style={{ paddingHorizontal: 16 }}>
        <ListRow icon="Archive" title="백업 파일 내보내기" sub="모든 수첩과 설정 · .carnet 파일 1장" onPress={() => run(async () => { const r = await exportBackup(); toast(`수첩 ${r.trips}권, 사진·소리 ${r.blobs}개를 담았어요`); })} />
        <ListRow icon="ArchiveRestore" title="백업 불러오기" sub="다른 기기에서 옮겨 올 때 · .carnet" last onPress={() => setMode(true)} />
      </View></Card></View>
      <SectionHead title="데이터로 내보내기" />
      <View style={{ paddingHorizontal: 16 }}><Card pad={0}><View style={{ paddingHorizontal: 16 }}>
        <ListRow icon="Braces" title="JSON · 전체 데이터" sub="모든 기록을 구조 그대로 · 개발자용 (사진 제외)" onPress={() => run(async () => { await exportJson(); toast('JSON을 저장했어요'); })} />
        <ListRow icon="Sheet" title="CSV · 표로 내보내기" sub="장소 · 시각 · 좌표 — 스프레드시트에서 열려요" last onPress={() => run(async () => { const n = await exportCsv(); toast(`장소 ${n}곳을 저장했어요`); })} />
      </View></Card></View>
      <Sheet open={mode} onClose={() => setMode(false)} title="백업 불러오기">
        <View style={{ paddingHorizontal: 20, gap: 8 }}>
          <Btn full icon="Merge" onPress={() => { setMode(false); run(async () => { const r = await importBackup({ replace: false }); if (r) toast(`새 수첩을 합쳤어요`); }); }}>지금 것에 합치기 (새 수첩만 더해요)</Btn>
          <Btn full kind="ghost" icon="Replace" onPress={() => { setMode(false); confirmAsk('덮어쓸까요?', '지금 기기의 모든 기록이 백업 내용으로 바뀌어요.', '덮어쓰기', () => run(async () => { const r = await importBackup({ replace: true }); if (r) toast(`수첩 ${r.trips}권을 불러왔어요`); })); }}>덮어쓰기</Btn>
        </View>
      </Sheet>
    </Page>
  );
}

// ── 설정 ──────────────────────────────────────────────
function SettingsPage() {
  const { toast, trips, user, setUser, openAuth } = useApp();
  const t = useT();
  const [s, set] = useSettings();
  const [tm, setTm] = useState(s.tmdb);
  const samples = trips.filter(x => x.sample);
  const Row = ({ k, ti, sub, last }) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, borderBottomWidth: last ? 0 : 1, borderBottomColor: t.line }}>
      <View style={{ flex: 1 }}><T size={15.5} weight={500}>{ti}</T><T size={12.5} color="ink3" style={{ marginTop: 2, lineHeight: 18 }}>{sub}</T></View>
      <Toggle on={!!s[k]} onChange={v => set({ [k]: v })} />
    </View>
  );
  return (
    <Page title="설정">
      <SectionHead title="화면" style={{ marginTop: 8 }} />
      <View style={{ paddingHorizontal: 16 }}><Card>
        <Label style={{ marginBottom: 8 }}>스타일</Label>
        <Seg options={Object.entries(STYLE_PRESETS).map(([k, v]) => ({ v: k, l: v.label }))} value={s.style} onChange={v => set({ style: v })} />
        <Label style={{ marginTop: 16, marginBottom: 8 }}>밝기</Label>
        <Seg options={[{ v: 'auto', l: '기기 설정' }, { v: 'light', l: '밝게' }, { v: 'dark', l: '어둡게' }]} value={s.dark} onChange={v => set({ dark: v })} />
        <View style={{ height: 4 }} />
        <Row k="hand" ti="손글씨 포인트" sub="메모와 한 줄 기록을 손글씨로 보여 줘요." last />
      </Card></View>
      <SectionHead title="계정" />
      <View style={{ paddingHorizontal: 16 }}><Card pad={0}><View style={{ paddingHorizontal: 16 }}>
        {user ? <>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: t.line }}>
            <Avatar mono={(user.name || '?').slice(0, 1)} />
            <View style={{ flex: 1, minWidth: 0 }}><T size={15.5} weight={600} numberOfLines={1}>{user.name}</T><T size={12.5} color="ink3" style={{ marginTop: 2 }} numberOfLines={1}>{user.email}</T></View>
            <Chip onPress={() => { setUser(null); toast('로그아웃했어요'); }}>로그아웃</Chip>
          </View>
          <ListRow icon="UserX" title="회원탈퇴" sub="계정과 동기화 정보를 삭제해요" onPress={() => nav.push('DeleteAccount')} last />
        </> : <ListRow icon="LogIn" title="로그인 · 회원가입" sub="여러 기기에서 수첩을 이어 쓰려면" onPress={() => openAuth('login')} last />}
      </View></Card></View>
      <SectionHead title="개인정보" />
      <View style={{ paddingHorizontal: 16 }}><Card pad={0}><View style={{ paddingHorizontal: 16 }}>
        <Row k="geo" ti="장소 이름 자동 찾기" sub="좌표를 OpenStreetMap(Nominatim)에 보내 장소 이름을 받아 와요. 끄면 좌표로만 남아요." />
        <Row k="city" ti="공유할 때 도시 단위로만" sub="전시회 캡션에서 정확한 장소를 숨겨요." last />
      </View></Card></View>
      <SectionHead title="알림" />
      <View style={{ paddingHorizontal: 16 }}><Card pad={0}><View style={{ paddingHorizontal: 16 }}><Row k="note" ti="미래 엽서 알림" sub="여는 날, 앱을 열면 알려 드려요." last /></View></Card></View>
      <SectionHead title="영화 포스터 (선택)" />
      <View style={{ paddingHorizontal: 16 }}><Card>
        <T size={13} color="ink2" style={{ lineHeight: 20, marginBottom: 10 }}>TMDB 의 API 키(또는 읽기 토큰)를 넣으면 프롤로그에 실제 포스터가 나와요. 영화 제목만 TMDB 로 보내요.</T>
        <Field value={tm} onChangeText={setTm} placeholder="TMDB 키 / 토큰" autoCapitalize="none" autoCorrect={false} />
        <View style={{ marginTop: 10 }}><Btn small kind="secondary" onPress={() => { set({ tmdb: tm.trim() }); toast(tm.trim() ? '저장했어요' : '지웠어요'); }}>저장</Btn></View>
      </Card></View>
      <SectionHead title="저장" />
      <View style={{ paddingHorizontal: 16 }}><Card pad={0}><View style={{ paddingHorizontal: 16 }}>
        <ListRow icon="Archive" title="백업 · 데이터" sub="파일 백업 · JSON · CSV" onPress={() => nav.push('Backup')} last />
      </View></Card></View>
      <SectionHead title="데이터 정리" />
      <View style={{ paddingHorizontal: 16, paddingBottom: 30, gap: 8 }}>
        {samples.length ? <Btn full kind="ghost" icon="Trash2" onPress={() => confirmAsk('샘플을 지울까요?', '샘플 수첩 3권만 지워요. 내 수첩은 그대로예요.', '지우기', () => { samples.forEach(x => deleteTrip(x.id)); toast('샘플을 지웠어요'); })}>샘플 수첩 지우기</Btn> : null}
        <Btn full kind="ghost" icon="TriangleAlert" onPress={() => confirmAsk('모든 기록을 지울까요?', '이 기기의 모든 수첩, 사진, 소리가 지워져요. 백업이 없다면 되돌릴 수 없어요.', '모두 지우기', async () => { await eraseEverything(); toast('모두 지웠어요'); })}>모든 기록 지우기</Btn>
      </View>
      <T size={12} color="ink3" style={{ textAlign: 'center', paddingBottom: 60, lineHeight: 21 }}>Carnet 1.0{'\n'}모든 기록은 이 기기에만 있어요</T>
    </Page>
  );
}

register({ Dialog: DialogPage, Soundtrack: SoundtrackPage, FirstLast: FirstLastPage, Drawer: DrawerPage, Exhibition: ExhibitionPage, BookPrint: BookPrintPage, Backup: BackupPage, Settings: SettingsPage });
