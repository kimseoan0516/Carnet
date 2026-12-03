// 책장 · 환영 화면 · 새 수첩 만들기 · 수첩 고치기
import React, { useEffect, useMemo, useState } from 'react';
import { View, Pressable, ScrollView, Alert, Platform } from 'react-native';
import { useT, COVERS, CITIES, paperStyle } from '../theme';
import { T, H, Label, Icon, Card, Btn, Chip, CityPicker, Photo, BookCover, Page, Sheet, SectionHead, OrnRule, Field, ListRow, COVER_TITLE_MAX, Grid, useApp, useTop, useBottom } from '../ui';
import { register, nav } from '../nav';
import { useTrips, createTrip, updateTrip, deleteTrip, importPhotos, tripStatus, tripStats } from '../lib/trips';
import { pickPhotos } from '../lib/media';
import { getKV } from '../lib/store';
import { getSettings } from '../settings';
import { loadSample } from '../lib/sample';
import { ymd, parseYmd, addDays, diffDays, todayYmd, fmtRange, pad, WEEK } from '../lib/util';

const DAYS_OF = n => n;

export function WelcomeScreen({ onSample, onNew, onLogin }) {
  const t = useT();
  const top = useTop(), bottom = useBottom();
  // 화면이 낮으면 스크롤되고, 충분히 높으면 책 표지가 가운데에 놓여요
  return (
    <View style={[{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 70, backgroundColor: t.bg }, paperStyle(t)]}>
      <View pointerEvents="none" style={{ position: 'absolute', top: top + 30, left: 14, right: 14, bottom: bottom, borderWidth: 1, borderColor: t.line }} />
      <View pointerEvents="none" style={{ position: 'absolute', top: top + 36, left: 20, right: 20, bottom: bottom + 6, borderWidth: 1, borderColor: t.gilt + '66' }} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1, alignItems: 'center', paddingTop: top + 56, paddingBottom: bottom + 24, paddingHorizontal: 30 }}>
        <T latin weight={600} size={12} color="gilt" style={{ letterSpacing: 6, marginTop: 14 }}>EST. MMXXVI</T>
        <T latin size={52} style={{ letterSpacing: 5, marginTop: 6, lineHeight: 58 }}>Carnet</T>
        <T latin italic size={15} color="ink2" style={{ marginTop: 2 }}>a travelling notebook</T>
        <View style={{ flex: 1, minHeight: 250, alignItems: 'center', justifyContent: 'center', width: '100%' }}>
          <View style={{ position: 'absolute', transform: [{ translateX: -74 }, { translateY: 14 }, { rotate: '-8deg' }] }}><BookCover title="프라하의 봄" cover="ink" photo="img/prague.jpg" w={118} h={158} /></View>
          <View style={{ position: 'absolute', transform: [{ translateX: 74 }, { translateY: 14 }, { rotate: '8deg' }] }}><BookCover title="음악이 있는 사흘" cover="olive" photo="img/salzburg.jpg" w={118} h={158} /></View>
          <BookCover title="빈, 겨울 수첩" sub="잘츠부르크 · 빈" cover="burgundy" photo="img/belvedere.jpg" w={140} h={188} />
        </View>
        <OrnRule style={{ width: '70%', marginBottom: 18 }} />
        <T size={25} style={{ textAlign: 'center', lineHeight: 36 }}>걸으며 쓰고,{'\n'}다시 펼쳐 보는 여행 수첩</T>
        <T size={14.5} color="ink2" style={{ textAlign: 'center', lineHeight: 24, marginTop: 10 }}>사진을 넣으면 하루를 정리해 드려요.{'\n'}확인하고 고치기만 하면 돼요.</T>
        <View style={{ width: '100%', gap: 8, marginTop: 24 }}>
          <Btn full onPress={onNew}>새 수첩 만들기</Btn>
          <Btn full kind="ghost" onPress={onSample}>샘플 여행으로 둘러보기</Btn>
        </View>
        {onLogin ? <Pressable onPress={onLogin} style={{ marginTop: 14, flexDirection: 'row' }}><T size={13.5} color="ink2">이미 계정이 있어요 · </T><T size={13.5} weight={700} color="gilt">로그인</T></Pressable> : null}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 14 }}><Icon name="Lock" size={12} color="ink3" /><T size={12} color="ink3">기록은 서버로 올라가지 않아요</T></View>
      </ScrollView>
    </View>
  );
}

function ShelfPage() {
  const { trips, setTripId, tripId } = useApp();
  const t = useT();
  const [edit, setEdit] = useState(null);
  const ongoing = trips.filter(x => tripStatus(x) === '여행 중');
  const rest = trips.filter(x => tripStatus(x) !== '여행 중');
  const cities = new Set(trips.flatMap(x => x.cities || []));
  const days = trips.reduce((a, x) => a + diffDays(x.start, x.end) + 1, 0);
  const open = x => { setTripId(x.id); nav.pop(); };
  return (
    <Page title="" right={<Pressable onPress={() => nav.push('Settings')} hitSlop={8} style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}><Icon name="Settings" size={21} /></Pressable>}>
      <View style={{ paddingHorizontal: 20 }}>
        <H size={32} style={{ marginTop: 4 }}>책장</H>
        <T size={14} color="ink3" style={{ marginTop: 4 }}>수첩 {trips.length}권 · 도시 {cities.size}곳 · {days}일</T>
      </View>
      {ongoing.length > 0 ? <>
        <SectionHead title="지금 쓰는 수첩" style={{ marginTop: 26 }} />
        <View style={{ paddingHorizontal: 16, gap: 10 }}>
          {ongoing.map(x => { const s = tripStats(x); return (
            <Card key={x.id} onPress={() => open(x)}>
              <View style={{ flexDirection: 'row', gap: 16, alignItems: 'center' }}>
                <BookCover title={x.title} sub={x.sub} cover={x.cover} photo={x.photo} w={84} h={112} />
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: t.accent }} /><T size={12} weight={600} color="accent">여행 중</T></View>
                  <T head size={19} style={{ marginTop: 4 }}>{x.title}</T>
                  <T size={13} color="ink3" style={{ marginTop: 4 }}>{fmtRange(x.start, x.end)}</T>
                  <T size={13} color="ink2" style={{ marginTop: 8 }}>{s.places}곳 · 사진 {s.photos}장</T>
                </View>
                <Pressable hitSlop={10} onPress={() => setEdit(x)}><Icon name="MoreHorizontal" size={20} color="ink3" /></Pressable>
              </View>
            </Card>); })}
        </View>
      </> : null}
      <SectionHead title={ongoing.length ? '지난 · 예정 여행' : '내 수첩'} />
      <View style={{ paddingHorizontal: 20 }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 18, alignItems: 'flex-end' }}>
          {rest.map(x => (
            <Pressable key={x.id} onPress={() => open(x)} onLongPress={() => setEdit(x)} style={{ width: 100 }}>
              <BookCover title={x.title} sub={x.sub} cover={x.cover} photo={x.photo} w={100} h={134} />
              <T size={12} color="ink3" style={{ marginTop: 8 }}>{tripStatus(x) === '예정' ? '예정 · ' : ''}{x.start.slice(0, 4)} · {diffDays(x.start, x.end) + 1}일</T>
            </Pressable>
          ))}
          <Pressable onPress={() => nav.push('NewTrip')} style={{ width: 100, height: 134, borderTopLeftRadius: 3, borderBottomLeftRadius: 3, borderTopRightRadius: 8, borderBottomRightRadius: 8, borderWidth: 1.5, borderStyle: 'dashed', borderColor: t.line, alignItems: 'center', justifyContent: 'center', gap: 6, marginBottom: 22 }}>
            <Icon name="Plus" size={22} color="ink2" /><T size={13} weight={500} color="ink2">새 수첩</T>
          </Pressable>
        </View>
        <View style={{ height: 8, borderRadius: 2, backgroundColor: t.sunk }} />
      </View>
      <View style={{ padding: 16, paddingTop: 30, paddingBottom: 60 }}><Btn full icon="Plus" onPress={() => nav.push('NewTrip')}>새 수첩 만들기</Btn></View>
      <TripEditSheet trip={edit} onClose={() => setEdit(null)} />
    </Page>
  );
}

export function TripEditSheet({ trip, onClose }) {
  const { toast, tripId } = useApp();
  const [title, setTitle] = useState('');
  const [cover, setCover] = useState('burgundy');
  const [cities, setCities] = useState([]);
  useEffect(() => { if (trip) { setTitle(trip.title); setCover(trip.cover); setCities(trip.cities || []); } }, [trip && trip.id]);
  const del = () => {
    const go = () => { deleteTrip(trip.id); onClose(); toast('수첩을 지웠어요'); };
    if (Platform.OS === 'web') { if (window.confirm(`‘${trip.title}’ 수첩과 사진, 기록을 모두 지울까요? 되돌릴 수 없어요.`)) go(); }
    else Alert.alert('수첩 지우기', `‘${trip.title}’ 의 사진과 기록이 모두 지워져요. 되돌릴 수 없어요.`, [{ text: '취소', style: 'cancel' }, { text: '지우기', style: 'destructive', onPress: go }]);
  };
  return (
    <Sheet open={!!trip} onClose={onClose} title="수첩 고치기">
      {trip ? <View style={{ paddingHorizontal: 20 }}>
        <Label style={{ marginBottom: 8 }}>이름</Label>
        <Field value={title} onChangeText={setTitle} maxLength={COVER_TITLE_MAX} />
        <T size={11.5} color="ink3" style={{ marginTop: 4, textAlign: 'right' }}>{title.length} / {COVER_TITLE_MAX}</T>
        <Label style={{ marginTop: 18, marginBottom: 8 }}>표지 색</Label>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {Object.entries(COVERS).map(([k, v]) => <Pressable key={k} onPress={() => setCover(k)} style={{ alignItems: 'center', gap: 6 }}>
            <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: v.c, borderWidth: cover === k ? 3 : 0, borderColor: '#fff', shadowColor: v.c, shadowOpacity: cover === k ? 0.6 : 0, shadowRadius: 4 }} />
            <T size={12} color={cover === k ? 'ink' : 'ink3'}>{v.name}</T></Pressable>)}
        </View>
        <Label style={{ marginTop: 18, marginBottom: 8 }}>도시</Label>
        <CityPicker value={cities} onChange={setCities} />
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 24 }}>
          <Btn kind="ghost" icon="Trash2" onPress={del} style={{ flex: 1 }}>지우기</Btn>
          <Btn style={{ flex: 1.5 }} onPress={() => { updateTrip(trip.id, { title: title.trim() || trip.title, cover, cities }); onClose(); toast('고쳤어요'); }}>저장</Btn>
        </View>
      </View> : null}
    </Sheet>
  );
}

// ── 새 수첩 ────────────────────────────────────────────
const SEASON = m => (m === 12 || m <= 2 ? '겨울' : m <= 5 ? '봄' : m <= 8 ? '여름' : '가을');

function Calendar({ start, end, onPick }) {
  const t = useT();
  const [ym, setYm] = useState(() => { const d = parseYmd(start); return [d.getFullYear(), d.getMonth()]; });
  const first = new Date(ym[0], ym[1], 1).getDay();
  const dim = new Date(ym[0], ym[1] + 1, 0).getDate();
  const cells = Array.from({ length: Math.ceil((first + dim) / 7) * 7 }, (_, i) => i - first + 1);
  const move = n => setYm(([y, m]) => { const d = new Date(y, m + n, 1); return [d.getFullYear(), d.getMonth()]; });
  return (
    <Card pad={12}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <Pressable onPress={() => move(-1)} hitSlop={8}><Icon name="ChevronLeft" size={20} /></Pressable>
        <T weight={600} size={15}>{ym[0]}년 {ym[1] + 1}월</T>
        <Pressable onPress={() => move(1)} hitSlop={8}><Icon name="ChevronRight" size={20} /></Pressable>
      </View>
      <View style={{ flexDirection: 'row', marginBottom: 6 }}>{WEEK.map(d => <T key={d} size={11} color="ink3" style={{ flex: 1, textAlign: 'center' }}>{d}</T>)}</View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {cells.map((d, i) => {
          const valid = d >= 1 && d <= dim;
          const s = valid ? `${ym[0]}-${pad(ym[1] + 1)}-${pad(d)}` : null;
          const inR = s && s >= start && s <= end, edge = s && (s === start || s === end);
          return <Pressable key={i} disabled={!valid} onPress={() => onPick(s)} style={{ width: `${100 / 7}%`, height: 38, alignItems: 'center', justifyContent: 'center', backgroundColor: inR && !edge ? t.accentSoft : 'transparent' }}>
            {valid ? <View style={{ width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: edge ? t.accent : 'transparent' }}><T size={14} weight={edge ? 700 : 400} color={edge ? 'accentInk' : 'ink'}>{d}</T></View> : null}
          </Pressable>;
        })}
      </View>
    </Card>
  );
}

function NewTripPage() {
  const { setTripId, setTab, toast } = useApp();
  const t = useT();
  const [step, setStep] = useState(0);
  const [title, setTitle] = useState('');
  const [cities, setCities] = useState([]);
  const [cover, setCover] = useState('burgundy');
  const [start, setStart] = useState(todayYmd());
  const [end, setEnd] = useState(addDays(todayYmd(), 4));
  const [files, setFiles] = useState([]);
  const [prog, setProg] = useState({ phase: 'idle', pct: 0 });
  const [made, setMade] = useState(null);
  const [result, setResult] = useState(null);
  const sm = parseInt(start.slice(5, 7), 10);
  const auto = title.trim() || `${cities[0] || '어딘가'}, ${SEASON(sm)}`;
  const pickDate = s => {
    if (start === end) { if (s >= start) setEnd(s); else setStart(s); }   // 하루만 골라 둔 상태: 두 번째 탭이 범위를 만든다
    else { setStart(s); setEnd(s); }                                       // 범위가 있으면 새로 시작
  };
  const choose = async () => { try { const f = await pickPhotos({ multiple: true }); if (f.length) setFiles(a => [...a, ...f]); } catch (e) { toast('사진을 가져오지 못했어요'); } };

  const run = async withPhotos => {
    setStep(2); setProg({ phase: 'read', pct: 3 });
    const trip = createTrip({ title: auto, cities, cover, start, end });
    setMade(trip);
    let res = { photos: 0, stays: 0, days: diffDays(start, end) + 1, named: 0 };
    if (withPhotos && files.length) {
      res = await importPhotos(trip, files, { useNet: getSettings().geo, onProgress: p => {
        if (p.phase === 'read') setProg({ phase: 'read', pct: 3 + Math.round(p.done / p.total * 40) });
        if (p.phase === 'stay') setProg({ phase: 'stay', pct: 50 });
        if (p.phase === 'name') setProg({ phase: 'name', pct: 50 + Math.round(p.done / Math.max(1, p.total) * 40) });
      } }).catch(e => { console.warn(e); return res; });
    }
    setResult(res); setProg({ phase: 'done', pct: 100 });
  };
  const finish = () => {
    const tr = getKV('trips', []).find(x => x.id === made.id) || made;
    setTripId(made.id); setTab('today'); nav.reset(); toast('새 수첩을 펼쳤어요');
  };
  const steps = ['수첩', '사진', '정리'];
  const pct = prog.pct;
  const checks = result ? [[`사진 ${result.photos}장의 시각·위치 읽기`, 20], [`머문 곳 ${result.stays}곳 감지`, 50], ['장소 이름 찾기', 75], [`하루 페이지 ${result.days}장 만들기`, 98]] : [['사진의 시각·위치 읽기', 20], ['머문 곳 감지', 50], ['장소 이름 찾기', 75], ['하루 페이지 만들기', 98]];

  return (
    <Page title="새 수첩">
      <View style={{ flexDirection: 'row', gap: 6, paddingHorizontal: 20, paddingTop: 4 }}>
        {steps.map((s, i) => <View key={s} style={{ flex: 1 }}><View style={{ height: 3, borderRadius: 2, backgroundColor: i <= step ? t.accent : t.sunk }} /><T size={11.5} weight={i === step ? 600 : 400} color={i <= step ? 'ink' : 'ink3'} style={{ marginTop: 6 }}>{s}</T></View>)}
      </View>

      {step === 0 && <View style={{ paddingHorizontal: 20, paddingTop: 18, paddingBottom: 40 }}>
        <View style={{ alignItems: 'center', paddingTop: 10, paddingBottom: 22 }}><View style={{ transform: [{ rotate: '-2deg' }] }}><BookCover title={auto} sub={cities.join(' · ')} cover={cover} w={132} h={176} dates={fmtRange(start, end)} /></View></View>
        <Label style={{ marginBottom: 8 }}>이름</Label>
        <Field value={title} onChangeText={setTitle} placeholder={auto} maxLength={COVER_TITLE_MAX} style={{ height: 50, fontSize: 17 }} />
        <T size={11.5} color="ink3" style={{ marginTop: 4 }}>표지에 들어가도록 {COVER_TITLE_MAX}자까지 쓸 수 있어요 · {title.length} / {COVER_TITLE_MAX}</T>
        <Label style={{ marginTop: 22, marginBottom: 8 }}>표지 색</Label>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {Object.entries(COVERS).map(([k, v]) => <Pressable key={k} onPress={() => setCover(k)} style={{ alignItems: 'center', gap: 6 }}>
            <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: v.c, borderWidth: cover === k ? 3 : 0, borderColor: t.bg }} />
            <T size={12} color={cover === k ? 'ink' : 'ink3'}>{v.name}</T></Pressable>)}
        </View>
        <Label style={{ marginTop: 22, marginBottom: 8 }}>도시</Label>
        <CityPicker value={cities} onChange={setCities} />
        <Label style={{ marginTop: 22, marginBottom: 8 }}>기간 · {fmtRange(start, end)} ({diffDays(start, end) + 1}일)</Label>
        <Calendar start={start} end={end} onPick={pickDate} />
        <T size={12} color="ink3" style={{ marginTop: 8 }}>처음 누른 날이 시작일, 다음에 누른 날이 마지막 날이에요. 사진을 넣으면 날짜가 자동으로 넓어져요.</T>
        <View style={{ marginTop: 24 }}><Btn full onPress={() => setStep(1)}>다음</Btn></View>
      </View>}

      {step === 1 && <View style={{ paddingHorizontal: 20, paddingTop: 28, paddingBottom: 40 }}>
        <H size={25} style={{ lineHeight: 34 }}>지난 사진이 있나요?</H>
        <T size={15} color="ink2" style={{ lineHeight: 24, marginTop: 10, marginBottom: 20 }}>촬영 시각과 위치로 날짜와 동선을 만들어 드려요. 사진은 이 기기 밖으로 나가지 않아요.</T>
        {files.length > 0 ? <>
          <Grid cols={4} gap={3} style={{ borderRadius: t.r, overflow: 'hidden' }}>
            {files.slice(0, 16).map((f, i) => <Photo key={i} src={f.uri} h={84} r={0} />)}
          </Grid>
          <T size={13} color="ink2" style={{ marginTop: 8 }}>{files.length}장 선택 · 위치 정보가 있는 사진 {files.filter(f => f.ll).length}장</T>
        </> : null}
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 14, padding: 12, borderRadius: t.rSm, backgroundColor: t.sunk }}>
          <Icon name="MapPinOff" size={16} color="ink2" style={{ marginTop: 2 }} />
          <T size={13} color="ink2" style={{ flex: 1, lineHeight: 20 }}>아이폰에서는 사진 선택 화면의 <T size={13} weight={700}>옵션 → 위치 포함</T>을 켜야 동선이 정확해요.</T>
        </View>
        <View style={{ gap: 8, marginTop: 26 }}>
          <Btn full kind={files.length ? 'secondary' : 'primary'} icon="Images" onPress={choose}>{files.length ? '사진 더 고르기' : '사진 고르기'}</Btn>
          {files.length > 0 ? <Btn full icon="Check" onPress={() => run(true)}>사진 {files.length}장으로 시작</Btn> : null}
          <Btn full kind="ghost" onPress={() => run(false)}>사진 없이 빈 수첩으로</Btn>
        </View>
      </View>}

      {step === 2 && <View style={{ paddingHorizontal: 20, paddingTop: 40, paddingBottom: 40, alignItems: 'center' }}>
        <View style={{ height: 210, alignItems: 'center', justifyContent: 'center' }}><View style={{ transform: [{ rotate: pct < 100 ? '-3deg' : '0deg' }] }}><BookCover title={auto} sub={cities.join(' · ')} cover={cover} photo={made && made.photo} w={140} h={186} /></View></View>
        <H size={23} style={{ marginTop: 18, marginBottom: 8 }}>{pct < 100 ? '하루를 정리하고 있어요' : '수첩이 준비됐어요'}</H>
        <View style={{ width: '100%', marginTop: 14 }}>
          {checks.map(([txt, at]) => { const ok = pct >= at; return (
            <View key={txt} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 9 }}>
              <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: ok ? t.accent : t.sunk, alignItems: 'center', justifyContent: 'center' }}>{ok ? <Icon name="Check" size={13} stroke={3} color="accentInk" /> : null}</View>
              <T size={15} color={ok ? 'ink' : 'ink3'}>{txt}</T>
            </View>); })}
        </View>
        {result && result.photos > 0 ? <T size={13} color="ink2" style={{ marginTop: 6 }}>이름을 찾은 곳 {result.named}곳 · 나머지는 오늘 탭에서 직접 골라 주세요</T> : null}
        <View style={{ width: '100%', marginTop: 30, opacity: pct >= 100 ? 1 : 0.35 }}><Btn full disabled={pct < 100} onPress={finish}>수첩 펼치기</Btn></View>
      </View>}
    </Page>
  );
}

register({ Shelf: ShelfPage, NewTrip: NewTripPage });
