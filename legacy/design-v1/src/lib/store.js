// 작은 데이터(kv)는 메모리에 올려 두고 동기적으로 읽고, 바뀌면 AsyncStorage 에 저장합니다.
// (웹에서는 localStorage, 앱에서는 기기 저장소)  사진 · 소리는 blobs.js 가 따로 맡아요.
import { useCallback, useRef, useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const PREFIX = 'carnet:';
const cache = new Map();
const keyListeners = new Map();
const allListeners = new Set();
let version = 0;

function notify(k) {
  version++;
  (keyListeners.get(k) || []).forEach(f => f());
  allListeners.forEach(f => f(k));
}

export async function initStore() {
  try {
    const keys = (await AsyncStorage.getAllKeys()).filter(k => k.startsWith(PREFIX));
    const rows = await AsyncStorage.multiGet(keys);
    rows.forEach(([k, v]) => { try { cache.set(k.slice(PREFIX.length), JSON.parse(v)); } catch (e) {} });
  } catch (e) { console.warn('저장소를 열 수 없어요', e); }
}

export const getKV = (k, def) => (cache.has(k) ? cache.get(k) : def);
export function setKV(k, v) {
  if (v === undefined) return delKV(k);
  cache.set(k, v); notify(k);
  AsyncStorage.setItem(PREFIX + k, JSON.stringify(v)).catch(e => console.warn('저장 실패', k, e));
}
export function delKV(k) {
  cache.delete(k); notify(k);
  AsyncStorage.removeItem(PREFIX + k).catch(() => {});
}
export const kvKeys = (prefix = '') => [...cache.keys()].filter(k => k.startsWith(prefix));

export function useKV(key, def) {
  const dRef = useRef(def);
  const subscribe = useCallback(cb => {
    let s = keyListeners.get(key); if (!s) keyListeners.set(key, s = new Set());
    s.add(cb); return () => s.delete(cb);
  }, [key]);
  const snap = useSyncExternalStore(subscribe, () => (cache.has(key) ? cache.get(key) : dRef.current));
  const set = useCallback(v => setKV(key, typeof v === 'function' ? v(getKV(key, dRef.current)) : v), [key]);
  return [snap, set];
}

// 아무 키나 바뀌면 다시 그리는 훅 (통계 · 합산용)
export function useStoreVersion() {
  return useSyncExternalStore(cb => { allListeners.add(cb); return () => allListeners.delete(cb); }, () => version);
}

export function dumpKV() { const o = {}; cache.forEach((v, k) => { o[k] = v; }); return o; }
export async function loadKV(obj, { replace = true } = {}) {
  if (replace) { for (const k of [...cache.keys()]) delKV(k); }
  for (const [k, v] of Object.entries(obj)) setKV(k, v);
}
export async function wipeKV() { for (const k of [...cache.keys()]) delKV(k); }
