// Carnet — app shell
const TABS = [
  { id: 'now', label: '지금', icon: 'Compass' },
  { id: 'today', label: '오늘', icon: 'NotebookPen' },
  { id: 'trip', label: '여행', icon: 'BookMarked' },
];

const ROMAN = ['I', 'II', 'III'];
function ClassicTabBar({ tab, setTab, onCapture }) {
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, zIndex: 40, paddingBottom: 24,
      background: 'color-mix(in srgb, var(--surface) 92%, transparent)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)',
      borderTop: '1px solid var(--line)', boxShadow: 'inset 0 3px 0 -2px var(--surface), inset 0 4px 0 -2px color-mix(in srgb, var(--gilt) 45%, transparent)' }}>
      <div style={{ display: 'flex', alignItems: 'stretch', height: 64, padding: '0 12px 0 4px' }}>
        {TABS.map((t, i) => {
          const on = t.id === tab;
          return (
            <button key={t.id} onClick={() => setTab(t.id)} style={btnReset({ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 5, color: on ? 'var(--ink)' : 'var(--ink3)', position: 'relative' })}>
              {on && <span style={{ position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 5 }}>
                <span style={{ width: 12, height: 1, background: 'var(--gilt)' }} /><Diamond size={4} /><span style={{ width: 12, height: 1, background: 'var(--gilt)' }} /></span>}
              <span style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: 13, fontStyle: 'italic', fontWeight: 600, color: on ? 'var(--gilt)' : 'var(--ink3)', lineHeight: 1 }}>{ROMAN[i]}</span>
              <span style={{ fontFamily: 'var(--body)', fontSize: 13.5, fontWeight: on ? 700 : 400, letterSpacing: '0.14em', lineHeight: 1 }}>{t.label}</span>
            </button>
          );
        })}
        <div style={{ width: 1, background: 'var(--line)', margin: '12px 10px' }} />
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <button onClick={onCapture} aria-label="이 자리 남기기" style={btnReset({ position: 'relative', width: 52, height: 52, borderRadius: 26, flexShrink: 0, background: 'var(--accent)', color: '#F6E8C8',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: 'inset 0 0 0 2.5px var(--accent), inset 0 0 0 3.5px rgba(246,232,200,0.55), 0 0 0 5px color-mix(in srgb, var(--gilt) 30%, transparent), 0 6px 14px -6px rgba(0,0,0,0.4)' })}>
            <Icon name="Feather" size={21} stroke={1.6} />
            <Diamond size={5} color="rgba(246,232,200,0.9)" style={{ position: 'absolute', top: 5, left: '50%', marginLeft: -2.5 }} />
          </button>
        </div>
      </div>
    </div>
  );
}

function TabBar({ tab, setTab, onCapture }) {
  const { classic } = useApp();
  if (classic) return <ClassicTabBar tab={tab} setTab={setTab} onCapture={onCapture} />;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, zIndex: 40, padding: '0 16px 26px', pointerEvents: 'none' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, pointerEvents: 'auto' }}>
        <div style={{ flex: 1, height: 62, borderRadius: 31, display: 'flex', padding: 5,
          background: 'color-mix(in srgb, var(--surface) 82%, transparent)', backdropFilter: 'blur(20px) saturate(1.6)', WebkitBackdropFilter: 'blur(20px) saturate(1.6)',
          boxShadow: '0 0 0 0.5px var(--line), 0 8px 24px rgba(0,0,0,0.10)' }}>
          {TABS.map(t => {
            const on = t.id === tab;
            return (
              <button key={t.id} onClick={() => setTab(t.id)} style={btnReset({ flex: 1, borderRadius: 26, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2,
                background: on ? 'var(--accent-soft)' : 'transparent', color: on ? 'var(--accent)' : 'var(--ink2)', transition: 'all .2s' })}>
                <Icon name={t.icon} size={21} stroke={on ? 2.1 : 1.7} />
                <span style={{ fontSize: 11, fontWeight: on ? 700 : 500 }}>{t.label}</span>
              </button>
            );
          })}
        </div>
        <button onClick={onCapture} style={btnReset({ width: 62, height: 62, borderRadius: 31, background: 'var(--accent)', color: 'var(--accent-ink)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 20px -4px color-mix(in srgb, var(--accent) 60%, transparent), 0 0 0 3px color-mix(in srgb, var(--surface) 85%, transparent), 0 0 0 4.5px color-mix(in srgb, var(--accent) 45%, transparent)' })}>
          <Icon name="Plus" size={28} stroke={2.2} />
        </button>
      </div>
    </div>
  );
}

function CaptureSheet({ open, onClose, initial }) {
  const { toast, push } = useApp();
  const [text, setText] = useState('');
  const [courage, setCourage] = useState(false);
  useEffect(() => { if (open) { setText(''); setCourage(false); } }, [open]);
  return (
    <Sheet open={open} onClose={onClose} title="이 자리 남기기">
      <div style={{ padding: '0 20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8 }}>
          {[['Camera', '찍기'], ['Images', '사진 넣기'], ['Mic', '소리 담기'], ['Sparkle', '작은 순간'], ['Ticket', '유물 스캔'], ['Footprints', '걷기 모드']].map(([ic, l]) => (
            <button key={l} onClick={() => { onClose(); if (l === '소리 담기') push(<SoundPostcardPage />); else if (l === '유물 스캔') push(<RelicScanPage />); else toast(`${l}를 열었어요`); }} style={btnReset({ padding: '14px 0', borderRadius: 'var(--r-sm)', background: initial === l ? 'var(--accent-soft)' : 'var(--sunk)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 7, fontSize: 13, fontWeight: 500, color: initial === l ? 'var(--accent)' : 'var(--ink)' })}>
              <Icon name={ic} size={22} />{l}
            </button>
          ))}
        </div>
        <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--ink3)' }}><Icon name="MapPin" size={14} />제체시온 근처 · 오후 3:12</div>
        <div style={{ marginTop: 8, background: 'var(--bg)', borderRadius: 'var(--r-sm)', border: 'var(--card-border)', padding: '12px 14px' }}>
          <textarea value={text} onChange={e => setText(e.target.value)} placeholder="한 줄 메모" rows={3}
            style={{ width: '100%', border: 0, background: 'transparent', resize: 'none', outline: 'none', fontFamily: 'var(--hand)', fontSize: 'calc(var(--hand-size) * 17px)', color: 'var(--ink)', lineHeight: 1.35 }} />
          <div style={{ display: 'flex', gap: 6 }}>
            <Chip active={courage} onClick={() => setCourage(!courage)} style={{ height: 30, fontSize: 13 }}>#작은용기</Chip>
            <Chip style={{ height: 30, fontSize: 13 }}>#궁금해요</Chip>
          </div>
        </div>
        <div style={{ marginTop: 16 }}><Btn full onClick={() => { toast(courage ? "‘내가 해낸 것들’에 담았어요" : '오늘에 남겼어요'); onClose(); }}>남기기</Btn></div>
      </div>
    </Sheet>
  );
}

function CarnetApp({ t, setTweak }) {
  const [trips, setTrips] = useState(TRIPS_SEED);
  const [tripId, setTripId] = useState(() => localStorage.getItem('carnet.trip') || 'wien');
  const [tab, setTab] = useState(() => localStorage.getItem('carnet.tab') || 'now');
  const [stack, setStack] = useState([]);
  const [read, setRead] = useState(['museum']);
  const [timeline, setTimeline] = useState(TIMELINE);
  const [retroDone, setRetroDone] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [capture, setCapture] = useState(null);
  const [welcome, setWelcome] = useState(() => localStorage.getItem('carnet.welcomed') !== '1');
  const [user, setUser] = useState(() => { try { return JSON.parse(localStorage.getItem('carnet.user') || 'null'); } catch (e) { return null; } });
  const [auth, setAuth] = useState(null);
  const scrollRef = useRef(null);
  const trip = trips.find(x => x.id === tripId) || trips[0];

  useEffect(() => { localStorage.setItem('carnet.tab', tab); if (scrollRef.current) scrollRef.current.scrollTop = 0; }, [tab]);
  useEffect(() => { localStorage.setItem('carnet.trip', tripId); }, [tripId]);
  useEffect(() => { if (user) localStorage.setItem('carnet.user', JSON.stringify(user)); else localStorage.removeItem('carnet.user'); }, [user]);
  // tweak cover → current trip cover
  useEffect(() => { setTrips(ts => ts.map(x => x.id === tripId ? { ...x, cover: t.cover } : x)); }, [t.cover]);
  useEffect(() => { if (trip.cover !== t.cover) setTweak('cover', trip.cover); }, [tripId]);

  const toastTimer = useRef(null);
  const toast = m => { setToastMsg(m); clearTimeout(toastTimer.current); toastTimer.current = setTimeout(() => setToastMsg(''), 1800); };
  const push = el => setStack(s => [...s, { el, k: Math.random() }]);
  const pop = () => setStack(s => s.slice(0, -1));
  window.__push = push; window.__pop = pop;

  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const mode = t.mode || (t.dark ? 'dark' : 'light');
  const setAppearance = (k, v) => {
    if (k === 'mode') {
      const d = v === 'dark' || (v === 'system' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
      setTweak({ mode: v, dark: d });
    } else setTweak(k, v);
  };
  const ctx = {
    classic: t.style === 'classic',
    appearance: { style: t.style, mode, hand: t.hand, cover: trip.cover }, setAppearance,
    openAppearance: () => setAppearanceOpen(true),
    trip, trips, tripId, setTripId, push, pop, toast, dark: t.dark, read, markRead: id => setRead(r => [...r, id]),
    timeline, setTimeline, retroDone, setRetroDone,
    openShelf: () => push(<ShelfPage />),
    user, setUser, openAuth: m => setAuth(m),
    openCapture: l => setCapture(l || '찍기'),
    addTrip: nt => { setTrips(ts => [nt, ...ts]); setTripId(nt.id); setTweak('cover', nt.cover); setStack([]); setTab('today'); toast('새 수첩을 펼쳤어요'); },
  };

  const vars = themeVars(t.style, t.dark, trip.cover, t.hand);
  const Tab = { now: NowTab, today: TodayTab, trip: TripTab }[tab];

  return (
    <AppCtx.Provider value={ctx}>
      <div className={'carnet' + (t.style === 'classic' ? ' is-classic' : '') + (t.dark ? ' is-dark' : '')} style={{ ...vars, position: 'absolute', inset: 0, background: 'var(--bg)', color: 'var(--ink)', fontFamily: 'var(--body)', overflow: 'hidden', transition: 'background .3s' }}>
        <div ref={scrollRef} className="noscroll paper-bg" style={{ position: 'absolute', inset: 0, overflowY: 'auto', backgroundColor: 'var(--bg)', isolation: 'isolate', zIndex: 0 }} data-screen-label={TABS.find(x => x.id === tab).label}>
          <Tab key={tab + tripId} />
        </div>
        <TabBar tab={tab} setTab={setTab} onCapture={() => setCapture('찍기')} />
        {stack.map(s => <React.Fragment key={s.k}>{s.el}</React.Fragment>)}
        <AppearanceSheet open={appearanceOpen} onClose={() => setAppearanceOpen(false)} />
        <CaptureSheet open={!!capture} initial={capture} onClose={() => setCapture(null)} />
        {welcome && <WelcomeScreen onSample={() => { localStorage.setItem('carnet.welcomed', '1'); setWelcome(false); }} onNew={() => { localStorage.setItem('carnet.welcomed', '1'); setWelcome(false); push(<NewTripPage />); }} onLogin={() => setAuth('login')} />}
        {auth && <AuthScreen mode={auth} onClose={() => setAuth(null)} onAuthed={u => { const wasSignup = auth === 'signup'; setUser(u); setAuth(null); toast(wasSignup ? `Carnet에 오신 것을 환영해요, ${u.name}님` : `${u.name}님, 다시 만나서 반가워요`); }} />}
        <Toast msg={toastMsg} />
      </div>
    </AppCtx.Provider>
  );
}

Object.assign(window, { CarnetApp });
