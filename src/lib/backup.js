// 백업 · 복원 · JSON/CSV 내보내기
import { Platform } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as FS from 'expo-file-system/legacy';
import { dumpKV, getKV, setKV, loadKV, wipeKV } from './store';
import { allBlobs, readBase64, putRaw, clearAll as clearBlobs } from './blobs';
import { saveText } from './exporter';
import { todayYmd } from './util';

const VERSION = 1;
const q = s => `"${String(s == null ? '' : s).replace(/"/g, '""')}"`;

// 모든 수첩 · 사진 · 소리를 한 파일(.carnet = JSON)로
export async function exportBackup(onProgress) {
  const kv = dumpKV();
  const list = await allBlobs();
  const blobs = [];
  for (let i = 0; i < list.length; i++) {
    onProgress && onProgress(i / Math.max(1, list.length));
    const b = await readBase64(list[i].src).catch(() => null);
    if (b) blobs.push({ src: list[i].src, kind: list[i].kind, mime: b.mime, b64: b.b64 });
  }
  const json = JSON.stringify({ app: 'carnet', version: VERSION, at: Date.now(), kv, blobs });
  setKV('lastBackup', Date.now());
  await saveText(`carnet-backup-${todayYmd()}.carnet`, json, 'application/json');
  return { trips: (kv.trips || []).length, blobs: blobs.length, bytes: json.length };
}

async function readPickedText(asset) {
  if (Platform.OS === 'web') return asset.file ? asset.file.text() : (await fetch(asset.uri)).text();
  return FS.readAsStringAsync(asset.uri, { encoding: FS.EncodingType.UTF8 });
}

// replace: true = 지금 데이터를 지우고 백업으로 바꿈 / false = 없는 수첩만 더함
export async function importBackup({ replace = true } = {}) {
  const r = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true, multiple: false });
  if (r.canceled || !r.assets || !r.assets[0]) return null;
  const data = JSON.parse(await readPickedText(r.assets[0]));
  if (data.app !== 'carnet') throw new Error('Carnet 백업 파일이 아니에요');
  if (replace) await clearBlobs();
  const map = {};
  for (const b of data.blobs || []) map[b.src] = await putRaw({ b64: b.b64, mime: b.mime, kind: b.kind });
  // 기록 안의 사진 참조를 새로 저장된 주소로 바꿉니다
  let json = JSON.stringify(data.kv);
  for (const [oldSrc, newSrc] of Object.entries(map)) json = json.split(`"${oldSrc}"`).join(`"${newSrc}"`);
  const kv = JSON.parse(json);
  if (replace) await loadKV(kv, { replace: true });
  else {
    const existing = getKV('trips', []);
    const ids = new Set(existing.map(t => t.id));
    const fresh = (kv.trips || []).filter(t => !ids.has(t.id));
    setKV('trips', [...existing, ...fresh]);
    for (const t of fresh) for (const [k, v] of Object.entries(kv)) if (k.endsWith(':' + t.id) || k.includes(':' + t.id + ':')) setKV(k, v);
  }
  return { trips: (kv.trips || []).length, blobs: Object.keys(map).length };
}

export async function exportJson() {
  const kv = dumpKV(); const clean = {};
  Object.entries(kv).forEach(([k, v]) => { if (!k.startsWith('wiki:') && !k.startsWith('tmdb:')) clean[k] = v; });
  await saveText(`carnet-data-${todayYmd()}.json`, JSON.stringify(clean, null, 2), 'application/json');
}

export async function exportCsv() {
  const rows = [['수첩', '날짜', '시작', '끝', '장소', '종류', '위도', '경도', '메모', '사진수'].map(q).join(',')];
  getKV('trips', []).forEach(t => getKV('stays:' + t.id, []).slice().sort((a, b) => (a.day + a.time < b.day + b.time ? -1 : 1)).forEach(s => {
    rows.push([t.title, s.day, s.time, s.end, s.name || '', s.type === '?' ? '' : s.type, s.ll ? s.ll[0] : '', s.ll ? s.ll[1] : '', s.memo || '', (s.photos || []).length].map(q).join(','));
  }));
  await saveText(`carnet-places-${todayYmd()}.csv`, '﻿' + rows.join('\n'), 'text/csv');
  return rows.length - 1;
}

export async function eraseEverything() { await clearBlobs(); await wipeKV(); }
