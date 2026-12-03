// Carnet — 스크랩북 꾸미기 (스티커 · 우표 · 테이프 · 스탬프 · 글씨 · 배경)

// ── Sticker catalogue ────────────────────────────────
const STK = {
  '스티커': [
    { kind: 'label', text: 'WIEN', font: 'serif', bg: 'var(--accent)', fg: '#F6E7C1' },
    { kind: 'label', text: '최고의 하루', font: 'hand', bg: '#FFF6DA', fg: '#2b2620' },
    { kind: 'label', text: 'Danke!', font: 'serif-i', bg: '#2b2620', fg: '#E9D08D' },
    { kind: 'label', text: '또 올게', font: 'hand', bg: '#F3D9D2', fg: '#6b2b22' },
    { kind: 'icon', icon: 'Coffee', bg: '#6b4a2b' }, { kind: 'icon', icon: 'Music', bg: 'var(--accent)' },
    { kind: 'icon', icon: 'TramFront', bg: '#c8102e' }, { kind: 'icon', icon: 'Snowflake', bg: '#4a6b8a' },
    { kind: 'icon', icon: 'Star', bg: '#B8943F' }, { kind: 'icon', icon: 'Heart', bg: '#a23a3a' },
    { kind: 'icon', icon: 'Croissant', bg: '#b07a2e' }, { kind: 'icon', icon: 'Landmark', bg: '#5c4f3e' },
    { kind: 'cutout', src: 'img/kiss.jpg', pos: '50% 26%', shape: 'oval' },
    { kind: 'cutout', src: 'img/klimt-portrait.jpg', pos: '50% 20%', shape: 'circle' },
    { kind: 'cutout', src: 'img/schiele.jpg', pos: '50% 18%', shape: 'arch' },
    { kind: 'cutout', src: 'img/secession-detail.jpg', pos: '50% 30%', shape: 'circle' },
  ],
  '우표': [
    { kind: 'postage', src: 'img/kiss.jpg', pos: '50% 28%', val: '€1,00', land: 'ÖSTERREICH' },
    { kind: 'postage', src: 'img/secession.jpg', val: '€0,85', land: 'WIEN' },
    { kind: 'postage', src: 'img/bellotto.jpg', val: '€2,10', land: 'ÖSTERREICH' },
    { kind: 'postage', src: 'img/salzburg.jpg', val: '€1,40', land: 'SALZBURG' },
    { kind: 'postage', src: 'img/prague.jpg', val: '30 Kč', land: 'ČESKO' },
    { kind: 'postage', src: 'img/cafe.jpg', val: '€0,60', land: 'WIEN' },
  ],
  '테이프': [
    { kind: 'tape', pat: 'stripe', c: 'var(--accent)' }, { kind: 'tape', pat: 'dots', c: '#B8943F' },
    { kind: 'tape', pat: 'grid', c: '#4a6b8a' }, { kind: 'tape', pat: 'solid', c: '#E9D08D' },
    { kind: 'tape', pat: 'solid', c: '#F3D9D2' }, { kind: 'tape', pat: 'stripe', c: '#5c4f3e' },
    { kind: 'tape', pat: 'kraft', c: '#C9A97A' }, { kind: 'tape', pat: 'dots', c: 'var(--accent)' },
  ],
  '스탬프': [
    { kind: 'postmark', a: 'WIEN', b: '21.XI', c2: '2026' },
    { kind: 'stamp', t: 'box', a: 'VIENNA', b: 'SECESSION 1902' },
    { kind: 'stamp', t: 'air', a: 'PAR AVION' },
    { kind: 'postmark', a: 'SALZBURG', b: '18.XI', c2: '2026' },
    { kind: 'stamp', t: 'box', a: 'VISITED', b: 'BELVEDERE' },
    { kind: 'stamp', t: 'star', a: '★ ★ ★' },
  ],
};
const PAPERS = [
  { id: 'dot', name: '크림 도트', bg: '#F6F0E2', img: 'radial-gradient(rgba(0,0,0,0.06) 1px, transparent 1px)', size: '14px 14px' },
  { id: 'grid', name: '모눈', bg: '#F7F3EA', img: 'linear-gradient(rgba(60,90,130,0.10) 1px, transparent 1px), linear-gradient(90deg, rgba(60,90,130,0.10) 1px, transparent 1px)', size: '16px 16px' },
  { id: 'line', name: '줄지', bg: '#FAF6EC', img: 'repeating-linear-gradient(transparent 0 23px, rgba(70,52,28,0.14) 23px 24px)', size: 'auto' },
  { id: 'kraft', name: '크라프트', bg: '#C9A97A', img: 'radial-gradient(rgba(80,50,20,0.12) 1px, transparent 1.5px)', size: '7px 9px' },
  { id: 'noir', name: '먹지', bg: '#26221D', img: 'radial-gradient(rgba(255,240,210,0.05) 1px, transparent 1px)', size: '12px 12px' },
];
const TEXT_FONTS = [
  { id: 'hand', l: '손글씨', f: '"Nanum Pen Script", cursive', size: 30 },
  { id: 'serif', l: '바탕', f: '"Gowun Batang", serif', size: 20 },
  { id: 'serif-i', l: 'Italic', f: '"Cormorant Garamond", serif', size: 26, italic: true },
  { id: 'mono', l: '타자기', f: 'ui-monospace, "Courier New", monospace', size: 15 },
];
const TEXT_COLORS = ['#2b2620', 'var(--accent)', '#B8943F', '#4a6b8a', '#FFFFFF'];
const fontOf = id => (TEXT_FONTS.find(f => f.id === id) || TEXT_FONTS[0]);

// ── Renderers ────────────────────────────────────────
const DIE = 'drop-shadow(0 0 0 #fff) drop-shadow(1.5px 0 0 #fff) drop-shadow(-1.5px 0 0 #fff) drop-shadow(0 1.5px 0 #fff) drop-shadow(0 -1.5px 0 #fff) drop-shadow(0 2px 3px rgba(0,0,0,0.22))';
function tapeBg(pat, c) {
  if (pat === 'stripe') return `repeating-linear-gradient(-45deg, ${c} 0 6px, color-mix(in srgb, ${c} 35%, #fffaf0) 6px 12px)`;
  if (pat === 'dots') return `radial-gradient(color-mix(in srgb, ${c} 90%, #fff) 2px, transparent 2.5px) 0 0 / 10px 10px, color-mix(in srgb, ${c} 25%, #fffaf0)`;
  if (pat === 'grid') return `linear-gradient(${c}55 1px, transparent 1px) 0 0 / 8px 8px, linear-gradient(90deg, ${c}55 1px, transparent 1px) 0 0 / 8px 8px, #fdfaf2`;
  if (pat === 'kraft') return `radial-gradient(rgba(80,50,20,0.25) 1px, transparent 1.5px) 0 0 / 5px 6px, ${c}`;
  return c;
}
function StickerView({ d }) {
  if (d.kind === 'base') return <ScrapItem it={d.it} />;
  if (d.kind === 'label') {
    const ff = d.font === 'hand' ? '"Nanum Pen Script", cursive' : '"Cormorant Garamond", "Gowun Batang", serif';
    return <div style={{ background: d.bg, color: d.fg, padding: d.font === 'hand' ? '4px 14px 2px' : '7px 14px', borderRadius: 6, fontFamily: ff, fontStyle: d.font === 'serif-i' ? 'italic' : 'normal',
      fontSize: d.font === 'hand' ? 26 : 19, fontWeight: 600, letterSpacing: d.font === 'serif' ? '0.18em' : 0, whiteSpace: 'nowrap', filter: DIE, lineHeight: 1.1 }}>{d.text}</div>;
  }
  if (d.kind === 'icon') return <div style={{ width: 46, height: 46, borderRadius: 23, background: d.bg, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', filter: DIE }}><Icon name={d.icon} size={24} stroke={1.8} color="#fff" /></div>;
  if (d.kind === 'cutout') {
    const br = d.shape === 'circle' ? '50%' : d.shape === 'arch' ? '60px 60px 6px 6px' : '50% / 42%';
    const [w, h] = d.shape === 'circle' ? [78, 78] : d.shape === 'arch' ? [70, 92] : [70, 96];
    return <div style={{ width: w, height: h, borderRadius: br, overflow: 'hidden', border: '4px solid #fff', boxShadow: '0 3px 6px rgba(0,0,0,0.22)' }}><img src={d.src} draggable={false} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: d.pos || 'center' }} /></div>;
  }
  if (d.kind === 'postage') return (
    <div style={{ width: 70, height: 86, padding: 6, background: 'radial-gradient(circle at 3px 3px, transparent 2.6px, #fffdf6 3px) -3px -3px / 7px 7px', filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.2))' }}>
      <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.08)' }}>
        <img src={d.src} draggable={false} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: d.pos || 'center', filter: 'sepia(0.15)' }} />
        <div style={{ position: 'absolute', left: 3, top: 2, fontFamily: '"Cormorant Garamond", serif', fontWeight: 700, fontSize: 10, color: '#fff', textShadow: '0 1px 2px rgba(0,0,0,0.6)' }}>{d.val}</div>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '1px 0', background: 'rgba(255,253,246,0.88)', textAlign: 'center', fontSize: 6.5, letterSpacing: '0.18em', fontWeight: 700, color: '#3a2a10' }}>{d.land}</div>
      </div>
    </div>
  );
  if (d.kind === 'tape') return <div style={{ width: 118, height: 26, background: tapeBg(d.pat, d.c), opacity: 0.86, boxShadow: '0 1px 2px rgba(0,0,0,0.12)',
    clipPath: 'polygon(0 6%, 3% 0, 6% 8%, 9% 0, 91% 0, 94% 7%, 97% 0, 100% 5%, 100% 95%, 97% 100%, 94% 92%, 91% 100%, 9% 100%, 6% 93%, 3% 100%, 0 94%)' }} />;
  if (d.kind === 'stamp') {
    const ink = 'var(--accent)';
    const base = { color: ink, opacity: 0.82, fontWeight: 700, mixBlendMode: 'multiply', fontFamily: '"Cormorant Garamond", serif' };
    if (d.t === 'post') return <div style={{ ...base, width: 76, height: 76, borderRadius: '50%', border: `2px solid ${ink}`, boxShadow: `inset 0 0 0 3px transparent, inset 0 0 0 4px ${ink}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 9, letterSpacing: '0.12em' }}><div>{d.a}</div><div style={{ fontSize: 16, letterSpacing: 0 }}>{d.b}</div><div>{d.c2}</div></div>;
    if (d.t === 'box') return <div style={{ ...base, border: `2px solid ${ink}`, padding: '5px 10px', textAlign: 'center', outline: `1px solid ${ink}`, outlineOffset: 2 }}><div style={{ fontSize: 15, letterSpacing: '0.2em' }}>{d.a}</div><div style={{ fontSize: 8, letterSpacing: '0.14em', marginTop: 1 }}>{d.b}</div></div>;
    if (d.t === 'air') return <div style={{ ...base, padding: '5px 12px', fontSize: 13, letterSpacing: '0.16em', border: '5px solid transparent', borderImage: `repeating-linear-gradient(45deg, ${ink} 0 6px, transparent 6px 10px, #4a6b8a 10px 16px, transparent 16px 20px) 5`, background: 'transparent' }}>{d.a}</div>;
    return <div style={{ ...base, fontSize: 20, letterSpacing: '0.1em' }}>{d.a}</div>;
  }
  if (d.kind === 'postmark') {
    const ink = 'var(--accent)';
    return (
      <div style={{ position: 'relative', width: 128, height: 64, color: ink, opacity: 0.8, mixBlendMode: 'multiply', pointerEvents: 'none' }}>
        <svg width="128" height="64" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
          {[20, 29, 38, 47].map(y => <path key={y} d={`M58 ${y} q8 -5 16 0 t16 0 t16 0 t16 0`} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />)}
        </svg>
        <div style={{ position: 'absolute', left: 0, top: 2, width: 60, height: 60, borderRadius: '50%', border: '1.8px solid currentColor', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: '"Cormorant Garamond", serif', fontWeight: 700, lineHeight: 1.05 }}>
          <div style={{ fontSize: 8, letterSpacing: '0.14em' }}>{d.a}</div>
          <div style={{ width: 40, height: 1, background: 'currentColor', margin: '3px 0' }} />
          <div style={{ fontSize: 12 }}>{d.b}</div>
          <div style={{ width: 40, height: 1, background: 'currentColor', margin: '3px 0' }} />
          <div style={{ fontSize: 8, letterSpacing: '0.1em' }}>{d.c2}</div>
        </div>
      </div>
    );
  }
  if (d.kind === 'paperTitle') return (
    <div style={{ position: 'relative', width: 214, padding: '14px 16px 12px', background: '#FCF8EE', boxShadow: '0 1px 2px rgba(0,0,0,0.1), 0 4px 10px -4px rgba(0,0,0,0.18)', color: '#2b2620' }}>
      <div style={{ position: 'absolute', left: -14, top: -8, width: 58, height: 18, transform: 'rotate(-28deg)', background: tapeBg('stripe', 'var(--accent)'), opacity: 0.8 }} />
      <div style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: 9.5, letterSpacing: '0.34em', fontWeight: 700, color: '#8a6d2f', whiteSpace: 'nowrap' }}>CARNET · {d.n} DAYS</div>
      <div style={{ fontFamily: '"Gowun Batang", serif', fontWeight: 700, fontSize: 21, marginTop: 5, lineHeight: 1.2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{d.title}</div>
      <div style={{ fontFamily: '"Cormorant Garamond", serif', fontStyle: 'italic', fontSize: 13, color: '#5c4f3e', marginTop: 3, whiteSpace: 'nowrap' }}>{d.range}</div>
    </div>
  );
  if (d.kind === 'tripTicket') return (
    <div style={{ width: 172, height: 64, background: '#F4E7C8', color: '#5a3a1a', display: 'flex', boxShadow: '0 2px 5px rgba(0,0,0,0.16)', fontFamily: '"Gowun Batang", serif',
      WebkitMaskImage: 'radial-gradient(circle at 130px 0, transparent 5px, #000 5.5px), radial-gradient(circle at 130px 100%, transparent 5px, #000 5.5px)', WebkitMaskComposite: 'source-in', maskComposite: 'intersect' }}>
      <div style={{ width: 130, padding: '8px 10px', borderRight: '1.5px dashed rgba(90,58,26,0.4)', whiteSpace: 'nowrap', overflow: 'hidden' }}>
        <div style={{ fontSize: 7.5, letterSpacing: '0.16em' }}>WIENER STAATSOPER</div>
        <div style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: 17, fontWeight: 700, marginTop: 2, lineHeight: 1.1 }}>Don Giovanni</div>
        <div style={{ fontSize: 7.5, marginTop: 3 }}>21.11.2026 · 19:00</div>
      </div>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 8.5, writingMode: 'vertical-rl', letterSpacing: '0.08em' }}>Stehplatz</div>
    </div>
  );
  if (d.kind === 'typedStrips') return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 4 }}>
      {d.lines.map((l, i) => (
        <div key={i} style={{ marginLeft: i * 14, transform: `rotate(${i % 2 ? 1.5 : -1.2}deg)`, background: '#FDFBF5', padding: '4px 9px 3px', boxShadow: '0 1px 2px rgba(0,0,0,0.14)',
          fontFamily: '"Courier Prime", "Gowun Batang", ui-monospace, monospace', fontSize: 12.5, letterSpacing: '0.06em', color: '#2b2620', whiteSpace: 'nowrap',
          clipPath: 'polygon(0 4%, 2% 0, 98% 3%, 100% 0, 99% 96%, 100% 100%, 1% 97%, 0 100%)' }}>{l}</div>
      ))}
    </div>
  );
  if (d.kind === 'noteStrip') return (
    <div style={{ width: d.w || 138, padding: '9px 12px 8px', background: '#FFFBEA', boxShadow: '0 2px 4px rgba(0,0,0,0.12)', fontFamily: '"Nanum Pen Script", cursive', fontSize: 21, lineHeight: 1.12, color: '#2b2620', whiteSpace: 'nowrap',
      backgroundImage: 'repeating-linear-gradient(transparent 0 23px, rgba(70,52,28,0.12) 23px 24px)', backgroundPosition: '0 9px',
      clipPath: 'polygon(0 0, 100% 0, 100% 88%, 96% 100%, 90% 90%, 84% 100%, 77% 91%, 70% 100%, 63% 92%, 56% 100%, 49% 91%, 42% 100%, 35% 92%, 28% 100%, 21% 91%, 14% 100%, 7% 92%, 0 100%)', paddingBottom: 14 }}>{d.text}</div>
  );
  if (d.kind === 'tripTitle') return (
    <div style={{ width: 300, textAlign: 'center', color: '#2b2620' }}>
      <div style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: 10, letterSpacing: '0.4em', fontWeight: 600, color: '#8a6d2f' }}>CARNET · {d.n} DAYS</div>
      <div style={{ fontFamily: '"Gowun Batang", serif', fontWeight: 700, fontSize: 25, marginTop: 4, lineHeight: 1.15 }}>{d.title}</div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 6 }}>
        <span style={{ width: 28, height: 1, background: '#8a6d2f' }} /><span style={{ fontFamily: '"Cormorant Garamond", serif', fontStyle: 'italic', fontSize: 13, color: '#5c4f3e' }}>{d.range}</span><span style={{ width: 28, height: 1, background: '#8a6d2f' }} />
      </div>
    </div>
  );
  if (d.kind === 'dayPolaroid') return (
    <div style={{ position: 'relative', background: '#fff', padding: 5, paddingBottom: 4, boxShadow: '0 2px 6px rgba(0,0,0,0.16)', width: d.w + 10 }}>
      {d.tape && <div style={{ position: 'absolute', left: '50%', top: -8, width: Math.max(34, d.w * 0.42), height: 15, transform: `translateX(-50%) rotate(${d.tape}deg)`, background: 'rgba(244,236,214,0.78)', boxShadow: '0 1px 1px rgba(0,0,0,0.06)', zIndex: 2 }} />}
      <div style={{ position: 'relative' }}>
        <img src={d.src} draggable={false} style={{ width: d.w, height: d.w * 0.86, objectFit: 'cover', display: 'block', filter: 'saturate(0.92)' }} />
        <div style={{ position: 'absolute', left: 4, top: 4, minWidth: 20, height: 20, padding: '0 5px', borderRadius: 10, background: 'rgba(255,253,246,0.92)', fontFamily: '"Cormorant Garamond", serif', fontWeight: 700, fontSize: 12, color: '#2b2620', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{d.no}</div>
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 6, padding: d.w > 100 ? '7px 3px 5px' : '5px 2px 4px', color: '#2b2620', whiteSpace: 'nowrap' }}>
        <span style={{ fontFamily: '"Cormorant Garamond", serif', fontWeight: 700, fontSize: d.w > 100 ? 11 : 9.5, letterSpacing: '0.16em', textTransform: 'uppercase', overflow: 'hidden', textOverflow: 'ellipsis' }}>{d.city || d.cap}</span>
        {d.date && <span style={{ fontFamily: '"Cormorant Garamond", serif', fontStyle: 'italic', fontSize: d.w > 100 ? 12.5 : 11, color: '#8a6d2f', flexShrink: 0 }}>{d.date}</span>}
      </div>
    </div>
  );
  if (d.kind === 'route') return (
    <svg width={CW} height={CH} style={{ display: 'block', overflow: 'visible', pointerEvents: 'none' }}>
      <polyline points={d.pts.map(p => p.join(',')).join(' ')} fill="none" stroke="#8a6d2f" strokeWidth="1.6" strokeDasharray="1 6" strokeLinecap="round" strokeLinejoin="round" />
      {d.pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r="3" fill="#8a6d2f" />)}
    </svg>
  );
  if (d.kind === 'text') {
    const f = fontOf(d.font);
    return <div style={{ fontFamily: f.f, fontStyle: f.italic ? 'italic' : 'normal', fontSize: f.size, color: d.color, whiteSpace: 'pre', lineHeight: 1.1, textShadow: d.color === '#FFFFFF' ? '0 1px 3px rgba(0,0,0,0.5)' : 'none' }}>{d.text}</div>;
  }
  return null;
}

// ── Editor canvas ────────────────────────────────────
const CW = 340, CH = 540;
let __uid = 100;
function baseElements() {
  const L0 = SCRAP_LAYOUTS['콜라주'];
  return SCRAP_ITEMS.map((it, i) => ({ id: it.id, d: { kind: 'base', it }, x: L0[it.id][0], y: L0[it.id][1], r: L0[it.id][2], s: 1, z: i, lock: false }));
}

function ScrapStudioPage({ initial, onSave }) {
  const { toast } = useApp();
  const [els, setEls] = useState(() => initial || baseElements());
  const [hist, setHist] = useState([]);
  const [fut, setFut] = useState([]);
  const [sel, setSel] = useState(null);
  const [cat, setCat] = useState('스티커');
  const [paper, setPaper] = useState('dot');
  const [txt, setTxt] = useState('오늘, 빈에서');
  const [tf, setTf] = useState('hand');
  const [tc, setTc] = useState('#2b2620');
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const [scale, setScale] = useState(0.8);
  useEffect(() => {
    const fit = () => { const w = wrapRef.current; if (!w) return; setScale(Math.min((w.clientWidth - 24) / CW, (w.clientHeight - 16) / CH)); };
    fit(); const t = setTimeout(fit, 350); return () => clearTimeout(t);
  }, []);

  const commit = next => { setHist(h => [...h.slice(-30), els]); setFut([]); setEls(next); };
  const undo = () => { if (!hist.length) return; setFut(f => [els, ...f]); setEls(hist[hist.length - 1]); setHist(h => h.slice(0, -1)); setSel(null); };
  const redo = () => { if (!fut.length) return; setHist(h => [...h, els]); setEls(fut[0]); setFut(f => f.slice(1)); };
  const maxZ = () => els.reduce((m, e) => Math.max(m, e.z), 0);
  const add = d => {
    const id = 'e' + (++__uid);
    const jitter = (Math.random() - 0.5);
    commit([...els, { id, d, x: CW / 2 - 50 + jitter * 60, y: CH / 2 - 40 + jitter * 80, r: d.kind === 'tape' ? -12 + jitter * 20 : jitter * 16, s: 1, z: maxZ() + 1, lock: false }]);
    setSel(id);
  };
  const upd = (id, patch) => setEls(es => es.map(e => e.id === id ? { ...e, ...patch } : e));
  const selEl = els.find(e => e.id === sel);

  // drag move
  const onDown = (e, el) => {
    e.stopPropagation();
    setSel(el.id);
    if (el.lock) return;
    const start = { sx: e.clientX, sy: e.clientY, ox: el.x, oy: el.y, snap: els };
    let moved = false;
    const mv = ev => { moved = true; upd(el.id, { x: start.ox + (ev.clientX - start.sx) / scale, y: start.oy + (ev.clientY - start.sy) / scale }); };
    const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); if (moved) { setHist(h => [...h.slice(-30), start.snap]); setFut([]); } };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  };
  // rotate + scale handle
  const onHandle = (e, el) => {
    e.stopPropagation(); e.preventDefault();
    const node = document.getElementById('stk-' + el.id); if (!node) return;
    const b = node.getBoundingClientRect(); const cx = b.left + b.width / 2, cy = b.top + b.height / 2;
    const a0 = Math.atan2(e.clientY - cy, e.clientX - cx), d0 = Math.hypot(e.clientX - cx, e.clientY - cy);
    const r0 = el.r, s0 = el.s, snap = els;
    const mv = ev => {
      const a = Math.atan2(ev.clientY - cy, ev.clientX - cx), d = Math.hypot(ev.clientX - cx, ev.clientY - cy);
      upd(el.id, { r: r0 + (a - a0) * 180 / Math.PI, s: Math.max(0.35, Math.min(3, s0 * d / d0)) });
    };
    const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); setHist(h => [...h.slice(-30), snap]); setFut([]); };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  };

  const P = PAPERS.find(p => p.id === paper);
  const sorted = [...els].sort((a, b) => a.z - b.z);
  const tools = selEl && [
    ['BringToFront', '앞으로', () => commit(els.map(e => e.id === sel ? { ...e, z: maxZ() + 1 } : e))],
    ['SendToBack', '뒤로', () => commit(els.map(e => e.id === sel ? { ...e, z: Math.min(...els.map(x => x.z)) - 1 } : e))],
    ['CopyPlus', '복제', () => { const id = 'e' + (++__uid); commit([...els, { ...selEl, id, x: selEl.x + 16, y: selEl.y + 16, z: maxZ() + 1, lock: false }]); setSel(id); }],
    [selEl.lock ? 'PinOff' : 'Pin', selEl.lock ? '고정 풀기' : '고정', () => commit(els.map(e => e.id === sel ? { ...e, lock: !e.lock } : e))],
    ['Trash2', '삭제', () => { commit(els.filter(e => e.id !== sel)); setSel(null); }],
  ];

  const tile = (children, onClick, key) => (
    <button key={key} onClick={onClick} style={btnReset({ height: 76, borderRadius: 'var(--r-sm)', background: 'var(--sunk)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', position: 'relative' })}>
      <div style={{ transform: 'scale(0.62)', pointerEvents: 'none' }}>{children}</div>
    </button>
  );

  return (
    <Page title="꾸미기" onBack={() => window.__pop()} right={
      <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <button onClick={undo} disabled={!hist.length} style={btnReset({ width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: hist.length ? 1 : 0.3 })}><Icon name="Undo2" size={19} /></button>
        <button onClick={redo} disabled={!fut.length} style={btnReset({ width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: fut.length ? 1 : 0.3 })}><Icon name="Redo2" size={19} /></button>
        <button onClick={() => { onSave && onSave({ els, paper }); toast('스크랩북에 붙였어요'); window.__pop(); }} style={btnReset({ marginLeft: 4, height: 32, padding: '0 12px', borderRadius: 'var(--btn-r)', background: 'var(--accent)', color: 'var(--accent-ink)', fontSize: 14, fontWeight: 600 })}>완료</button>
      </div>}>
      <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        {/* canvas */}
        <div ref={wrapRef} onPointerDown={() => setSel(null)} style={{ flex: 1, minHeight: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', background: 'var(--sunk)' }}>
          <div style={{ width: CW * scale, height: CH * scale, position: 'relative' }}>
            <div ref={canvasRef} style={{ position: 'absolute', left: 0, top: 0, width: CW, height: CH, transform: `scale(${scale})`, transformOrigin: 'top left',
              backgroundColor: P.bg, backgroundImage: P.img, backgroundSize: P.size, borderRadius: 3, boxShadow: '0 14px 34px -14px rgba(0,0,0,0.45), 0 0 0 1px rgba(0,0,0,0.05)', overflow: 'hidden', touchAction: 'none' }}>
              {sorted.map(el => {
                const on = el.id === sel;
                return (
                  <div key={el.id} id={'stk-' + el.id} onPointerDown={e => onDown(e, el)}
                    style={{ position: 'absolute', left: el.x, top: el.y, transform: `rotate(${el.r}deg) scale(${el.s})`, transformOrigin: 'center', cursor: el.lock ? 'default' : 'grab', touchAction: 'none', userSelect: 'none' }}>
                    <StickerView d={el.d} />
                    {on && <>
                      <div style={{ position: 'absolute', inset: -7, border: `${1.5 / el.s}px dashed ${el.lock ? '#B8943F' : 'var(--accent)'}`, borderRadius: 3, pointerEvents: 'none' }} />
                      {!el.lock && <div onPointerDown={e => onHandle(e, el)} style={{ position: 'absolute', right: -16, bottom: -16, width: 24, height: 24, borderRadius: 12, background: 'var(--accent)', color: 'var(--accent-ink)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 0 2px #fff, 0 2px 6px rgba(0,0,0,0.3)', cursor: 'nwse-resize', transform: `scale(${1 / el.s})` }}><Icon name="RotateCw" size={13} stroke={2.4} /></div>}
                      {el.lock && <div style={{ position: 'absolute', right: -14, top: -14, width: 22, height: 22, borderRadius: 11, background: '#B8943F', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 / el.s})` }}><Icon name="Pin" size={12} /></div>}
                    </>}
                  </div>
                );
              })}
            </div>
          </div>
          {/* selection toolbar */}
          {selEl && (
            <div onPointerDown={e => e.stopPropagation()} style={{ position: 'absolute', left: '50%', bottom: 10, transform: 'translateX(-50%)', display: 'flex', gap: 2, padding: 4, borderRadius: 'var(--btn-r)', background: 'var(--ink)', color: 'var(--bg)', boxShadow: '0 8px 20px -6px rgba(0,0,0,0.4)', zIndex: 5 }}>
              {tools.map(([ic, l, fn]) => (
                <button key={l} onClick={fn} style={btnReset({ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, padding: '5px 9px', borderRadius: 'var(--btn-r)', color: ic === 'Trash2' ? '#F0A79A' : 'inherit' })}>
                  <Icon name={ic} size={17} /><span style={{ fontSize: 10, fontWeight: 600, whiteSpace: 'nowrap' }}>{l}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* tray */}
        <div style={{ flexShrink: 0, background: 'var(--surface)', borderTop: '1px solid var(--line)', paddingBottom: 30 }}>
          <div className="noscroll" style={{ display: 'flex', gap: 4, padding: '10px 12px 8px', overflowX: 'auto' }}>
            {[['스티커', 'Sticker'], ['우표', 'Mail'], ['테이프', 'Minus'], ['스탬프', 'Stamp'], ['글씨', 'Type'], ['배경', 'Layers']].map(([c, ic]) => {
              const on = c === cat;
              return <button key={c} onClick={() => setCat(c)} style={btnReset({ display: 'flex', alignItems: 'center', gap: 5, height: 34, padding: '0 12px', borderRadius: 'var(--btn-r)', flexShrink: 0, fontSize: 13.5, fontWeight: on ? 700 : 500,
                background: on ? 'var(--ink)' : 'transparent', color: on ? 'var(--bg)' : 'var(--ink2)' })}><Icon name={ic} size={15} />{c}</button>;
            })}
          </div>
          <div className="noscroll" style={{ height: 172, overflowY: 'auto', padding: '2px 12px 6px' }}>
            {STK[cat] && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
                {STK[cat].map((d, i) => tile(<StickerView d={d} />, () => add(d), i))}
              </div>
            )}
            {cat === '글씨' && (
              <div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input value={txt} onChange={e => setTxt(e.target.value)} placeholder="붙일 글씨" style={{ flex: 1, minWidth: 0, height: 44, borderRadius: 'var(--r-sm)', border: 'var(--card-border)', background: 'var(--bg)', padding: '0 12px', fontFamily: fontOf(tf).f, fontSize: tf === 'hand' ? 22 : 16, color: 'var(--ink)', outline: 'none' }} />
                  <Btn small icon="Plus" style={{ height: 44 }} onClick={() => txt.trim() && add({ kind: 'text', text: txt, font: tf, color: tc })}>붙이기</Btn>
                </div>
                <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
                  {TEXT_FONTS.map(f => <Chip key={f.id} active={tf === f.id} onClick={() => setTf(f.id)} style={{ height: 32, fontFamily: f.f, fontStyle: f.italic ? 'italic' : 'normal', fontSize: f.id === 'hand' ? 19 : 13.5 }}>{f.l}</Chip>)}
                </div>
                <div style={{ display: 'flex', gap: 10, marginTop: 12, alignItems: 'center' }}>
                  {TEXT_COLORS.map(c => <button key={c} onClick={() => setTc(c)} style={btnReset({ width: 28, height: 28, borderRadius: 14, background: c, boxShadow: tc === c ? '0 0 0 2px var(--surface), 0 0 0 4px var(--ink)' : 'inset 0 0 0 1px var(--line)' })} />)}
                </div>
              </div>
            )}
            {cat === '배경' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
                {PAPERS.map(p => (
                  <button key={p.id} onClick={() => setPaper(p.id)} style={btnReset({ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 })}>
                    <div style={{ width: '100%', aspectRatio: '0.72', borderRadius: 3, backgroundColor: p.bg, backgroundImage: p.img, backgroundSize: p.size, boxShadow: paper === p.id ? '0 0 0 2px var(--surface), 0 0 0 4px var(--accent)' : '0 0 0 1px var(--line)' }} />
                    <span style={{ fontSize: 11.5, color: paper === p.id ? 'var(--ink)' : 'var(--ink3)', fontWeight: paper === p.id ? 600 : 400 }}>{p.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Page>
  );
}

// 여행 한 장: 고른 기간(최대 7일)의 하루들을 한 페이지에 배치
const TRIP_SCRAP_MAX = 7;
function buildTripScrap(days, trip, seed = 1) {
  const n = days.length;
  const cols = n <= 2 ? n : n <= 4 ? 2 : 3;
  const rows = Math.ceil(n / cols);
  const w = n === 1 ? 168 : n === 2 ? 130 : n <= 4 ? 116 : rows === 2 ? 90 : 80;
  const ph = w * 0.86 + 32;                // polaroid height
  const top = 128, bottom = 418;           // photo zone
  const cellW = 316 / cols, cellH = (bottom - top) / rows;
  const r = rnd(seed * 31 + n);
  const els = []; let z = 0;
  const push = (id, d, x, y, rot, s = 1) => els.push({ id, d, x, y, r: rot, s, z: z++, lock: false });

  // 제목 쪽지 (왼쪽 위, 테이프)
  push('tt', { kind: 'paperTitle', title: trip.title, n, range: `${days[0].d} – ${days[n - 1].d} novembre 2026` }, 18, 24, -1.5);
  // 도시 소인 (오른쪽 위, 살짝 겹치게)
  const cities = [...new Set(days.flatMap(d => d.city.split(' → ')))];
  const LAT = { '빈': 'WIEN', '잘츠부르크': 'SALZBURG', '프라하': 'PRAHA', '파리': 'PARIS', '부다페스트': 'BUDAPEST', '인스부르크': 'INNSBRUCK' };
  const last = cities[cities.length - 1];
  // 우표 한 장 + 그 모서리를 덮는 소인 하나 (실제 엽서처럼)
  push('ps', { kind: 'postage', src: days[n - 1].img, val: '€1,00', land: 'ÖSTERREICH' }, 254, 22, 4);
  push('pm', { kind: 'postmark', a: LAT[last] || last, b: `${days[n - 1].d}.XI`, c2: '2026' }, 216, 58, -8);

  // 날짜별 폴라로이드: 격자 기준 + 살짝 흐트러짐, 서로 조금씩 겹침
  days.forEach((day, i) => {
    const row = Math.floor(i / cols);
    const inRow = Math.min(cols, n - row * cols);
    const col = i % cols;
    const rowOffset = (cols - inRow) * cellW / 2;           // 마지막 줄 가운데 정렬
    const cx = 12 + rowOffset + cellW * col + cellW / 2 + (r() - 0.5) * 12;
    const cy = top + cellH * row + cellH / 2 + (r() - 0.5) * 10;
    push('dp' + day.d, { kind: 'dayPolaroid', src: day.img, w, no: i + 1, city: ({ '빈': 'Wien', '잘츠부르크': 'Salzburg', '프라하': 'Praha', '파리': 'Paris', '부다페스트': 'Budapest', '인스부르크': 'Innsbruck' })[day.city.split(' → ').pop()] || day.city.split(' → ').pop(), date: `${day.d}.XI`, tape: (r() - 0.5) * 16 }, cx - (w + 10) / 2, cy - ph / 2, (r() - 0.5) * 9);
  });

  // 아래: 티켓 + 찢은 메모, 서로 다른 칸에
  push('tk', { kind: 'tripTicket' }, 18, 448, -3);
  push('ln', { kind: 'typedStrips', lines: n >= 3 ? ['금빛으로', '기억될 여행.'] : ['짧지만', '진한 날들.'] }, 212, 450, 0);
  return { els, paper: 'dot' };
}

Object.assign(window, { buildTripScrap, TRIP_SCRAP_MAX, ScrapStudioPage, StickerView, PAPERS, baseElements });
