// 곡 검색 — Apple Music(iTunes Search API). 키가 필요 없고 제목·가수·앨범 이름 어느 것으로 찾아도 돼요.
// (한국 스토어 지정은 결과가 비어 오는 경우가 있어 쓰지 않아요.) Spotify 검색은 로그인 키가 있어야 해서 쓰지 않고, 고른 곡은 Apple Music · Spotify 로 바로 열 수 있어요.
const API = 'https://itunes.apple.com';
const art = u => (u ? u.replace(/\/\d+x\d+bb\./, '/300x300bb.') : '');

const song = r => ({ t: r.trackName, a: r.artistName, album: r.collectionName || '', art: art(r.artworkUrl100), url: r.trackViewUrl || '', no: r.trackNumber || 0, cid: r.collectionId });
const album = r => ({ cid: r.collectionId, album: r.collectionName, a: r.artistName, art: art(r.artworkUrl100), year: (r.releaseDate || '').slice(0, 4), n: r.trackCount });

// 10초 안에 안 오면 끊고, 한 번 더 시도해요 (iTunes 가 가끔 첫 요청을 거절해요)
async function get(path, params, tries = 2) {
  let last;
  for (let i = 0; i < tries; i++) {
    const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const to = setTimeout(() => ctl && ctl.abort(), 10000);
    try {
      const res = await fetch(`${API}${path}?${new URLSearchParams({ lang: 'ko_kr', ...params })}`, ctl ? { signal: ctl.signal } : undefined);
      if (!res.ok) throw new Error('music ' + res.status);
      const j = JSON.parse(await res.text());
      clearTimeout(to); return j;
    } catch (e) { clearTimeout(to); last = e; await new Promise(r => setTimeout(r, 500)); }
  }
  throw last;
}

// 입력한 글자로 곡 · 앨범을 함께 찾아요
export async function searchMusic(term) {
  const q = term.trim();
  if (!q) return { songs: [], albums: [] };
  const base = { term: q, limit: '15' };
  const [s, a] = await Promise.all([
    get('/search', { ...base, media: 'music', entity: 'song' }),
    get('/search', { ...base, media: 'music', entity: 'album', limit: '8' }),
  ]);
  const seen = new Set();
  const songs = (s.results || []).filter(r => r.trackName).map(song).filter(x => { const k = (x.t + '|' + x.a).toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; });
  return { songs, albums: (a.results || []).filter(r => r.collectionName).map(album) };
}

// 앨범에 담긴 곡 목록
export async function albumTracks(cid) {
  const r = await get('/lookup', { id: String(cid), entity: 'song' });
  return (r.results || []).filter(x => x.wrapperType === 'track' && x.trackName).map(song).sort((x, y) => x.no - y.no);
}
