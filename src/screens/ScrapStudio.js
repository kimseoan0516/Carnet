// 스크랩북 꾸미기 — 스티커 · 우표 · 테이프 · 스탬프 · 글씨 · 배경 (디자인 핸드오프 scrapstudio.jsx 를 앱용으로 옮긴 것)
// 우표 · 컷아웃 · 사진 스티커는 이 수첩의 도시에 있는 예술 · 건축물 사진과, 사용자가 넣은 사진으로 만들어요.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, Pressable, PanResponder, ScrollView, TextInput, Platform, useWindowDimensions } from 'react-native';
import { useT, FONTS } from '../theme';
import { T, Icon, Chip, Btn, Photo, Page, Sheet, Field, useApp, canvasTouch } from '../ui';
const { style: canvasTouchStyle, ...canvasTouchProps } = canvasTouch;
import { ChoiceSheet } from './shared';
import { pickPhotos, storePhotoFromAsset } from '../lib/media';
import { register, nav } from '../nav';
import { getKV, setKV } from '../lib/store';
import { ART, CITY_INFO, CITY_LATIN, COUNTRY_POST, THANKS } from '../data/art';
import { PAINTINGS } from '../data/paintings';
import Svg, { Polyline, Circle } from 'react-native-svg';
import { buildScrapItems, loadScrap, ScrapItemBody, TicketView, Postmark, CW, CH, PAPERS, paperStyleOf } from './scrapcore';
import { parseYmd } from '../lib/util';
const WEB = Platform.OS === 'web';

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
const TEXT_FONTS = [
  { id: 'hand', l: '손글씨', size: 30 },
  { id: 'serif', l: '바탕', size: 20 },
  { id: 'serif-i', l: 'Italic', size: 26 },
  { id: 'mono', l: '타자기', size: 15 },
];
const TEXT_COLORS = ['#2b2620', 'accent', '#B8943F', '#4a6b8a', '#FFFFFF'];
const MONO = Platform.select({ ios: 'Courier', android: 'monospace', default: 'ui-monospace, "Courier New", monospace' });
const fontFam = id => (id === 'hand' ? FONTS.hand : id === 'serif' ? FONTS.serif[700] : id === 'serif-i' ? FONTS.latin[600] : MONO);
const fontOf = id => TEXT_FONTS.find(f => f.id === id) || TEXT_FONTS[0];
const lighten = (hex, p) => { const h = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)); return '#' + h.map(v => Math.round(v + (255 - v) * p).toString(16).padStart(2, '0')).join(''); };
const SHADOW = { shadowColor: '#000', shadowOpacity: 0.22, shadowRadius: 3, shadowOffset: { width: 0, height: 2 } };

// 마스킹 테이프 한 조각 (stripe · dots · grid · solid · kraft)
function TapePiece({ pat, c, w = 118, h = 26, bare }) {
  const tint = lighten(c, 0.65);
  let inner = null, bgc = c;
  if (pat === 'stripe') inner = <View style={{ flexDirection: 'row', height: '100%' }}>{Array.from({ length: Math.ceil(w / 6) + 1 }, (_, i) => <View key={i} style={{ width: 6, height: '100%', backgroundColor: i % 2 ? tint : c }} />)}</View>;
  else if (pat === 'dots') { bgc = lighten(c, 0.75); inner = <View style={{ flexDirection: 'row', flexWrap: 'wrap', padding: 2 }}>{Array.from({ length: 33 }, (_, i) => <View key={i} style={{ width: 10, height: 8, alignItems: 'center', justifyContent: 'center' }}><View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: c }} /></View>)}</View>; }
  else if (pat === 'grid') { bgc = '#fdfaf2'; inner = <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>{Array.from({ length: 45 }, (_, i) => <View key={i} style={{ width: 8, height: 8, borderRightWidth: 1, borderBottomWidth: 1, borderColor: c + '66' }} />)}</View>; }
  else if (pat === 'kraft') inner = <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>{Array.from({ length: 60 }, (_, i) => <View key={i} style={{ width: 5, height: 6, alignItems: 'center', justifyContent: 'center' }}><View style={{ width: 1.5, height: 1.5, borderRadius: 1, backgroundColor: 'rgba(80,50,20,0.3)' }} /></View>)}</View>;
  return <View style={{ width: w, height: h, backgroundColor: bgc, opacity: bare ? 1 : 0.86, overflow: 'hidden', ...(bare ? null : { borderLeftWidth: 3, borderRightWidth: 3, borderLeftColor: 'rgba(255,255,255,0.35)', borderRightColor: 'rgba(255,255,255,0.35)' }) }}>{inner}</View>;
}

// ── 스티커 그리기 ─────────────────────────────────────
export function StickerView({ d, accent = '#7B2B25', bg = '#F6F0E2' }) {
  const col = c => (c === 'accent' ? accent : c);
  if (d.kind === 'base') return <ScrapItemBody it={d.it} />;
  if (d.kind === 'label') {
    const hand = d.font === 'hand';
    return <View style={[{ backgroundColor: col(d.bg), borderWidth: 2, borderColor: '#fff', borderRadius: 8, paddingHorizontal: 14, paddingVertical: hand ? 2 : 6 }, SHADOW]}>
      <Text style={{ color: col(d.fg), fontFamily: fontFam(d.font), fontStyle: d.font === 'serif-i' ? 'italic' : 'normal', fontSize: hand ? 26 : 19, letterSpacing: d.font === 'serif' ? 3.4 : 0, fontWeight: '600' }}>{d.text}</Text>
    </View>;
  }
  if (d.kind === 'icon') return <View style={[{ width: 46, height: 46, borderRadius: 23, backgroundColor: col(d.bg), borderWidth: 2, borderColor: '#fff', alignItems: 'center', justifyContent: 'center' }, SHADOW]}><Icon name={d.icon} size={24} stroke={1.8} color="#fff" /></View>;
  if (d.kind === 'cutout') {
    const [w, h] = d.shape === 'circle' ? [78, 78] : d.shape === 'arch' ? [70, 92] : [70, 96];
    const br = d.shape === 'circle' ? 39 : d.shape === 'arch' ? 35 : 35;
    const style = d.shape === 'arch' ? { borderTopLeftRadius: 35, borderTopRightRadius: 35, borderBottomLeftRadius: 6, borderBottomRightRadius: 6 } : { borderRadius: br };
    return <View style={[{ width: w, height: h, overflow: 'hidden', borderWidth: 4, borderColor: '#fff', backgroundColor: '#fff' }, style, SHADOW]}><Photo src={d.src} w={w - 8} h={h - 8} r={0} pos={d.pos} /></View>;
  }
  if (d.kind === 'postage') {
    const dots = (n, vertical) => Array.from({ length: n }, (_, i) => <View key={i} style={{ position: 'absolute', width: 5, height: 5, borderRadius: 2.5, backgroundColor: '#fffdf6', ...(vertical ? { top: 3 + i * 7 } : { left: 3 + i * 7 }) }} />);
    return <View style={[{ width: 70, height: 86 }, SHADOW]}>
      <View style={{ position: 'absolute', left: 2.5, top: 2.5, right: 2.5, bottom: 2.5, backgroundColor: '#fffdf6' }} />
      <View style={{ position: 'absolute', top: -2, left: 0, right: 0, height: 5 }}>{dots(10)}</View>
      <View style={{ position: 'absolute', bottom: -2, left: 0, right: 0, height: 5 }}>{dots(10)}</View>
      <View style={{ position: 'absolute', left: -2, top: 0, bottom: 0, width: 5 }}>{dots(12, true)}</View>
      <View style={{ position: 'absolute', right: -2, top: 0, bottom: 0, width: 5 }}>{dots(12, true)}</View>
      <View style={{ position: 'absolute', left: 7, top: 7, width: 56, height: 72, overflow: 'hidden', backgroundColor: '#ddd' }}>
        <Photo src={d.src} w={56} h={72} r={0} pos={d.pos} />
        <Text style={{ position: 'absolute', left: 3, top: 2, fontFamily: FONTS.latin[700], fontWeight: '700', fontSize: 10, color: '#fff', textShadowColor: 'rgba(0,0,0,0.6)', textShadowRadius: 2, textShadowOffset: { width: 0, height: 1 } }}>{d.val}</Text>
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingVertical: 1.5, backgroundColor: 'rgba(255,253,246,0.9)', alignItems: 'center' }}><Text style={{ fontSize: 6.5, letterSpacing: 1.1, fontWeight: '700', color: '#3a2a10' }} numberOfLines={1}>{d.land}</Text></View>
      </View>
    </View>;
  }
  if (d.kind === 'tape') return <TapePiece pat={d.pat} c={col(d.c)} />;
  if (d.kind === 'stamp') {
    const ink = accent;
    const base = { color: ink, fontWeight: '700', fontFamily: FONTS.latinUp[600] };
    const wrap = { opacity: 0.82, ...(WEB ? { mixBlendMode: 'multiply' } : null) };
    if (d.t === 'post') return <View style={[wrap, { width: 76, height: 76, borderRadius: 38, borderWidth: 2, borderColor: ink, alignItems: 'center', justifyContent: 'center' }]}>
      <View pointerEvents="none" style={{ position: 'absolute', left: 3, top: 3, right: 3, bottom: 3, borderRadius: 35, borderWidth: 1, borderColor: ink }} />
      <Text style={[base, { fontSize: 9, letterSpacing: 1.1 }]} numberOfLines={1}>{d.a}</Text>
      <Text style={[base, { fontSize: 16, lineHeight: 19 }]}>{d.b}</Text>
      <Text style={[base, { fontSize: 9, letterSpacing: 1.1 }]}>{d.c2}</Text></View>;
    if (d.t === 'box') return <View style={[wrap, { borderWidth: 1, borderColor: ink, padding: 2 }]}><View style={{ borderWidth: 2, borderColor: ink, paddingVertical: 5, paddingHorizontal: 10, alignItems: 'center' }}>
      <Text style={[base, { fontSize: 15, letterSpacing: 3 }]}>{d.a}</Text>{d.b ? <Text style={[base, { fontSize: 8, letterSpacing: 1.1, marginTop: 1 }]}>{d.b}</Text> : null}</View></View>;
    if (d.t === 'air') {
      const blue = '#4a6b8a';
      const hs = Array.from({ length: 22 }, (_, i) => i);
      const strip = (vertical, key, extra) => <View key={key} pointerEvents="none" style={[{ position: 'absolute', overflow: 'hidden' }, vertical ? { top: 0, bottom: 0, width: 5 } : { left: 0, right: 0, height: 5 }, extra]}>
        {hs.map(i => <React.Fragment key={i}>
          <View style={{ position: 'absolute', backgroundColor: ink, ...(vertical ? { top: i * 20, height: 6, width: 5, transform: [{ skewY: '-45deg' }] } : { left: i * 20, width: 6, height: 5, transform: [{ skewX: '-45deg' }] }) }} />
          <View style={{ position: 'absolute', backgroundColor: blue, ...(vertical ? { top: i * 20 + 10, height: 6, width: 5, transform: [{ skewY: '-45deg' }] } : { left: i * 20 + 10, width: 6, height: 5, transform: [{ skewX: '-45deg' }] }) }} />
        </React.Fragment>)}
      </View>;
      return <View style={[wrap, { paddingVertical: 10, paddingHorizontal: 17 }]}>
        {strip(false, 't', { top: 0 })}{strip(false, 'b', { bottom: 0 })}{strip(true, 'l', { left: 0 })}{strip(true, 'r', { right: 0 })}
        <Text style={[base, { fontSize: 13, letterSpacing: 2.1 }]}>{d.a}</Text></View>;
    }
    return <Text style={[base, wrap, { fontSize: 20, letterSpacing: 2 }]}>{d.a}</Text>;
  }
  if (d.kind === 'postmark') return <Postmark a={d.a} b={d.b} c2={d.c2} accent={accent} />;
  if (d.kind === 'paperTitle') return (
    <View style={[{ width: 214, paddingTop: 14, paddingHorizontal: 16, paddingBottom: 12, backgroundColor: '#FCF8EE' }, SHADOW]}>
      <View style={{ position: 'absolute', left: -14, top: -8, width: 58, height: 18, transform: [{ rotate: '-28deg' }], opacity: 0.8, overflow: 'hidden' }}><TapePiece pat="stripe" c={accent} w={58} h={18} bare /></View>
      <Text style={{ fontFamily: FONTS.latinUp[600], fontSize: 9.5, letterSpacing: 3.2, fontWeight: '700', color: '#8a6d2f' }} numberOfLines={1}>CARNET · {d.n} DAYS</Text>
      <Text style={{ fontFamily: FONTS.serif[700], fontWeight: '700', fontSize: 21, marginTop: 5, lineHeight: 25, color: '#2b2620' }} numberOfLines={1}>{d.title}</Text>
      <Text style={{ fontFamily: FONTS.latin[600], fontStyle: 'italic', fontSize: 13, color: '#5c4f3e', marginTop: 3 }} numberOfLines={1}>{d.range}</Text>
    </View>
  );
  if (d.kind === 'tripTicket') return <TicketView top={d.top} title={d.title} sub={d.sub} stub={d.stub} bg={bg} />;
  if (d.kind === 'typedStrips') return (
    <View style={{ alignItems: 'flex-start', gap: 4 }}>
      {d.lines.map((l, i) => (
        <View key={i} style={[{ marginLeft: i * 14, transform: [{ rotate: (i % 2 ? 1.5 : -1.2) + 'deg' }], backgroundColor: '#FDFBF5', paddingTop: 4, paddingBottom: 3, paddingHorizontal: 9 }, { shadowColor: '#000', shadowOpacity: 0.14, shadowRadius: 2, shadowOffset: { width: 0, height: 1 } }]}>
          <Text style={{ fontFamily: MONO, fontSize: 12.5, letterSpacing: 0.75, color: '#2b2620' }}>{l}</Text>
        </View>
      ))}
    </View>
  );
  if (d.kind === 'noteStrip') return (
    <View style={{ width: d.w || 138, paddingTop: 9, paddingHorizontal: 12, paddingBottom: 14, backgroundColor: '#FFFBEA', shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 4 }}>
      <Text style={{ fontFamily: FONTS.hand, fontSize: 21, lineHeight: 24, color: '#2b2620' }}>{d.text}</Text>
    </View>
  );
  if (d.kind === 'tripTitle') return (
    <View style={{ width: 300, alignItems: 'center' }}>
      <Text style={{ fontFamily: FONTS.latinUp[600], fontSize: 10, letterSpacing: 4, fontWeight: '600', color: '#8a6d2f' }}>CARNET · {d.n} DAYS</Text>
      <Text style={{ fontFamily: FONTS.serif[700], fontWeight: '700', fontSize: 25, marginTop: 4, lineHeight: 29, color: '#2b2620' }}>{d.title}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 }}>
        <View style={{ width: 28, height: 1, backgroundColor: '#8a6d2f' }} /><Text style={{ fontFamily: FONTS.latin[600], fontStyle: 'italic', fontSize: 13, color: '#5c4f3e' }}>{d.range}</Text><View style={{ width: 28, height: 1, backgroundColor: '#8a6d2f' }} />
      </View>
    </View>
  );
  if (d.kind === 'dayPolaroid') return (
    <View style={[{ backgroundColor: '#fff', padding: 5, paddingBottom: 4, width: d.w + 10 }, SHADOW]}>
      {d.tape ? <View style={{ position: 'absolute', left: '50%', top: -8, width: Math.max(34, d.w * 0.42), height: 15, marginLeft: -Math.max(34, d.w * 0.42) / 2, transform: [{ rotate: d.tape + 'deg' }], backgroundColor: 'rgba(244,236,214,0.78)', zIndex: 2 }} /> : null}
      <View>
        <Photo src={d.src} w={d.w} h={d.w * 0.86} r={0} />
        <View style={{ position: 'absolute', left: 4, top: 4, minWidth: 20, height: 20, paddingHorizontal: 5, borderRadius: 10, backgroundColor: 'rgba(255,253,246,0.92)', alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontFamily: FONTS.latinUp[600], fontWeight: '700', fontSize: 12, lineHeight: 20, height: 20, textAlign: 'center', textAlignVertical: 'center', includeFontPadding: false, color: '#2b2620' }}>{d.no}</Text></View>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 6, paddingTop: d.w > 100 ? 7 : 5, paddingHorizontal: 3, paddingBottom: d.w > 100 ? 5 : 4 }}>
        <Text style={{ fontFamily: FONTS.latinUp[600], fontWeight: '700', fontSize: d.w > 100 ? 11 : 9.5, letterSpacing: 1.7, textTransform: 'uppercase', color: '#2b2620', flexShrink: 1 }} numberOfLines={1}>{d.city || d.cap}</Text>
        {d.date ? <Text style={{ fontFamily: FONTS.latin[600], fontStyle: 'italic', fontSize: d.w > 100 ? 12.5 : 11, color: '#8a6d2f' }}>{d.date}</Text> : null}
      </View>
    </View>
  );
  if (d.kind === 'route') return (
    <Svg width={CW} height={CH} style={{ overflow: 'visible' }} pointerEvents="none">
      <Polyline points={d.pts.map(q => q.join(',')).join(' ')} fill="none" stroke="#8a6d2f" strokeWidth={1.6} strokeDasharray="1 6" strokeLinecap="round" strokeLinejoin="round" />
      {d.pts.map((q, i) => <Circle key={i} cx={q[0]} cy={q[1]} r={3} fill="#8a6d2f" />)}
    </Svg>
  );
  if (d.kind === 'text') {
    const f = fontOf(d.font), c = col(d.color);
    return <Text style={{ fontFamily: fontFam(d.font), fontStyle: f.id === 'serif-i' ? 'italic' : 'normal', fontSize: f.size, color: c, textShadowColor: c === '#FFFFFF' ? 'rgba(0,0,0,0.5)' : 'transparent', textShadowRadius: 3, textShadowOffset: { width: 0, height: 1 } }}>{d.text}</Text>;
  }
  return null;
}

// 꾸민 페이지 보여 주기 (스크랩북 · 미리보기에서 사용)
export function DecoView({ deco, accent }) {
  const P = PAPERS.find(p => p.id === deco.paper) || PAPERS[0];
  return (
    <View style={[{ width: CW, height: CH, borderRadius: 3, overflow: 'hidden' }, paperStyleOf(P)]}>
      {[...deco.els].sort((a, b) => a.z - b.z).map(el => (
        <View key={el.id} pointerEvents="none" style={{ position: 'absolute', left: el.x, top: el.y, transform: [{ rotate: `${el.r}deg` }, { scale: el.s }] }}><StickerView d={el.d} accent={accent} bg={P.bg} /></View>
      ))}
    </View>
  );
}

// ── 이 수첩에서 만들 수 있는 스티커 목록 ─────────────────
// 시안 원본의 화가 · 명화 컷아웃과 우표 (앱에 들어 있는 사진)
const ORIG_CUTOUTS = [
  { kind: 'cutout', city: '빈', src: 'img/kiss.jpg', pos: '50% 26%', shape: 'oval' },
  { kind: 'cutout', city: '빈', src: 'img/klimt-portrait.jpg', pos: '50% 20%', shape: 'circle' },
  { kind: 'cutout', city: '빈', src: 'img/schiele.jpg', pos: '50% 18%', shape: 'arch' },
  { kind: 'cutout', city: '빈', src: 'img/secession-detail.jpg', pos: '50% 30%', shape: 'circle' },
];
const ORIG_POSTAGE = [
  { kind: 'postage', city: '빈', src: 'img/kiss.jpg', pos: '50% 28%', val: '€1,00', land: 'ÖSTERREICH' },
  { kind: 'postage', city: '빈', src: 'img/secession.jpg', val: '€0,85', land: 'WIEN' },
  { kind: 'postage', city: '빈', src: 'img/bellotto.jpg', val: '€2,10', land: 'ÖSTERREICH' },
  { kind: 'postage', city: '잘츠부르크', src: 'img/salzburg.jpg', val: '€1,40', land: 'SALZBURG' },
  { kind: 'postage', city: '프라하', src: 'img/prague.jpg', val: '30 Kč', land: 'ČESKO' },
  { kind: 'postage', city: '빈', src: 'img/cafe.jpg', val: '€0,60', land: 'WIEN' },
];
function catalog(trip) {
  const cities = (trip.cities && trip.cities.length) ? trip.cities : [];
  const country = c => (CITY_INFO[c] || {}).country;
  const latin = c => CITY_LATIN[c] || c;
  // 사진 재료: 이 도시들의 예술 · 건축물 사진 + 사용자가 넣은 사진
  // 이 여행의 도시에 있는 장소 사진 · 그 도시에서 그려진 명화만 재료로 써요 (다른 도시의 것은 섞이지 않아요)
  const places = ART.filter(a => a.img && cities.includes(a.city)).map(a => ({ src: a.img, name: a.place, city: a.city, kind: 'art' }));
  const paints = PAINTINGS.filter(a => a.img && cities.includes(a.city)).map(a => ({ src: a.img, name: a.place || a.title, city: a.city, kind: 'art' }));
  const arts = [];
  for (let i = 0; i < Math.max(places.length, paints.length); i++) { if (places[i]) arts.push(places[i]); if (paints[i]) arts.push(paints[i]); }   // 장소와 명화를 번갈아
  const forCity = list => list.filter(x => !x.city || cities.includes(x.city));
  const origCutouts = forCity(ORIG_CUTOUTS), origPostage = forCity(ORIG_POSTAGE);
  const added = getKV('scrapimgs:' + trip.id, []).map(src => ({ src }));
  const mine = [...added, ...getKV('photos:' + trip.id, []).filter(p => p.src)];
  const step = Math.max(1, Math.floor((mine.length - added.length) / 8));
  const myPhotos = [...added, ...mine.slice(added.length).filter((p, i) => i % step === 0).slice(0, 8)].map(p => ({ src: p.src, name: '내 사진', city: p.stay ? null : null, kind: 'mine' }));
  const sources = [...arts, ...myPhotos];
  const firstCity = cities[0];
  // 도시마다 그 나라 말로: 고맙다는 인사 + 도시 이름 (언어가 같은 도시는 한 번만)
  const langs = [...new Set(cities.map(c => (CITY_INFO[c] || {}).lang).filter(Boolean))];
  const thanksList = (langs.length ? langs : ['en']).map(l => THANKS[l]).filter(Boolean).slice(0, 3);
  const hello = { de: 'Grüß dich!', fr: 'Bonjour!', cs: 'Ahoj!', hu: 'Szia!', en: 'Hello!', it: 'Ciao!', es: '¡Hola!', pt: 'Olá!', nl: 'Hoi!', ja: 'こんにちは!', zh: '你好!', th: 'สวัสดี!' };
  const helloList = langs.map(l => hello[l]).filter(Boolean).slice(0, 2);
  const shapes = ['oval', 'circle', 'arch'];
  const start = parseYmd(trip.start), end = parseYmd(trip.end);
  const dstr = d => `${d.getDate()}·${ROMAN[d.getMonth()]}`;
  const stamps = [];
  const pm = (c, d) => ({ kind: 'postmark', a: latin(c), b: `${d.getDate()}.${ROMAN[d.getMonth()]}`, c2: String(d.getFullYear()) });
  if (cities[0]) stamps.push(pm(cities[0], start));
  if (arts[0]) stamps.push({ kind: 'stamp', t: 'box', a: (cities[0] ? latin(cities[0]) : 'VISITED'), b: arts[0].name.toUpperCase().slice(0, 18) });
  stamps.push({ kind: 'stamp', t: 'air', a: 'PAR AVION' });
  cities.slice(1, 3).forEach(c => stamps.push(pm(c, start)));
  if (cities.length) stamps.push(pm(cities[cities.length - 1], end));
  arts.slice(1, 4).forEach(a => stamps.push({ kind: 'stamp', t: 'box', a: 'VISITED', b: a.name.toUpperCase().slice(0, 18) }));
  stamps.push({ kind: 'stamp', t: 'star', a: '★ ★ ★' });
  return {
    '스티커': [
      ...cities.slice(0, 4).map(c => ({ kind: 'label', text: latin(c), font: 'serif', bg: 'accent', fg: '#F6E7C1' })),
      { kind: 'label', text: '최고의 하루', font: 'hand', bg: '#FFF6DA', fg: '#2b2620' },
      ...thanksList.map(x => ({ kind: 'label', text: x, font: 'serif-i', bg: '#2b2620', fg: '#E9D08D' })),
      ...helloList.map(x => ({ kind: 'label', text: x, font: 'serif-i', bg: '#E9D08D', fg: '#2b2620' })),
      { kind: 'label', text: '또 올게', font: 'hand', bg: '#F3D9D2', fg: '#6b2b22' },
      { kind: 'icon', icon: 'Coffee', bg: '#6b4a2b' }, { kind: 'icon', icon: 'Music', bg: 'accent' },
      { kind: 'icon', icon: 'TramFront', bg: '#c8102e' }, { kind: 'icon', icon: 'Snowflake', bg: '#4a6b8a' },
      { kind: 'icon', icon: 'Star', bg: '#B8943F' }, { kind: 'icon', icon: 'Heart', bg: '#a23a3a' },
      { kind: 'icon', icon: 'Croissant', bg: '#b07a2e' }, { kind: 'icon', icon: 'Landmark', bg: '#5c4f3e' },
      ...origCutouts,
      ...sources.slice(0, 8).map((s, i) => ({ kind: 'cutout', src: s.src, shape: shapes[i % 3] })),
    ],
    '우표': [...origPostage, ...sources.slice(0, 12).map((s, i) => {
      const c = s.kind === 'art' ? country(s.city) : country(firstCity);
      const cp = COUNTRY_POST[c] || { land: (c || 'CARNET').toUpperCase(), val: ['1.00', '2.00', '0.50'] };
      return { kind: 'postage', src: s.src, val: cp.val[i % cp.val.length], land: cp.land };
    })],
    '사진': [{ kind: '__add' }, ...sources.slice(0, 12).map((s, i) => ({ kind: 'base', it: { id: 'ph' + i, type: 'photo', src: s.src, w: 120, h: 96 } }))],
    '테이프': [
      { kind: 'tape', pat: 'stripe', c: 'accent' }, { kind: 'tape', pat: 'dots', c: '#B8943F' },
      { kind: 'tape', pat: 'grid', c: '#4a6b8a' }, { kind: 'tape', pat: 'solid', c: '#E9D08D' },
      { kind: 'tape', pat: 'solid', c: '#F3D9D2' }, { kind: 'tape', pat: 'stripe', c: '#5c4f3e' },
      { kind: 'tape', pat: 'kraft', c: '#C9A97A' }, { kind: 'tape', pat: 'dots', c: 'accent' },
    ],
    '스탬프': stamps,
  };
}

// 목록 미리보기: 붙였을 때와 똑같은 크기 · 모양 그대로 두고, 칸에 들어가도록 비율만 줄여요 (줄바꿈 · 잘림 없음)
function StickerThumb({ d, accent, w, h }) {
  const [nat, setNat] = useState(null);
  const pad = 6;
  const k = nat ? Math.min(1, (w - pad * 2) / nat[0], (h - pad * 2) / nat[1]) : 1;
  return (
    <View pointerEvents="none" style={{ width: w, height: h, overflow: 'hidden' }}>
      <View style={{ position: 'absolute', left: 0, top: 0, width: 1000, alignItems: 'flex-start', opacity: nat ? 1 : 0 }}>
        <View onLayout={e => { const { width, height } = e.nativeEvent.layout; if (!nat || Math.abs(nat[0] - width) > 0.5 || Math.abs(nat[1] - height) > 0.5) setNat([width, height]); }}
          style={nat ? { transform: [{ translateX: (w - nat[0] * k) / 2 }, { translateY: (h - nat[1] * k) / 2 }, { scale: k }], transformOrigin: 'top left' } : null}>
          <StickerView d={d} accent={accent} />
        </View>
      </View>
    </View>
  );
}

// ── 편집기 ────────────────────────────────────────────
export let uidN = 100;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export function StudioEl({ el, selected, scale, accent, paperBg, onSelect, onLive, onCommitStart, onCommitEnd }) {
  const size = useRef([60, 40]);
  const cb = useRef({}); cb.current = { el, scale, onSelect, onLive, onCommitStart, onCommitEnd };
  const startRef = useRef(null);
  const body = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: () => { const c = cb.current; c.onSelect(); startRef.current = { x: c.el.x, y: c.el.y, moved: false }; c.onCommitStart(); },
    onPanResponderMove: (e, g) => { const c = cb.current; if (c.el.lock) return; const s = startRef.current; s.moved = s.moved || Math.abs(g.dx) + Math.abs(g.dy) > 3; c.onLive({ x: s.x + g.dx / c.scale, y: s.y + g.dy / c.scale }); },
    onPanResponderRelease: () => cb.current.onCommitEnd(startRef.current && startRef.current.moved),
    onPanResponderTerminate: () => cb.current.onCommitEnd(false),
  }), []);
  const handleStart = useRef(null);
  const handle = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: () => {
      const c = cb.current, [w, h] = size.current, a = c.el.r * Math.PI / 180;
      const lx = (w / 2 + 4) * c.el.s, ly = (h / 2 + 4) * c.el.s;
      handleStart.current = { vx: lx * Math.cos(a) - ly * Math.sin(a), vy: lx * Math.sin(a) + ly * Math.cos(a), r: c.el.r, s: c.el.s };
      c.onCommitStart();
    },
    onPanResponderMove: (e, g) => {
      const c = cb.current, h0 = handleStart.current;
      const vx = h0.vx + g.dx / c.scale, vy = h0.vy + g.dy / c.scale;
      const da = (Math.atan2(vy, vx) - Math.atan2(h0.vy, h0.vx)) * 180 / Math.PI;
      const ratio = Math.hypot(vx, vy) / Math.max(1, Math.hypot(h0.vx, h0.vy));
      c.onLive({ r: h0.r + da, s: clamp(h0.s * ratio, 0.35, 3) });
    },
    onPanResponderRelease: () => cb.current.onCommitEnd(true),
    onPanResponderTerminate: () => cb.current.onCommitEnd(true),
  }), []);
  const s = el.s;
  return (
    <View onLayout={e => { size.current = [e.nativeEvent.layout.width, e.nativeEvent.layout.height]; }} {...body.panHandlers}
      style={{ position: 'absolute', left: el.x, top: el.y, transform: [{ rotate: `${el.r}deg` }, { scale: s }], ...(Platform.OS === 'web' ? { cursor: el.lock ? 'default' : 'grab', userSelect: 'none', touchAction: 'none' } : null) }}>
      <StickerView d={el.d} accent={accent} bg={paperBg} />
      {selected ? <>
        <View pointerEvents="none" style={{ position: 'absolute', left: -7, top: -7, right: -7, bottom: -7, borderWidth: 1.5 / s, borderStyle: 'dashed', borderColor: el.lock ? '#B8943F' : accent, borderRadius: 3 }} />
        {!el.lock ? <View {...handle.panHandlers} style={{ position: 'absolute', right: -16, bottom: -16, width: 24, height: 24, borderRadius: 12, backgroundColor: accent, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#fff', transform: [{ scale: 1 / s }] }}><Icon name="RotateCw" size={13} stroke={2.4} color="#fff" /></View> : null}
        {el.lock ? <View style={{ position: 'absolute', right: -14, top: -14, width: 22, height: 22, borderRadius: 11, backgroundColor: '#B8943F', alignItems: 'center', justifyContent: 'center', transform: [{ scale: 1 / s }] }}><Icon name="Pin" size={12} color="#fff" /></View> : null}
      </> : null}
    </View>
  );
}


// ── 글씨 고치기: 고정 문구 · 티켓 글씨를 사용자가 바꿀 수 있어요 ──────────
// 요소의 종류별로 고칠 수 있는 칸 [이름, 지금 글씨, (요소, 새 글씨) => 바뀐 요소]
export function editFieldsOf(d) {
  if (d.kind === 'typedStrips') return [['첫 줄', d.lines[0] || '', (x, v) => ({ ...x, lines: [v, x.lines[1] || ''] })], ['둘째 줄', d.lines[1] || '', (x, v) => ({ ...x, lines: [x.lines[0] || '', v] })]];
  const base = d.kind === 'base';
  const tk = d.kind === 'tripTicket' ? d : base && d.it.type === 'ticket' ? d.it : null;
  const put = k => (x, v) => (base ? { ...x, it: { ...x.it, [k]: v } } : { ...x, [k]: v });
  if (tk) return [['위쪽 작은 글씨 (장소)', tk.top || '', put('top')], ['제목 (공연 · 전시 이름)', tk.title || '', put('title')], ['아래 글씨 (날짜 · 시간)', tk.sub || '', put('sub')], ['오른쪽 세로 글씨 (좌석)', tk.stub || '', put('stub')]];
  if (base && (d.it.type === 'note' || d.it.type === 'date')) return [['글씨', d.it.text || '', put('text')]];
  if (d.kind === 'paperTitle') return [['제목', d.title || '', put('title')], ['날짜', d.range || '', put('range')]];
  if (d.kind === 'text') return [['글씨', d.text || '', put('text')]];
  return null;
}
export function ElEditSheet({ el, onClose, onSave }) {
  const fields = el ? editFieldsOf(el.d) : null;
  const [vals, setVals] = useState([]);
  const elId = el && el.id;
  useEffect(() => { setVals(fields ? fields.map(f => f[1]) : []); }, [elId]);
  return (
    <Sheet open={!!(el && fields)} onClose={onClose} title="글씨 고치기">
      <View style={{ paddingHorizontal: 20, gap: 10, paddingBottom: 8 }}>
        {fields ? fields.map((f, i) => <View key={f[0]}><T size={12.5} color="ink3" style={{ marginBottom: 6 }}>{f[0]}</T><Field value={vals[i] == null ? '' : vals[i]} onChangeText={v => setVals(a => a.map((x, j) => (j === i ? v : x)))} placeholder={f[0]} /></View>) : null}
        <Btn onPress={() => { let d = el.d; fields.forEach((f, i) => { d = f[2](d, vals[i] || ''); }); onSave(d); }}>저장</Btn>
      </View>
    </Sheet>
  );
}

// 선택한 요소를 다루는 도구 [아이콘, 이름, 실행] — commit(새 목록), setSel(id)
export function makeTools({ els, sel, commit, setSel, onEdit }) {
  const el = els.find(e => e.id === sel);
  if (!el) return [];
  const maxZ = els.reduce((m, e) => Math.max(m, e.z), 0), minZ = Math.min(...els.map(e => e.z));
  const editable = onEdit && editFieldsOf(el.d);
  return [
    ...(editable ? [['Pencil', '글씨 고치기', () => onEdit(el)]] : []),
    ['BringToFront', '앞으로', () => commit(els.map(e => (e.id === sel ? { ...e, z: maxZ + 1 } : e)))],
    ['SendToBack', '뒤로', () => commit(els.map(e => (e.id === sel ? { ...e, z: minZ - 1 } : e)))],
    ['CopyPlus', '복제', () => { const id = 'e' + (++uidN); commit([...els, { ...el, id, x: el.x + 16, y: el.y + 16, z: maxZ + 1, lock: false }]); setSel(id); }],
    [el.lock ? 'PinOff' : 'Pin', el.lock ? '고정 풀기' : '고정', () => commit(els.map(e => (e.id === sel ? { ...e, lock: !e.lock } : e)))],
    ['Trash2', '삭제', () => { commit(els.filter(e => e.id !== sel)); setSel(null); }],
  ];
}
export function ElToolbar({ tools, style }) {
  const t = useT();
  return <View style={[{ flexDirection: 'row', gap: 2, padding: 4, borderRadius: t.btnR, backgroundColor: t.ink, alignSelf: 'center' }, style]}>
    {tools.map(([ic, l, fn]) => (
      <Pressable key={l} onPress={fn} style={{ alignItems: 'center', gap: 2, paddingVertical: 5, paddingHorizontal: 9 }}>
        <Icon name={ic} size={17} color={ic === 'Trash2' ? '#F0A79A' : t.bg} /><T size={10} weight={600} color={ic === 'Trash2' ? '#F0A79A' : t.bg}>{l}</T>
      </Pressable>
    ))}
  </View>;
}

function ScrapStudioPage({ tripId, day, initial }) {
  const { toast, trip: curTrip } = useApp();
  const t = useT();
  const { width: W, height: H } = useWindowDimensions();
  const trip = getKV('trips', []).find(x => x.id === tripId) || curTrip;
  const [imgsVer, setImgsVer] = useState(0);
  const cat = useMemo(() => catalog(trip), [trip.id, imgsVer]);
  const [addMenu, setAddMenu] = useState(false);
  const [libOpen, setLibOpen] = useState(false);
  const [els, setEls] = useState(() => {
    if (initial) return initial.els;
    const st = loadScrap(tripId, day);
    return buildScrapItems(tripId, day, st.extra).filter(i => !st.hidden.includes(i.id)).map((it, i) => ({ id: it.id, d: { kind: 'base', it }, x: (st.pos[it.id] || [20, 20, 0])[0], y: (st.pos[it.id] || [20, 20, 0])[1], r: (st.pos[it.id] || [20, 20, 0])[2], s: st.scales[it.id] || 1, z: i, lock: st.locked.includes(it.id) }));
  });
  const [paper, setPaper] = useState((initial && initial.paper) || 'dot');
  const [hist, setHist] = useState([]);
  const [fut, setFut] = useState([]);
  const [sel, setSel] = useState(null);
  const [tab, setTab] = useState('스티커');
  const [txt, setTxt] = useState(`오늘, ${(trip.cities && trip.cities[0]) || '여기'}에서`);
  const [tf, setTf] = useState('hand');
  const [tc, setTc] = useState('#2b2620');
  const [area, setArea] = useState({ w: W, h: 400 });
  const snapRef = useRef(null);
  const elsRef = useRef(els); elsRef.current = els;
  const scale = Math.max(0.3, Math.min((area.w - 24) / CW, (area.h - 16) / CH));
  const maxZ = () => els.reduce((m, e) => Math.max(m, e.z), 0);
  const commit = next => { setHist(h => [...h.slice(-30), els]); setFut([]); setEls(next); };
  const undo = () => { if (!hist.length) return; setFut(f => [els, ...f]); setEls(hist[hist.length - 1]); setHist(h => h.slice(0, -1)); setSel(null); };
  const redo = () => { if (!fut.length) return; setHist(h => [...h, els]); setEls(fut[0]); setFut(f => f.slice(1)); };
  const add = d => {
    const id = 'e' + (++uidN), j = Math.random() - 0.5;
    commit([...els, { id, d, x: CW / 2 - 50 + j * 60, y: CH / 2 - 40 + j * 80, r: d.kind === 'tape' ? -12 + j * 20 : j * 16, s: 1, z: maxZ() + 1, lock: false }]);
    setSel(id);
  };
  const upd = (id, patch) => setEls(es => es.map(e => (e.id === id ? { ...e, ...patch } : e)));
  const selEl = els.find(e => e.id === sel);
  const P = PAPERS.find(p => p.id === paper) || PAPERS[0];
  const sorted = [...els].sort((a, b) => a.z - b.z);
  const [editEl, setEditEl] = useState(null);
  const tools = makeTools({ els, sel, commit, setSel, onEdit: setEditEl });
  // 내가 넣은 사진: 목록에 기억해 두고(우표 · 사진 스티커로도 쓰이게), 폴라로이드로 바로 붙입니다
  const rememberImgs = srcs => { const cur = getKV('scrapimgs:' + tripId, []); setKV('scrapimgs:' + tripId, [...srcs.filter(x => !cur.includes(x)), ...cur]); setImgsVer(v => v + 1); };
  const addPhotoEls = srcs => {
    let z = maxZ(), n = els.length;
    const made = srcs.map((src, i) => { const id = 'e' + (++uidN); z += 1; return { id, d: { kind: 'base', it: { id, type: 'photo', src, w: 150, h: 120 } }, x: 80 + i * 14, y: 160 + i * 18, r: ((n + i) % 3 - 1) * 4, s: 1, z, lock: false }; });
    commit([...els, ...made]); setSel(made[made.length - 1].id);
  };
  const fromFiles = async () => {
    try {
      const files = await pickPhotos({ multiple: true });
      if (!files || !files.length) return;
      const srcs = [];
      for (const f of files) srcs.push(await storePhotoFromAsset(f.uri, f.w));
      rememberImgs(srcs); addPhotoEls(srcs); toast(`사진 ${srcs.length}장을 붙였어요`);
    } catch (e) { toast('사진을 가져오지 못했어요'); }
  };
  const libPhotos = (getKV('photos:' + tripId, []) || []).filter(p => p.src).slice(0, 80);
  const save = () => { setKV(`scrapdeco:${tripId}:${day}`, { els, paper }); toast('스크랩북에 붙였어요'); nav.pop(); };
  const IBtn = ({ icon, onPress, off }) => <Pressable onPress={off ? undefined : onPress} style={{ width: 34, height: 34, alignItems: 'center', justifyContent: 'center', opacity: off ? 0.3 : 1 }}><Icon name={icon} size={19} /></Pressable>;
  const tileW = Math.floor((Math.min(W, 480) - 24 - 18) / 4);
  const TABS = [['스티커', 'Sticker'], ['우표', 'Mail'], ['사진', 'Image'], ['테이프', 'Minus'], ['스탬프', 'Stamp'], ['글씨', 'Type'], ['배경', 'Layers']];
  const items = cat[tab];
  return (
    <Page title="꾸미기" scroll={false} right={<View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <IBtn icon="Undo2" off={!hist.length} onPress={undo} /><IBtn icon="Redo2" off={!fut.length} onPress={redo} />
      <Pressable onPress={save} style={{ marginLeft: 4, height: 32, paddingHorizontal: 12, borderRadius: t.btnR, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center' }}><T size={14} weight={600} color="accentInk">완료</T></Pressable>
    </View>}>
      <Pressable onPress={() => setSel(null)} onLayout={e => setArea({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })} style={{ flex: 1, minHeight: 0, backgroundColor: t.sunk, alignItems: 'center', justifyContent: 'center' }}>
        <View {...canvasTouchProps} style={[{ width: CW * scale, height: CH * scale }, canvasTouchStyle]}>
          <View style={[{ position: 'absolute', left: 0, top: 0, width: CW, height: CH, transform: [{ scale }], transformOrigin: 'top left', borderRadius: 3, overflow: 'hidden', shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 16 }, paperStyleOf(P)]}>
            <Pressable onPress={() => setSel(null)} style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 }} />
            {sorted.map(el => (
              <StudioEl key={el.id} el={el} selected={el.id === sel} scale={scale} accent={t.accent} paperBg={P.bg}
                onSelect={() => setSel(el.id)}
                onLive={patch => upd(el.id, patch)}
                onCommitStart={() => { snapRef.current = elsRef.current; }}
                onCommitEnd={changed => { if (changed && snapRef.current) { const sn = snapRef.current; setHist(h => [...h.slice(-30), sn]); setFut([]); } snapRef.current = null; }} />
            ))}
          </View>
        </View>
        {selEl ? <ElToolbar tools={tools} style={{ position: 'absolute', bottom: 10, zIndex: 5 }} /> : null}
      </Pressable>
      <View style={{ backgroundColor: t.surface, borderTopWidth: 1, borderTopColor: t.line, paddingBottom: 24 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={{ gap: 4, paddingHorizontal: 12, paddingTop: 10, paddingBottom: 8 }}>
          {TABS.map(([c, ic]) => {
            const on = c === tab;
            return <Pressable key={c} onPress={() => setTab(c)} style={{ flexDirection: 'row', alignItems: 'center', gap: 5, height: 34, paddingHorizontal: 12, borderRadius: t.btnR, backgroundColor: on ? t.ink : 'transparent' }}>
              <Icon name={ic} size={15} color={on ? t.bg : t.ink2} /><T size={13.5} weight={on ? 700 : 500} color={on ? t.bg : t.ink2}>{c}</T></Pressable>;
          })}
        </ScrollView>
        <ScrollView style={{ height: 172 }} contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: 6 }} showsVerticalScrollIndicator={false}>
          {items ? (items.length === 0
            ? <T size={13} color="ink3" style={{ textAlign: 'center', paddingTop: 30, lineHeight: 20 }}>{'이 수첩에는 아직 쓸 수 있는 사진이 없어요.\n사진을 넣으면 우표와 사진 스티커가 생겨요.'}</T>
            : <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {items.map((d, i) => d.kind === '__add' ? (
                <Pressable key="add" onPress={() => setAddMenu(true)} style={{ width: tileW, height: 76, borderRadius: t.rSm, borderWidth: 1.5, borderStyle: 'dashed', borderColor: t.accent, alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                  <Icon name="ImagePlus" size={22} color="accent" /><T size={11} weight={600} color="accent">내 사진 추가</T>
                </Pressable>
              ) : (
                <Pressable key={i} onPress={() => add(d)} style={{ width: tileW, height: 76, borderRadius: t.rSm, backgroundColor: t.sunk, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                  <StickerThumb d={d} accent={t.accent} w={tileW} h={76} />
                </Pressable>
              ))}
            </View>) : null}
          {tab === '글씨' ? <View>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TextInput value={txt} onChangeText={setTxt} placeholder="붙일 글씨" placeholderTextColor={t.ink3} style={{ flex: 1, minWidth: 0, height: 44, borderRadius: t.rSm, borderWidth: 1, borderColor: t.line, backgroundColor: t.bg, paddingHorizontal: 12, fontFamily: fontFam(tf), fontSize: tf === 'hand' ? 22 : 16, color: t.ink }} />
              <Btn small icon="Plus" style={{ height: 44 }} onPress={() => txt.trim() && add({ kind: 'text', text: txt, font: tf, color: tc })}>붙이기</Btn>
            </View>
            <View style={{ flexDirection: 'row', gap: 6, marginTop: 10 }}>
              {TEXT_FONTS.map(f => <Chip key={f.id} active={tf === f.id} onPress={() => setTf(f.id)} style={{ height: 32 }}>{f.l}</Chip>)}
            </View>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 12, alignItems: 'center' }}>
              {TEXT_COLORS.map(c => <Pressable key={c} onPress={() => setTc(c)} style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: c === 'accent' ? t.accent : c, borderWidth: tc === c ? 3 : 1, borderColor: tc === c ? t.ink : t.line }} />)}
            </View>
          </View> : null}
          {tab === '배경' ? <View style={{ flexDirection: 'row', gap: 8 }}>
            {PAPERS.map(p => (
              <Pressable key={p.id} onPress={() => setPaper(p.id)} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
                <View style={[{ width: '100%', aspectRatio: 0.72, borderRadius: 3, borderWidth: paper === p.id ? 3 : 1, borderColor: paper === p.id ? t.accent : t.line }, paperStyleOf(p)]} />
                <T size={11.5} color={paper === p.id ? 'ink' : 'ink3'} weight={paper === p.id ? 600 : 400}>{p.name}</T>
              </Pressable>
            ))}
          </View> : null}
        </ScrollView>
      </View>
      <ElEditSheet el={editEl} onClose={() => setEditEl(null)} onSave={d => { commit(els.map(e => (e.id === editEl.id ? { ...e, d } : e))); setEditEl(null); }} />
      <ChoiceSheet open={addMenu} title="사진 넣기" options={[['lib', '이 수첩의 사진 보관함에서', 'Images'], ['file', '파일 · 앨범에서', 'FolderOpen']]} onClose={() => setAddMenu(false)} onPick={k => { if (k === 'lib') setLibOpen(true); else fromFiles(); }} />
      <Sheet open={libOpen} onClose={() => setLibOpen(false)} title="사진 보관함">
        <View style={{ paddingHorizontal: 16, paddingBottom: 20 }}>
          {libPhotos.length === 0 ? <T size={13.5} color="ink3" style={{ textAlign: 'center', paddingVertical: 30, lineHeight: 21 }}>{'이 수첩에는 아직 사진이 없어요.\n"파일 · 앨범에서"로 넣어 보세요.'}</T> : <>
            <T size={12.5} color="ink3" style={{ marginBottom: 10 }}>눌러서 페이지에 붙여요</T>
            <ScrollView style={{ maxHeight: 360 }} showsVerticalScrollIndicator={false}>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                {libPhotos.map(p => <Pressable key={p.id || p.src} onPress={() => { rememberImgs([p.src]); addPhotoEls([p.src]); toast('붙였어요'); }}><Photo src={p.src} w={92} h={92} r={4} /></Pressable>)}
              </View>
            </ScrollView>
          </>}
        </View>
      </Sheet>
    </Page>
  );
}

register({ ScrapStudio: ScrapStudioPage });
