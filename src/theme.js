// 디자인 토큰 — 프로토타입의 CSS 변수를 RN 에서 쓸 수 있는 객체로 옮겼어요.
import React, { createContext, useContext } from 'react';

// oklch 는 RN 에서 못 쓰므로 같은 색을 hex 로 옮겼습니다.
export const COVERS = {
  burgundy: { name: '버건디', c: '#7B2B25', d: '#D98C84' },
  ink:      { name: '잉크',   c: '#2F4B7C', d: '#8FB1E8' },
  olive:    { name: '올리브', c: '#5E6B2B', d: '#B5C57B' },
  ochre:    { name: '오커',   c: '#B07A25', d: '#E0B063' },
  plum:     { name: '플럼',   c: '#6C2E57', d: '#D79CC4' },
  teal:     { name: '청록',   c: '#2D6A6A', d: '#86C3C0' },
};
export const CITIES = ['빈', '잘츠부르크', '인스부르크', '드레스덴', '런던', '파리', '프라하', '부다페스트'];

const mix = (a, b, p) => {                       // a 를 p(0~1) 만큼 b 와 섞기
  const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
  const x = h(a), y = h(b);
  return '#' + x.map((v, i) => Math.round(v * p + y[i] * (1 - p)).toString(16).padStart(2, '0')).join('');
};
export const alpha = (hex, a) => {
  const h = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  return `rgba(${h[0]},${h[1]},${h[2]},${a})`;
};

export const STYLE_PRESETS = {
  classic: {
    label: '클래식',
    light: { bg: '#F1E9D8', surface: '#F8F2E4', sunk: '#E6DBC4', ink: '#241C13', ink2: '#5C4F3E', ink3: '#93856C', line: 'rgba(70,52,28,0.2)', gilt: '#A3813A' },
    dark:  { bg: '#15110C', surface: '#1E1912', sunk: '#2A231A', ink: '#EEE4CD', ink2: '#BBAD90', ink3: '#857860', line: 'rgba(238,228,205,0.15)', gilt: '#C9A962' },
    radius: 2, classic: true, label_upper: true,
  },
  notebook: {
    label: '수첩',
    light: { bg: '#F3EEE4', surface: '#FBF8F2', sunk: '#EAE3D6', ink: '#2B2620', ink2: '#6B6257', ink3: '#9C9284', line: 'rgba(43,38,32,0.12)' },
    dark:  { bg: '#171513', surface: '#211E1A', sunk: '#2B2722', ink: '#EFE8DC', ink2: '#B3A999', ink3: '#7D7468', line: 'rgba(239,232,220,0.12)' },
    radius: 14,
  },
  modern: {
    label: '모던',
    light: { bg: '#F4F4F2', surface: '#FFFFFF', sunk: '#EAEAE6', ink: '#17171A', ink2: '#5E5E66', ink3: '#9A9AA2', line: 'rgba(23,23,26,0.08)' },
    dark:  { bg: '#0E0E10', surface: '#1B1B1E', sunk: '#26262A', ink: '#F2F2F4', ink2: '#A6A6AE', ink3: '#6E6E76', line: 'rgba(242,242,244,0.09)' },
    radius: 22, noBorder: true, sans: true,
  },
  gallery: {
    label: '갤러리',
    light: { bg: '#FAF9F6', surface: '#FAF9F6', sunk: '#EFEDE8', ink: '#111110', ink2: '#55534E', ink3: '#94918A', line: 'rgba(17,17,16,0.14)' },
    dark:  { bg: '#0B0B0A', surface: '#0B0B0A', sunk: '#1C1B19', ink: '#F4F2EC', ink2: '#ADA99F', ink3: '#6F6C65', line: 'rgba(244,242,236,0.16)' },
    radius: 4, label_upper: true,
  },
};

// 글꼴: RN 은 굵기마다 다른 글꼴 이름이 필요해요 (App.js 에서 불러옴)
const WEB = typeof document !== 'undefined';
const stack = (name, kind) => (WEB ? `${name}, ${kind === 'hand' ? '"Malgun Gothic", cursive' : kind === 'latin' ? 'Georgia, "Times New Roman", serif' : '"Noto Serif KR", "Batang", "AppleMyungjo", "Malgun Gothic", serif'}` : name);
export const FONTS = {
  serif: { 400: stack('GowunBatang_400Regular'), 600: stack('GowunBatang_700Bold'), 700: stack('GowunBatang_700Bold') },
  notoSerif: { 400: 'NotoSerifKR_400Regular', 600: 'NotoSerifKR_600SemiBold', 700: 'NotoSerifKR_700Bold' },
  latin: { 400: stack('CormorantGaramond_500Medium_Italic', 'latin'), 600: stack('CormorantGaramond_600SemiBold_Italic', 'latin'), 700: stack('CormorantGaramond_600SemiBold_Italic', 'latin') },
  latinUp: { 400: stack('CormorantGaramond_500Medium', 'latin'), 600: stack('CormorantGaramond_600SemiBold', 'latin'), 700: stack('CormorantGaramond_600SemiBold', 'latin') },
  hand: stack('NanumSeHwa', 'hand'),            // 나눔손글씨 세화체 (assets/fonts)
};

export function makeTheme(styleKey, dark, coverKey, hand) {
  const p = STYLE_PRESETS[styleKey] || STYLE_PRESETS.classic;
  const c = p[dark ? 'dark' : 'light'];
  const cov = COVERS[coverKey] || COVERS.burgundy;
  const accent = dark ? cov.d : cov.c;
  const classic = !!p.classic;
  const serif = p.sans ? null : (FONTS.serif);
  return {
    ...c, accent, cover: cov.c, dark, classic, style: styleKey,
    gilt: c.gilt || accent,
    accentSoft: mix(accent, c.surface, 0.14),
    accentInk: dark ? '#141210' : '#FFFFFF',
    r: p.radius, rSm: classic ? 2 : Math.max(3, p.radius - 6),
    btnR: classic ? 2 : 999,
    cardBorder: p.noBorder ? 'transparent' : c.line,
    serif,                                   // 제목 · 본문 글꼴 (null 이면 시스템 글꼴)
    hand: !!hand,
    labelColor: classic ? c.gilt : c.ink3,
    labelUpper: !!p.label_upper,
  };
}

// 시안의 양피지 질감: 위쪽 은은한 빛 + 아주 옅은 노이즈 (웹 전용)
const NOISE = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.35  0 0 0 0 0.27  0 0 0 0 0.15  0 0 0 0.07 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";
const NOISE_DARK = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 0.9  0 0 0 0 0.7  0 0 0 0.04 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";
export const paperStyle = t => (typeof document !== 'undefined' && t.classic
  ? { backgroundImage: t.dark ? NOISE_DARK : `radial-gradient(ellipse at 50% 0%, rgba(255,250,235,0.55), transparent 60%), ${NOISE}` }
  : null);

export const ThemeCtx = createContext(makeTheme('classic', false, 'burgundy', true));
export const useT = () => useContext(ThemeCtx);
