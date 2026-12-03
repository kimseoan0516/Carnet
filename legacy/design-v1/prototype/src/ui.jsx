// Carnet — UI primitives
const { useState, useEffect, useRef, useMemo, useCallback, createContext, useContext } = React;

// ── Theme ──────────────────────────────────────────────
const STYLE_PRESETS = {
  notebook: {
    label: '수첩',
    light: { bg: '#F3EEE4', surface: '#FBF8F2', sunk: '#EAE3D6', ink: '#2B2620', ink2: '#6B6257', ink3: '#9C9284', line: 'rgba(43,38,32,0.12)' },
    dark:  { bg: '#171513', surface: '#211E1A', sunk: '#2B2722', ink: '#EFE8DC', ink2: '#B3A999', ink3: '#7D7468', line: 'rgba(239,232,220,0.12)' },
    head: '"Noto Serif KR", serif', headW: 600, radius: 14, cardBorder: true, labelCase: 'none', labelSpacing: '0',
  },
  modern: {
    label: '모던',
    light: { bg: '#F4F4F2', surface: '#FFFFFF', sunk: '#EAEAE6', ink: '#17171A', ink2: '#5E5E66', ink3: '#9A9AA2', line: 'rgba(23,23,26,0.08)' },
    dark:  { bg: '#0E0E10', surface: '#1B1B1E', sunk: '#26262A', ink: '#F2F2F4', ink2: '#A6A6AE', ink3: '#6E6E76', line: 'rgba(242,242,244,0.09)' },
    head: '"Pretendard Variable", Pretendard, sans-serif', headW: 700, radius: 22, cardBorder: false, labelCase: 'none', labelSpacing: '0',
  },
  gallery: {
    label: '갤러리',
    light: { bg: '#FAF9F6', surface: '#FAF9F6', sunk: '#EFEDE8', ink: '#111110', ink2: '#55534E', ink3: '#94918A', line: 'rgba(17,17,16,0.14)' },
    dark:  { bg: '#0B0B0A', surface: '#0B0B0A', sunk: '#1C1B19', ink: '#F4F2EC', ink2: '#ADA99F', ink3: '#6F6C65', line: 'rgba(244,242,236,0.16)' },
    head: '"Noto Serif KR", serif', headW: 400, radius: 4, cardBorder: true, labelCase: 'uppercase', labelSpacing: '0.12em',
  },
  classic: {
    label: '클래식',
    light: { bg: '#F1E9D8', surface: '#F8F2E4', sunk: '#E6DBC4', ink: '#241C13', ink2: '#5C4F3E', ink3: '#93856C', line: 'rgba(70,52,28,0.2)', gilt: '#A3813A' },
    dark:  { bg: '#15110C', surface: '#1E1912', sunk: '#2A231A', ink: '#EEE4CD', ink2: '#BBAD90', ink3: '#857860', line: 'rgba(238,228,205,0.15)', gilt: '#C9A962' },
    head: '"Gowun Batang", "Noto Serif KR", serif', headW: 700, radius: 2, cardBorder: true, labelCase: 'uppercase', labelSpacing: '0.18em',
    body: '"Gowun Batang", "Noto Serif KR", serif', classic: true,
  },
};

function themeVars(styleKey, dark, coverKey, hand) {
  const p = STYLE_PRESETS[styleKey] || STYLE_PRESETS.notebook;
  const c = p[dark ? 'dark' : 'light'];
  const cov = COVERS[coverKey] || COVERS.burgundy;
  const acc = dark ? cov.d : cov.c;
  return {
    '--bg': c.bg, '--surface': c.surface, '--sunk': c.sunk, '--ink': c.ink, '--ink2': c.ink2, '--ink3': c.ink3, '--line': c.line,
    '--accent': acc, '--cover': cov.c,
    '--accent-soft': `color-mix(in srgb, ${acc} 14%, ${c.surface})`,
    '--accent-ink': dark ? '#141210' : '#FFFFFF',
    '--head': p.head, '--headW': p.headW, '--r': p.radius + 'px', '--r-sm': Math.max(3, p.radius - 6) + 'px',
    '--card-border': p.cardBorder ? `1px solid ${c.line}` : '1px solid transparent',
    '--card-shadow': p.cardBorder ? 'none' : (dark ? 'none' : '0 1px 2px rgba(0,0,0,0.04), 0 4px 14px rgba(0,0,0,0.04)'),
    '--label-case': p.labelCase, '--label-sp': p.labelSpacing,
    '--body': p.body || '"Pretendard Variable", Pretendard, -apple-system, sans-serif',
    '--gilt': c.gilt || acc,
    '--btn-r': p.classic ? '2px' : '999px',
    '--label-color': p.classic ? (c.gilt) : c.ink3,
    '--nav-font': p.classic ? p.head : 'inherit',
    ...(p.classic ? {
      '--card-shadow': `inset 0 0 0 3px ${c.surface}, inset 0 0 0 4px color-mix(in srgb, ${c.gilt} 38%, transparent)`,
      '--r-sm': '2px',
    } : {}),
    '--hand': hand ? '"Nanum Pen Script", "Hi Melody", cursive' : 'var(--head)',
    '--hand-size': hand ? '1.28em' : '1em',
  };
}

const AppCtx = createContext(null);
const useApp = () => useContext(AppCtx);

// ── Icon (lucide) ─────────────────────────────────────
function Icon({ name, size = 20, stroke = 1.75, color = 'currentColor', style, fill }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current; if (!el || !window.lucide) return;
    const node = window.lucide.icons[name];
    el.innerHTML = '';
    if (!node) return;
    const svg = window.lucide.createElement(node);
    svg.setAttribute('width', size); svg.setAttribute('height', size);
    svg.setAttribute('stroke-width', stroke); svg.setAttribute('stroke', color);
    if (fill) svg.setAttribute('fill', fill);
    el.appendChild(svg);
  }, [name, size, stroke, color, fill]);
  return <span ref={ref} style={{ display: 'inline-flex', width: size, height: size, flexShrink: 0, ...style }} />;
}

// ── Text bits ─────────────────────────────────────────
const Label = ({ children, style }) => (
  <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--label-color)', textTransform: 'var(--label-case)', letterSpacing: 'var(--label-sp)', ...style }}>{children}</div>
);
const Hand = ({ children, style }) => (
  <span style={{ fontFamily: 'var(--hand)', fontSize: 'var(--hand-size)', lineHeight: 1.25, ...style }}>{children}</span>
);
function Diamond({ size = 6, color = 'var(--gilt)', style }) {
  return <span style={{ display: 'inline-block', width: size, height: size, background: color, transform: 'rotate(45deg)', flexShrink: 0, ...style }} />;
}
function useClassic() { const a = useApp(); return !!(a && a.classic); }
function OrnRule({ style }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, ...style }}>
      <div style={{ flex: 1, height: 3, borderTop: '1px solid var(--line)', borderBottom: '1px solid var(--line)' }} />
      <Diamond size={5} /><Diamond size={7} /><Diamond size={5} />
      <div style={{ flex: 1, height: 3, borderTop: '1px solid var(--line)', borderBottom: '1px solid var(--line)' }} />
    </div>
  );
}
function SectionHead({ title, action, onAction, style }) {
  const classic = useClassic();
  if (classic) return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0 20px', margin: '38px 0 14px', ...style }}>
      <Diamond size={6} />
      <h3 style={{ margin: 0, fontFamily: 'var(--head)', fontWeight: 600, fontSize: 20, letterSpacing: '0', color: 'var(--ink)', whiteSpace: 'nowrap' }}>{title}</h3>
      <div style={{ flex: 1, height: 1, background: 'linear-gradient(90deg, var(--line), transparent)' }} />
      {action && <button onClick={onAction} style={btnReset({ fontSize: 12.5, color: 'var(--gilt)', display: 'flex', alignItems: 'center', gap: 2, fontStyle: 'italic', fontFamily: 'var(--head)', whiteSpace: 'nowrap' })}>{action}<Icon name="ChevronRight" size={13} /></button>}
    </div>
  );
  return (
    <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', padding: '0 20px', margin: '30px 0 12px', ...style }}>
      <h3 style={{ margin: 0, fontFamily: 'var(--head)', fontWeight: 'var(--headW)', fontSize: 19, letterSpacing: '-0.01em', color: 'var(--ink)' }}>{title}</h3>
      {action && <button onClick={onAction} style={btnReset({ fontSize: 13, color: 'var(--ink2)', display: 'flex', alignItems: 'center', gap: 2 })}>{action}<Icon name="ChevronRight" size={14} /></button>}
    </div>
  );
}

function btnReset(extra) {
  return { appearance: 'none', border: 0, background: 'none', padding: 0, margin: 0, font: 'inherit', color: 'inherit', cursor: 'pointer', textAlign: 'inherit', ...extra };
}

function Card({ children, style, onClick, pad = 16 }) {
  return (
    <div onClick={onClick} style={{
      background: 'var(--surface)', border: 'var(--card-border)', boxShadow: 'var(--card-shadow)', borderRadius: 'var(--r)',
      padding: pad, cursor: onClick ? 'pointer' : 'default', ...style,
    }}>{children}</div>
  );
}

function Btn({ children, kind = 'primary', icon, onClick, style, full, small }) {
  const k = {
    primary: { background: 'var(--accent)', color: 'var(--accent-ink)' },
    secondary: { background: 'var(--sunk)', color: 'var(--ink)' },
    ghost: { background: 'transparent', color: 'var(--ink)', boxShadow: 'inset 0 0 0 1px var(--line)' },
    ink: { background: 'var(--ink)', color: 'var(--bg)' },
  }[kind];
  return (
    <button onClick={onClick} style={btnReset({
      ...k, height: small ? 36 : 50, padding: small ? '0 14px' : '0 20px', borderRadius: 'var(--btn-r)', letterSpacing: 'var(--btn-sp, 0)',
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 7,
      fontSize: small ? 14 : 16, fontWeight: 600, width: full ? '100%' : undefined, whiteSpace: 'nowrap',
      transition: 'transform .12s, opacity .12s', ...style,
    })}
      onPointerDown={e => e.currentTarget.style.transform = 'scale(0.97)'}
      onPointerUp={e => e.currentTarget.style.transform = ''}
      onPointerLeave={e => e.currentTarget.style.transform = ''}
    >{icon && <Icon name={icon} size={small ? 16 : 18} />}{children}</button>
  );
}

function Chip({ children, active, onClick, icon, style }) {
  return (
    <button onClick={onClick} style={btnReset({
      height: 34, padding: '0 13px', borderRadius: 'var(--btn-r)', fontSize: 14, fontWeight: 500, whiteSpace: 'nowrap',
      display: 'inline-flex', alignItems: 'center', gap: 5, flexShrink: 0,
      background: active ? 'var(--ink)' : 'var(--surface)', color: active ? 'var(--bg)' : 'var(--ink)',
      boxShadow: active ? 'none' : 'inset 0 0 0 1px var(--line)', ...style,
    })}>{icon && <Icon name={icon} size={15} />}{children}</button>
  );
}

function Photo({ src, h, w = '100%', r = 'var(--r-sm)', style, children, pos = 'center' }) {
  return (
    <div style={{ width: w, height: h, borderRadius: r, overflow: 'hidden', position: 'relative', background: 'var(--sunk)', flexShrink: 0, ...style }}>
      {src && <img className="ph" src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, display: 'block' }} />}
      {src && !(typeof h === 'number' && h < 96) && !(typeof w === 'number' && w < 96) && <div className="ph-frame" />}
      {children}
    </div>
  );
}

function Avatar({ src, mono, size = 36, ring = 'var(--surface)' }) {
  return (
    <div style={{ width: size, height: size, borderRadius: '50%', overflow: 'hidden', flexShrink: 0, background: 'var(--accent)', color: 'var(--accent-ink)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.34, fontWeight: 700, boxShadow: `0 0 0 2px ${ring}` }}>
      {src ? <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 20%' }} /> : mono}
    </div>
  );
}

function HScroll({ children, gap = 12, pad = 20, style }) {
  return (
    <div className="noscroll" style={{ display: 'flex', gap, overflowX: 'auto', padding: `0 ${pad}px`, scrollSnapType: 'x mandatory', scrollPaddingLeft: pad, ...style }}>
      {children}
      <div style={{ width: 1, flexShrink: 0 }} />
    </div>
  );
}

// ── Book cover ────────────────────────────────────────
function BookCover({ title, sub, cover = 'burgundy', w = 120, h = 160, photo, dates }) {
  const col = COVERS[cover].c;
  const s = w / 120;
  const classic = useClassic();
  return (
    <div style={{ width: w, height: h, borderRadius: `${3 * s}px ${8 * s}px ${8 * s}px ${3 * s}px`, background: col, position: 'relative', flexShrink: 0, overflow: 'hidden',
      boxShadow: `inset ${6 * s}px 0 0 rgba(0,0,0,0.12), inset ${7 * s}px 0 0 rgba(255,255,255,0.08), 0 ${2 * s}px ${4 * s}px rgba(0,0,0,0.12), 0 ${10 * s}px ${22 * s}px -${6 * s}px rgba(0,0,0,0.28)` }}>
      {/* elastic band */}
      <div style={{ position: 'absolute', top: 0, bottom: 0, right: 16 * s, width: 4 * s, background: 'rgba(0,0,0,0.22)' }} />
      {classic && <div style={{ position: 'absolute', left: 11 * s, right: 24 * s, top: 8 * s, bottom: 8 * s, border: `${Math.max(0.6, 0.8 * s)}px solid rgba(232,205,140,0.7)`, outline: `${Math.max(0.5, 0.6 * s)}px solid rgba(232,205,140,0.4)`, outlineOffset: 2 * s }} />}
      {photo && <div style={{ position: 'absolute', left: 16 * s, right: 28 * s, top: 18 * s, height: h * 0.42, overflow: 'hidden', borderRadius: 2 * s, boxShadow: '0 1px 3px rgba(0,0,0,0.25)' }}>
        <img src={photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'saturate(0.85)' }} /></div>}
      <div style={{ position: 'absolute', left: 16 * s, right: 26 * s, bottom: 16 * s, color: 'rgba(255,255,255,0.94)' }}>
        <div style={{ fontFamily: classic ? '"Cormorant Garamond", "Gowun Batang", serif' : '"Noto Serif KR", serif', fontSize: (classic ? 15.5 : 15) * s, fontWeight: 600, lineHeight: 1.25, letterSpacing: '-0.01em', textWrap: 'balance', color: classic ? '#F3DFAE' : undefined }}>{title || '이름 없는 수첩'}</div>
        {sub && <div style={{ fontSize: 9.5 * s, marginTop: 5 * s, opacity: 0.75 }}>{sub}</div>}
        {dates && <div style={{ fontSize: 8.5 * s, marginTop: 2 * s, opacity: 0.6, fontVariantNumeric: 'tabular-nums' }}>{dates}</div>}
      </div>
    </div>
  );
}

// ── Overlays ──────────────────────────────────────────
function Sheet({ open, onClose, children, title, height }) {
  const [mounted, setMounted] = useState(open);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (open) { setMounted(true); requestAnimationFrame(() => requestAnimationFrame(() => setShown(true))); }
    else { setShown(false); const t = setTimeout(() => setMounted(false), 320); return () => clearTimeout(t); }
  }, [open]);
  if (!mounted) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 80 }}>
      <div onClick={onClose} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.32)', opacity: shown ? 1 : 0, transition: 'opacity .3s' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, maxHeight: '88%', height, background: 'var(--surface)', borderRadius: '28px 28px 0 0',
        transform: shown ? 'none' : 'translateY(100%)', transition: 'transform .34s cubic-bezier(.2,.8,.2,1)', display: 'flex', flexDirection: 'column', paddingBottom: 30, color: 'var(--ink)' }}>
        <div style={{ display: 'flex', justifyContent: 'center', padding: '8px 0 4px' }}><div style={{ width: 36, height: 5, borderRadius: 3, background: 'var(--line)' }} /></div>
        {title && <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 20px 10px' }}>
          <div style={{ fontFamily: 'var(--head)', fontWeight: 'var(--headW)', fontSize: 19 }}>{title}</div>
          <button onClick={onClose} style={btnReset({ width: 32, height: 32, borderRadius: 16, background: 'var(--sunk)', display: 'flex', alignItems: 'center', justifyContent: 'center' })}><Icon name="X" size={17} /></button>
        </div>}
        <div className="noscroll" style={{ overflowY: 'auto', flex: 1 }}>{children}</div>
      </div>
    </div>
  );
}

function Page({ children, onBack, title, right, transparent, bg = 'var(--bg)' }) {
  const [shown, setShown] = useState(false);
  useEffect(() => { requestAnimationFrame(() => requestAnimationFrame(() => setShown(true))); }, []);
  const back = () => { setShown(false); setTimeout(onBack, 260); };
  return (
    <div className="paper-bg" style={{ position: 'absolute', inset: 0, zIndex: 60, backgroundColor: bg, color: 'var(--ink)', transform: shown ? 'none' : 'translateX(100%)', transition: 'transform .3s cubic-bezier(.2,.8,.2,1)', boxShadow: '-10px 0 30px rgba(0,0,0,0.08)', display: 'flex', flexDirection: 'column' }}>
      <div style={{ position: transparent ? 'absolute' : 'relative', top: 0, left: 0, right: 0, zIndex: 5, paddingTop: 54, backgroundColor: transparent ? 'transparent' : bg }}>
        <div style={{ height: 48, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 12px' }}>
          <button onClick={back} style={btnReset({ width: 40, height: 40, borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: transparent ? 'rgba(255,255,255,0.85)' : 'transparent', color: transparent ? '#111' : 'var(--ink)', backdropFilter: 'blur(10px)' })}><Icon name="ChevronLeft" size={24} /></button>
          <div style={{ fontSize: 16, fontWeight: 600, fontFamily: 'var(--nav-font)' }}>{title}</div>
          <div style={{ minWidth: 40, display: 'flex', justifyContent: 'flex-end' }}>{right}</div>
        </div>
      </div>
      <div className="noscroll" style={{ flex: 1, overflowY: 'auto' }}>{children}</div>
    </div>
  );
}

function Toast({ msg }) {
  return (
    <div style={{ position: 'absolute', left: '50%', top: 62, transform: `translate(-50%, ${msg ? 0 : -20}px)`, opacity: msg ? 1 : 0, transition: 'all .25s', zIndex: 120, pointerEvents: 'none',
      background: 'var(--ink)', color: 'var(--bg)', borderRadius: 'var(--btn-r)', padding: '10px 16px', fontSize: 14, fontWeight: 500, whiteSpace: 'nowrap', display: 'flex', gap: 6, alignItems: 'center' }}>
      <Icon name="Check" size={16} />{msg}
    </div>
  );
}

function Seg({ options, value, onChange, style }) {
  return (
    <div style={{ display: 'flex', background: 'var(--sunk)', borderRadius: 'var(--btn-r)', padding: 3, ...style }}>
      {options.map(o => {
        const v = typeof o === 'string' ? o : o.v, l = typeof o === 'string' ? o : o.l;
        const on = v === value;
        return <button key={v} onClick={() => onChange(v)} style={btnReset({ flex: 1, height: 32, borderRadius: 'var(--btn-r)', fontSize: 14, fontWeight: on ? 600 : 500, textAlign: 'center',
          background: on ? 'var(--surface)' : 'transparent', color: on ? 'var(--ink)' : 'var(--ink2)', boxShadow: on ? '0 1px 3px rgba(0,0,0,0.1)' : 'none', transition: 'all .2s' })}>{l}</button>;
      })}
    </div>
  );
}

function ListRow({ icon, title, sub, right, onClick, last }) {
  return (
    <button onClick={onClick} style={btnReset({ display: 'flex', alignItems: 'center', gap: 14, width: '100%', padding: '14px 0', borderBottom: last ? 'none' : '1px solid var(--line)' })}>
      {icon && <div style={{ width: 38, height: 38, borderRadius: 'var(--r-sm)', background: 'var(--accent-soft)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Icon name={icon} size={19} /></div>}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 15.5, fontWeight: 500 }}>{title}</div>
        {sub && <div style={{ fontSize: 13, color: 'var(--ink3)', marginTop: 2 }}>{sub}</div>}
      </div>
      {right}
      <Icon name="ChevronRight" size={17} color="var(--ink3)" />
    </button>
  );
}

Object.assign(window, { Diamond, useClassic, OrnRule, STYLE_PRESETS, themeVars, AppCtx, useApp, Icon, Label, Hand, SectionHead, btnReset, Card, Btn, Chip, Photo, Avatar, HScroll, BookCover, Sheet, Page, Toast, Seg, ListRow });
