// Carnet — UI 기본 컴포넌트 (프로토타입 ui.jsx 의 React Native 판)
import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, ScrollView, TextInput, Animated, Easing, Platform, StyleSheet, Keyboard, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Image as ExImage } from 'expo-image';
import * as Lucide from 'lucide-react-native';
import { useT, COVERS, FONTS, alpha, paperStyle } from './theme';
import { useSrc } from './lib/src';
import { nav } from './nav';
import { CITY_GROUPS, REGIONS, regionOf, countryOf } from './data/art';


// 앱 전체 사진은 이 컴포넌트로 그려요 — 한 번 불러온 사진은 메모리 · 기기에 저장해 두었다가 다시 쓰므로, 화면을 눌러도 다시 불러오지 않아요.
// pos: '50% 26%' 처럼 사진의 어느 부분을 보여 줄지
const posOf = pos => { if (!pos) return undefined; const [x, y] = String(pos).split(/\s+/); return { left: x || '50%', top: y || '50%' }; };
export function Image({ source, resizeMode = 'cover', pos, style, onError, ...p }) {
  return <ExImage {...p} source={source} contentFit={resizeMode} contentPosition={posOf(pos)} cachePolicy="memory-disk" transition={0} onError={onError} style={style} />;
}

export const AppCtx = createContext(null);
export const useApp = () => useContext(AppCtx);
export const useTop = () => { const i = useSafeAreaInsets(); return Math.max(i.top, Platform.OS === 'web' ? 14 : 0); };
export const useBottom = () => { const i = useSafeAreaInsets(); return Math.max(i.bottom, 12); };
const nd = Platform.OS !== 'web';

// 키보드가 올라왔을 때 가려지는 높이 (앱 전용). 시트·페이지가 이만큼 위로 올라가 입력칸이 보이게 해요.
export function useKeyboard() {
  const [h, setH] = useState(0);
  useEffect(() => {
    if (Platform.OS === 'web') return undefined;
    const ios = Platform.OS === 'ios';
    const show = Keyboard.addListener(ios ? 'keyboardWillShow' : 'keyboardDidShow', e => setH(Math.max(0, (e.endCoordinates && e.endCoordinates.height) || 0)));
    const hide = Keyboard.addListener(ios ? 'keyboardWillHide' : 'keyboardDidHide', () => setH(0));
    return () => { show.remove(); hide.remove(); };
  }, []);
  return h;
}

// ── 글자 ───────────────────────────────────────────────
export function fam(t, { weight = 400, head, hand, latin, italic }) {
  if (hand) return FONTS.hand;
  if (latin) { const set = italic ? FONTS.latin : FONTS.latinUp; return weight >= 600 ? set[600] : set[400]; }
  if (!t.serif) return undefined;
  return t.serif[weight >= 600 || head ? (weight >= 600 || head ? 700 : 400) : 400];
}
const COLORS = { ink: 'ink', ink2: 'ink2', ink3: 'ink3', accent: 'accent', gilt: 'gilt', line: 'line', bg: 'bg', accentInk: 'accentInk', sunk: 'sunk', surface: 'surface' };
export function T({ size = 15, weight = 400, color = 'ink', head, hand, latin, italic, style, children, ...p }) {
  const t = useT();
  const col = COLORS[color] ? t[COLORS[color]] : color;
  const family = fam(t, { weight, head, hand, latin, italic });
  const sz = hand ? size * (t.hand ? 1.28 : 1) : size;
  const useHand = hand && t.hand;
  return (
    <Text {...p} style={[{ fontSize: sz, color: col, fontFamily: useHand ? FONTS.hand : (hand ? fam(t, { weight: 400 }) : family), fontStyle: italic && !latin ? 'italic' : 'normal',
      fontWeight: family ? 'normal' : (weight >= 600 ? '700' : weight >= 500 ? '500' : '400'), lineHeight: p.lh ? p.lh : (useHand ? sz * 1.2 : undefined) }, style]}>{children}</Text>
  );
}
export const H = ({ size = 28, children, style, ...p }) => <T head weight={700} size={size} style={[{ lineHeight: size * 1.3 }, style]} {...p}>{children}</T>;
export const Hand = ({ children, style, size = 16, color = 'ink', ...p }) => <T hand size={size} color={color} style={style} {...p}>{children}</T>;
export const Label = ({ children, style }) => {
  const t = useT();
  return <Text style={[{ fontSize: 12, fontWeight: '600', color: t.labelColor, letterSpacing: t.classic ? 2.2 : (t.labelUpper ? 1.4 : 0), textTransform: t.labelUpper ? 'uppercase' : 'none', fontFamily: fam(t, { weight: 600 }) }, style]}>{children}</Text>;
};

// ── 아이콘 (lucide) ────────────────────────────────────
const ALIAS = { Ellipsis: 'MoreHorizontal', CircleHelp: 'HelpCircle', CircleCheck: 'CheckCircle2', Snail: 'Turtle', Sparkle: 'Sparkles', ArrowUp: 'ArrowUp' };
export function Icon({ name, size = 20, stroke = 1.75, color, fill, style }) {
  const t = useT();
  const C = Lucide[name] || Lucide[ALIAS[name]] || Lucide.Circle;
  return <C size={size} strokeWidth={stroke} color={color ? (COLORS[color] ? t[COLORS[color]] : color) : t.ink} fill={fill || 'none'} style={style} />;
}

// ── 장식 ───────────────────────────────────────────────
export function Diamond({ size = 6, color, style }) {
  const t = useT();
  return <View style={[{ width: size, height: size, backgroundColor: color || t.gilt, transform: [{ rotate: '45deg' }] }, style]} />;
}
export function OrnRule({ style }) {
  const t = useT();
  const L = <View style={{ flex: 1, height: 3, borderTopWidth: StyleSheet.hairlineWidth, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: t.line }} />;
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 8 }, style]}>{L}<Diamond size={5} /><Diamond size={7} /><Diamond size={5} />{L}</View>;
}
// 스타일별 소제목 라벨 — 클래식은 금선 · 갤러리는 자간 대문자 · 나머지는 굵은 글씨
export function OrnLabel({ children, center, style }) {
  const t = useT();
  const tick = <View style={{ width: 14, height: 3, borderTopWidth: 1, borderBottomWidth: 1, borderColor: alpha(t.gilt, 0.75) }} />;
  if (t.style === 'classic') return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 10, justifyContent: center ? 'center' : 'flex-start' }, style]}>
      {tick}<T size={11.5} weight={600} color="gilt" style={{ letterSpacing: 2.3 }}>{children}</T>{tick}
    </View>
  );
  if (t.style === 'gallery') return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 12 }, style]}>
      <T size={11} weight={600} color="ink2" style={{ letterSpacing: 2.6, textTransform: 'uppercase' }}>{children}</T>
      <View style={{ flex: 1, height: 1, backgroundColor: t.line }} />
    </View>
  );
  return <View style={[{ alignItems: center ? 'center' : 'flex-start' }, style]}><T size={12.5} weight={700} color="ink2">{children}</T></View>;
}
export function SectionHead({ title, action, onAction, style }) {
  const t = useT();
  if (t.classic) return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 20, marginTop: 38, marginBottom: 14 }, style]}>
      <Diamond size={6} />
      <T head weight={600} size={20}>{title}</T>
      <View style={{ flex: 1, height: 1, backgroundColor: t.line }} />
      {action ? <Pressable onPress={onAction} style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}><T head italic size={12.5} color="gilt">{action}</T><Icon name="ChevronRight" size={13} color="gilt" /></Pressable> : null}
    </View>
  );
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', paddingHorizontal: 20, marginTop: 30, marginBottom: 12 }, style]}>
      <T head weight={700} size={19}>{title}</T>
      {action ? <Pressable onPress={onAction} style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}><T size={13} color="ink2">{action}</T><Icon name="ChevronRight" size={14} color="ink2" /></Pressable> : null}
    </View>
  );
}

// ── 카드 · 버튼 ────────────────────────────────────────
export function Card({ children, style, onPress, pad = 16 }) {
  const t = useT();
  const base = [{ backgroundColor: t.surface, borderWidth: 1, borderColor: t.cardBorder, borderRadius: t.r, padding: pad, overflow: 'hidden' },
    t.style === 'modern' && !t.dark ? { shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 2 } : null, style];
  const inner = <>
    {children}
    {t.classic ? <View pointerEvents="none" style={{ position: 'absolute', top: 3, left: 3, right: 3, bottom: 3, borderWidth: 1, borderColor: alpha(t.gilt, 0.38) }} /> : null}
  </>;
  if (onPress) return <Pressable onPress={onPress} style={({ pressed }) => [...base, pressed && { opacity: 0.85 }]}>{inner}</Pressable>;
  return <View style={base}>{inner}</View>;
}

export function Btn({ children, kind = 'primary', icon, onPress, style, full, small, disabled }) {
  const t = useT();
  const k = { primary: [t.accent, t.accentInk, null], secondary: [t.sunk, t.ink, null], ghost: ['transparent', t.ink, t.line], ink: [t.ink, t.bg, null] }[kind];
  return (
    <Pressable onPress={disabled ? undefined : onPress} style={({ pressed }) => [{
      backgroundColor: k[0], height: small ? 36 : 50, paddingHorizontal: small ? 14 : 20, borderRadius: t.btnR, borderWidth: k[2] ? 1 : 0, borderColor: k[2] || 'transparent',
      flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, alignSelf: full ? 'stretch' : 'auto',
      transform: [{ scale: pressed ? 0.97 : 1 }], opacity: disabled ? 0.4 : 1 }, style]}>
      {icon ? <Icon name={icon} size={small ? 16 : 18} color={k[1]} /> : null}
      {children != null && children !== '' ? <T size={small ? 14 : 16} weight={600} color={k[1]} numberOfLines={1}>{children}</T> : null}
    </Pressable>
  );
}

export function Chip({ children, active, onPress, icon, style, textStyle }) {
  const t = useT();
  return (
    <Pressable onPress={onPress} style={[{ height: 34, paddingHorizontal: 13, borderRadius: t.btnR, flexDirection: 'row', alignItems: 'center', gap: 5, flexShrink: 0,
      backgroundColor: active ? t.ink : t.surface, borderWidth: active ? 0 : 1, borderColor: t.line }, style]}>
      {icon ? <Icon name={icon} size={15} color={active ? t.bg : t.ink} /> : null}
      <T size={14} weight={500} color={active ? t.bg : t.ink} style={textStyle}>{children}</T>
    </Pressable>
  );
}

export function Pill({ children, tone = 'soft', style }) {
  const t = useT();
  const c = { soft: [t.accentSoft, t.accent], sunk: [t.sunk, t.ink2], ink: [t.ink, t.bg] }[tone];
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 3, paddingHorizontal: 8, borderRadius: t.btnR, backgroundColor: c[0], alignSelf: 'flex-start' }, style]}><T size={11.5} weight={600} color={c[1]}>{children}</T></View>;
}

// ── 사진 ───────────────────────────────────────────────
// zoom: 눌러서 크게 보기. true 면 이 사진만, 사진 주소 배열이면 그 목록을 넘겨 가며 봐요.
export function Photo({ src, h, w = '100%', r, style, children, fit = 'cover', mono, label, pos, zoom, zoomIndex }) {
  const t = useT();
  const source = useSrc(src);
  const [badSrc, setBad] = useState(null);
  const bad = !!src && badSrc === src;
  const radius = r == null ? t.rSm : r;
  const small = (typeof h === 'number' && h < 96) || (typeof w === 'number' && w < 96);
  const body = (
    <View style={[{ width: w, height: h, borderRadius: radius, overflow: 'hidden', backgroundColor: t.sunk }, style]}>
      {source && !bad ? <Image source={source} resizeMode={fit} pos={pos} onError={() => setBad(src)} style={StyleSheet.absoluteFill} /> : null}
      {src && bad && !small ? <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}><Icon name="ImageOff" size={22} color="ink3" /></View> : null}
      {!source && mono ? <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontSize: small ? 18 : 44, color: t.ink3, opacity: 0.55, letterSpacing: 4, fontFamily: FONTS.latinUp[600] }}>{mono}</Text>
        {label && !small ? <Text style={{ fontSize: 12, color: t.ink3, marginTop: 6 }}>{label}</Text> : null}
      </View> : null}
      {children}
    </View>
  );
  if (!zoom || !src || bad) return body;
  const list = Array.isArray(zoom) ? zoom : [src];
  const at = Array.isArray(zoom) ? (zoomIndex != null ? zoomIndex : Math.max(0, zoom.indexOf(src))) : 0;
  return <Pressable onPress={() => openViewer(list, at)} style={{ width: w }}>{body}</Pressable>;
}

// ── 사진 크게 보기 (앱 어디서든 openViewer 로 열어요) ──
let viewerState = null; const viewerSubs = new Set();
const emitViewer = () => viewerSubs.forEach(f => f(viewerState));
let viewerSeq = 0;
export function openViewer(list, index = 0) { viewerState = { list: list.filter(Boolean), index, id: ++viewerSeq }; emitViewer(); }
export function closeViewer() { if (!viewerState) return false; viewerState = null; emitViewer(); return true; }
function ViewerPage({ src, w, h }) {
  const source = useSrc(src);
  return <View style={{ width: w, height: h, alignItems: 'center', justifyContent: 'center' }}>{source ? <Image source={source} resizeMode="contain" style={{ width: w, height: h }} /> : <Icon name="ImageOff" size={30} color="#999" />}</View>;
}
export function PhotoViewerHost() {
  const [v, setV] = useState(viewerState);
  useEffect(() => { viewerSubs.add(setV); return () => { viewerSubs.delete(setV); }; }, []);
  if (!v || !v.list.length) return null;
  return <ViewerBody key={v.id} v={v} />;
}
function ViewerBody({ v }) {
  const [box, setBox] = useState({ w: 0, h: 0 });
  const top = useTop();
  const [cur, setCur] = useState(v.index);
  const many = v.list.length > 1;
  return (
    <View onLayout={e => { const { width, height } = e.nativeEvent.layout; if (width !== box.w || height !== box.h) setBox({ w: width, h: height }); }} style={[StyleSheet.absoluteFill, { zIndex: 200, backgroundColor: '#000' }]}>
      {box.w > 0 ? <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} contentOffset={{ x: v.index * box.w, y: 0 }} scrollEnabled={many}
        onMomentumScrollEnd={e => setCur(Math.round(e.nativeEvent.contentOffset.x / box.w))}>
        {v.list.map((x, i) => <Pressable key={x + i} onPress={closeViewer}><ViewerPage src={x} w={box.w} h={box.h} /></Pressable>)}
      </ScrollView> : null}
      <Pressable onPress={closeViewer} hitSlop={10} style={{ position: 'absolute', right: 16, top: top + 10, width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' }}><Icon name="X" size={22} color="#fff" /></Pressable>
      {many ? <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 28, alignItems: 'center' }}><Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13 }}>{Math.min(cur, v.list.length - 1) + 1} / {v.list.length}</Text></View> : null}
    </View>
  );
}
export const Fill = ({ children, style }) => <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, style]}>{children}</View>;
// 사진 위 어두운 하단 (그라데이션 라이브러리 없이 띠를 겹쳐서)
export function Scrim({ start = 0.45, max = 0.6 }) {
  return <LinearGradient pointerEvents="none" colors={['rgba(0,0,0,0)', `rgba(0,0,0,${max})`]} locations={[start, 1]} style={StyleSheet.absoluteFill} />;
}

export function Avatar({ src, mono, size = 36, ring }) {
  const t = useT();
  const s = useSrc(src);
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, overflow: 'hidden', backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: ring || t.surface }}>
      {s ? <Image source={s} style={{ width: '100%', height: '100%' }} resizeMode="cover" /> : <T size={size * 0.34} weight={700} color="accentInk">{mono}</T>}
    </View>
  );
}

export function HScroll({ children, gap = 12, pad = 20, style }) {
  return <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[{ flexGrow: 0 }, style]} contentContainerStyle={{ paddingHorizontal: pad, gap }}>{children}</ScrollView>;
}

// ── 수첩 표지 ──────────────────────────────────────────
// 글자 폭 추정 (em): 한글·한자 1.0, 영문 대문자 .68, 소문자·숫자 .55, 공백 .3, 문장부호 .35
const emW = ch => {
  const c = ch.charCodeAt(0);
  if (c >= 0x1100) return 1.0;
  if (ch === ' ') return 0.3;
  if (/[.,:;!?'’·\-]/.test(ch)) return 0.35;
  if (/[A-Z]/.test(ch)) return 0.68;
  return 0.55;
};
const wordEm = w => [...w].reduce((a, c) => a + emW(c), 0);
export const COVER_TITLE_MAX = 16;          // 입력할 수 있는 제목 글자 수
export function fitCoverTitle(title, availPx, base, min, maxLines = 3) {
  let text = (title || '').trim().replace(/\s+/g, ' ');
  if ([...text].length > 24) text = [...text].slice(0, 23).join('') + '…';
  const words = text.split(' ');
  for (let fs = base; fs >= min - 0.01; fs -= 0.5) {
    const maxEm = (availPx * 0.95) / fs;
    if (words.some(w => wordEm(w) > maxEm)) continue;                      // 한 단어가 한 줄에 안 들어가면 더 작게
    const lines = []; let cur = '', curEm = 0;
    for (const w of words) {
      const we = wordEm(w);
      if (!cur) { cur = w; curEm = we; }
      else if (curEm + 0.3 + we <= maxEm) { cur += ' ' + w; curEm += 0.3 + we; }
      else { lines.push(cur); cur = w; curEm = we; }
    }
    if (cur) lines.push(cur);
    if (lines.length <= maxLines) return { lines, fs };
  }
  // 가장 작은 크기에서도 안 되면 글자 단위로 채우고 마지막에 …
  const maxEm = (availPx * 0.95) / min, lines = []; let cur = '', curEm = 0;
  for (const ch of [...text]) {
    const e = emW(ch);
    if (curEm + e > maxEm) { lines.push(cur.trim()); cur = ''; curEm = 0; if (lines.length === maxLines) break; }
    cur += ch; curEm += e;
  }
  if (lines.length < maxLines && cur) lines.push(cur.trim());
  else if (lines.length === maxLines) lines[maxLines - 1] = lines[maxLines - 1].replace(/.$/, '') + '…';
  return { lines, fs: min };
}

export function BookCover({ title, sub, cover = 'burgundy', w = 120, h = 160, photo, dates }) {
  const t = useT();
  const col = (COVERS[cover] || COVERS.burgundy).c;
  const s = w / 120;
  const p = useSrc(photo);
  
  const fit = fitCoverTitle(title || '이름 없는 수첩', w - 42 * s, (t.classic ? 15.5 : 15) * s, Math.max(5, 10 * s));
  return (
    <View style={{ width: w, height: h, borderTopLeftRadius: 3 * s, borderBottomLeftRadius: 3 * s, borderTopRightRadius: 8 * s, borderBottomRightRadius: 8 * s, backgroundColor: col, overflow: 'hidden',
      shadowColor: '#000', shadowOpacity: 0.28, shadowRadius: 12 * s, shadowOffset: { width: 0, height: 8 * s }, elevation: 5 }}>
      <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 6 * s, backgroundColor: 'rgba(0,0,0,0.12)' }} />
      <View style={{ position: 'absolute', left: 6 * s, top: 0, bottom: 0, width: 1 * s, backgroundColor: 'rgba(255,255,255,0.1)' }} />
      <View style={{ position: 'absolute', top: 0, bottom: 0, right: 16 * s, width: 4 * s, backgroundColor: 'rgba(0,0,0,0.22)' }} />
      {/* 금박 (시안과 동일): 얇은 금색 테두리 + 2px 띄운 바깥 선 — 모든 화면 스타일에서 */}
      <View pointerEvents="none" style={{ position: 'absolute', left: 11 * s - 2 * s - Math.max(0.5, 0.6 * s), right: 24 * s - 2 * s - Math.max(0.5, 0.6 * s), top: 8 * s - 2 * s - Math.max(0.5, 0.6 * s), bottom: 8 * s - 2 * s - Math.max(0.5, 0.6 * s), borderWidth: Math.max(0.5, 0.6 * s), borderColor: 'rgba(232,205,140,0.4)' }} />
      <View pointerEvents="none" style={{ position: 'absolute', left: 11 * s, right: 24 * s, top: 8 * s, bottom: 8 * s, borderWidth: Math.max(0.6, 0.8 * s), borderColor: 'rgba(232,205,140,0.7)' }} />
      {p
        ? <View style={{ position: 'absolute', left: 16 * s, right: 28 * s, top: 18 * s, height: h * 0.42, overflow: 'hidden', borderRadius: 2 * s }}><Image source={p} style={{ width: '100%', height: '100%' }} resizeMode="cover" /></View>
        : <View style={{ position: 'absolute', left: 16 * s, right: 28 * s, top: 18 * s, height: h * 0.42, borderRadius: 2 * s, backgroundColor: 'rgba(255,255,255,0.07)', borderWidth: Math.max(0.5, 0.7 * s), borderColor: 'rgba(232,205,140,0.35)', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="Feather" size={Math.max(8, 24 * s)} color="rgba(232,205,140,0.55)" stroke={1.3} />
          </View>}
      <View style={{ position: 'absolute', left: 16 * s, right: 26 * s, bottom: 16 * s }}>
        {(w < 70 ? [title || '이름 없는 수첩'] : fit.lines).map((ln, i) => <Text key={i} numberOfLines={w < 70 ? 2 : 1} allowFontScaling={false} style={{ fontFamily: FONTS.serif[700], fontSize: w < 70 ? 7 : fit.fs, lineHeight: (w < 70 ? 7 : fit.fs) * 1.25, color: '#F3DFAE' }}>{ln}</Text>)}
        {sub ? <Text numberOfLines={1} style={{ fontSize: 9.5 * s, marginTop: 5 * s, color: 'rgba(255,255,255,0.75)', fontFamily: FONTS.serif[400] }}>{sub}</Text> : null}
        {dates ? <Text numberOfLines={1} style={{ fontSize: 8.5 * s, marginTop: 2 * s, color: 'rgba(255,255,255,0.6)' }}>{dates}</Text> : null}
      </View>
    </View>
  );
}

// ── 겹침 화면: 시트 · 페이지 · 토스트 ────────────────────
function SheetView({ open, onClose, children: ch, title: ttl, height: hgt, half: hf }) {
  const t = useT();
  const lastView = useRef({ children: ch, title: ttl, height: hgt, half: hf });
  if (open) lastView.current = { children: ch, title: ttl, height: hgt, half: hf };
  const { children, title, height, half } = open ? { children: ch, title: ttl, height: hgt, half: hf } : lastView.current;
  const bottom = useBottom();
  const kb = useKeyboard();
  const top = useTop();
  const { height: H } = useWindowDimensions();
  const [mounted, setMounted] = useState(open);
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (open) { setMounted(true); Animated.timing(a, { toValue: 1, duration: 340, easing: Easing.out(Easing.cubic), useNativeDriver: nd }).start(); }
    else Animated.timing(a, { toValue: 0, duration: 260, easing: Easing.in(Easing.cubic), useNativeDriver: nd }).start(r => { if (!r || r.finished) setMounted(false); });   // 도중에 다시 열렸다면(끊긴 애니메이션) 닫지 않아요
  }, [open]);
  if (!mounted) return null;
  return (
    <View style={[StyleSheet.absoluteFill, { zIndex: 80 }]}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.32)', opacity: a }]}><Pressable style={{ flex: 1 }} onPress={onClose} /></Animated.View>
      <Animated.View style={{ position: 'absolute', left: 0, right: 0, bottom: kb, maxHeight: Math.min(H * (half ? 0.5 : 0.88), H - kb - top - 8), height, backgroundColor: t.surface, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingBottom: kb ? 12 : bottom + 8,
        transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [H, 0] }) }] }}>
        <View style={{ alignItems: 'center', paddingTop: 8, paddingBottom: 4 }}><View style={{ width: 36, height: 5, borderRadius: 3, backgroundColor: t.line }} /></View>
        {title ? <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 6, paddingBottom: 10 }}>
          <T head weight={700} size={19}>{title}</T>
          <Pressable onPress={onClose} style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: t.sunk, alignItems: 'center', justifyContent: 'center' }}><Icon name="X" size={17} /></Pressable>
        </View> : null}
        <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>{children}</ScrollView>
      </Animated.View>
    </View>
  );
}

// 시트는 어디서 열든 앱 맨 위(SheetHost)에 그려서, 스크롤 영역 안에서 밀려나지 않게 합니다.
const sheetReg = new Map();
const sheetSubs = new Set();
const emitSheets = () => sheetSubs.forEach(f => f());
// 안드로이드 뒤로가기: 열려 있는 맨 위 시트를 닫아요. 닫았으면 true.
export function closeTopSheet() {
  if (closeViewer()) return true;
  const open = [...sheetReg.values()].filter(p => p.open);
  if (!open.length) return false;
  const top = open[open.length - 1];
  if (top.onClose) top.onClose();
  return true;
}
export function SheetHost() {
  const [, force] = useState(0);
  useEffect(() => { const f = () => force(x => x + 1); sheetSubs.add(f); return () => sheetSubs.delete(f); }, []);
  return <>{[...sheetReg.entries()].map(([id, p]) => <SheetView key={id} {...p} />)}</>;
}
export function Sheet(props) {
  const id = useRef(Math.random().toString(36).slice(2)).current;
  React.useLayoutEffect(() => { sheetReg.set(id, props); emitSheets(); });
  useEffect(() => () => { sheetReg.delete(id); emitSheets(); }, []);
  return null;
}

// 도화지 안을 만지는 동안에는 페이지(스크롤)가 같이 움직이지 않도록 잠가요
let scrollLocked = false; const lockSubs = new Set();
export function setScrollLock(v) { if (scrollLocked === v) return; scrollLocked = v; lockSubs.forEach(f => f(v)); }
function useScrollLocked() { const [v, setV] = useState(scrollLocked); useEffect(() => { lockSubs.add(setV); return () => { lockSubs.delete(setV); }; }, []); return v; }
// 도화지 영역에 감싸 쓰는 속성: 터치가 시작되면 잠그고 끝나면 풀어요
export const canvasTouch = {
  onTouchStart: () => setScrollLock(true),
  onTouchEnd: () => setScrollLock(false),
  onTouchCancel: () => setScrollLock(false),
  ...(Platform.OS === 'web' ? { style: { touchAction: 'none', userSelect: 'none' } } : null),
};
export function Page({ children, onBack, title, right, transparent, bg, scroll = true, footer }) {
  const t = useT();
  const top = useTop();
  const kb = useKeyboard();
  const locked = useScrollLocked();
  useEffect(() => () => setScrollLock(false), []);
  const { width: W } = useWindowDimensions();
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(a, { toValue: 1, duration: 300, easing: Easing.out(Easing.cubic), useNativeDriver: nd }).start(); }, []);
  const back = () => Animated.timing(a, { toValue: 0, duration: 240, easing: Easing.in(Easing.cubic), useNativeDriver: nd }).start(() => (onBack || (() => nav.pop()))());
  const bgc = bg || t.bg;
  const dark = bg === '#000';
  const header = (
    <View style={{ paddingTop: top, backgroundColor: transparent ? 'transparent' : bgc, position: transparent ? 'absolute' : 'relative', top: 0, left: 0, right: 0, zIndex: 5 }}>
      <View style={{ height: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12 }}>
        <Pressable onPress={back} hitSlop={8} style={{ width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: transparent ? 'rgba(255,255,255,0.85)' : 'transparent' }}>
          <Icon name="ChevronLeft" size={24} color={transparent ? '#111' : t.ink} />
        </Pressable>
        <T size={16} weight={600} color={dark ? '#fff' : 'ink'} style={{ flex: 1, textAlign: 'center' }} numberOfLines={1}>{title}</T>
        <View style={{ minWidth: 40, alignItems: 'flex-end' }}>{right}</View>
      </View>
    </View>
  );
  return (
    <Animated.View style={[{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 60, backgroundColor: bgc, transform: [{ translateX: a.interpolate({ inputRange: [0, 1], outputRange: [W, 0] }) }] }, bg ? null : paperStyle(t)]}>
      {header}
      {scroll ? <ScrollView scrollEnabled={!locked} style={{ flex: 1 }} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" showsVerticalScrollIndicator={false}>{children}</ScrollView> : <View style={{ flex: 1 }}>{children}</View>}
      {footer}
      {kb ? <View style={{ height: kb }} /> : null}
    </Animated.View>
  );
}

export function Toast({ msg }) {
  const t = useT();
  const top = useTop();
  const a = useRef(new Animated.Value(0)).current;
  const [text, setText] = useState('');
  useEffect(() => { if (msg) setText(msg); Animated.timing(a, { toValue: msg ? 1 : 0, duration: 250, useNativeDriver: nd }).start(); }, [msg]);
  return (
    <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: top + 8, alignItems: 'center', zIndex: 120, opacity: a, transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [-20, 0] }) }] }}>
      <View style={{ backgroundColor: t.ink, borderRadius: t.btnR, paddingVertical: 10, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 6, maxWidth: '90%' }}>
        <Icon name="Check" size={16} color={t.bg} /><T size={14} weight={500} color={t.bg}>{text}</T>
      </View>
    </Animated.View>
  );
}

export function Seg({ options, value, onChange, style, scroll }) {
  const t = useT();
  const items = options.map(o => { const v = typeof o === 'string' ? o : o.v, l = typeof o === 'string' ? o : o.l; return { v, l, on: v === value }; });
  if (scroll) {
    // 항목이 많을 때: 같은 배경의 분할 버튼을 가로로 밀어 볼 수 있어요
    return (
      <View style={[{ backgroundColor: t.sunk, borderRadius: t.btnR, padding: 3 }, style]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 2 }}>
          {items.map(o => <Pressable key={o.v} onPress={() => onChange(o.v)} style={{ height: 32, paddingHorizontal: 14, borderRadius: t.btnR, alignItems: 'center', justifyContent: 'center', backgroundColor: o.on ? t.surface : 'transparent' }}>
            <T size={14} weight={o.on ? 600 : 500} color={o.on ? 'ink' : 'ink2'} numberOfLines={1}>{o.l}</T></Pressable>)}
        </ScrollView>
      </View>
    );
  }
  return (
    <View style={[{ flexDirection: 'row', backgroundColor: t.sunk, borderRadius: t.btnR, padding: 3 }, style]}>
      {items.map(o => <Pressable key={o.v} onPress={() => onChange(o.v)} style={{ flex: 1, height: 32, borderRadius: t.btnR, alignItems: 'center', justifyContent: 'center', backgroundColor: o.on ? t.surface : 'transparent' }}>
        <T size={14} weight={o.on ? 600 : 500} color={o.on ? 'ink' : 'ink2'} numberOfLines={1}>{o.l}</T></Pressable>)}
    </View>
  );
}

export function ListRow({ icon, title, sub, right, onPress, last }) {
  const t = useT();
  return (
    <Pressable onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14, borderBottomWidth: last ? 0 : 1, borderBottomColor: t.line }}>
      {icon ? <View style={{ width: 38, height: 38, borderRadius: t.rSm, backgroundColor: t.accentSoft, alignItems: 'center', justifyContent: 'center' }}><Icon name={icon} size={19} color="accent" /></View> : null}
      <View style={{ flex: 1, minWidth: 0 }}>
        <T size={15.5} weight={500}>{title}</T>
        {sub ? <T size={13} color="ink3" style={{ marginTop: 2 }}>{sub}</T> : null}
      </View>
      {right}
      <Icon name="ChevronRight" size={17} color="ink3" />
    </Pressable>
  );
}

export function Toggle({ on, onChange }) {
  const t = useT();
  return <Pressable onPress={() => onChange(!on)} style={{ width: 50, height: 30, borderRadius: 15, backgroundColor: on ? t.accent : t.sunk, justifyContent: 'center' }}>
    <View style={{ position: 'absolute', top: 2, left: on ? 22 : 2, width: 26, height: 26, borderRadius: 13, backgroundColor: '#fff', shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 2, shadowOffset: { width: 0, height: 1 } }} />
  </Pressable>;
}

export function Input({ style, hand, ...p }) {
  const t = useT();
  return <TextInput placeholderTextColor={t.ink3} selectionColor={t.accent} cursorColor={t.accent} {...p} style={[{ color: t.ink, fontSize: hand && t.hand ? 20 : 15, fontFamily: hand && t.hand ? FONTS.hand : fam(t, {}) }, Platform.OS === 'web' ? { outlineStyle: 'none' } : null, style]} />;
}
export function Field({ style, ...p }) {
  const t = useT();
  return <Input {...p} style={[{ height: 48, borderRadius: t.btnR === 999 ? 24 : t.rSm, borderWidth: 1, borderColor: t.cardBorder, backgroundColor: t.surface, paddingHorizontal: 14 }, style]} />;
}

export function Empty({ icon, text }) {
  return <View style={{ alignItems: 'center', padding: 40, gap: 10 }}><Icon name={icon} size={28} color="ink3" /><T size={14} color="ink3" style={{ textAlign: 'center' }}>{text}</T></View>;
}
export function PageHead({ kicker, title, sub }) {
  return (
    <View style={{ paddingHorizontal: 20, paddingTop: 4 }}>
      {kicker ? <Label>{kicker}</Label> : null}
      {title ? <H size={28} style={{ marginTop: 6 }}>{title}</H> : null}
      {sub ? <T size={14.5} color="ink2" style={{ marginTop: 8, lineHeight: 23 }}>{sub}</T> : null}
    </View>
  );
}
// 열 수가 정해진 격자. 실제 폭을 재서 칸 너비를 계산하므로 어떤 화면 폭에서도 줄이 어긋나지 않아요.
export function Grid({ cols = 3, gap = 8, rowGap, style, children }) {
  const [w, setW] = useState(0);
  const items = React.Children.toArray(children).filter(Boolean);
  const cw = w > 0 ? Math.floor((w - gap * (cols - 1)) / cols) : 0;
  return (
    <View style={style}>
      <View onLayout={e => { const nw = Math.floor(e.nativeEvent.layout.width); if (nw !== w) setW(nw); }} style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: gap, rowGap: rowGap == null ? gap : rowGap, opacity: cw ? 1 : 0 }}>
        {items.map((c, i) => <View key={(c && c.key) || i} style={{ width: cw || `${Math.floor(100 / cols) - 2}%` }}>{c}</View>)}
      </View>
    </View>
  );
}
export const Row = ({ children, style }) => <View style={[{ flexDirection: 'row' }, style]}>{children}</View>;
export const Spacer = ({ h = 16 }) => <View style={{ height: h }} />;
export function Dot({ size = 7, color }) { const t = useT(); return <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color || t.accent }} />; }
export function IconBtn({ icon, onPress, size = 40, color, badge }) {
  const t = useT();
  return <Pressable onPress={onPress} hitSlop={6} style={{ width: size, height: size, borderRadius: t.classic ? 2 : size / 2, backgroundColor: t.surface, borderWidth: 1, borderColor: t.cardBorder, alignItems: 'center', justifyContent: 'center' }}>
    <Icon name={icon} size={19} color={color} />
    {badge ? <View style={{ position: 'absolute', top: 8, right: 9, width: 8, height: 8, borderRadius: 4, backgroundColor: t.accent }} /> : null}
  </Pressable>;
}

// ── 권역 → 나라 → 도시 고르기 ─────────────────────────────
// 먼저 서유럽 · 동유럽 같은 큰 권역을 고르면 그 안의 나라가, 나라를 고르면 도시가 차례로 나타나요. multi 면 여러 도시를 담을 수 있어요.
export function CityPicker({ value = [], onChange, multi = true, only }) {
  const groups = CITY_GROUPS
    .map(g => ({ country: g.country, cities: only ? g.cities.filter(c => only.includes(c)) : g.cities }))
    .filter(g => g.cities.length);
  const regions = [...REGIONS.map(r => ({ name: r.name, countries: groups.filter(g => r.countries.includes(g.country)) })), { name: '기타', countries: groups.filter(g => !REGIONS.some(r => r.countries.includes(g.country))) }].filter(r => r.countries.length);
  const firstSel = value[0] ? countryOf(value[0]) : null;
  const [region, setRegion] = useState(firstSel ? regionOf(firstSel) : (regions[0] && regions[0].name));
  const curR = regions.find(r => r.name === region) || regions[0];
  const [country, setCountry] = useState(firstSel || (curR && curR.countries[0].country));
  const cur = (curR && curR.countries.find(g => g.country === country)) || (curR && curR.countries[0]);
  const countIn = g => g.cities.filter(c => value.includes(c)).length;
  const toggle = c => {
    if (!multi) return onChange([c]);
    onChange(value.includes(c) ? value.filter(x => x !== c) : [...value, c]);
  };
  const pickRegion = r => { setRegion(r.name); setCountry(r.countries[0].country); };
  return (
    <View>
      <T size={12.5} color="ink3" style={{ marginBottom: 8 }}>1. 어디로 가나요?</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {regions.map(r => {
          const n = r.countries.reduce((m, g) => m + countIn(g), 0);
          return <Chip key={r.name} active={r.name === (curR && curR.name)} onPress={() => pickRegion(r)}>{r.name}{n ? ` · ${n}` : ''}</Chip>;
        })}
      </View>
      {curR ? <>
        <T size={12.5} color="ink3" style={{ marginTop: 16, marginBottom: 8 }}>2. {curR.name}의 나라</T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {curR.countries.map(g => {
            const n = countIn(g);
            return <Chip key={g.country} active={g.country === (cur && cur.country)} onPress={() => setCountry(g.country)}>{g.country}{n ? ` · ${n}` : ''}</Chip>;
          })}
        </View>
      </> : null}
      {cur ? <>
        <T size={12.5} color="ink3" style={{ marginTop: 16, marginBottom: 8 }}>3. {cur.country}의 도시를 고르세요</T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {cur.cities.map(c => <Chip key={c} icon={value.includes(c) ? 'Check' : undefined} active={value.includes(c)} onPress={() => toggle(c)}>{c}</Chip>)}
        </View>
      </> : null}
      {multi && value.length ? <T size={13} color="accent" style={{ marginTop: 14 }}>선택한 도시 · {value.map(c => { const k = countryOf(c); return k ? `${c}(${k})` : c; }).join(', ')}</T> : null}
    </View>
  );
}
