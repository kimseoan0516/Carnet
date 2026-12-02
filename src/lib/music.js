// 곡 검색 — Apple Music(iTunes Search API). 키가 필요 없고 제목·가수·앨범 이름 어느 것으로 찾아도 돼요.
// (한국 스토어 지정은 결과가 비어 오는 경우가 있어 쓰지 않아요.) Spotify 검색은 로그인 키가 있어야 해서 쓰지 않고, 고른 곡은 Apple Music · Spotify 로 바로 열 수 있어요.
const API = 'https://itunes.apple.com';
const art = u => (u ? u.replace(/\/\d+x\d+bb\./, '/300x300bb.') : '');

const song = r => ({ t: r.trackName, a: r.artistName, album: r.collectionName || '', art: art(r.artworkUrl100), url: r.trackViewUrl || '', no: r.trackNumber || 0, cid: r.collectionId });
const album = r => ({ cid: r.collectionId, album: r.collectionName, a: r.artistName, art: art(r.artworkUrl100), year: (r.releaseDate || '').slice(0, 4), n: r.trackCount });

async function get(path, params) {
  const res = await fetch(`${API}${path}?${new URLSearchParams(params)}`);
  if (!res.ok) throw new Error('music ' + res.status);
  return res.json();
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
  return { songs: (s.results || []).filter(r => r.trackName).map(song), albums: (a.results || []).filter(r => r.collectionName).map(album) };
}

// 앨범에 담긴 곡 목록
export async function albumTracks(cid) {
  const r = await get('/lookup', { id: String(cid), entity: 'song' });
  return (r.results || []).filter(x => x.wrapperType === 'track' && x.trackName).map(song).sort((x, y) => x.no - y.no);
}
