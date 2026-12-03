// 발견과 수집 — 프롤로그 · 발자취 · 교차점 · 사전 · 질문 · 작은 용기 · 미래 보관함 · 유물함 · 처음 · 사운드 포스트카드
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Pressable, Platform, Linking } from 'react-native';
import * as Speech from 'expo-speech';
import { useAudioRecorder, RecordingPresets, requestRecordingPermissionsAsync, setAudioModeAsync, createAudioPlayer } from 'expo-audio';
import { useT } from '../theme';
import { T, H, Hand, Label, Icon, Card, Btn, Chip, CityPicker, Photo, Image, HScroll, SectionHead, Seg, Page, Sheet, ListRow, Pill, Field, Empty, PageHead, Avatar, Scrim, Fill, Grid, useApp } from '../ui';
import { register, nav } from '../nav';
import { TextSheet, confirmAsk, Slider, filterStyle } from './shared';
import CMap from '../map/CMap';
import { useKV, getKV, setKV, useStoreVersion } from '../lib/store';
import { saveUri } from '../lib/blobs';
import { storePhotoFromAsset, pickPhotos, takePhoto } from '../lib/media';
import { saveViewAsImage } from '../lib/exporter';
import { useSettings } from '../settings';
import { tmdbKey, findPoster, findDetails } from '../lib/tmdb';
import { currentCity, autoVisitedFootsteps } from '../lib/trips';
import { FILMS, FOOTSTEPS, REL, CROSSINGS } from '../data/culture';
import { PHRASE_LANGS } from '../data';
import { LANDMARKS } from '../data/art';
import { todayYmd, diffDays, addDays, fmtDot, fmtMDdot, uid, haversine, hhmm, ymd } from '../lib/util';

// ── 1. 프롤로그 (영화) ────────────────────────────────
function useTmdbPoster(f) {
  const [st] = useSettings();
  const [poster, setPoster] = useKV('tmdb:' + f.id, null);
  useEffect(() => {
    const key = tmdbKey(st.tmdb);
    if (!key || poster) return;
    let alive = true;
    findPoster(key, f).then(u => { if (alive) setPoster(u); }).catch(() => {});
    return () => { alive = false; };
  }, [st.tmdb, f.id, poster]);
  return poster || null;
}
function LetterPoster({ f, w = 110, h = 160 }) {
  const poster = useTmdbPoster(f);
  const bg = `hsl(${f.hue}, 35%, 24%)`;
  return (
    <View style={{ width: w, height: h, borderRadius: 6, backgroundColor: bg, overflow: 'hidden' }}>
      {poster ? <Image source={{ uri: poster }} style={{ position: 'absolute', width: '100%', height: '100%' }} resizeMode="cover" /> : <>
        {f.img ? <Photo src={f.img} w={w} h={h} r={0} style={{ position: 'absolute', opacity: 0.35 }} /> : null}
        <View style={{ position: 'absolute', left: w * 0.09, right: w * 0.09, bottom: w * 0.1 }}>
          <T head size={w * 0.13} color="#fff" style={{ lineHeight: w * 0.16 }}>{f.t}</T>
          <T size={w * 0.07} color="rgba(255,255,255,0.7)" style={{ marginTop: 4 }} numberOfLines={1}>{f.o.toUpperCase()} · {f.y}</T>
        </View>
      </>}
    </View>
  );
}

// 감독·러닝타임·볼 수 있는 곳 (하루 동안 기기에 저장. 'tmdb:' 접두어라 백업에는 들어가지 않는다)
function useTmdbDetails(f) {
  const [st] = useSettings();
  const [info, setInfo] = useKV('tmdb:d:' + f.id, null);
  const [failed, setFailed] = useState(false);
  const key = tmdbKey(st.tmdb);
  const fresh = info && Date.now() - info.at < 86400000;
  useEffect(() => {
    if (!key || fresh) return;
    let alive = true;
    findDetails(key, f).then(d => { if (alive) setInfo(d); }).catch(() => { if (alive) setFailed(true); });
    return () => { alive = false; };
  }, [key, f.id, fresh]);
  return { info: info && !info.none ? info : null, loading: !!key && !fresh && !failed && !info, enabled: !!key };
}

function WhereToWatch({ f, d }) {
  const title = encodeURIComponent(f.t);
  const link = d.info && d.info.link ? d.info.link : `https://www.justwatch.com/kr/검색?q=${title}`;
  const list = d.info ? d.info.providers : [];
  return (
    <View style={{ marginTop: 26 }}>
      <Label>볼 수 있는 곳</Label>
      {d.loading ? <T size={13} color="ink3" style={{ marginTop: 8 }}>찾는 중…</T>
        : list.length ? (
          <View style={{ marginTop: 10, flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
            {list.map(p => (
              <View key={p.name} style={{ alignItems: 'center', width: 64 }}>
                {p.logo ? <Image source={{ uri: p.logo }} style={{ width: 44, height: 44, borderRadius: 10 }} /> : <View style={{ width: 44, height: 44, borderRadius: 10, backgroundColor: '#8884', alignItems: 'center', justifyContent: 'center' }}><T size={16}>{p.name[0]}</T></View>}
                <T size={11.5} style={{ marginTop: 4, textAlign: 'center' }} numberOfLines={1}>{p.name}</T>
                <T size={10.5} color="ink3" numberOfLines={1}>{p.types.join('·')}</T>
              </View>
            ))}
          </View>
        ) : <T size={13} color="ink3" style={{ marginTop: 8 }}>지금 한국에서 볼 수 있는 곳 정보가 없어요.</T>}
      <Pressable onPress={() => Linking.openURL(link)} style={{ marginTop: 10 }}><T size={12.5} color="accent">{d.info && d.info.link ? 'TMDB / JustWatch에서 자세히 보기' : 'JustWatch에서 찾아보기'}</T></Pressable>
      {list.length ? <T size={11} color="ink3" style={{ marginTop: 4 }}>한국 기준 · 제공처 정보 JustWatch · 바뀔 수 있어요</T> : null}
    </View>
  );
}

function ProloguePage() {
  const { trip } = useApp();
  const [city, setCity] = useState(currentCity(trip));
  const [more, setMore] = useState(false);
  const [films] = useKV('films', {});
  const all = FILMS[city] || [];
  const top = all.filter(f => !f.more), rest = all.filter(f => f.more);
  return (
    <Page title="여행의 프롤로그">
      <PageHead title="떠나기 전에, 그 도시를 먼저 만나요" sub="도시를 배경으로 한 영화와 애니메이션을 골라 두었어요." />
      <View style={{ marginTop: 18, paddingHorizontal: 16 }}><CityPicker multi={false} value={[city]} onChange={([c]) => { setCity(c); setMore(false); }} /></View>
      {all.length === 0 ? <Empty icon="Clapperboard" text="이 도시는 아직 정리 중이에요" /> : <>
        <SectionHead title={`${city}의 대표작`} />
        <View style={{ paddingHorizontal: 16, gap: 10 }}>
          {top.map(f => (
            <Card key={f.id} pad={12} onPress={() => nav.push('Film', { f })}>
              <View style={{ flexDirection: 'row', gap: 14 }}>
                <LetterPoster f={f} w={84} h={122} />
                <View style={{ flex: 1, paddingTop: 2 }}>
                  <Pill>{f.rel}</Pill>
                  <T size={17} weight={600} style={{ marginTop: 8 }}>{f.t}</T>
                  <T size={13} color="ink3" style={{ marginTop: 2 }}>{f.kind} · {f.y} · {f.by}</T>
                  {films[f.id] ? <Pill tone="ink" style={{ marginTop: 6 }}>{films[f.id].s === 'seen' ? '봤어요' : '보고 싶어요'}</Pill> : null}
                  {f.why ? <T size={13.5} color="ink2" numberOfLines={2} style={{ marginTop: 6, lineHeight: 20 }}>{f.why}</T> : null}
                </View>
              </View>
            </Card>
          ))}
        </View>
        {rest.length > 0 ? <View style={{ padding: 16, paddingBottom: 0 }}>
          {!more ? <Btn full kind="ghost" onPress={() => setMore(true)}>더 보기 · {rest.length}편</Btn> : <HScroll pad={0} gap={10}>{rest.map(f => <Pressable key={f.id} onPress={() => nav.push('Film', { f })}><LetterPoster f={f} w={100} h={146} /></Pressable>)}</HScroll>}
        </View> : null}
      </>}
      <T size={12} color="ink3" style={{ padding: 20, paddingBottom: 60 }}>포스터 제공 · TMDB. This product uses the TMDB API but is not endorsed or certified by TMDB.</T>
    </Page>
  );
}

function FilmPage({ f }) {
  const { toast, dark } = useApp();
  const t = useT();
  const [films, setFilms] = useKV('films', {});
  const cur = films[f.id] || {};
  const [note, setNote] = useState(cur.note || '');
  const set = p => setFilms({ ...films, [f.id]: { ...cur, ...p } });
  const d = useTmdbDetails(f);
  return (
    <Page transparent>
      <Photo src={f.img} h={300} r={0} style={{ backgroundColor: `hsl(${f.hue}, 35%, 24%)` }}>
        <View style={{ ...{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }, backgroundColor: 'rgba(0,0,0,0.3)' }} />
        <View style={{ position: 'absolute', left: 20, bottom: -40 }}><LetterPoster f={f} w={100} h={146} /></View>
        <View style={{ position: 'absolute', left: 136, right: 20, bottom: 14 }}>
          <T size={12} color="rgba(255,255,255,0.75)">{f.kind} · {f.y}</T>
          <T head size={23} color="#fff" style={{ marginTop: 2 }}>{f.t}</T>
        </View>
      </Photo>
      <T size={13} color="ink3" style={{ paddingTop: 14, paddingLeft: 136 }}>{(d.info && d.info.director) || f.by} 감독{d.info && d.info.runtime ? ` · ${d.info.runtime}분` : ''}</T>
      <View style={{ padding: 20, paddingTop: 30, paddingBottom: 60 }}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Btn small kind={cur.s === 'want' ? 'primary' : 'secondary'} icon="Bookmark" onPress={() => set({ s: cur.s === 'want' ? undefined : 'want' })} style={{ flex: 1 }}>보고 싶어요</Btn>
          <Btn small kind={cur.s === 'seen' ? 'primary' : 'secondary'} icon="Eye" onPress={() => set({ s: cur.s === 'seen' ? undefined : 'seen' })} style={{ flex: 1 }}>봤어요</Btn>
        </View>
        {[['관계 유형', f.rel], ['왜 이 작품일까', f.why], ['줄거리', f.plot]].filter(x => x[1]).map(([k, v]) => (
          <View key={k} style={{ marginTop: 24 }}><Label>{k}</Label><T head={k === '관계 유형'} size={k === '관계 유형' ? 18 : 15.5} weight={k === '관계 유형' ? 600 : 400} style={{ marginTop: 6, lineHeight: 27 }}>{v}</T></View>
        ))}
        {d.enabled ? <WhereToWatch f={f} d={d} /> : null}
        {f.spots.length > 0 ? <>
          <View style={{ marginTop: 26 }}><Label>찾아갈 곳</Label></View>
          <View style={{ marginTop: 10, borderRadius: t.r, overflow: 'hidden', borderWidth: 1, borderColor: t.cardBorder }}>
            <CMap center={f.spots[0].ll} zoom={13} height={150} interactive={false} markers={f.spots.map((s, i) => ({ ll: s.ll, kind: 'num', n: i + 1 }))} fitTo={f.spots.length > 1 ? f.spots.map(s => s.ll) : [f.spots[0].ll]} />
          </View>
          {f.spots.map((s, i) => <ListRow key={s.n} icon="MapPin" title={`${i + 1}. ${s.n}`} sub={s.s} last={i === f.spots.length - 1} />)}
        </> : null}
        {cur.s === 'seen' ? <View style={{ marginTop: 22 }}>
          <Label>감상</Label>
          <View style={{ marginTop: 8, gap: 8 }}>
            <Field hand multiline value={note} onChangeText={setNote} placeholder="본 뒤의 감상을 길게 적어도 좋아요" style={{ height: 130, paddingTop: 13, textAlignVertical: 'top' }} />
            <Btn small onPress={() => { set({ note }); toast('감상을 남겼어요'); }} style={{ height: 48 }}>남기기</Btn>
          </View>
        </View> : null}
      </View>
    </Page>
  );
}

// ── 2. 예술가의 발자취 ─────────────────────────────────
const autoVisited = autoVisitedFootsteps;
function FootstepsPage() {
  const t = useT();
  const { toast } = useApp();
  const [who, setWho] = useState('klimt');
  const [manual, setManual] = useKV('foot', {});
  useStoreVersion();
  const auto = useMemo(autoVisited, [JSON.stringify(manual)]);
  const visited = n => (n in manual ? manual[n] : !!auto[n]);
  const a = FOOTSTEPS[who];
  const count = a.places.filter(p => visited(p.n)).length;
  const cardRef = useRef(null);
  return (
    <Page title="예술가의 발자취" right={<Pressable onPress={async () => { try { await saveViewAsImage(cardRef, `carnet-${who}.png`); toast('이미지로 저장했어요'); } catch (e) { toast('저장하지 못했어요'); } }} style={{ padding: 8 }}><Icon name="Download" size={20} /></Pressable>}>
      <View style={{ paddingHorizontal: 16, paddingTop: 4 }}><Seg scroll options={Object.entries(FOOTSTEPS).map(([k, v]) => ({ v: k, l: v.n.split(' ').pop() }))} value={who} onChange={setWho} /></View>
      <View ref={cardRef} collapsable={false} style={{ backgroundColor: t.bg }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 20, paddingTop: 20 }}>
          <Avatar src={a.face} mono={a.mono} size={56} ring={t.bg} />
          <View style={{ flex: 1 }}><H size={22}>{a.n}</H><T size={13} color="ink3" style={{ marginTop: 2 }}>{a.life}</T></View>
          <View style={{ alignItems: 'flex-end' }}><T head size={24} weight={700} color="accent">{count}<T size={14} color="ink3"> / {a.places.length}</T></T><T size={11.5} color="ink3">가 본 곳</T></View>
        </View>
        <View style={{ margin: 16, marginBottom: 0, borderRadius: t.r, overflow: 'hidden', borderWidth: 1, borderColor: t.cardBorder }}>
          <CMap key={who + count} center={a.places[0].ll} zoom={13} height={210} interactive={false} line={a.places.map(p => p.ll)} fitTo={a.places.map(p => p.ll)} markers={a.places.map((p, i) => ({ ll: p.ll, kind: 'num', n: i + 1, dim: !visited(p.n) }))} />
        </View>
        <SectionHead title="생애순으로" />
        <View style={{ paddingHorizontal: 20, paddingBottom: 30 }}>
          {a.places.map((p, i) => (
            <View key={p.n} style={{ flexDirection: 'row', gap: 14 }}>
              <T size={13} weight={600} color="ink3" style={{ width: 44, textAlign: 'right', paddingTop: 14 }}>{p.y}</T>
              <View style={{ width: 2, backgroundColor: t.line }}><View style={{ position: 'absolute', left: -5, top: 18, width: 12, height: 12, borderRadius: 6, backgroundColor: visited(p.n) ? t.accent : t.bg, borderWidth: 2, borderColor: t.accent }} /></View>
              <View style={{ flex: 1, paddingVertical: 12, borderBottomWidth: i < a.places.length - 1 ? 1 : 0, borderBottomColor: t.line, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={{ flex: 1 }}><T size={15.5} weight={500}>{p.n}</T><T size={13} color="ink3" style={{ marginTop: 2 }}>{p.s}{auto[p.n] && !(p.n in manual) ? ' · 내 동선에서 찾았어요' : ''}</T></View>
                <Pressable onPress={() => setManual({ ...manual, [p.n]: !visited(p.n) })} style={{ width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: visited(p.n) ? t.accent : 'transparent', borderWidth: visited(p.n) ? 0 : 1.5, borderColor: t.line }}><Icon name="Check" size={16} stroke={2.5} color={visited(p.n) ? 'accentInk' : 'ink3'} /></Pressable>
              </View>
            </View>
          ))}
        </View>
      </View>
    </Page>
  );
}

// 관계 표시 선: 실선 = 실제 만남, 이중선 = 공동 작업, 파선 = 같은 행사, 점선 = 교류 기록 없음
function RelLine({ kind, w = 20, color }) {
  if (kind === 'double') {
    return <View style={{ width: w, gap: 2.5 }}><View style={{ height: 1.5, backgroundColor: color }} /><View style={{ height: 1.5, backgroundColor: color }} /></View>;
  }
  if (kind === 'solid') return <View style={{ width: w, height: 3, backgroundColor: color }} />;
  return <View style={{ width: w, borderTopWidth: 2.5, borderStyle: kind, borderColor: color }} />;
}

// ── 3. 예술가들의 교차점 ───────────────────────────────
function CrossingsPage() {
  const t = useT();
  const [place, setPlace] = useState('제체시온');
  const [sel, setSel] = useState(0);
  const [w, setW] = useState(0);
  const c = CROSSINGS[place], span = c.to - c.from, link = c.links[sel] || c.links[0];
  const LBL = 64;
  return (
    <Page title="예술가들의 교차점">
      <HScroll gap={8}>{Object.keys(CROSSINGS).map(p => <Chip key={p} active={p === place} onPress={() => { setPlace(p); setSel(0); }}>{p}</Chip>)}</HScroll>
      <Photo src={c.img} h={140} r={t.r} style={{ marginHorizontal: 16, marginTop: 16, width: undefined }}>
        <Scrim start={0.3} max={0.6} />
        <View style={{ position: 'absolute', left: 16, bottom: 12 }}><T size={12} color="rgba(255,255,255,0.8)">{c.from} – {c.to}</T><T head size={22} color="#fff">{place}</T></View>
      </Photo>
      <View style={{ paddingHorizontal: 16, paddingTop: 20 }}>
        <Card pad={14}>
          <View onLayout={e => setW(e.nativeEvent.layout.width)}>
            {c.links.map((l, i) => <Pressable key={i} onPress={() => setSel(i)} style={{ position: 'absolute', top: 0, bottom: 18, left: LBL + (w - LBL) * ((l.y - c.from) / span) - 1, width: 2, backgroundColor: i === sel ? t.accent : t.line, zIndex: 1 }} />)}
            {c.people.map(p => {
              const on = link.who.includes(p.n), a = Math.max(p.a, c.from), b = Math.min(p.b, c.to);
              return <View key={p.n} style={{ flexDirection: 'row', alignItems: 'center', height: 26 }}>
                <T size={12.5} weight={on ? 700 : 400} color={on ? 'ink' : 'ink3'} style={{ width: LBL }}>{p.n}</T>
                <View style={{ flex: 1, height: 8 }}><View style={{ position: 'absolute', top: 0, bottom: 0, left: `${(a - c.from) / span * 100}%`, width: `${(b - a) / span * 100}%`, borderRadius: 4, backgroundColor: on ? t.accent : t.sunk }} /></View>
              </View>;
            })}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingLeft: LBL, marginTop: 6 }}>{[c.from, Math.round(c.from + span / 2), c.to].map(y => <T key={y} size={10.5} color="ink3">{y}</T>)}</View>
          </View>
        </Card>
      </View>
      <View style={{ paddingHorizontal: 16, paddingTop: 10, gap: 8 }}>
        {c.links.map((l, i) => { const on = i === sel; return (
          <Card key={i} pad={14} onPress={() => setSel(i)} style={on ? { borderColor: t.accent, borderWidth: 1.5 } : null}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <T size={13} weight={700} color="accent">{l.y}</T><T size={15.5} weight={600} style={{ flex: 1 }}>{l.t}</T>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><RelLine kind={REL[l.r].style} w={20} color={t.ink2} /><T size={11.5} color="ink2">{REL[l.r].l}</T></View>
            </View>
            <T size={13} color="ink3" style={{ marginTop: 4 }}>{l.who.join(' · ')}</T>
            {on ? <T size={14.5} style={{ lineHeight: 24, marginTop: 8 }}>{l.s}</T> : null}
          </Card>); })}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16, padding: 20, paddingBottom: 60 }}>
        {Object.values(REL).map(r => <View key={r.l} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><RelLine kind={r.style} w={20} color={t.ink3} /><T size={12} color="ink3">{r.l}</T></View>)}
      </View>
    </Page>
  );
}

// ── 4. 나만의 여행 사전 ────────────────────────────────
function DictPage() {
  const { trip, toast } = useApp();
  const t = useT();
  const [dict, setDict] = useKV('dictx:' + trip.id, []);
  const [tab, setTab] = useState('learned');
  const [add, setAdd] = useState(false);
  const [f, setF] = useState({ o: '', ko: '', lang: '독일어' });
  const used = dict.filter(d => d.used);
  const list = tab === 'learned' ? used : dict;
  const speak = d => { const L = PHRASE_LANGS.find(l => l.name === d.lang) || PHRASE_LANGS[0]; try { Speech.stop(); Speech.speak(d.o, { language: L.tts, rate: 0.9 }); } catch (e) {} };
  const today = todayYmd();
  return (
    <Page title="나만의 여행 사전" right={<Pressable onPress={() => { setF({ o: '', ko: '', lang: PHRASE_LANGS[0].name }); setAdd(true); }} hitSlop={8} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 6, paddingHorizontal: 11, borderRadius: 999, backgroundColor: t.accent }}><Icon name="Plus" size={15} color="accentInk" /><T size={13.5} weight={600} color="accentInk">담기</T></Pressable>}>
      <PageHead title={`여행에서 ${used.length}마디를 직접 말해 봤어요`} />
      <View style={{ paddingHorizontal: 16, paddingTop: 18 }}><Seg options={[{ v: 'learned', l: '배운 것들' }, { v: 'all', l: '담아 둔 말 전체' }]} value={tab} onChange={setTab} /></View>
      <View style={{ padding: 16, paddingBottom: 60, gap: 8 }}>
        {list.length === 0 ? <Empty icon="BookA" text={tab === 'learned' ? '여행 표현에서 ‘써봤어요’를 누르면 여기에 쌓여요' : '아직 담아 둔 말이 없어요'} /> : null}
        {list.map(d => (
          <Card key={d.id} pad={14}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}><T size={17} weight={600}>{d.o}</T>{d.used && d.at === today ? <Pill>오늘 처음</Pill> : null}</View>
                <T size={13.5} color="ink2" style={{ marginTop: 3 }}>{d.ko}</T>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6 }}><T size={12} color="ink3">{d.lang}</T>{d.used ? <><T size={12} color="ink3">·</T><Icon name="MapPin" size={11} color="ink3" /><T size={12} color="ink3">{d.used}</T></> : <T size={12} color="ink3">· 아직 안 써 봤어요</T>}</View>
              </View>
              <Pressable onPress={() => speak(d)} style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(128,128,128,0.15)', alignItems: 'center', justifyContent: 'center' }}><Icon name="Volume2" size={17} /></Pressable>
            </View>
            <View style={{ flexDirection: 'row', gap: 14, marginTop: 10 }}>
              {!d.used
                ? <Pressable onPress={() => setDict(dict.map(x => x.id === d.id ? { ...x, used: `${fmtMDdot(today)} · ${trip.cities[0] || ''}`, at: today, saved: true } : x))}><T size={12.5} color="accent" weight={600}>써봤어요</T></Pressable>
                : d.saved === false ? null   // 직접 말해 본 것으로만 담긴 말은 ‘취소’가 곧 ‘지우기’라 지우기 하나만 둬요
                : <Pressable onPress={() => { setDict(dict.map(x => x.id === d.id ? { ...x, used: undefined, at: undefined, saved: true } : x)); toast('‘써봤어요’를 취소했어요'); }}><T size={12.5} color="ink2" weight={600}>써봤어요 취소</T></Pressable>}
              <Pressable onPress={() => confirmAsk('지울까요?', d.o, '지우기', () => setDict(dict.filter(x => x.id !== d.id)))}><T size={12.5} color="ink3">지우기</T></Pressable>
            </View>
          </Card>
        ))}
      </View>
      <Sheet open={add} onClose={() => setAdd(false)} title="말 담기">
        <View style={{ paddingHorizontal: 20, gap: 10 }}>
          <Field value={f.o} onChangeText={v => setF({ ...f, o: v })} placeholder="그 나라 말로" />
          <Field value={f.ko} onChangeText={v => setF({ ...f, ko: v })} placeholder="뜻" />
          <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>{PHRASE_LANGS.map(l => <Chip key={l.id} active={f.lang === l.name} onPress={() => setF({ ...f, lang: l.name })} style={{ height: 30 }}>{l.name}</Chip>)}</View>
          <Btn onPress={() => { if (!f.o.trim()) return; setDict([{ id: uid('d'), o: f.o.trim(), ko: f.ko.trim(), lang: f.lang }, ...dict]); setAdd(false); toast('사전에 담았어요'); }}>담기</Btn>
        </View>
      </Sheet>
    </Page>
  );
}

// ── 5. 질문 ───────────────────────────────────────────
const Q_STATES = [{ k: 0, l: '궁금해요', ic: 'CircleHelp' }, { k: 1, l: '알아보는 중', ic: 'Search' }, { k: 2, l: '답을 찾았어요', ic: 'CircleCheck' }];
function QuestionsPage() {
  const { trip, toast } = useApp();
  const t = useT();
  const [qs, setQs] = useKV('questions:' + trip.id, []);
  const [filter, setFilter] = useState(-1);
  const [draft, setDraft] = useState('');
  const [ans, setAns] = useState(null);
  const shown = qs.filter(q => filter < 0 || q.s === filter);
  const setS = (id, p) => setQs(qs.map(q => q.id === id ? { ...q, ...p } : q));
  const addQ = () => { if (!draft.trim()) return; setQs([{ id: uid('q'), q: draft.trim(), at: `${trip.title} · ${fmtMDdot(todayYmd())}`, s: 0 }, ...qs]); setDraft(''); toast('질문을 남겼어요'); };
  return (
    <Page title="여행에 남겨 놓은 질문">
      <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingTop: 4 }}>
        {Q_STATES.map(s => { const n = qs.filter(q => q.s === s.k).length, on = filter === s.k; return (
          <Pressable key={s.k} onPress={() => setFilter(on ? -1 : s.k)} style={{ flex: 1, padding: 12, borderRadius: t.r, backgroundColor: on ? t.ink : t.surface, borderWidth: on ? 0 : 1, borderColor: t.cardBorder }}>
            <Icon name={s.ic} size={18} color={on ? t.bg : 'ink'} /><T head size={22} weight={700} color={on ? t.bg : 'ink'} style={{ marginTop: 6 }}>{n}</T><T size={12} color={on ? t.bg : 'ink3'}>{s.l}</T>
          </Pressable>); })}
      </View>
      <View style={{ flexDirection: 'row', gap: 8, padding: 16, paddingBottom: 0 }}>
        <Field value={draft} onChangeText={setDraft} placeholder="걷다가 궁금해진 것" style={{ flex: 1, height: 46 }} onSubmitEditing={addQ} />
        <Btn small icon="Plus" onPress={addQ} style={{ width: 46, height: 46, paddingHorizontal: 0 }} />
      </View>
      <View style={{ padding: 16, paddingBottom: 60, gap: 8 }}>
        {shown.length === 0 ? <Empty icon="MessageCircleQuestion" text="남겨 둔 질문이 없어요" /> : null}
        {shown.map(q => (
          <Card key={q.id} pad={14}>
            <T size={15.5} weight={500} style={{ lineHeight: 23 }}>{q.q}</T>
            <T size={12} color="ink3" style={{ marginTop: 4 }}>{q.at}</T>
            {q.a ? <Pressable onPress={() => setAns(q)} style={{ marginTop: 10, padding: 10, backgroundColor: t.accentSoft, borderRadius: t.rSm }}><Hand size={15}>{q.a}</Hand></Pressable> : null}
            <View style={{ flexDirection: 'row', gap: 4, marginTop: 12 }}>
              {Q_STATES.map(s => <Pressable key={s.k} onPress={() => { setS(q.id, { s: s.k }); if (s.k === 2 && !q.a) setAns(q); }} style={{ flex: 1, height: 30, borderRadius: t.btnR, alignItems: 'center', justifyContent: 'center', backgroundColor: q.s === s.k ? t.accent : t.sunk }}><T size={12} weight={600} color={q.s === s.k ? 'accentInk' : 'ink3'}>{s.l}</T></Pressable>)}
            </View>
            <Pressable onPress={() => confirmAsk('지울까요?', q.q, '지우기', () => setQs(qs.filter(x => x.id !== q.id)))} style={{ marginTop: 10 }}><T size={12} color="ink3">지우기</T></Pressable>
          </Card>
        ))}
      </View>
      <TextSheet open={!!ans} title="찾은 답" value={ans && ans.a || ''} placeholder="알아낸 것을 적어 두세요" multiline hand onClose={() => setAns(null)} onSave={v => setS(ans.id, { a: v || undefined })} />
    </Page>
  );
}

// ── 6. 작은 용기 ──────────────────────────────────────
function CouragePage() {
  const { trip, toast } = useApp();
  const [items, setItems] = useKV('courage:' + trip.id, []);
  const [add, setAdd] = useState(false);
  const sorted = [...items].sort((a, b) => (b.ts || 0) - (a.ts || 0));
  return (
    <Page title="작은 용기">
      <PageHead kicker="#작은용기" title="내가 해낸 것들" sub="메모에 #작은용기 를 붙이면 여기에 모여요." />
      <View style={{ padding: 16, paddingTop: 20, paddingBottom: 60, gap: 10 }}>
        {sorted.length === 0 ? <Empty icon="Flame" text="아직 담긴 용기가 없어요" /> : null}
        {sorted.map((it, i) => (
          <Card key={it.id} pad={0}>
            <View style={{ flexDirection: 'row' }}>
              <T head size={20} weight={700} color="accent" style={{ width: 52, textAlign: 'center', paddingTop: 16 }}>{String(sorted.length - i).padStart(2, '0')}</T>
              <View style={{ flex: 1, padding: 14, paddingLeft: 0 }}>
                <Hand size={17}>{it.t}</Hand>
                <T size={12} color="ink3" style={{ marginTop: 6 }}>{it.at}</T>
                {it.quote ? <T size={14} weight={600} style={{ marginTop: 8 }}>“{it.quote}”</T> : null}
                <Pressable onPress={() => confirmAsk('지울까요?', it.t, '지우기', () => setItems(items.filter(x => x.id !== it.id)))} style={{ marginTop: 6 }}><T size={12} color="ink3">지우기</T></Pressable>
              </View>
              {it.img ? <Photo src={it.img} w={84} h={undefined} r={0} style={{ alignSelf: 'stretch' }} /> : null}
            </View>
          </Card>
        ))}
        <Btn full kind="ghost" icon="Plus" onPress={() => setAdd(true)}>용기 하나 남기기</Btn>
      </View>
      <TextSheet open={add} title="작은 용기" placeholder="오늘 내가 해낸 것" multiline hand onClose={() => setAdd(false)}
        onSave={v => { if (v) { setItems([{ id: uid('c'), t: v, at: `${trip.title} · ${fmtMDdot(todayYmd())} ${hhmm(new Date())}`, ts: Date.now() }, ...items]); toast('용기를 담았어요'); } }} />
    </Page>
  );
}

// ── 7. 미래 보관함 ────────────────────────────────────
function validYmd(s) { return /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(new Date(s).getTime()); }
function FuturePage() {
  const { trip, toast } = useApp();
  const t = useT();
  const [box, setBox] = useKV('future:' + trip.id, []);
  const photos = getKV('photos:' + trip.id, []);
  const [compose, setCompose] = useState(false);
  const [kind, setKind] = useState('미래 엽서');
  const [when, setWhen] = useState('1년 뒤');
  const [custom, setCustom] = useState('');
  const [txt, setTxt] = useState('');
  const [to, setTo] = useState('');
  const [picked, setPicked] = useState([]);
  const today = todayYmd();
  const openDate = () => {
    if (when === '1년 뒤') return addDays(today, 365);
    if (when === '다음 여행 첫날') { const nx = getKV('trips', []).filter(x => x.start > today).sort((a, b) => (a.start < b.start ? -1 : 1))[0]; return nx ? nx.start : null; }
    return validYmd(custom) ? custom : null;
  };
  const save = () => {
    const od = openDate();
    if (!od) return toast(when === '다음 여행 첫날' ? '예정된 다음 여행이 없어요. 직접 날짜를 골라 주세요' : '열 날을 YYYY-MM-DD 로 적어 주세요');
    if (od <= today) return toast('열 날은 오늘보다 뒤여야 해요');
    if (!txt.trim() && !picked.length) return toast('엽서에 쓸 말이나 사진을 넣어 주세요');
    setBox([{ id: uid('f'), kind, to: to.trim() || (kind === '타임캡슐' ? `사진 ${picked.length}장 · 글 ${txt.trim() ? 1 : 0}` : '미래의 나에게'), open: od, msg: txt.trim(), img: picked[0] || null, imgs: picked, made: today }, ...box]);
    setCompose(false); setTxt(''); setTo(''); setPicked([]); toast(`${fmtDot(od)} 에 열리도록 보관했어요`);
  };
  return (
    <Page title="미래 보관함">
      <PageHead title="열 날까지 아무도 볼 수 없어요" sub="나도 포함해서요. 여는 날, 앱을 열면 알려 드려요." />
      <View style={{ padding: 16, paddingTop: 20, gap: 10 }}>
        {box.length === 0 ? <Empty icon="Mail" text="아직 봉인한 엽서가 없어요" /> : null}
        {[...box].sort((a, b) => (a.open < b.open ? -1 : 1)).map(b => {
          const left = diffDays(today, b.open), opened = left <= 0;
          return opened ? (
            <Card key={b.id} pad={0}>
              {b.img ? <Photo src={b.img} zoom={[b.img, ...(b.imgs || []).slice(1)]} h={130} r={0} /> : null}
              <View style={{ padding: 16 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Pill>열렸어요 · {fmtDot(b.open)}</Pill><T size={12} color="ink3">{b.to}</T></View>
                {b.msg ? <Hand size={17} style={{ marginTop: 10 }}>{b.msg}</Hand> : null}
                {b.imgs && b.imgs.length > 1 ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 10 }}>{b.imgs.slice(1).map((s, i) => <Photo key={s} src={s} zoom={[b.img, ...b.imgs.slice(1)]} zoomIndex={i + 1} w={64} h={64} />)}</View> : null}
                <Pressable onPress={() => confirmAsk('지울까요?', b.to, '지우기', () => setBox(box.filter(x => x.id !== b.id)))} style={{ marginTop: 10 }}><T size={12} color="ink3">지우기</T></Pressable>
              </View>
            </Card>
          ) : (
            <Card key={b.id} pad={16}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                <View style={{ width: 54, height: 54, borderRadius: t.rSm, backgroundColor: t.accentSoft, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
                  {b.img ? <Photo src={b.img} w={54} h={54} r={0} style={{ opacity: 0.35 }} /> : null}<Icon name="Lock" size={20} color="accent" style={{ position: 'absolute' }} />
                </View>
                <View style={{ flex: 1 }}><T size={12} color="ink3">{b.kind}</T><T size={15.5} weight={600} style={{ marginTop: 2 }}>{b.to}</T><T size={12.5} color="ink2" style={{ marginTop: 2 }}>{fmtDot(b.open)}에 열려요</T></View>
                <View style={{ alignItems: 'flex-end' }}><T head size={22} weight={700}>{left}</T><T size={11} color="ink3">일 남음</T></View>
              </View>
            </Card>
          );
        })}
      </View>
      <View style={{ flexDirection: 'row', gap: 8, padding: 16, paddingBottom: 60 }}>
        <Btn icon="Mail" style={{ flex: 1 }} onPress={() => { setKind('미래 엽서'); setCompose(true); }}>미래 엽서 쓰기</Btn>
        <Btn kind="secondary" icon="Package" style={{ flex: 1 }} onPress={() => { setKind('타임캡슐'); setCompose(true); }}>타임캡슐</Btn>
      </View>
      <Sheet open={compose} onClose={() => setCompose(false)} title={kind}>
        <View style={{ paddingHorizontal: 20 }}>
          <View style={{ backgroundColor: '#FBF6EA', borderRadius: 4, padding: 16 }}>
            <Field hand value={txt} onChangeText={setTxt} placeholder="미래의 나에게" multiline style={{ height: undefined, minHeight: 110, textAlignVertical: 'top', backgroundColor: 'transparent', borderWidth: 0, color: '#2b2620' }} />
          </View>
          <Field value={to} onChangeText={setTo} placeholder="받는 사람 (선택) 예: 서른 살 생일의 나에게" style={{ marginTop: 10 }} />
          {photos.length > 0 ? <><Label style={{ marginTop: 16, marginBottom: 8 }}>사진 넣기 {picked.length ? `(${picked.length})` : ''}</Label>
            <HScroll pad={0} gap={6}>{photos.slice(0, 30).map(p => <Pressable key={p.id} onPress={() => setPicked(a => a.includes(p.src) ? a.filter(x => x !== p.src) : (kind === '타임캡슐' ? [...a, p.src] : [p.src]))}><Photo src={p.src} w={64} h={64} style={picked.includes(p.src) ? { borderWidth: 3, borderColor: t.accent } : null} /></Pressable>)}</HScroll></> : null}
          <Label style={{ margin: '18px 0 8px' }}>여는 날</Label>
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>{['1년 뒤', '다음 여행 첫날', '직접'].map(w => <Chip key={w} active={when === w} onPress={() => setWhen(w)}>{w}</Chip>)}</View>
          {when === '직접' ? <Field value={custom} onChangeText={setCustom} placeholder="YYYY-MM-DD" style={{ marginTop: 10 }} maxLength={10} /> : <T size={12.5} color="ink3" style={{ marginTop: 8 }}>{openDate() ? `${fmtDot(openDate())} 에 열려요` : '예정된 다음 여행이 없어요'}</T>}
          <View style={{ marginTop: 20 }}><Btn full icon="Lock" onPress={save}>봉인하기</Btn></View>
        </View>
      </Sheet>
    </Page>
  );
}

// ── 8. 유물함 ─────────────────────────────────────────
function RelicArt({ r, h = 120 }) {
  const base = { height: h, borderRadius: 3, overflow: 'hidden', shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 4, shadowOffset: { width: 0, height: 2 } };
  const mono = Platform.OS === 'web' ? 'ui-monospace, monospace' : (Platform.OS === 'ios' ? 'Courier' : 'monospace');
  if (r.src) return <View style={[base, { backgroundColor: '#fff' }]}><Photo src={r.src} w="100%" h={h} r={0} style={filterStyle(r.c || 100, r.b || 100)} /></View>;
  const p = { padding: 10 };
  if (r.render === 'opera') return <View style={[base, p, { backgroundColor: '#F4E7C8' }]}><T size={8} color="#5a3a1a" style={{ letterSpacing: 1.5 }}>WIENER STAATSOPER</T><T head size={15} weight={700} color="#5a3a1a" style={{ marginTop: 6 }}>Don Giovanni</T><T size={9} color="#5a3a1a" style={{ marginTop: 4 }}>Stehplatz · Parterre</T></View>;
  if (r.render === 'belv') return <View style={[base, p, { backgroundColor: '#1d1d1b' }]}><T size={9} color="#d9b45a" style={{ letterSpacing: 2 }}>BELVEDERE</T><T size={22} weight={700} color="#d9b45a" style={{ marginTop: 10 }}>Oberes</T></View>;
  if (r.render === 'receipt') return <View style={[base, { backgroundColor: '#FAFAF5', padding: 12 }]}><T size={8.5} weight={700} color="#333" style={{ textAlign: 'center', fontFamily: mono }}>CAFÉ CENTRAL</T><T size={8.5} color="#333" style={{ fontFamily: mono, marginTop: 4 }}>Melange ........ 5,90</T><T size={8.5} color="#333" style={{ fontFamily: mono }}>Apfelstrudel ... 7,20</T><T size={8.5} color="#333" style={{ fontFamily: mono, marginTop: 4 }}>SUMME ......... 13,10</T></View>;
  if (r.render === 'rail') return <View style={[base, p, { backgroundColor: '#fff', borderTopWidth: 8, borderTopColor: '#c8102e' }]}><T size={9} color="#333">ÖBB Railjet</T><T size={13} weight={700} color="#222" style={{ marginTop: 6 }}>Salzburg Hbf → Wien Hbf</T></View>;
  return <View style={[base, p, { backgroundColor: '#E3002B' }]}><T size={9} weight={700} color="#fff">WIENER LINIEN</T><T size={26} weight={800} color="#fff" style={{ marginTop: 8 }}>24h</T></View>;
}
const RELIC_KINDS = ['티켓', '영수증', '교통', '엽서', '기타'];
function RelicsPage() {
  const { trip } = useApp();
  const [relics, setRelics] = useKV('relics:' + trip.id, []);
  const [k, setK] = useState('전체');
  const list = relics.filter(r => k === '전체' || r.k === k);
  return (
    <Page title="여행 유물함" right={<Pressable onPress={() => nav.push('RelicScan')} style={{ padding: 8 }}><Icon name="ScanLine" size={22} color="accent" /></Pressable>}>
      <PageHead title="종이로 남은 것들" sub="사진과는 따로 보관해요. 티켓, 영수증, 엽서를 스캔해 두세요." />
      <View style={{ marginTop: 16 }}><HScroll gap={8}>{['전체', ...RELIC_KINDS].map(x => <Chip key={x} active={x === k} onPress={() => setK(x)}>{x}</Chip>)}</HScroll></View>
      {list.length === 0 ? <Empty icon="Ticket" text="아직 유물이 없어요" /> : null}
      <Grid cols={2} gap={12} rowGap={18} style={{ padding: 16, paddingTop: 18 }}>
        {list.map((r, i) => (
          <Pressable key={r.id} onLongPress={() => confirmAsk('지울까요?', r.t, '지우기', () => setRelics(relics.filter(x => x.id !== r.id)))} style={{ transform: [{ rotate: `${[-1.5, 1, 0.5, -1, 1.5, -0.5, 1][i % 7]}deg` }] }}>
            <RelicArt r={r} h={r.src ? 150 : 120} />
            <T size={13} weight={500} style={{ marginTop: 8 }}>{r.t}</T><T size={11.5} color="ink3">{r.k} · {r.d}</T>
          </Pressable>
        ))}
      </Grid>
      {list.length ? <T size={11.5} color="ink3" style={{ textAlign: 'center' }}>길게 누르면 지울 수 있어요</T> : null}
      <View style={{ padding: 16, paddingTop: 24, paddingBottom: 60 }}><Btn full icon="ScanLine" onPress={() => nav.push('RelicScan')}>새 유물 스캔</Btn></View>
    </Page>
  );
}

function RelicScanPage() {
  const { trip, toast } = useApp();
  const t = useT();
  const [relics, setRelics] = useKV('relics:' + trip.id, []);
  const [img, setImg] = useState(null);       // { uri, w }
  const [c, setC] = useState(120), [b, setB] = useState(105);
  const [kind, setKind] = useState('티켓');
  const [title, setTitle] = useState('');
  const get = async cam => { try { const p = cam ? await takePhoto() : (await pickPhotos({ multiple: false }))[0]; if (p) setImg(p); } catch (e) { toast('사진을 가져오지 못했어요'); } };
  const save = async () => {
    if (!img) return;
    const src = await storePhotoFromAsset(img.uri, img.w);
    setRelics([{ id: uid('r'), k: kind, t: title.trim() || `${kind} ${relics.length + 1}`, d: fmtMDdot(todayYmd()), src, c, b }, ...relics]);
    toast('유물함에 넣었어요'); nav.pop();
  };
  return (
    <Page title="유물 스캔">
      <View style={{ marginHorizontal: 16, marginTop: 4, height: 300, borderRadius: t.r, backgroundColor: '#4a4540', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
        {img ? <Photo src={img.uri} w={220} h={270} r={3} fit="contain" style={[{ backgroundColor: 'transparent' }, filterStyle(c, b)]} /> : <View style={{ alignItems: 'center', gap: 12 }}><Icon name="ScanLine" size={34} color="#fff" /><T size={13} color="rgba(255,255,255,0.8)">티켓 · 영수증 · 엽서를 평평하게 놓고 찍어요</T></View>}
      </View>
      <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingTop: 12 }}>
        <Btn small kind="secondary" icon="Camera" style={{ flex: 1 }} onPress={() => get(true)}>찍기</Btn>
        <Btn small kind="secondary" icon="Images" style={{ flex: 1 }} onPress={() => get(false)}>앨범에서</Btn>
      </View>
      <View style={{ paddingHorizontal: 20, paddingTop: 18 }}>
        {[['대비', c, setC, 80, 200], ['밝기', b, setB, 70, 150]].map(([l, v, set, mn, mx]) => (
          <View key={l} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <T size={13} color="ink2" style={{ width: 32 }}>{l}</T><Slider value={v} onChange={x => set(Math.round(x))} min={mn} max={mx} style={{ flex: 1 }} /><T size={12} color="ink3" style={{ width: 34, textAlign: 'right' }}>{v}</T>
          </View>
        ))}
        <Label style={{ marginTop: 10, marginBottom: 8 }}>종류</Label>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>{RELIC_KINDS.map(x => <Chip key={x} active={x === kind} onPress={() => setKind(x)}>{x}</Chip>)}</View>
        <Field value={title} onChangeText={setTitle} placeholder="이름 (예: 빈 국립오페라 입석)" style={{ marginTop: 14 }} />
        <T size={12} color="ink3" style={{ marginTop: 10 }}>종이 자동 오려내기는 아직 지원하지 않아요.</T>
      </View>
      <View style={{ flexDirection: 'row', gap: 8, padding: 16, paddingTop: 22, paddingBottom: 60 }}>
        <Btn kind="secondary" icon="RotateCcw" onPress={() => { setC(100); setB(100); }} style={{ flex: 1 }}>원본</Btn>
        <Btn icon="Check" disabled={!img} style={{ flex: 1.6 }} onPress={save}>유물함에 넣기</Btn>
      </View>
    </Page>
  );
}

// ── 9. 처음의 수집 ────────────────────────────────────
const FIRSTS_DEFAULT = [['TrainFront', '처음 탄 야간 열차'], ['Music', '처음 본 오페라'], ['Coffee', '처음 마신 커피'], ['MessageCircle', '처음 써 본 현지어'], ['Snowflake', '올해 첫눈'], ['Frame', '처음 본 원화'], ['TramFront', '처음 탄 트램'], ['Croissant', '처음 먹어 본 음식'], ['Mountain', '처음 본 산']];
function FirstsPage() {
  const { trip, toast } = useApp();
  const t = useT();
  const [list, setList] = useKV('firsts:' + trip.id, null);
  useEffect(() => { if (list === null) setList(FIRSTS_DEFAULT.map(([ic, tt], i) => ({ id: 'f' + i, ic, t: tt, d: '', done: false }))); }, [list]);
  const items = list || [];
  const [ed, setEd] = useState(null);
  const [add, setAdd] = useState(false);
  const done = items.filter(f => f.done).length;
  return (
    <Page title="처음의 수집">
      <PageHead title={`이번 여행의 처음 ${done}가지`} sub="눌러서 ‘처음 해 봤어요’를 표시하고 한 줄을 남겨요." />
      <Grid cols={3} gap={10} style={{ padding: 16, paddingTop: 20, paddingBottom: 60 }}>
        {items.map(f => (
          <Pressable key={f.id} onPress={() => setEd(f)} onLongPress={() => confirmAsk('지울까요?', f.t, '지우기', () => setList(items.filter(x => x.id !== f.id)))} style={{ aspectRatio: 0.82, borderRadius: t.r, padding: 12, justifyContent: 'space-between', backgroundColor: f.done ? t.surface : 'transparent', borderWidth: f.done ? 1 : 1.5, borderStyle: f.done ? 'solid' : 'dashed', borderColor: f.done ? t.cardBorder : t.line }}>
            <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: f.done ? t.accentSoft : t.sunk, alignItems: 'center', justifyContent: 'center' }}><Icon name={f.ic} size={18} color={f.done ? 'accent' : 'ink3'} /></View>
            <View><T size={13} weight={600} color={f.done ? 'ink' : 'ink3'} style={{ lineHeight: 17 }}>{f.t}</T><T size={11} color="ink3" style={{ marginTop: 3 }} numberOfLines={1}>{f.done ? (f.d || '해 봤어요') : '아직'}</T></View>
          </Pressable>
        ))}
        <Pressable onPress={() => setAdd(true)} style={{ aspectRatio: 0.82, borderRadius: t.r, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderStyle: 'dashed', borderColor: t.line }}><Icon name="Plus" size={22} color="ink2" /></Pressable>
      </Grid>
      <TextSheet open={!!ed} title={ed && ed.t} value={ed && ed.d || ''} placeholder={ed && ed.done ? '언제, 어디서' : '언제, 어디서 처음이었나요?'} onClose={() => setEd(null)} saveLabel={ed && ed.done ? '저장' : '처음 해 봤어요'}
        extra={ed && ed.done ? <View style={{ marginTop: 10 }}><Btn small kind="ghost" onPress={() => { setList(items.map(x => x.id === ed.id ? { ...x, done: false, d: '' } : x)); setEd(null); }}>아직 안 했어요로 되돌리기</Btn></View> : null}
        onSave={v => setList(items.map(x => x.id === ed.id ? { ...x, done: true, d: v || `${fmtMDdot(todayYmd())}` } : x))} />
      <TextSheet open={add} title="새 ‘처음’" placeholder="예: 처음 먹어 본 소시지" onClose={() => setAdd(false)} onSave={v => { if (v) setList([...items, { id: uid('f'), ic: 'Sparkles', t: v, d: '', done: false }]); }} />
    </Page>
  );
}

// ── 10. 사운드 포스트카드 ─────────────────────────────
let activePlayer = null;
function playUri(uri, onEnd) {
  try { if (activePlayer) { activePlayer.pause(); activePlayer.remove && activePlayer.remove(); } } catch (e) {}
  const p = createAudioPlayer({ uri }); activePlayer = p;
  p.addListener && p.addListener('playbackStatusUpdate', s => { if (s.didJustFinish) onEnd && onEnd(); });
  p.play(); return p;
}
function SoundPostcardPage() {
  const { trip, toast } = useApp();
  const t = useT();
  const [sounds, setSounds] = useKV('sounds:' + trip.id, []);
  const rec = useAudioRecorder({ ...RecordingPresets.HIGH_QUALITY, isMeteringEnabled: true });
  const [on, setOn] = useState(false);
  const [sec, setSec] = useState(0);
  const levels = useRef([]);
  const photos = getKV('photos:' + trip.id, []);
  const [playing, setPlaying] = useState(null);
  const bars = useMemo(() => Array.from({ length: 48 }, (_, i) => 0.25 + Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)) * 0.75), []);
  useEffect(() => {
    if (!on) return;
    const iv = setInterval(() => {
      setSec(s => s + 0.5);
      try { const st = rec.getStatus(); if (typeof st.metering === 'number') levels.current.push(Math.max(0, Math.min(1, (st.metering + 60) / 60))); } catch (e) {}
    }, 500);
    return () => clearInterval(iv);
  }, [on]);
  useEffect(() => { if (on && sec >= 15) stop(); }, [sec]);
  const start = async () => {
    try {
      const p = await requestRecordingPermissionsAsync();
      if (!p.granted) return toast('마이크 권한이 필요해요');
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      levels.current = []; setSec(0);
      await rec.prepareToRecordAsync(); rec.record(); setOn(true);
    } catch (e) { console.warn(e); toast('녹음을 시작하지 못했어요'); }
  };
  const stop = async () => {
    if (!on) return; setOn(false);
    try {
      await rec.stop(); const uri = rec.uri;
      if (sec < 5) { toast('5초 이상 담아 주세요'); return; }
      const src = await saveUri(uri, { kind: 'sound', ext: Platform.OS === 'web' ? 'webm' : 'm4a' });
      const L = levels.current, N = 48, brs = [];
      for (let i = 0; i < N; i++) { const a = Math.floor(i * L.length / N), b = Math.max(a + 1, Math.floor((i + 1) * L.length / N)); let m = 0; for (let j = a; j < b && j < L.length; j++) m = Math.max(m, L[j]); brs.push(L.length ? Math.min(1, 0.18 + m * 0.9) : bars[i]); }
      const cover = photos.length ? photos[photos.length - 1].src : null;
      setSounds([{ id: uid('s'), t: `${trip.title}의 소리`, d: `${fmtMDdot(todayYmd())} · 0:${String(Math.round(sec)).padStart(2, '0')}`, src, img: cover, bars: brs }, ...sounds]);
      toast('포스트카드로 만들었어요');
    } catch (e) { console.warn(e); toast('저장하지 못했어요'); }
  };
  const play = async s => {
    if (playing === s.id) { try { activePlayer && activePlayer.pause(); } catch (e) {} setPlaying(null); return; }
    const { resolveUri } = require('../lib/blobs'); const uri = await resolveUri(s.src);
    setPlaying(s.id); playUri(uri, () => setPlaying(null));
  };
  return (
    <Page title="사운드 포스트카드">
      <View style={{ paddingHorizontal: 16, paddingTop: 4 }}>
        <Card pad={0}>
          <Photo src={photos.length ? photos[photos.length - 1].src : null} h={150} r={0}><Scrim start={0.3} max={0.5} /><View style={{ position: 'absolute', left: 14, bottom: 12, flexDirection: 'row', gap: 4, alignItems: 'center' }}><Icon name="MapPin" size={13} color="#fff" /><T size={13} color="#fff">{trip.title} · 지금</T></View></Photo>
          <View style={{ padding: 18 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2, height: 48 }}>
              {bars.map((h, i) => <View key={i} style={{ flex: 1, height: `${(on ? 0.2 + (levels.current[levels.current.length - 1] || 0.4) * 0.8 * (0.6 + 0.4 * Math.sin(i + sec * 4)) : h) * 100}%`, borderRadius: 2, backgroundColor: i / bars.length <= sec / 15 ? t.accent : t.sunk }} />)}
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}><T size={12} color="ink3">0:{String(Math.floor(sec)).padStart(2, '0')}</T><T size={12} color="ink3">5–15초</T></View>
            <View style={{ alignItems: 'center', marginTop: 14 }}>
              <Pressable onPress={on ? stop : start} style={{ width: 70, height: 70, borderRadius: 35, borderWidth: 3, borderColor: t.accent, alignItems: 'center', justifyContent: 'center' }}>
                <View style={{ width: on ? 24 : 52, height: on ? 24 : 52, borderRadius: on ? 5 : 26, backgroundColor: t.accent }} />
              </Pressable>
            </View>
          </View>
        </Card>
      </View>
      <SectionHead title="담아 둔 소리" />
      <View style={{ paddingHorizontal: 16, paddingBottom: 60, gap: 8 }}>
        {sounds.length === 0 ? <Empty icon="AudioLines" text="아직 담은 소리가 없어요" /> : null}
        {sounds.map(s => (
          <Card key={s.id} pad={10}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Photo src={s.img} w={56} h={56} />
              <View style={{ flex: 1 }}><T size={15} weight={500}>{s.t}</T><T size={12.5} color="ink3" style={{ marginTop: 2 }}>{s.d}</T></View>
              <Pressable onPress={() => play(s)} style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: t.accentSoft, alignItems: 'center', justifyContent: 'center' }}><Icon name={playing === s.id ? 'Square' : 'Play'} size={16} color="accent" fill={t.accent} /></Pressable>
              <Pressable hitSlop={8} onPress={() => confirmAsk('지울까요?', s.t, '지우기', () => setSounds(sounds.filter(x => x.id !== s.id)))}><Icon name="Trash2" size={17} color="ink3" /></Pressable>
            </View>
          </Card>
        ))}
      </View>
    </Page>
  );
}

register({ Prologue: ProloguePage, Film: FilmPage, Footsteps: FootstepsPage, Crossings: CrossingsPage, Dict: DictPage, Questions: QuestionsPage, Courage: CouragePage, Future: FuturePage, Relics: RelicsPage, RelicScan: RelicScanPage, Firsts: FirstsPage, SoundPostcard: SoundPostcardPage });
export { playUri };
