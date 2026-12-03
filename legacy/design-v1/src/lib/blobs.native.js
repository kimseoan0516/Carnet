// 앱(iOS/Android): 사진 · 소리를 기기 문서 폴더에 파일로 저장해요. 참조는 'f:<파일명>'.
// (iOS 는 앱 업데이트 때 절대 경로가 바뀌므로 파일 이름만 저장합니다)
import * as FS from 'expo-file-system/legacy';

const DIR = FS.documentDirectory + 'carnet/';
let ready = null;
const ensure = () => (ready = ready || FS.makeDirectoryAsync(DIR, { intermediates: true }).catch(() => {}));
const nm = ext => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}.${ext}`;
const uriOf = src => DIR + src.slice(2);
const MIME = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', m4a: 'audio/mp4', mp4: 'audio/mp4', webm: 'audio/webm', caf: 'audio/x-caf', wav: 'audio/wav', mp3: 'audio/mpeg' };
const extOf = (uri, def) => { const m = /\.([a-z0-9]{2,4})(\?|$)/i.exec(uri || ''); return (m ? m[1] : def).toLowerCase(); };

export async function saveUri(uri, { kind = 'photo', ext } = {}) {
  await ensure();
  const e = ext || extOf(uri, kind === 'sound' ? 'm4a' : 'jpg');
  const name = `${kind}-${nm(e)}`;
  await FS.copyAsync({ from: uri, to: DIR + name });
  return 'f:' + name;
}
export async function delSrc(src) { if (src && src.startsWith('f:')) await FS.deleteAsync(uriOf(src), { idempotent: true }).catch(() => {}); }
export function resolveSync(src) { return src && src.startsWith('f:') ? uriOf(src) : src; }
export async function resolveUri(src) { return resolveSync(src); }
export async function readBase64(src) {
  const uri = resolveSync(src);
  const b64 = await FS.readAsStringAsync(uri, { encoding: FS.EncodingType.Base64 });
  return { mime: MIME[extOf(uri, 'jpg')] || 'application/octet-stream', b64 };
}
export async function allBlobs() {
  await ensure();
  const names = await FS.readDirectoryAsync(DIR).catch(() => []);
  const out = [];
  for (const n of names) {
    const info = await FS.getInfoAsync(DIR + n).catch(() => ({}));
    out.push({ src: 'f:' + n, kind: n.split('-')[0], size: info.size || 0, mime: MIME[extOf(n, 'jpg')] });
  }
  return out;
}
export async function putRaw({ b64, mime, kind }) {
  await ensure();
  const ext = Object.entries(MIME).find(([, m]) => m === mime);
  const name = `${kind}-${nm(ext ? ext[0] : 'jpg')}`;
  await FS.writeAsStringAsync(DIR + name, b64, { encoding: FS.EncodingType.Base64 });
  return 'f:' + name;
}
export async function usage() {
  const out = { photo: 0, relic: 0, sound: 0, misc: 0, count: 0 };
  (await allBlobs()).forEach(b => { out[b.kind] = (out[b.kind] || 0) + (b.size || 0); out.count++; });
  try { out.quota = await FS.getTotalDiskCapacityAsync(); out.usage = out.photo + out.relic + out.sound; } catch (e) {}
  return out;
}
export async function clearAll() { await FS.deleteAsync(DIR, { idempotent: true }).catch(() => {}); ready = null; }
