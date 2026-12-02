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
  .carnet-map .pin-bubble{position:absolute;transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center;transition:transform .25s}
  .carnet-map .pin-bubble.on{transform:translate(-50%,-100%) scale(1.22)}
  .carnet-map .pin-face{width:40px;height:40px;border-radius:50%;overflow:hidden;background:var(--accent);color:var(--accent-ink);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px;border:2.5px solid var(--gilt);box-shadow:0 0 0 2px var(--surface),0 4px 12px rgba(0,0,0,.3)}
  .carnet-map .pin-bubble.on .pin-face{border-color:var(--accent)}
  .carnet-map .pin-tail{width:10px;height:10px;background:var(--gilt);transform:rotate(45deg);margin-top:-6px}
  .carnet-map .pin-bubble.on .pin-tail{background:var(--accent)}
  .carnet-map .pin-num{width:26px;height:26px;border-radius:50%;background:var(--accent);color:var(--accent-ink);font:600 13px 'Cormorant Garamond',serif;display:flex;align-items:center;justify-content:center;border:2.5px solid var(--surface);box-shadow:0 0 0 1.5px var(--gilt),0 2px 6px rgba(0,0,0,.25)}
  .carnet-map .pin-num.dim{background:var(--surface);color:var(--ink2)}
  .carnet-map .pin-num.on{transform:scale(1.25)}
  .carnet-map .pin-me{position:absolute;transform:translate(-50%,-50%);width:18px;height:18px}
  .carnet-map .pin-me-dot{position:absolute;inset:0;border-radius:50%;background:#2F7BF6;border:3px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.3)}
  .carnet-map .pin-me-pulse{position:absolute;inset:-14px;border-radius:50%;background:rgba(47,123,246,.18);animation:cmpulse 2s infinite}
  @keyframes cmpulse{0%{transform:scale(.5);opacity:1}100%{transform:scale(1.4);opacity:0}}
  .carnet-map .pin-city{position:absolute;transform:translate(-50%,-50%);white-space:nowrap;background:var(--surface);color:var(--ink);padding:5px 10px;border-radius:2px;font-size:12px;font-weight:600;border:1px solid var(--gilt);box-shadow:0 2px 8px rgba(0,0,0,.15)}
  .carnet-map .pin-city b{color:var(--accent);margin-left:3px}
  .carnet-map .tiles-light{filter:grayscale(1) sepia(.55) contrast(.8) brightness(1.08);opacity:.62}
  .carnet-map .tiles-plain{filter:grayscale(.85) contrast(.9) brightness(1.06);opacity:.85}
  .carnet-map .tiles-plain-dark{filter:grayscale(1) invert(.92) contrast(.85) brightness(.9)}
  .carnet-map .tiles-dark{filter:grayscale(1) invert(.9) sepia(.45) contrast(.85) brightness(.85)}
  .carnet-map .leaflet-control-attribution{display:none}`;
  document.head.appendChild(s);
}

function pinHtml(m) {
  if (m.kind === 'me') return '<div class="pin-me"><div class="pin-me-pulse"></div><div class="pin-me-dot"></div></div>';
  if (m.kind === 'face') {
    const u = srcUriSync(m.src);
    const inner = u ? `<img src="${u}" style="width:100%;height:100%;object-fit:cover;object-position:center 20%"/>` : `<span>${m.mono || ''}</span>`;
    return `<div class="pin-bubble ${m.active ? 'on' : ''}"><div class="pin-face">${inner}</div><div class="pin-tail"></div></div>`;
  }
  if (m.kind === 'city') return `<div class="pin-city">${m.label} ${m.sub ? `<b>${m.sub}</b>` : ''}</div>`;
  return `<div class="pin-num ${m.active ? 'on' : ''} ${m.dim ? 'dim' : ''}">${m.n}</div>`;
}
const sizeOf = m => (m.kind === 'num' ? [26, 26] : [0, 0]);
const anchorOf = m => (m.kind === 'num' ? [13, 13] : [0, 0]);

export default function CMap({ center, zoom = 15, markers = [], line, height = 260, interactive = true, fitTo, radius, onReady, style }) {
  const t = useT();
  const el = useRef(null), map = useRef(null), layer = useRef(null), tile = useRef(null);
  useEffect(() => {
    injectCss();
    const m = L.map(el.current, { zoomControl: false, attributionControl: false, dragging: interactive, scrollWheelZoom: false, doubleClickZoom: interactive, touchZoom: interactive, boxZoom: false, keyboard: false, tap: false }).setView(center, zoom);
    map.current = m; layer.current = L.layerGroup().addTo(m);
    // 컨테이너 크기가 정해진 뒤(또는 바뀔 때) 지도를 다시 맞춘다
    let alive = true;
    const refit = () => {
      if (!alive) return;
      try {
        m.invalidateSize();
        const f = fitRef.current;
        if (f && f.length > 1) m.fitBounds(f, { padding: [36, 36], animate: false });
      } catch (e) {}
    };
    let ro = null;
    if (typeof ResizeObserver !== 'undefined') { ro = new ResizeObserver(refit); ro.observe(el.current); }
    const t1 = setTimeout(refit, 60), t2 = setTimeout(refit, 450);
    onReady && onReady({ panTo: (ll, z) => alive && m.panTo(ll, { animate: true }), setView: (ll, z) => alive && m.setView(ll, z || m.getZoom()) });
    return () => { alive = false; clearTimeout(t1); clearTimeout(t2); if (ro) ro.disconnect(); m.remove(); };
  }, []);
  const fitRef = useRef(fitTo); fitRef.current = fitTo;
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
      L.polyline(line, { color: accent, weight: 6, opacity: 0.18, lineCap: 'round' }).addTo(g);
      L.polyline(line, { color: accent, weight: 2.5, opacity: 0.9, dashArray: '1 6', lineCap: 'round' }).addTo(g);
    }
    markers.forEach(mk => {
      const icon = L.divIcon({ className: 'cm-pin', html: pinHtml(mk), iconSize: sizeOf(mk), iconAnchor: anchorOf(mk) });
      const mm = L.marker(mk.ll, { icon, interactive: !!mk.onPress, zIndexOffset: mk.z || 0 }).addTo(g);
      if (mk.onPress) mm.on('click', mk.onPress);
    });
    if (fitTo && fitTo.length > 1) map.current.fitBounds(fitTo, { padding: [36, 36] });
    else if (fitTo && fitTo.length === 1) map.current.setView(fitTo[0], zoom);
  }, [JSON.stringify(markers.map(m => [m.ll, m.kind, m.n, m.active, m.dim, m.label, m.src])), JSON.stringify(line), JSON.stringify(fitTo), t.accent, t.dark]);

  const vars = { '--accent': t.accent, '--accent-ink': t.accentInk, '--surface': t.surface, '--ink': t.ink, '--ink2': t.ink2, '--sunk': t.sunk, '--gilt': t.gilt };
  return (
    <View style={[{ height, width: '100%', overflow: 'hidden', backgroundColor: t.sunk }, style]}>
      <div className="carnet-map" style={{ ...vars, position: 'absolute', inset: 0 }}>
        <div ref={el} style={{ position: 'absolute', inset: 0 }} />
      </div>
    </View>
  );
}
