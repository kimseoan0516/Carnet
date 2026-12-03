// TMDB 연결. 기본 키는 .env.local 의 EXPO_PUBLIC_TMDB_TOKEN(읽기 전용 토큰).
// 앱 번들에 포함되므로 읽기 전용 토큰만 쓴다. 설정에 직접 넣은 키/토큰이 있으면 그쪽이 우선.
const ENV = (process.env.EXPO_PUBLIC_TMDB_TOKEN || '').trim();
const API = 'https://api.themoviedb.org/3';

export const tmdbKey = override => (override || '').trim() || ENV;
export const posterUrl = (path, size = 'w342') => (path ? `https://image.tmdb.org/t/p/${size}${path}` : null);

async function get(key, path, params) {
  const isToken = key.length >= 40;
  const q = new URLSearchParams({ ...params, ...(isToken ? {} : { api_key: key }) });
  const res = await fetch(`${API}${path}?${q}`, { headers: isToken ? { Authorization: 'Bearer ' + key, accept: 'application/json' } : { accept: 'application/json' } });
  if (!res.ok) throw new Error('TMDB ' + res.status);
  return res.json();
}

const inflight = new Map();
const once = (k, fn) => { if (inflight.has(k)) return inflight.get(k); const p = fn().finally(() => inflight.delete(k)); inflight.set(k, p); return p; };

async function searchMovie(key, film, needPoster) {
  const ok = m => !needPoster || m.poster_path;
  const r = await get(key, '/search/movie', { query: film.o, year: String(film.y), language: 'ko-KR', include_adult: 'false' });
  let hit = (r.results || []).find(m => ok(m) && (m.release_date || '').startsWith(String(film.y)));
  if (!hit) {
    const r2 = await get(key, '/search/movie', { query: film.o, language: 'ko-KR' });
    hit = (r2.results || []).find(m => ok(m) && Math.abs(Number((m.release_date || '0').slice(0, 4)) - film.y) <= 1);
  }
  return hit || null;
}

// 영화 포스터 URL. 못 찾으면 '' (다시 묻지 않게 저장), 네트워크/키 오류면 throw (저장하지 않음)
export function findPoster(key, film) {
  return once('p' + film.id, async () => { const hit = await searchMovie(key, film, true); return hit ? posterUrl(hit.poster_path) : ''; });
}

// 상세: 감독 · 러닝타임 · 한국 기준 시청 제공처. 못 찾으면 { none: true }, 오류면 throw
export function findDetails(key, film) {
  return once('d' + film.id, async () => {
    const hit = await searchMovie(key, film, false);
    if (!hit) return { none: true, at: Date.now() };
    const [d, w] = await Promise.all([
      get(key, `/movie/${hit.id}`, { language: 'ko-KR', append_to_response: 'credits' }),
      get(key, `/movie/${hit.id}/watch/providers`, {}).catch(() => null),
    ]);
    const c = w && w.results && w.results.KR;
    const merged = new Map();
    [['flatrate', '구독'], ['rent', '대여'], ['buy', '구매']].forEach(([k, label]) => {
      [...((c && c[k]) || [])].sort((a, b) => a.display_priority - b.display_priority).forEach(p => {
        const name = p.provider_name.replace(/\s+(Standard|Basic|Premium)?\s*with Ads$|\s+Amazon Channel$/i, '').trim();
        if (!merged.has(name)) merged.set(name, { name, logo: posterUrl(p.logo_path, 'w92'), types: [] });
        const m = merged.get(name); if (!m.types.includes(label)) m.types.push(label);
      });
    });
    return {
      tid: hit.id, at: Date.now(),
      runtime: d.runtime || null,
      director: ((d.credits && d.credits.crew) || []).filter(x => x.job === 'Director').map(x => x.name).join(', ') || null,
      link: (c && c.link) || null,
      providers: [...merged.values()],
    };
  });
}
