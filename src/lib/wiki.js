// 위키백과 요약 (한국어) — 한 번 받으면 저장해 두고 오프라인에서도 보여 줘요
import { useEffect, useState } from 'react';
import { getKV, setKV } from './store';

export async function fetchWiki(title) {
  const k = 'wiki:' + title;
  const c = getKV(k, null);
  if (c) return c;
  const r = await fetch(`https://ko.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`);
  if (!r.ok) throw new Error('wiki ' + r.status);
  const j = await r.json();
  const out = { extract: j.extract || '', url: (j.content_urls && j.content_urls.mobile && j.content_urls.mobile.page) || `https://ko.wikipedia.org/wiki/${encodeURIComponent(title)}`, at: Date.now() };
  setKV(k, out);
  return out;
}

export function useWiki(title) {
  const [d, setD] = useState(() => (title ? getKV('wiki:' + title, null) : null));
  const [err, setErr] = useState(false);
  useEffect(() => {
    if (!title) return;
    let live = true;
    fetchWiki(title).then(x => live && setD(x)).catch(() => live && setErr(true));
    return () => { live = false; };
  }, [title]);
  return { data: d, err };
}
