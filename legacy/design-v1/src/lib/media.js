// 사진 고르기 · EXIF · 크기 줄이기 · 녹음 (expo-image-picker / image-manipulator / audio)
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import { Platform } from 'react-native';
import { saveUri } from './blobs';

// EXIF 시각 "2026:11:21 14:05:33" → ms (촬영지 현지 시각으로 보고 기기 시간대로 해석)
function parseExifTime(v) {
  if (!v) return null;
  const m = /^(\d{4})[:\-](\d{2})[:\-](\d{2})[ T](\d{2}):(\d{2}):(\d{2})/.exec(String(v));
  if (!m) return null;
  return new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]).getTime();
}
function exifLL(ex) {
  if (!ex) return null;
  let lat = ex.GPSLatitude, lon = ex.GPSLongitude;
  if (typeof lat !== 'number' || typeof lon !== 'number') return null;
  if (ex.GPSLatitudeRef === 'S') lat = -Math.abs(lat);
  if (ex.GPSLongitudeRef === 'W') lon = -Math.abs(lon);
  return isFinite(lat) && isFinite(lon) && (lat || lon) ? [lat, lon] : null;
}

// 크기를 줄여 저장하고 참조를 돌려줍니다. 실패하면 원본을 그대로 저장.
export async function storePhoto(uri, { max = 1600, kind = 'photo' } = {}) {
  try {
    const r = await ImageManipulator.manipulateAsync(uri, [{ resize: { width: max } }], { compress: 0.85, format: ImageManipulator.SaveFormat.JPEG });
    return await saveUri(r.uri, { kind, ext: 'jpg' });
  } catch (e) {
    return saveUri(uri, { kind });
  }
}

// 이미지 크기가 작으면 resize 가 키워 버릴 수 있어 먼저 크기를 확인합니다
async function shrinkSafe(uri, w, max = 1600) {
  if (w && w <= max) return saveUri(uri, { kind: 'photo', ext: 'jpg' });
  return storePhoto(uri, { max });
}

// 앨범에서 여러 장 고르기 — 촬영 시각 · 위치(EXIF)를 함께 돌려줍니다
export async function pickPhotos({ multiple = true } = {}) {
  const r = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'], allowsMultipleSelection: multiple, exif: true, quality: 1, selectionLimit: multiple ? 200 : 1,
  });
  if (r.canceled) return [];
  return r.assets.map(a => ({
    uri: a.uri, w: a.width, name: a.fileName || a.uri.split('/').pop(), size: a.fileSize || 0,
    ts: parseExifTime(a.exif && (a.exif.DateTimeOriginal || a.exif.DateTimeDigitized || a.exif.DateTime)) || null,
    ll: exifLL(a.exif), lastModified: a.lastModified || null,
  }));
}

export async function takePhoto() {
  try {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) return null;
  } catch (e) {}
  const r = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 1, exif: true });
  if (r.canceled) return null;
  const a = r.assets[0];
  return { uri: a.uri, w: a.width, name: a.fileName || 'camera.jpg', ts: Date.now(), ll: exifLL(a.exif) };
}

export { shrinkSafe as storePhotoFromAsset };

// 유물 스캔 보정: 대비·밝기 — 웹은 canvas filter, 앱은 manipulator 로 처리할 수 있는 만큼(밝기 보정은 앱에서 미지원)
export async function filterToStore(uri, { contrast = 100, brightness = 100 } = {}) {
  if (Platform.OS === 'web') {
    const img = await new Promise((res, rej) => { const i = new window.Image(); i.onload = () => res(i); i.onerror = rej; i.src = uri; });
    const s = Math.min(1, 1400 / Math.max(img.width, img.height));
    const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
    const g = c.getContext('2d'); g.filter = `contrast(${contrast}%) brightness(${brightness}%)`; g.drawImage(img, 0, 0, c.width, c.height);
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.88));
    const { saveBlob } = require('./blobs');
    return saveBlob(blob, { kind: 'relic' });
  }
  return storePhoto(uri, { max: 1400, kind: 'relic' });
}
