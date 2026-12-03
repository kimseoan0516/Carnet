// Carnet — Leaflet map wrapper
function CMap({ center, zoom = 15, markers = [], line, lineColor, height = 260, interactive = true, style, fitTo, dark, onReady, radius, paper }) {
  const el = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef(null);
  const tileRef = useRef(null);

  useEffect(() => {
    const m = L.map(el.current, { zoomControl: false, attributionControl: false, dragging: interactive, scrollWheelZoom: interactive, doubleClickZoom: interactive, touchZoom: interactive, boxZoom: false, keyboard: false, tap: false })
      .setView(center, zoom);
    mapRef.current = m;
    layerRef.current = L.layerGroup().addTo(m);
    setTimeout(() => m.invalidateSize(), 50);
    setTimeout(() => m.invalidateSize(), 400);
    onReady && onReady(m);
    return () => m.remove();
  }, []);

  useEffect(() => {
    const m = mapRef.current; if (!m) return;
    if (paper) { el.current.classList.add('tiles-fallback'); return; } // 종이 아틀라스 모드 — 네트워크 타일 없음
    if (tileRef.current) m.removeLayer(tileRef.current);
    tileRef.current = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, className: dark ? 'tiles-dark' : 'tiles-light', crossOrigin: 'anonymous' }).addTo(m);
    tileRef.current.bringToBack();
    if (!tileRef.current.__fb) {
      tileRef.current.__fb = true;
      const fallback = () => {
        const box = el.current; if (!box || box.classList.contains('tiles-fallback')) return;
        box.classList.add('tiles-fallback');
        const n = document.createElement('div'); n.className = 'map-fallback-note';
        n.textContent = '오프라인 · 지도 대신 종이 배경으로 보여요';
        box.appendChild(n);
      };
      tileRef.current.on('tileerror', fallback);
      // 차단 페이지는 200 + 거의 흰 이미지로 와서 tileerror가 안 뜬다 → 첫 타일을 32×32로 추려 검사
      let checked = false;
      tileRef.current.on('tileload', e => {
        if (checked) return; checked = true;
        try {
          const c = document.createElement('canvas'); c.width = c.height = 32;
          const ctx = c.getContext('2d'); ctx.drawImage(e.tile, 0, 0, 32, 32);
          const d = ctx.getImageData(0, 0, 32, 32).data; let sum = 0, sq = 0; const n = d.length / 4;
          for (let i = 0; i < d.length; i += 4) { const v = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; sum += v; sq += v * v; }
          const mean = sum / n, std = Math.sqrt(Math.max(0, sq / n - mean * mean));
          if (mean > 185 && std < 12) fallback();
        } catch (err) { /* tainted canvas — 그대로 둔다 */ }
      });
    }
  }, [dark, paper]);

  useEffect(() => {
    const g = layerRef.current; if (!g) return;
    g.clearLayers();
    const accent = lineColor || getComputedStyle(el.current).getPropertyValue('--accent').trim() || '#8a3b2e';
    if (radius) L.circle(radius.ll, { radius: radius.r, color: accent, weight: 1, dashArray: '4 5', fillColor: accent, fillOpacity: 0.05 }).addTo(g);
    if (line && line.length > 1) {
      L.polyline(line, { color: accent, weight: 6, opacity: 0.18, lineCap: 'round' }).addTo(g);
      L.polyline(line, { color: accent, weight: 2.5, opacity: 0.9, dashArray: '1 6', lineCap: 'round' }).addTo(g);
    }
    markers.forEach(mk => {
      const icon = L.divIcon({ className: 'cm-pin', html: mk.html, iconSize: mk.size || [0, 0], iconAnchor: mk.anchor || [0, 0] });
      const marker = L.marker(mk.ll, { icon, interactive: !!mk.onClick, zIndexOffset: mk.z || 0 }).addTo(g);
      if (mk.onClick) marker.on('click', mk.onClick);
    });
    if (fitTo && fitTo.length > 1) mapRef.current.fitBounds(fitTo, { padding: [36, 36] });
  }, [JSON.stringify(markers.map(m => [m.ll, m.html])), JSON.stringify(line), JSON.stringify(fitTo), lineColor]);

  return <div style={{ isolation: 'isolate', position: 'relative' }}><div ref={el} style={{ height, width: '100%', background: 'var(--sunk)', ...style }} /></div>;
}

// Marker HTML helpers
function pinFace(src, mono, active, name) {
  const inner = src ? `<img src="${src}" style="width:100%;height:100%;object-fit:cover;object-position:center 20%"/>` : `<span>${mono}</span>`;
  return `<div class="pin-medal ${active ? 'on' : ''}"><div class="pin-medal-face">${inner}</div><div class="pin-medal-stem"></div><div class="pin-medal-tag">${name || mono}</div><div class="pin-medal-foot"></div></div>`;
}
function pinNum(n, active) {
  return `<div class="pin-num ${active ? 'on' : ''}">${n}</div>`;
}
function pinMe() {
  return `<div class="pin-me"><div class="pin-me-pulse"></div><div class="pin-me-dot"></div></div>`;
}

Object.assign(window, { CMap, pinFace, pinNum, pinMe });
