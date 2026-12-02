// 이미지 주소('img/…' 번들, 'db:' 웹 저장, 'f:' 앱 파일, http/file) → <Image source> 로 쓸 수 있는 값
import { useEffect, useState } from 'react';
import { ASSETS } from '../assets';
import { resolveSync, resolveUri } from './blobs';

export function sourceSync(src) {
  if (!src) return null;
  if (ASSETS[src]) return ASSETS[src];
  const u = resolveSync(src);
  return u ? { uri: u } : null;
}

export function useSrc(src) {
  const [s, setS] = useState(() => sourceSync(src));
  useEffect(() => {
    let live = true;
    const cur = sourceSync(src);
    if (cur || !src) { setS(cur); return; }
    resolveUri(src).then(u => { if (live) setS(u ? { uri: u } : null); });
    return () => { live = false; };
  }, [src]);
  return s;
}

// 일반 URI 문자열이 필요할 때 (오디오 · 지도 · 내보내기)
export async function srcUri(src) {
  if (ASSETS[src]) { const { Asset } = require('expo-asset'); const a = Asset.fromModule(ASSETS[src]); await a.downloadAsync(); return a.localUri || a.uri; }
  return resolveUri(src);
}

// 지도 핀(HTML)처럼 문자열 주소가 필요한 곳용
import { Image as RNImage } from 'react-native';
export function srcUriSync(src) {
  const s = sourceSync(src);
  if (!s) return '';
  if (typeof s === 'number') { const r = RNImage.resolveAssetSource(s); return r ? r.uri : ''; }
  return s.uri || '';
}
