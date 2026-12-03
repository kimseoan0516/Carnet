// 앱 셸 — 탭바, 이 자리 남기기, 화면 스택, 테마
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Pressable, ScrollView, Platform, BackHandler, Keyboard, useColorScheme, StyleSheet } from 'react-native';
import { ThemeCtx, makeTheme, paperStyle } from './theme';
import { T, Icon, Diamond, Sheet, SheetHost, PhotoViewerHost, closeTopSheet, Btn, Chip, Toast, Label, Photo, Grid, AppCtx, useApp, useBottom } from './ui';
import { nav, getScreen } from './nav';
import { useKV, getKV, setKV } from './lib/store';
import { useTrips, addMoment, updateTrip, tripStatus } from './lib/trips';
import { loadSample } from './lib/sample';
import { useGeo, startWalk, stopWalk, useWalking } from './lib/geo';
import { pickPhotos, takePhoto } from './lib/media';
import { LANDMARKS } from './data/art';
import { haversine, todayYmd, fmtClock } from './lib/util';
import { useSettings } from './settings';
import { NowTab } from './screens/Now';
import { TodayTab } from './screens/Today';
import { TripTab } from './screens/Trip';
import { WelcomeScreen } from './screens/Shelf';
import { AuthScreen } from './screens/Auth';
import { TweaksSheet } from './screens/Tweaks';
import './screens';

const TABS = [
  { id: 'now', label: '지금', icon: 'Compass' },
  { id: 'today', label: '오늘', icon: 'NotebookPen' },
  { id: 'trip', label: '여행', icon: 'BookMarked' },
];
const ROMAN = ['I', 'II', 'III'];

function TabBar({ tab, setTab, onCapture }) {
  const t = React.useContext(ThemeCtx);
  const bottom = useBottom();
  if (t.classic) return (
    <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, zIndex: 40, paddingBottom: bottom - 4, backgroundColor: t.surface, borderTopWidth: 1, borderTopColor: t.line }}>
      <View pointerEvents="none" style={{ position: 'absolute', top: 3, left: 0, right: 0, height: 1, backgroundColor: t.gilt + '73' }} />
      <View style={{ flexDirection: 'row', alignItems: 'stretch', height: 64, paddingLeft: 4, paddingRight: 12 }}>
        {TABS.map((x, i) => {
          const on = x.id === tab;
          return (
            <Pressable key={x.id} onPress={() => setTab(x.id)} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 5 }}>
              {on ? <View style={{ position: 'absolute', top: 0, flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                <View style={{ width: 12, height: 1, backgroundColor: t.gilt }} /><Diamond size={4} /><View style={{ width: 12, height: 1, backgroundColor: t.gilt }} />
              </View> : null}
              <T latin italic weight={600} size={13} color={on ? 'gilt' : 'ink3'}>{ROMAN[i]}</T>
              <T size={13.5} weight={on ? 700 : 400} color={on ? 'ink' : 'ink3'} style={{ letterSpacing: 1.9 }}>{x.label}</T>
            </Pressable>
          );
        })}
        <View style={{ width: 1, backgroundColor: t.line, marginVertical: 12, marginHorizontal: 10 }} />
        <View style={{ justifyContent: 'center' }}>
          <Pressable onPress={onCapture} accessibilityLabel="이 자리 남기기" style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center', borderWidth: 2.5, borderColor: t.accent,
            shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 7, shadowOffset: { width: 0, height: 4 }, elevation: 4 }}>
            <View pointerEvents="none" style={{ position: 'absolute', top: -7.5, left: -7.5, right: -7.5, bottom: -7.5, borderRadius: 34, borderWidth: 2.5, borderColor: t.gilt + '4D' }} />
            <View pointerEvents="none" style={{ ...StyleSheet.absoluteFillObject, borderRadius: 26, borderWidth: 1, borderColor: 'rgba(246,232,200,0.55)', margin: 0.5 }} />
            <Icon name="Feather" size={21} stroke={1.6} color="#F6E8C8" />
            <Diamond size={5} color="rgba(246,232,200,0.9)" style={{ position: 'absolute', top: 5 }} />
          </Pressable>
        </View>
      </View>
    </View>
  );
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, zIndex: 40, paddingHorizontal: 16, paddingBottom: bottom }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View style={{ flex: 1, height: 62, borderRadius: 31, flexDirection: 'row', padding: 5, backgroundColor: t.surface, borderWidth: 1, borderColor: t.line }}>
          {TABS.map(x => {
            const on = x.id === tab;
            return <Pressable key={x.id} onPress={() => setTab(x.id)} style={{ flex: 1, borderRadius: 26, alignItems: 'center', justifyContent: 'center', gap: 2, backgroundColor: on ? t.accentSoft : 'transparent' }}>
              <Icon name={x.icon} size={21} stroke={on ? 2.1 : 1.7} color={on ? 'accent' : 'ink2'} /><T size={11} weight={on ? 700 : 500} color={on ? 'accent' : 'ink2'}>{x.label}</T></Pressable>;
          })}
        </View>
        <Pressable onPress={onCapture} style={{ width: 62, height: 62, borderRadius: 31, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center' }}><Icon name="Plus" size={28} stroke={2.2} color="accentInk" /></Pressable>
      </View>
    </View>
  );
}

// ── 이 자리 남기기 ─────────────────────────────────────
function placeLabel(ll) {
  if (!ll) return null;
  let best = null, bd = 1e9;
  LANDMARKS.forEach(l => { const d = haversine(ll, l.ll); if (d < bd) { bd = d; best = l; } });
  return best && bd < 350 ? `${best.n} 근처` : `${ll[0].toFixed(4)}, ${ll[1].toFixed(4)}`;
}

function CaptureSheet({ open, onClose, initial }) {
  const { toast, trip } = useApp();
  const t = React.useContext(ThemeCtx);
  const geo = useGeo(null, !!open);
  const walking = useWalking();
  const [text, setText] = useState('');
  const [tags, setTags] = useState([]);
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const taRef = useRef(null);
  useEffect(() => {
    if (!open) return;
    setText(''); setFiles([]); setBusy(false);
    setTags(initial === '작은 순간' ? ['#작은용기'] : []);
    if (initial === '한 줄 메모') setTimeout(() => taRef.current && taRef.current.focus(), 420);
  }, [open]);

  const pick = async cam => {
    try { const f = cam ? await takePhoto() : await pickPhotos({ multiple: true }); const arr = cam ? (f ? [f] : []) : f; if (arr.length) setFiles(a => [...a, ...arr]); }
    catch (e) { toast('사진을 가져오지 못했어요'); }
  };
  const toggleTag = x => setTags(a => a.includes(x) ? a.filter(y => y !== x) : [...a, x]);
  const save = async () => {
    if (!trip) return;
    if (!files.length && !text.trim()) return toast('사진이나 메모를 남겨 주세요');
    setBusy(true);
    try {
      const ll = geo.real ? geo.ll : null;
      if (!files.length) await addMoment(trip, { text: text.trim(), tags, ll });
      else for (let i = 0; i < files.length; i++) await addMoment(trip, { uri: files[i].uri, w: files[i].w, text: i === 0 ? text.trim() : '', tags: i === 0 ? tags : [], ll });
      const today = todayYmd();
      if (today > trip.end) updateTrip(trip.id, { end: today }); else if (today < trip.start) updateTrip(trip.id, { start: today });
      toast(tags.includes('#작은용기') ? '‘작은 용기’에 담았어요' : '오늘에 남겼어요');
      onClose();
    } catch (e) { console.warn(e); toast('저장하지 못했어요'); }
    setBusy(false);
  };
  const walk = async () => {
    onClose();
    if (walking) { stopWalk(); toast('걷기 기록을 멈췄어요'); }
    else toast((await startWalk(trip.id)) ? '걷기 기록을 시작했어요 · 화면을 켜 두세요' : '위치 권한이 필요해요');
  };
  const tools = [
    ['Camera', '찍기', () => pick(true)], ['Images', '사진 넣기', () => pick(false)], ['Mic', '소리 담기', () => { onClose(); nav.push('SoundPostcard'); }],
    ['Sparkle', '작은 순간', () => toggleTag('#작은용기')], ['Ticket', '유물 스캔', () => { onClose(); nav.push('RelicScan'); }], ['Footprints', walking ? '걷기 멈추기' : '걷기 모드', walk],
  ];
  return (
    <Sheet open={open} onClose={onClose} title="이 자리 남기기">
      <View style={{ paddingHorizontal: 20 }}>
        <Grid cols={3} gap={8}>
          {tools.map(([ic, l, fn]) => {
            const on = (l === '작은 순간' && tags.includes('#작은용기')) || l === '걷기 멈추기';
            return (
              <Pressable key={l} onPress={fn} style={{ paddingVertical: 14, borderRadius: t.rSm, backgroundColor: on ? t.accentSoft : t.sunk, alignItems: 'center', gap: 7 }}>
                <Icon name={ic} size={22} color={on ? 'accent' : 'ink'} /><T size={13} weight={500} color={on ? 'accent' : 'ink'}>{l}</T>
              </Pressable>
            );
          })}
        </Grid>
        {files.length > 0 ? <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 14 }} contentContainerStyle={{ gap: 6 }}>
          {files.map((f, i) => <View key={i}>
            <Photo src={f.uri} w={72} h={72} />
            <Pressable onPress={() => setFiles(a => a.filter((_, j) => j !== i))} style={{ position: 'absolute', right: -4, top: -4, width: 20, height: 20, borderRadius: 10, backgroundColor: t.ink, alignItems: 'center', justifyContent: 'center' }}><Icon name="X" size={11} color={t.bg} /></Pressable>
          </View>)}
        </ScrollView> : null}
        <View style={{ marginTop: 16, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Icon name={geo.real ? 'MapPin' : 'MapPinOff'} size={14} color="ink3" />
          <T size={13} color="ink3">{geo.real ? `${placeLabel(geo.ll)} · ${fmtClock()}` : `위치를 알 수 없어요 · ${fmtClock()}`}</T>
        </View>
        <View style={{ marginTop: 8, backgroundColor: t.bg, borderRadius: t.rSm, borderWidth: 1, borderColor: t.cardBorder, padding: 12 }}>
          <MemoInput inputRef={taRef} value={text} onChangeText={setText} />
          <View style={{ flexDirection: 'row', gap: 6, marginTop: 6 }}>
            {['#작은용기', '#궁금해요'].map(x => <Chip key={x} active={tags.includes(x)} onPress={() => toggleTag(x)} style={{ height: 30 }}>{x}</Chip>)}
          </View>
        </View>
        <View style={{ marginTop: 16 }}><Btn full onPress={save} disabled={busy}>{busy ? '남기는 중…' : '남기기'}</Btn></View>
      </View>
    </Sheet>
  );
}
function MemoInput({ inputRef, value, onChangeText }) {
  const { Input } = require('./ui');
  return <Input ref={inputRef} hand value={value} onChangeText={onChangeText} placeholder="메모 (길게 적어도 좋아요)" multiline numberOfLines={6} style={{ minHeight: 140, textAlignVertical: 'top', fontSize: 20 }} />;
}

// ── 앱 ─────────────────────────────────────────────────
export default function Root() {
  const [trips] = useTrips();
  const [st] = useSettings();
  const [app, setApp] = useKV('app', {});
  const [stack, setStack] = useState([]);
  const [toastMsg, setToastMsg] = useState('');
  const [capture, setCapture] = useState(null);
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const [user, setUser] = useKV('user', null);
  const [auth, setAuth] = useState(null);
  const os = useColorScheme();
  const dark = st.dark === 'dark' || (st.dark === 'auto' && os === 'dark');

  const tripId = trips.find(x => x.id === app.tripId) ? app.tripId : (trips.find(x => tripStatus(x) === '여행 중') || trips[0] || {}).id;
  const trip = trips.find(x => x.id === tripId) || null;
  const tab = app.tab || 'now';
  const setTab = x => setApp({ ...getKV('app', {}), tab: x });
  const setTripId = id => setApp({ ...getKV('app', {}), tripId: id });

  // 안드로이드 뒤로가기: 키보드 → 시트 → 열린 화면 → 다른 탭에서 '지금' 탭 순서로 닫고, 마지막에만 앱을 나가요.
  const stackLen = useRef(0); stackLen.current = stack.length;
  const tabRef = useRef('now'); tabRef.current = tab;
  useEffect(() => {
    if (Platform.OS !== 'android') return undefined;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (Keyboard.isVisible && Keyboard.isVisible()) { Keyboard.dismiss(); return true; }
      if (closeTopSheet()) return true;
      if (stackLen.current > 0) { nav.pop(); return true; }
      if (tabRef.current !== 'now') { setApp({ ...getKV('app', {}), tab: 'now' }); return true; }
      return false;
    });
    return () => sub.remove();
  }, []);

  const toastTimer = useRef(null);
  useEffect(() => {
    if (__DEV__ && Platform.OS === 'web') { window.__nav = nav; window.__dev = { createTrip: require('./lib/trips').createTrip, importPhotos: require('./lib/trips').importPhotos, getKV, setKV }; }    // 개발 중 점검용
    nav._push = (name, props) => setStack(s => [...s, { name, props: props || {}, k: Math.random() }]);
    nav._pop = () => setStack(s => s.slice(0, -1));
    nav._reset = () => setStack([]);
    nav._toast = m => { setToastMsg(m); clearTimeout(toastTimer.current); toastTimer.current = setTimeout(() => setToastMsg(''), 2000); };
  }, []);

  const [readList, setReadList] = useKV('read:' + tripId, []);
  const theme = useMemo(() => makeTheme(st.style, dark, trip ? trip.cover : 'burgundy', st.hand), [st.style, dark, trip && trip.cover, st.hand]);
  const ctx = {
    dark, trip, trips, tripId, setTripId, toast: nav.toast.bind(nav), settings: st, setTab,
    read: readList.map(r => (typeof r === 'string' ? r : r.id)),
    markRead: id => { if (!readList.some(r => (typeof r === 'string' ? r : r.id) === id)) setReadList([...readList, { id, day: todayYmd() }]); },
    openShelf: () => nav.push('Shelf'),
    openCapture: l => setCapture(l || '찍기'),
    openAppearance: () => setAppearanceOpen(true),
    user, setUser, openAuth: m => setAuth(m || 'login'),
  };

  // 열릴 날이 된 미래 엽서 알려 주기
  useEffect(() => {
    if (!st.note) return;
    const today = todayYmd(); let n = 0;
    getKV('trips', []).forEach(x => {
      const f = getKV('future:' + x.id, []);
      const open = f.filter(y => y.open <= today && !y.notified);
      if (open.length) { n += open.length; setKV('future:' + x.id, f.map(y => y.open <= today ? { ...y, notified: true } : y)); }
    });
    if (n) setTimeout(() => nav.toast(`미래 엽서 ${n}통이 열렸어요`), 1200);
  }, [trips.length]);

  const Tab = { now: NowTab, today: TodayTab, trip: TripTab }[tab] || NowTab;
  const noTrips = trips.length === 0;
  const scroller = useRef(null);
  useEffect(() => { scroller.current && scroller.current.scrollTo && scroller.current.scrollTo({ y: 0, animated: false }); }, [tab]);

  return (
    <ThemeCtx.Provider value={theme}>
      <AppCtx.Provider value={ctx}>
        <View style={[{ flex: 1, backgroundColor: theme.bg }, paperStyle(theme)]}>
          {!noTrips && <>
            <ScrollView ref={scroller} key={tripId} style={{ flex: 1 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <Tab key={tab + tripId} />
            </ScrollView>
            <TabBar tab={tab} setTab={setTab} onCapture={() => setCapture('찍기')} />
          </>}
          {stack.map(s => { const C = getScreen(s.name); return C ? <C key={s.k} {...s.props} /> : null; })}
          {!noTrips && <CaptureSheet open={!!capture} initial={capture} onClose={() => setCapture(null)} />}
          {!noTrips && <TweaksSheet open={appearanceOpen} onClose={() => setAppearanceOpen(false)} />}
          {noTrips && stack.length === 0 && <WelcomeScreen
            onSample={() => { const x = loadSample(); setApp({ tripId: x.id, tab: 'now' }); }}
            onNew={() => nav.push('NewTrip')} onLogin={() => setAuth('login')} />}
          {auth ? <AuthScreen mode={auth} onClose={() => setAuth(null)} onAuthed={(u, m) => { setUser(u); setAuth(null); nav.toast(m === 'signup' ? `Carnet에 오신 것을 환영해요, ${u.name}님` : `${u.name}님, 다시 만나서 반가워요`); }} /> : null}
          <SheetHost />
          <PhotoViewerHost />
          <Toast msg={toastMsg} />
        </View>
      </AppCtx.Provider>
    </ThemeCtx.Provider>
  );
}
