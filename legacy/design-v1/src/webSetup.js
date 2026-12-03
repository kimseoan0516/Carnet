// 웹 전용: 홈 화면에 추가(PWA) 정보와 오프라인용 서비스 워커
import { Platform } from 'react-native';

export function setupWeb() {
  if (Platform.OS !== 'web' || typeof document === 'undefined') return;
  const add = (tag, attrs) => { const el = document.createElement(tag); Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v)); document.head.appendChild(el); };
  add('link', { rel: 'manifest', href: './manifest.webmanifest' });
  add('link', { rel: 'apple-touch-icon', href: './icons/icon-192.png' });
  add('meta', { name: 'apple-mobile-web-app-capable', content: 'yes' });
  add('meta', { name: 'mobile-web-app-capable', content: 'yes' });
  add('meta', { name: 'apple-mobile-web-app-title', content: 'Carnet' });
  add('meta', { name: 'theme-color', content: '#F1E9D8' });
  const vp = document.querySelector('meta[name=viewport]');
  if (vp) vp.setAttribute('content', 'width=device-width, initial-scale=1, viewport-fit=cover, maximum-scale=1');
  document.documentElement.style.overscrollBehavior = 'none';
  if (!__DEV__ && 'serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
}
