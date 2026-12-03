// Carnet — 여행 탭
const CITY_LL = { '잘츠부르크': [47.8095, 13.0550], '빈': [48.2082, 16.3738] };

function TripTab() {
  const { openAppearance, trip, push, dark, retroDone } = useApp();
  const dayColors = ['oklch(0.62 0.12 65)', 'oklch(0.55 0.10 150)', 'oklch(0.52 0.11 255)', 'var(--accent)'];
  const markers = [
    { ll: CITY_LL['잘츠부르크'], html: `<div class="pin-city">잘츠부르크 <b>2일</b></div>`, size: [0, 0], anchor: [0, 0] },
    { ll: CITY_LL['빈'], html: `<div class="pin-city">빈 <b>2일</b></div>`, size: [0, 0], anchor: [0, 0] },
  ];
  return (
    <div>
      <TopBar art="trip" title={trip.title} sub={trip.dates} right={<RoundBtn icon="SlidersHorizontal" onClick={openAppearance} />} />

      <TripHero />

      {/* Days */}
      <SectionHead title="날짜별 페이지" />
      <HScroll gap={10}>
        {DAYS.map((d, i) => (
          <div key={d.d} onClick={() => push(<DayPage day={d} idx={i} />)} style={{ width: 132, flexShrink: 0, scrollSnapAlign: 'start', cursor: 'pointer' }}>
            <Photo src={d.img} h={150} r="var(--r)">
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(transparent 45%, rgba(0,0,0,0.6))' }} />
              <div style={{ position: 'absolute', left: 10, top: 10, width: 8, height: 8, borderRadius: 4, background: dayColors[i], boxShadow: '0 0 0 2px #fff' }} />
              <div style={{ position: 'absolute', left: 10, bottom: 9, color: '#fff' }}>
                <div style={{ fontSize: 22, fontWeight: 700, lineHeight: 1 }}>{d.d}<span style={{ fontSize: 12, fontWeight: 500, marginLeft: 3, opacity: 0.8 }}>{d.w}</span></div>
                <div style={{ fontSize: 12, marginTop: 3, opacity: 0.9 }}>{d.city}</div>
              </div>
            </Photo>
            <div style={{ fontSize: 12, color: 'var(--ink3)', marginTop: 6 }}>{d.places}곳 · {d.steps}걸음</div>
          </div>
        ))}
      </HScroll>

      {/* Retro */}
      <SectionHead title="되돌아보기" />
      <div style={{ padding: '0 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <Card pad={0} style={{ overflow: 'hidden', background: 'var(--cover)', border: 'none', color: '#fff' }} onClick={() => push(<RetroPage />)}>
          <div style={{ padding: '20px 18px', position: 'relative' }}>
            <div style={{ fontSize: 12, opacity: 0.7 }}>여행이 끝나면</div>
            <div style={{ fontFamily: '"Noto Serif KR", serif', fontSize: 21, fontWeight: 600, marginTop: 6, lineHeight: 1.35 }}>{retroDone ? '회고를 마쳤어요' : '이번 여행을 한 장으로\n정리해 볼까요?'.split('\n').map((s, i) => <div key={i}>{s}</div>)}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 16, fontSize: 14, fontWeight: 600 }}>{retroDone ? '회고 카드 보기' : '질문 5개 · 약 3분'}<Icon name="ArrowRight" size={16} /></div>
            <div style={{ position: 'absolute', right: -18, top: 14, transform: 'rotate(8deg)' }}>
              <div style={{ width: 92, height: 112, background: '#fff', padding: 6, boxShadow: '0 6px 18px rgba(0,0,0,0.25)' }}><img src="img/kiss.jpg" style={{ width: '100%', height: 78, objectFit: 'cover', objectPosition: 'center 30%' }} /></div>
            </div>
          </div>
        </Card>
        <Card pad={0} style={{ overflow: 'hidden' }} onClick={() => push(<ScrapbookPage />)}>
          <div style={{ height: 150, background: 'var(--sunk)', position: 'relative', overflow: 'hidden' }}>
            <MiniScrap />
          </div>
          <div style={{ padding: '14px 16px', display: 'flex', alignItems: 'center' }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 15.5, fontWeight: 600 }}>스크랩북</div>
              <div style={{ fontSize: 13, color: 'var(--ink3)', marginTop: 2 }}>하루 4쪽 · 자동으로 만들어 두었어요</div>
            </div>
            <Btn small kind="secondary" onClick={e => { e.stopPropagation(); push(<ScrapbookPage initialScope="trip" />); }}>여행 한 장</Btn>
          </div>
        </Card>
      </div>

      {/* Collections */}
      <SectionHead title="발견과 수집" />
      <div style={{ padding: '0 16px' }}>
        <Card pad="0 16px">
          {COLLECT.map((c, i) => (
            <ListRow key={c.id} icon={{ prologue: 'Clapperboard', footsteps: 'Footprints', cross: 'GitMerge', dict: 'BookA', q: 'MessageCircleQuestion', courage: 'Flame', future: 'Mail', relic: 'Ticket', firsts: 'Sparkles', postcard: 'AudioLines' }[c.id]}
              title={c.t} sub={c.s} last={i === COLLECT.length - 1} onClick={() => push(COLLECT_PAGES[c.id]())}
              right={<span style={{ fontSize: 13, color: 'var(--ink3)', fontVariantNumeric: 'tabular-nums' }}>{c.n}</span>} />
          ))}
        </Card>
      </div>

      <SectionHead title="마음과 시간" />
      <div style={{ padding: '0 16px' }}>
        <Card pad="0 16px">
          {HEART.map((c, i) => (
            <ListRow key={c.id} icon={c.ic} title={c.t} sub={c.s} last={i === HEART.length - 1} onClick={() => push(HEART_PAGES[c.id]())} />
          ))}
        </Card>
      </div>

      <SectionHead title="내보내기" />
      <div style={{ padding: '0 16px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        {[['Printer', '여행 한 권', '인쇄 · PDF', () => <BookPrintPage />], ['GalleryVerticalEnd', '나만의 전시회', '이미지 · HTML', () => <ExhibitionPage />]].map(([ic, t, s, pg]) => (
          <Card key={t} pad={14} onClick={() => push(pg())}>
            <Icon name={ic} size={20} color="var(--accent)" />
            <div style={{ fontSize: 15, fontWeight: 600, marginTop: 10 }}>{t}</div>
            <div style={{ fontSize: 12.5, color: 'var(--ink3)', marginTop: 2 }}>{s}</div>
          </Card>
        ))}
        <Card pad={14} onClick={() => push(<DataBackupPage />)} style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', gap: 12 }}>
          <Icon name="Archive" size={20} color="var(--accent)" />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 15, fontWeight: 600 }}>백업 · 데이터</div>
            <div style={{ fontSize: 12.5, color: 'var(--ink3)', marginTop: 2 }}>파일 1장으로 옮기기 · JSON · CSV · 412MB</div>
          </div>
          <Icon name="ChevronRight" size={17} color="var(--ink3)" />
        </Card>
      </div>
      <div style={{ textAlign: 'center', fontSize: 12, color: 'var(--ink3)', padding: '26px 30px 0', display: 'flex', justifyContent: 'center', gap: 6, alignItems: 'center' }}>
        <Icon name="Lock" size={13} />모든 기록은 이 기기에만 저장돼요
      </div>
      <div style={{ height: 120 }} />
    </div>
  );
}

const COLLECT_PAGES = {
  prologue: () => <ProloguePage />, footsteps: () => <FootstepsPage />, cross: () => <CrossingsPage />, dict: () => <DictPage />,
  q: () => <QuestionsPage />, courage: () => <CouragePage />, future: () => <FuturePage />, relic: () => <RelicsPage />,
  firsts: () => <FirstsPage />, postcard: () => <SoundPostcardPage />,
};
const HEART = [
  { id: 'dialog', ic: 'MessagesSquare', t: '나와의 대화', s: '출발 전 → 중반 · 마지막 날 질문이 기다려요' },
  { id: 'sound', ic: 'Disc3', t: '여행 사운드트랙', s: '하루 한 곡 · 4곡 앨범' },
  { id: 'firstlast', ic: 'BookOpenText', t: '도시의 첫 장과 마지막 장', s: '잘츠부르크 · 빈' },
  { id: 'drawer', ic: 'Archive', t: '기억의 서랍', s: '태그를 겹쳐 사진 찾기' },
];
const HEART_PAGES = { dialog: () => <DialogPage />, sound: () => <SoundtrackPage />, firstlast: () => <FirstLastPage />, drawer: () => <DrawerPage /> };

// ── Retro ───────────────────────────────────────────
const RETRO_Q = [
  { q: '이번 여행을 한 단어로 하면?', a: '금빛', opts: ['금빛', '느림', '처음', '겨울빛'] },
  { q: '가장 오래 머문 장면은?', a: '벨베데레', photos: ['img/belvedere.jpg', 'img/kiss.jpg', 'img/cafe.jpg', 'img/secession.jpg'] },
  { q: '다음에 다시 온다면 하고 싶은 것', a: '오페라를 입석으로 한 번 더', text: true },
];
function RetroPage() {
  const { setRetroDone, toast, trip } = useApp();
  const [step, setStep] = useState(0);
  const [ans, setAns] = useState({ 0: '금빛', 1: 1, 2: '오페라를 입석으로 한 번 더' });
  const done = step >= RETRO_Q.length;
  const q = RETRO_Q[step];
  return (
    <Page title={done ? '회고 카드' : `${step + 1} / ${RETRO_Q.length}`} onBack={() => window.__pop()}>
      {!done && <div style={{ padding: '8px 22px 0' }}>
        <div style={{ height: 3, background: 'var(--sunk)', borderRadius: 2 }}><div style={{ height: '100%', width: `${(step + 1) / RETRO_Q.length * 100}%`, background: 'var(--accent)', borderRadius: 2, transition: 'width .3s' }} /></div>
        <h2 style={{ fontFamily: 'var(--head)', fontWeight: 'var(--headW)', fontSize: 26, lineHeight: 1.35, margin: '34px 0 26px', letterSpacing: '-0.02em' }}>{q.q}</h2>
        {q.opts && <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{q.opts.map(o => <Chip key={o} active={ans[step] === o} onClick={() => setAns({ ...ans, [step]: o })} style={{ height: 44, fontSize: 16, padding: '0 18px' }}>{o}</Chip>)}</div>}
        {q.photos && <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>{q.photos.map((p, i) => (
          <div key={i} onClick={() => setAns({ ...ans, [step]: i })} style={{ position: 'relative', cursor: 'pointer' }}>
            <Photo src={p} h={150} style={{ outline: ans[step] === i ? '3px solid var(--accent)' : 'none', outlineOffset: -3 }} />
            {ans[step] === i && <div style={{ position: 'absolute', right: 8, top: 8, width: 24, height: 24, borderRadius: 12, background: 'var(--accent)', color: 'var(--accent-ink)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="Check" size={14} /></div>}
          </div>))}</div>}
        {q.text && <div style={{ background: 'var(--surface)', border: 'var(--card-border)', borderRadius: 'var(--r)', padding: 16, minHeight: 120, backgroundImage: 'repeating-linear-gradient(transparent 0 31px, var(--line) 31px 32px)', backgroundPosition: '0 12px' }}>
          <Hand style={{ fontSize: 'calc(var(--hand-size) * 18px)', lineHeight: '32px' }}>{ans[2]}</Hand></div>}
        <div style={{ marginTop: 40 }}><Btn full onClick={() => { setStep(step + 1); if (step + 1 >= RETRO_Q.length) setRetroDone(true); }}>{step === RETRO_Q.length - 1 ? '회고 카드 만들기' : '다음'}</Btn></div>
      </div>}
      {done && <div style={{ padding: '10px 22px 40px' }}>
        <div style={{ background: 'var(--cover)', color: '#fff', borderRadius: 'var(--r)', padding: 22, boxShadow: '0 20px 40px -12px rgba(0,0,0,0.35)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, opacity: 0.75 }}><span>CARNET</span><span>2026. 11. 18 — 21</span></div>
          <div style={{ fontFamily: '"Noto Serif KR", serif', fontSize: 44, fontWeight: 600, margin: '18px 0 4px', letterSpacing: '-0.02em' }}>{ans[0]}</div>
          <div style={{ fontSize: 14, opacity: 0.8 }}>{trip.title} · 잘츠부르크 → 빈</div>
          <div style={{ margin: '18px 0', background: '#fff', padding: 8, paddingBottom: 30, transform: 'rotate(-1.5deg)' }}>
            <img src={RETRO_Q[1].photos[ans[1]]} style={{ width: '100%', height: 190, objectFit: 'cover', display: 'block' }} />
            <div style={{ color: '#333', fontFamily: '"Nanum Pen Script", cursive', fontSize: 20, marginTop: 6, textAlign: 'center' }}>가장 오래 머문 장면</div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', borderTop: '1px solid rgba(255,255,255,0.25)', paddingTop: 14 }}>
            {[['4', '일'], ['23', '곳'], ['51.7', 'km'], ['148', '장']].map(([v, l]) => <div key={l}><div style={{ fontSize: 20, fontWeight: 700 }}>{v}</div><div style={{ fontSize: 11, opacity: 0.7 }}>{l}</div></div>)}
          </div>
          <div style={{ marginTop: 16, fontFamily: '"Nanum Pen Script", cursive', fontSize: 22, lineHeight: 1.2 }}>다음엔 — {ans[2]}</div>
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 18 }}>
          <Btn kind="secondary" icon="Download" style={{ flex: 1 }} onClick={() => toast('이미지로 저장했어요')}>저장</Btn>
          <Btn icon="BookImage" style={{ flex: 1.4 }} onClick={() => { window.__pop(); setTimeout(() => window.__push(<ScrapbookPage />), 320); }}>스크랩북 열기</Btn>
        </div>
      </div>}
    </Page>
  );
}

// ── Scrapbook ───────────────────────────────────────
const SCRAP_ITEMS = [
  { id: 'p1', type: 'photo', src: 'img/kiss.jpg', w: 150, h: 190, pos: 'center 30%' },
  { id: 'p2', type: 'photo', src: 'img/belvedere.jpg', w: 180, h: 130 },
  { id: 'p3', type: 'photo', src: 'img/cafe.jpg', w: 130, h: 130 },
  { id: 'tk', type: 'ticket', w: 150, h: 64 },
  { id: 'n1', type: 'note', text: '금박이 생각보다\n거칠었다.', w: 130 },
  { id: 'st', type: 'stamp', w: 74, h: 74 },
  { id: 'dt', type: 'date', w: 120 },
];
const SCRAP_LAYOUTS = {
  '콜라주': { p1: [24, 70, -4], p2: [150, 40, 5], p3: [180, 210, -3], tk: [30, 300, -6], n1: [40, 395, 2], st: [250, 380, 12], dt: [200, 470, 0] },
  '격자':   { p1: [22, 50, 0], p2: [182, 50, 0], p3: [182, 196, 0], tk: [22, 262, 0], n1: [190, 350, 0], st: [40, 360, 0], dt: [22, 480, 0] },
  '한 장':  { p1: [80, 40, -2], p2: [30, 270, 3], p3: [210, 280, -4], tk: [180, 440, 4], n1: [30, 430, -2], st: [250, 30, 14], dt: [20, 20, 0] },
};
function rnd(seed) { let s = seed; return () => (s = (s * 9301 + 49297) % 233280) / 233280; }

function ScrapItem({ it, edit, locked }) {
  const tape = <div style={{ position: 'absolute', top: -10, left: '50%', width: 60, height: 20, marginLeft: -30, background: 'color-mix(in srgb, var(--accent) 30%, rgba(255,250,235,0.75))', transform: 'rotate(-3deg)', opacity: 0.85 }} />;
  if (it.type === 'photo') return <div style={{ background: '#fff', padding: 7, paddingBottom: 18, boxShadow: '0 2px 6px rgba(0,0,0,0.15)', position: 'relative' }}>{tape}<img src={it.src} draggable={false} style={{ width: it.w, height: it.h, objectFit: 'cover', objectPosition: it.pos || 'center', display: 'block' }} /></div>;
  if (it.type === 'ticket') return <div style={{ width: it.w, height: it.h, background: '#F4E7C8', color: '#5a3a1a', display: 'flex', boxShadow: '0 2px 5px rgba(0,0,0,0.15)', fontFamily: '"Noto Serif KR", serif' }}>
    <div style={{ flex: 1, padding: '8px 10px', borderRight: '1.5px dashed rgba(90,58,26,0.4)', whiteSpace: 'nowrap', overflow: 'hidden' }}><div style={{ fontSize: 8, letterSpacing: '0.15em' }}>WIENER STAATSOPER</div><div style={{ fontSize: 14, fontWeight: 600, marginTop: 3 }}>Don Giovanni</div><div style={{ fontSize: 8, marginTop: 2 }}>21.11.2026 · 19:00</div></div>
    <div style={{ width: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, writingMode: 'vertical-rl' }}>Stehplatz</div></div>;
  if (it.type === 'note') return <div style={{ width: it.w, background: '#FFFBEA', padding: '10px 12px', boxShadow: '0 2px 5px rgba(0,0,0,0.12)', fontFamily: '"Nanum Pen Script", cursive', fontSize: 21, lineHeight: 1.1, color: '#2b2620', whiteSpace: 'pre-line' }}>{it.text}</div>;
  if (it.type === 'stamp') return <StickerView d={{ kind: 'postmark', a: 'WIEN', b: '21.XI', c2: '2026' }} />;
  if (it.type === 'date') return <div style={{ fontFamily: '"Nanum Pen Script", cursive', fontSize: 26, color: '#2b2620' }}>11월 21일, 빈</div>;
  return null;
}

function ScrapCanvas({ layout, pos, setPos, edit, locked, setLocked, scale = 1 }) {
  const drag = useRef(null);
  const onDown = (e, id) => {
    if (!edit || locked.includes(id)) return;
    e.preventDefault();
    const p = pos[id];
    drag.current = { id, sx: e.clientX, sy: e.clientY, ox: p[0], oy: p[1] };
    const mv = ev => { const d = drag.current; if (!d) return; setPos(ps => ({ ...ps, [d.id]: [d.ox + (ev.clientX - d.sx) / scale, d.oy + (ev.clientY - d.sy) / scale, ps[d.id][2]] })); };
    const up = () => { drag.current = null; window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  };
  return (
    <div style={{ position: 'relative', width: 340, height: 540, background: '#F6F0E2', backgroundImage: 'radial-gradient(rgba(0,0,0,0.05) 1px, transparent 1px)', backgroundSize: '14px 14px', borderRadius: 4, boxShadow: '0 10px 30px -10px rgba(0,0,0,0.3)', overflow: 'hidden', transform: `scale(${scale})`, transformOrigin: 'top left' }}>
      {SCRAP_ITEMS.map(it => {
        const p = pos[it.id] || [0, 0, 0];
        const lk = locked.includes(it.id);
        return (
          <div key={it.id} onPointerDown={e => onDown(e, it.id)} onDoubleClick={() => edit && setLocked(l => lk ? l.filter(x => x !== it.id) : [...l, it.id])}
            style={{ position: 'absolute', left: p[0], top: p[1], transform: `rotate(${p[2]}deg)`, transition: drag.current && drag.current.id === it.id ? 'none' : 'left .5s cubic-bezier(.2,.8,.2,1), top .5s cubic-bezier(.2,.8,.2,1), transform .5s', cursor: edit ? (lk ? 'not-allowed' : 'grab') : 'default', touchAction: 'none',
              outline: edit ? `1px dashed ${lk ? 'var(--accent)' : 'rgba(0,0,0,0.25)'}` : 'none', outlineOffset: 4 }}>
            <ScrapItem it={it} />
            {edit && lk && <div style={{ position: 'absolute', right: -10, top: -10, width: 22, height: 22, borderRadius: 11, background: 'var(--accent)', color: 'var(--accent-ink)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="Pin" size={12} /></div>}
          </div>
        );
      })}
    </div>
  );
}

function MiniScrap() {
  const pos = SCRAP_LAYOUTS['콜라주'];
  return <div style={{ position: 'absolute', left: '50%', top: 10, marginLeft: -102, pointerEvents: 'none' }}><ScrapCanvas pos={pos} setPos={() => {}} locked={[]} setLocked={() => {}} scale={0.6} /></div>;
}

function DecoView({ deco }) {
  const P = PAPERS.find(p => p.id === deco.paper) || PAPERS[0];
  return (
    <div style={{ position: 'relative', width: 340, height: 540, backgroundColor: P.bg, backgroundImage: P.img, backgroundSize: P.size, borderRadius: 4, boxShadow: '0 10px 30px -10px rgba(0,0,0,0.3)', overflow: 'hidden' }}>
      {[...deco.els].sort((a, b) => a.z - b.z).map(el => (
        <div key={el.id} style={{ position: 'absolute', left: el.x, top: el.y, transform: `rotate(${el.r}deg) scale(${el.s})` }}><StickerView d={el.d} /></div>
      ))}
    </div>
  );
}

function ScrapbookPage({ initialScope = 'day' }) {
  const { toast, trip } = useApp();
  const [scope, setScope] = useState(initialScope);
  const [layout, setLayout] = useState('콜라주');
  const [pos, setPos] = useState(SCRAP_LAYOUTS['콜라주']);
  const [edit, setEdit] = useState(false);
  const [locked, setLocked] = useState([]);
  const [seed, setSeed] = useState(3);
  const [deco, setDeco] = useState(null);
  // 여행 한 장
  const [range, setRange] = useState([0, Math.min(DAYS.length, TRIP_SCRAP_MAX) - 1]);
  const [pick, setPick] = useState(null); // 시작일을 고르는 중
  const [tSeed, setTSeed] = useState(1);
  const [tripDeco, setTripDeco] = useState(null);
  const sel = DAYS.slice(range[0], range[1] + 1);
  const auto = useMemo(() => buildTripScrap(sel, trip, tSeed), [range[0], range[1], tSeed, trip.title]);
  const tripPage = tripDeco || auto;

  const tapDay = i => {
    if (pick === null) { setPick(i); setRange([i, i]); return; }
    let a2 = Math.min(pick, i), b2 = Math.max(pick, i);
    if (b2 - a2 + 1 > TRIP_SCRAP_MAX) { b2 = a2 + TRIP_SCRAP_MAX - 1; toast(`한 장에는 최대 ${TRIP_SCRAP_MAX}일까지 담을 수 있어요`); }
    setRange([a2, b2]); setPick(null); setTripDeco(null);
  };

  const openStudio = () => {
    if (scope === 'trip') { window.__push(<ScrapStudioPage initial={tripPage.els} onSave={setTripDeco} />); return; }
    const init = deco ? deco.els : SCRAP_ITEMS.map((it, i) => ({ id: it.id, d: { kind: 'base', it }, x: pos[it.id][0], y: pos[it.id][1], r: pos[it.id][2], s: 1, z: i, lock: locked.includes(it.id) }));
    window.__push(<ScrapStudioPage initial={init} onSave={setDeco} />);
  };
  const applyLayout = l => { setLayout(l); setPos(ps => { const n = { ...SCRAP_LAYOUTS[l] }; locked.forEach(id => n[id] = ps[id]); return n; }); };
  const shuffle = () => {
    if (scope === 'trip') { setTripDeco(null); setTSeed(x => x + 1); return; }
    const r = rnd(seed); setSeed(seed + 7);
    setPos(ps => { const n = {}; SCRAP_ITEMS.forEach(it => { n[it.id] = locked.includes(it.id) ? ps[it.id] : [10 + r() * 180, 20 + r() * 420, (r() - 0.5) * 16]; }); return n; });
  };
  const isDeco = scope === 'trip' ? !!tripDeco : !!deco;

  return (
    <Page title={scope === 'trip' ? '스크랩북 · 여행 한 장' : '스크랩북 · 4일째'} onBack={() => window.__pop()} right={<button onClick={() => toast('PNG로 저장했어요')} style={btnReset({ color: 'var(--accent)', fontSize: 15, fontWeight: 600, padding: '0 6px' })}>저장</button>}>
      <div style={{ padding: '4px 16px 0' }}>
        <Seg options={[{ v: 'day', l: '하루 한 장' }, { v: 'trip', l: '여행 한 장' }]} value={scope} onChange={v => { setScope(v); setEdit(false); }} />
      </div>

      {scope === 'trip' && (
        <div style={{ padding: '12px 16px 0' }}>
          <Card pad={12}>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
              <Label>담을 기간</Label>
              <span style={{ fontSize: 12.5, color: 'var(--ink3)' }}>{pick !== null ? '마지막 날을 골라 주세요' : `${sel.length}일 · 최대 ${TRIP_SCRAP_MAX}일`}</span>
            </div>
            <div style={{ display: 'flex', marginTop: 10 }}>
              {DAYS.map((d, i) => {
                const inR = i >= range[0] && i <= range[1];
                const edge = i === range[0] || i === range[1];
                return (
                  <button key={d.d} onClick={() => tapDay(i)} style={btnReset({ flex: 1, padding: '8px 0', textAlign: 'center', position: 'relative',
                    background: inR ? 'var(--accent-soft)' : 'transparent',
                    borderRadius: i === range[0] && i === range[1] ? 'var(--r-sm)' : i === range[0] ? 'var(--r-sm) 0 0 var(--r-sm)' : i === range[1] ? '0 var(--r-sm) var(--r-sm) 0' : 0 })}>
                    <div style={{ fontSize: 11, color: inR ? 'var(--accent)' : 'var(--ink3)' }}>{i + 1}일째</div>
                    <div style={{ width: 34, height: 34, margin: '3px auto 0', borderRadius: 17, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 700,
                      background: edge ? 'var(--accent)' : 'transparent', color: edge ? 'var(--accent-ink)' : 'var(--ink)', boxShadow: pick === i ? '0 0 0 2px var(--surface), 0 0 0 3.5px var(--accent)' : 'none' }}>{d.d}</div>
                    <div style={{ fontSize: 10.5, color: 'var(--ink3)', marginTop: 3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', padding: '0 2px' }}>{d.city.split(' → ').pop()}</div>
                  </button>
                );
              })}
            </div>
            <div style={{ fontSize: 12, color: 'var(--ink3)', marginTop: 10, display: 'flex', gap: 6, alignItems: 'flex-start', lineHeight: 1.5 }}>
              <Icon name="Info" size={13} style={{ marginTop: 2 }} />날짜를 두 번 눌러 시작과 끝을 정해요. 일주일이 넘는 여행은 여러 장으로 나눠 만들 수 있어요.
            </div>
          </Card>
        </div>
      )}

      {scope === 'day' && !deco && <div style={{ padding: '12px 16px 0' }}><Seg options={Object.keys(SCRAP_LAYOUTS)} value={layout} onChange={applyLayout} /></div>}
      {isDeco && <div style={{ padding: '12px 20px 0', display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--ink2)' }}><Icon name="Sparkles" size={15} color="var(--accent)" />직접 꾸민 페이지예요<button onClick={() => scope === 'trip' ? setTripDeco(null) : setDeco(null)} style={btnReset({ marginLeft: 'auto', fontSize: 13, color: 'var(--ink3)', textDecoration: 'underline' })}>자동 배치로 되돌리기</button></div>}

      <div style={{ display: 'flex', justifyContent: 'center', padding: '16px 0 10px' }}>
        <div style={{ width: 340, height: 540 }}>
          {scope === 'trip' ? <DecoView deco={tripPage} /> : deco ? <DecoView deco={deco} /> : <ScrapCanvas pos={pos} setPos={setPos} edit={edit} locked={locked} setLocked={setLocked} />}
        </div>
      </div>
      <div style={{ textAlign: 'center', fontSize: 12.5, color: 'var(--ink3)', height: 18 }}>{edit ? '끌어서 옮기고, 두 번 눌러 고정해요' : ''}</div>
      <div style={{ padding: '10px 16px 0' }}><Btn full icon="Sticker" onClick={openStudio}>스티커로 꾸미기</Btn></div>
      <div style={{ display: 'flex', gap: 8, padding: '8px 16px 50px' }}>
        {!isDeco && <Btn kind="secondary" icon="Shuffle" onClick={shuffle} style={{ flex: 1 }}>다시 섞기</Btn>}
        {scope === 'day' && !deco && <Btn kind={edit ? 'primary' : 'ghost'} icon={edit ? 'Check' : 'Move'} onClick={() => setEdit(!edit)} style={{ flex: 1 }}>{edit ? '완료' : '자유 편집'}</Btn>}
        <Btn kind="ghost" icon="ClipboardPaste" onClick={() => toast('붙여넣을 사진이 없어요')} style={{ padding: '0 16px', flex: isDeco ? 1 : undefined }}>{isDeco ? '사진 붙여넣기' : null}</Btn>
      </div>
    </Page>
  );
}

Object.assign(window, { TripTab, RetroPage, ScrapbookPage, DecoView, rnd, SCRAP_ITEMS, SCRAP_LAYOUTS, ScrapItem, ScrapCanvas });
