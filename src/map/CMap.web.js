// 웹 지도 — Leaflet (OpenStreetMap)
import React, { useEffect, useRef } from 'react';
import { View } from 'react-native';
import L from 'leaflet';
import { useT } from '../theme';
import { srcUriSync } from '../lib/src';

let injected = false;
function injectCss() {
  if (injected || typeof document === 'undefined') return; injected = true;
  const lk = document.createElement('link'); lk.rel = 'stylesheet'; lk.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'; document.head.appendChild(lk);
  const s = document.createElement('style');
  s.textContent = `
  .carnet-map .leaflet-container{font-family:inherit;background:var(--sunk)}
  .carnet-map .cm-pin{background:none;border:0}
  .carnet-map .pin-medal{position:absolute;transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center;transition:transform .25s;transform-origin:50% 100%}
  .carnet-map .pin-medal.on{transform:translate(-50%,-100%) scale(1.07)}
  .carnet-map .pin-medal-face{position:relative;width:38px;height:38px;border-radius:50%;background:var(--accent);color:var(--accent-ink);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px;box-shadow:0 0 0 2.5px var(--surface),0 0 0 4px color-mix(in srgb,var(--gilt) 55%,transparent),0 4px 10px rgba(0,0,0,.28)}
  .carnet-map .pin-medal-img{width:100%;height:100%;border-radius:50%;overflow:hidden}
  .carnet-map .pin-medal.on .pin-medal-face{box-shadow:0 0 0 2.5px var(--surface),0 0 0 4px var(--accent),0 6px 14px rgba(0,0,0,.3)}
  .carnet-map .pin-medal-stem{width:1.5px;height:9px;background:var(--gilt);opacity:.8}
  .carnet-map .pin-medal-tag{margin-top:5px;background:var(--surface);border:1px solid var(--line);color:var(--ink);padding:3px 8px;border-radius:2px;font-size:10.5px;font-weight:600;letter-spacing:.04em;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,.12)}
  .carnet-map .pin-medal.on .pin-medal-tag{background:var(--ink);color:var(--bg);border-color:transparent}
  .carnet-map .pin-medal-foot{width:6px;height:6px;background:var(--gilt);transform:rotate(45deg);margin-top:2px;box-shadow:0 1px 3px rgba(0,0,0,.25)}
  .carnet-map .pin-cam{position:absolute;z-index:2;right:-6px;top:-6px;width:18px;height:18px;border-radius:50%;background:var(--ink);border:2px solid var(--surface);display:flex;align-items:center;justify-content:center;box-shadow:0 1px 3px rgba(0,0,0,.3)}
  .carnet-map .pin-num{width:26px;height:26px;border-radius:50%;background:var(--accent);color:var(--accent-ink);font:600 13px 'Cormorant Garamond',serif;display:flex;align-items:center;justify-content:center;border:2.5px solid var(--surface);box-shadow:0 0 0 1.5px var(--gilt),0 2px 6px rgba(0,0,0,.25)}
  .carnet-map .pin-num.dim{background:var(--surface);color:var(--ink2)}
  .carnet-map .pin-num.on{transform:scale(1.25)}
  .carnet-map .pin-me{position:absolute;transform:translate(-50%,-50%);width:18px;height:18px}
  .carnet-map .pin-me-dot{position:absolute;inset:0;border-radius:50%;background:#2F7BF6;border:3px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.3)}
  .carnet-map .pin-me-pulse{position:absolute;inset:-14px;border-radius:50%;background:rgba(47,123,246,.18);animation:cmpulse 2s infinite}
  @keyframes cmpulse{0%{transform:scale(.5);opacity:1}100%{transform:scale(1.4);opacity:0}}
  .carnet-map .city-pin{position:absolute;left:0;top:0;transform:translate(-50%,calc(-100% + 6px));display:flex;flex-direction:column;align-items:center;white-space:nowrap;filter:drop-shadow(0 2px 4px rgba(0,0,0,.28))}
  .carnet-map .city-days{background:var(--accent);color:var(--accent-ink);font-size:11.5px;font-weight:700;line-height:1;padding:4px 9px;border-radius:999px;border:2px solid var(--surface);margin-bottom:-4px;position:relative;z-index:1}
  .carnet-map .city-bubble{display:flex;align-items:center;gap:6px;background:var(--surface);color:var(--ink);padding:6px 12px 6px 7px;border-radius:999px;font-size:13px;font-weight:700;border:1.5px solid var(--gilt)}
  .carnet-map .city-bubble.solo{padding-left:12px}
  .carnet-map .city-n{width:18px;height:18px;border-radius:50%;background:var(--ink);color:var(--surface);font-size:10.5px;display:flex;align-items:center;justify-content:center}
  .carnet-map .city-tail{width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-top:8px solid var(--gilt);margin-top:-1px}
  .carnet-map .city-dot{width:10px;height:10px;border-radius:50%;background:var(--accent);border:2px solid var(--surface);margin-top:1px}
  .carnet-map .tiles-light{filter:none}
  .carnet-map .tiles-plain{filter:none}
  .carnet-map .tiles-plain-dark{filter:grayscale(1) invert(.92) contrast(.85) brightness(.9)}
  .carnet-map .tiles-dark{filter:grayscale(1) invert(.9) contrast(.85) brightness(.85)}
  .carnet-map .leaflet-control-attribution{display:none}`;
  document.head.appendChild(s);
}

const CAM_BADGE = '<div class="pin-cam"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg></div>';
// 메달 핀: 금테 두른 둥근 사진 + 가는 줄기 + 이름표 + 금빛 마름모
function pinHtml(m) {
  if (m.kind === 'me') return '<div class="pin-me"><div class="pin-me-pulse"></div><div class="pin-me-dot"></div></div>';
  if (m.kind === 'face') {
    const u = srcUriSync(m.src);
    const inner = u ? `<div class="pin-medal-img"><img src="${u}" style="display:block;width:100%;height:100%;object-fit:cover;${m.place ? 'object-position:center' : 'object-position:center 22%;transform:scale(1.2);transform-origin:50% 25%'}"/></div>` : `<span>${m.mono || ''}</span>`;
    return `<div class="pin-medal ${m.active ? 'on' : ''}"><div class="pin-medal-face">${inner}${m.badge ? CAM_BADGE : ''}</div><div class="pin-medal-stem"></div><div class="pin-medal-tag">${m.label || m.mono || ''}</div><div class="pin-medal-foot"></div></div>`;
  }
  if (m.kind === 'city') return `<div class="city-pin">${m.sub ? `<div class="city-days">${m.sub}</div>` : ''}<div class="city-bubble ${m.n ? '' : 'solo'}">${m.n ? `<span class="city-n">${m.n}</span>` : ''}${m.label}</div><div class="city-tail"></div><div class="city-dot"></div></div>`;
  return `<div class="pin-num ${m.active ? 'on' : ''} ${m.dim ? 'dim' : ''}">${m.n}</div>`;
}
// 도시 말풍선은 좌표 위로 길게 솟으므로 위쪽 여백을 더 둬요
const fitOpts = ms => (ms && ms.some(m => m.kind === 'city') ? { paddingTopLeft: [56, 78], paddingBottomRight: [56, 26] } : { padding: [36, 36] });
const sizeOf = m => (m.kind === 'num' ? [26, 26] : [0, 0]);
const anchorOf = m => (m.kind === 'num' ? [13, 13] : [0, 0]);

export default function CMap({ center, zoom = 15, markers = [], line, height = 260, interactive = true, fitTo, radius, onReady, style }) {
  const t = useT();
  const el = useRef(null), map = useRef(null), layer = useRef(null), tile = useRef(null);
  useEffect(() => {
    injectCss();
    const m = L.map(el.current, { zoomControl: false, attributionControl: false, dragging: interactive, scrollWheelZoom: interactive, doubleClickZoom: interactive, touchZoom: interactive, boxZoom: false, keyboard: false, tap: false }).setView(center, zoom);
    map.current = m; layer.current = L.layerGroup().addTo(m);
    // 컨테이너 크기가 정해진 뒤(또는 바뀔 때) 지도를 다시 맞춘다
    let alive = true;
    const refit = () => {
      if (!alive) return;
      try {
        m.invalidateSize();
        const f = fitRef.current;
        if (f && f.length > 1) m.fitBounds(f, { ...fitOpts(markRef.current), animate: false });
      } catch (e) {}
    };
    let ro = null;
    if (typeof ResizeObserver !== 'undefined') { ro = new ResizeObserver(refit); ro.observe(el.current); }
    const t1 = setTimeout(refit, 60), t2 = setTimeout(refit, 450);
    onReady && onReady({ panTo: (ll, z) => alive && m.panTo(ll, { animate: true }), setView: (ll, z) => alive && m.setView(ll, z || m.getZoom()) });
    return () => { alive = false; clearTimeout(t1); clearTimeout(t2); if (ro) ro.disconnect(); m.remove(); };
  }, []);
  const fitRef = useRef(fitTo); fitRef.current = fitTo;
  const markRef = useRef(markers); markRef.current = markers;
  useEffect(() => {
    const m = map.current; if (!m) return;
    if (tile.current) m.removeLayer(tile.current);
    tile.current = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, className: t.classic ? (t.dark ? 'tiles-dark' : 'tiles-light') : (t.dark ? 'tiles-plain-dark' : 'tiles-plain') }).addTo(m);
    tile.current.bringToBack();
  }, [t.dark, t.classic]);
  useEffect(() => {
    const g = layer.current; if (!g) return; g.clearLayers();
    const accent = t.accent;
    if (radius) L.circle(radius.ll, { radius: radius.r, color: accent, weight: 1, dashArray: '4 5', fillColor: accent, fillOpacity: 0.05 }).addTo(g);
    if (line && line.length > 1) {
      const cityRoute = markers.some(x => x.kind === 'city');
      if (cityRoute) L.polyline(line, { color: accent, weight: 3.5, opacity: 0.9, dashArray: '7 9', lineCap: 'butt' }).addTo(g);
      else {
        L.polyline(line, { color: accent, weight: 6, opacity: 0.18, lineCap: 'round' }).addTo(g);
        L.polyline(line, { color: accent, weight: 2.5, opacity: 0.9, dashArray: '1 6', lineCap: 'round' }).addTo(g);
      }
    }
    markers.forEach(mk => {
      const icon = L.divIcon({ className: 'cm-pin', html: pinHtml(mk), iconSize: sizeOf(mk), iconAnchor: anchorOf(mk) });
      const mm = L.marker(mk.ll, { icon, interactive: !!mk.onPress, zIndexOffset: mk.z || 0 }).addTo(g);
      if (mk.onPress) mm.on('click', mk.onPress);
    });
    if (fitTo && fitTo.length > 1) map.current.fitBounds(fitTo, { ...fitOpts(markers), animate: false });
    else if (fitTo && fitTo.length === 1) map.current.setView(fitTo[0], zoom);
  }, [JSON.stringify(markers.map(m => [m.ll, m.kind, m.n, m.active, m.dim, m.label, m.sub, m.src, m.place, m.badge])), JSON.stringify(line), JSON.stringify(fitTo), t.accent, t.dark]);

  const vars = { '--accent': t.accent, '--accent-ink': t.accentInk, '--surface': t.surface, '--ink': t.ink, '--ink2': t.ink2, '--sunk': t.sunk, '--gilt': t.gilt };
  return (
    <View style={[{ height, width: '100%', overflow: 'hidden', backgroundColor: t.sunk }, style]}>
      <div className="carnet-map" style={{ ...vars, position: 'absolute', inset: 0 }}>
        <div ref={el} style={{ position: 'absolute', inset: 0 }} />
      </div>
    </View>
  );
}
