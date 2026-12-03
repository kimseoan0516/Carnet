// Carnet — Leaflet map wrapper
function CMap({ center, zoom = 15, markers = [], line, lineColor, height = 260, interactive = true, style, fitTo, dark, onReady, radius }) {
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
    if (tileRef.current) m.removeLayer(tileRef.current);
    tileRef.current = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, className: dark ? 'tiles-dark' : 'tiles-light' }).addTo(m);
    tileRef.current.bringToBack();
  }, [dark]);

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
function pinFace(src, mono, active) {
  const inner = src ? `<img src="${src}" style="width:100%;height:100%;object-fit:cover;object-position:center 20%"/>` : `<span>${mono}</span>`;
  return `<div class="pin-bubble ${active ? 'on' : ''}"><div class="pin-face">${inner}</div><div class="pin-tail"></div></div>`;
}
function pinNum(n, active) {
  return `<div class="pin-num ${active ? 'on' : ''}">${n}</div>`;
}
function pinMe() {
  return `<div class="pin-me"><div class="pin-me-pulse"></div><div class="pin-me-dot"></div></div>`;
}

Object.assign(window, { CMap, pinFace, pinNum, pinMe });
