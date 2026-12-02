// 날짜 · 거리 · 문자열 도우미

export const pad = n => String(n).padStart(2, '0');
export const WEEK = ['일', '월', '화', '수', '목', '금', '토'];

export const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseYmd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const todayYmd = () => ymd(new Date());
export const addDays = (s, n) => { const d = parseYmd(s); d.setDate(d.getDate() + n); return ymd(d); };
export const diffDays = (a, b) => Math.round((parseYmd(b) - parseYmd(a)) / 86400000);
export const rangeDays = (a, b) => { const out = []; for (let i = 0; i <= diffDays(a, b); i++) out.push(addDays(a, i)); return out; };
export const weekOf = s => WEEK[parseYmd(s).getDay()];
export const fmtDot = s => s.replace(/-/g, '. ');                 // 2026. 11. 21
export const fmtMD = s => { const d = parseYmd(s); return `${d.getMonth() + 1}월 ${d.getDate()}일`; };
export const fmtMDdot = s => { const d = parseYmd(s); return `${pad(d.getMonth() + 1)}.${pad(d.getDate())}`; };
export const fmtRange = (a, b) => a === b ? fmtDot(a) : `${fmtDot(a)} — ${a.slice(0, 4) === b.slice(0, 4) ? fmtDot(b.slice(5)) : fmtDot(b)}`;
export const fmtClock = (d = new Date()) => `${d.getHours() < 12 ? '오전' : '오후'} ${d.getHours() % 12 || 12}:${pad(d.getMinutes())}`;
export const hhmm = d => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
export const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
export const fromMin = m => `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`;
export const fmtDur = min => min >= 60 ? `${Math.floor(min / 60)}시간 ${min % 60 ? (min % 60) + '분' : ''}`.trim() : `${Math.max(1, Math.round(min))}분`;
export const fmtDist = m => m >= 1000 ? `${(m / 1000).toFixed(1)}km` : `${Math.round(m / 10) * 10}m`;
export const uid = (p = 'x') => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export function haversine(a, b) {
  if (!a || !b) return 0;
  const R = 6371000, rad = x => x * Math.PI / 180;
  const dLat = rad(b[0] - a[0]), dLon = rad(b[1] - a[1]);
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

export function timeOfDay(h) { return h < 6 ? '새벽' : h < 11 ? '아침' : h < 14 ? '낮' : h < 18 ? '오후' : h < 22 ? '저녁' : '밤'; }

export function download(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
export const downloadText = (txt, name, type = 'text/plain') => download(new Blob([txt], { type: type + ';charset=utf-8' }), name);

export const sleep = ms => new Promise(r => setTimeout(r, ms));
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export function seeded(seed) { let s = seed; return () => (s = (s * 9301 + 49297) % 233280) / 233280; }
