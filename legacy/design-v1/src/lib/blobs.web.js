// 웹: 사진 · 소리를 IndexedDB 에 Blob 으로 저장해요. 참조는 'db:<id>'.
const DB = 'carnet-blobs', ST = 'blobs';
let dbp = null;
function open() {
  if (!dbp) dbp = new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => { r.result.createObjectStore(ST, { keyPath: 'id', autoIncrement: true }); };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
  return dbp;
}
const tx = async (mode, fn) => {
  const db = await open();
  return new Promise((res, rej) => { const t = db.transaction(ST, mode); const out = fn(t.objectStore(ST)); t.oncomplete = () => res(out && out.result !== undefined ? out.result : undefined); t.onerror = () => rej(t.error); });
};
const urls = new Map();

async function putBlob(blob, kind) {
  const id = await tx('readwrite', s => s.add({ blob, kind, size: blob.size, mime: blob.type }));
  return 'db:' + id;
}
export async function saveUri(uri, { kind = 'photo' } = {}) {
  const blob = await (await fetch(uri)).blob();
  const src = await putBlob(blob, kind);
  return src;
}
export async function saveBlob(blob, { kind = 'photo' } = {}) { return putBlob(blob, kind); }
export async function delSrc(src) {
  if (!src || !src.startsWith('db:')) return;
  const id = +src.slice(3);
  await tx('readwrite', s => s.delete(id));
  const u = urls.get(id); if (u) { URL.revokeObjectURL(u); urls.delete(id); }
}
export function resolveSync(src) { return src && src.startsWith('db:') ? (urls.get(+src.slice(3)) || '') : src; }
export async function resolveUri(src) {
  if (!src) return '';
  if (!src.startsWith('db:')) return src;
  const id = +src.slice(3);
  if (urls.has(id)) return urls.get(id);
  const rec = await tx('readonly', s => s.get(id));
  if (!rec || !rec.blob) return '';
  const u = URL.createObjectURL(rec.blob); urls.set(id, u); return u;
}
export async function getBlobOf(src) {
  if (!src) return null;
  if (!src.startsWith('db:')) return (await fetch(src)).blob();
  const rec = await tx('readonly', s => s.get(+src.slice(3)));
  return rec ? rec.blob : null;
}
export async function readBase64(src) {
  const blob = await getBlobOf(src);
  if (!blob) return null;
  const data = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob); });
  return { mime: blob.type, b64: String(data).split(',')[1] };
}
export async function allBlobs() {
  return tx('readonly', s => s.getAll()).then(rows => (rows || []).map(r => ({ src: 'db:' + r.id, kind: r.kind, size: r.size, mime: r.mime })));
}
export async function putRaw({ b64, mime, kind }) {
  const bin = atob(b64); const u8 = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  return putBlob(new Blob([u8], { type: mime }), kind);
}
export async function usage() {
  const out = { photo: 0, relic: 0, sound: 0, misc: 0, count: 0 };
  (await allBlobs()).forEach(b => { out[b.kind] = (out[b.kind] || 0) + (b.size || 0); out.count++; });
  try { const e = await navigator.storage.estimate(); out.usage = e.usage; out.quota = e.quota; } catch (e) {}
  return out;
}
export async function clearAll() { await tx('readwrite', s => s.clear()); urls.clear(); }
