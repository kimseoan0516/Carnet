// 파일로 내보내기 — 웹은 다운로드, 앱은 공유 시트
import { Platform } from 'react-native';
import * as Sharing from 'expo-sharing';
import * as FS from 'expo-file-system/legacy';
import { captureRef } from 'react-native-view-shot';

function webDownload(href, name) {
  const a = document.createElement('a'); a.href = href; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
}

export async function saveViewAsImage(ref, name = 'carnet.png') {
  if (Platform.OS === 'web') {
    const data = await captureRef(ref, { format: 'png', quality: 1, result: 'data-uri' });
    webDownload(data, name); return true;
  }
  const uri = await captureRef(ref, { format: 'png', quality: 1, result: 'tmpfile' });
  if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: name });
  return true;
}

export async function saveText(name, text, mime = 'text/plain') {
  if (Platform.OS === 'web') {
    const url = URL.createObjectURL(new Blob([text], { type: mime + ';charset=utf-8' }));
    webDownload(url, name); setTimeout(() => URL.revokeObjectURL(url), 4000); return true;
  }
  const uri = FS.cacheDirectory + name;
  await FS.writeAsStringAsync(uri, text, { encoding: FS.EncodingType.UTF8 });
  if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri, { mimeType: mime, dialogTitle: name });
  return true;
}

// 인쇄 / PDF — 웹은 새 창에서 인쇄 대화상자(PDF 로 저장 가능), 앱은 expo-print 가 필요해서 HTML 파일로 공유
export async function printHtml(html, name = 'carnet.html') {
  if (Platform.OS === 'web') {
    const w = window.open('', '_blank');
    if (!w) return false;
    w.document.open(); w.document.write(html); w.document.close();
    setTimeout(() => { try { w.focus(); w.print(); } catch (e) {} }, 700);
    return true;
  }
  return saveText(name, html, 'text/html');
}
