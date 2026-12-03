// Carnet — 지금 탭
// 클래식 헤더 — 본문 카드와 같은 언어(양피지 · 가는 금선 · 마름모)로 절제된 러닝헤드
const CHAPTER = { now: ['I', 'Maintenant'], today: ['II', 'Aujourd’hui'], trip: ['III', 'Le voyage'] };
function ClassicHeader({ title, sub, right, art = 'now', onTitle }) {
  const [num, fr] = CHAPTER[art] || CHAPTER.now;
  return (
    <div style={{ padding: '58px 20px 0' }}>
      {/* running head */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, height: 40 }}>
        <span style={{ fontFamily: '"Cormorant Garamond", serif', fontStyle: 'italic', fontSize: 14, color: 'var(--gilt)', whiteSpace: 'nowrap' }}>{num}. {fr}</span>
        <span style={{ flex: 1, height: 1, background: 'linear-gradient(90deg, var(--line), transparent)' }} />
        <span className="classic-sq">{right}</span>
      </div>
      {/* title block */}
      <button onClick={onTitle} style={btnReset({ display: 'flex', alignItems: 'center', width: '100%', marginTop: 10 })}>
        <span style={{ minWidth: 0, flex: 1 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{ fontFamily: 'var(--head)', fontWeight: 600, fontSize: 30, lineHeight: 1.15, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{title}</span>
            <Icon name="ChevronDown" size={15} color="var(--ink3)" />
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3, fontSize: 13, color: 'var(--ink2)', whiteSpace: 'nowrap' }}>{sub}</span>
        </span>
      </button>
    </div>
  );
}

function TopBar({ title, sub, right, art }) {
  const { openShelf, classic } = useApp();
  if (classic) return <ClassicHeader title={title} sub={sub} right={right} art={art} onTitle={openShelf} />;
  return (
    <div style={{ padding: '58px 20px 0', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
      <button onClick={openShelf} style={btnReset({ minWidth: 0 })}>
        <div style={{ fontSize: 13, color: 'var(--ink3)', display: 'flex', alignItems: 'center', gap: 4 }}>{sub}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
          <span style={{ fontFamily: 'var(--head)', fontWeight: 'var(--headW)', fontSize: 26, letterSpacing: '-0.02em' }}>{title}</span>
          <Icon name="ChevronDown" size={20} color="var(--ink3)" />
        </div>
      </button>
      {right}
    </div>
  );
}

function RoundBtn({ icon, onClick, badge }) {
  return (
    <button onClick={onClick} style={btnReset({ width: 40, height: 40, borderRadius: 20, background: 'var(--surface)', border: 'var(--card-border)', boxShadow: 'var(--card-shadow)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' })}>
      <Icon name={icon} size={19} />
      {badge && <span style={{ position: 'absolute', top: 8, right: 9, width: 8, height: 8, borderRadius: 4, background: 'var(--accent)', boxShadow: '0 0 0 2px var(--surface)' }} />}
    </button>
  );
}

function NowTab() {
  const { openAppearance, trip, push, dark, read, toast, openCapture } = useApp();
  const [active, setActive] = useState(ART_NEARBY[0].id);
  const mapRef = useRef(null);
  const markers = useMemo(() => [
    { ll: NOW_HERE, html: pinMe(), z: 1000 },
    ...ART_NEARBY.map(a => ({ ll: a.ll, html: pinFace(a.face, a.mono, a.id === active), onClick: () => setActive(a.id), z: a.id === active ? 500 : 0 })),
  ], [active]);
  const act = ART_NEARBY.find(a => a.id === active);
  useEffect(() => { mapRef.current && mapRef.current.panTo([act.ll[0] - 0.0012, act.ll[1]], { animate: true }); }, [active]);

  return (
    <div>
      <TopBar art="now" title={trip.title} sub={<><span style={{ width: 7, height: 7, borderRadius: 4, background: 'var(--accent)' }} />4일째 · 빈 · 오후 3:12</>} right={<RoundBtn icon="SlidersHorizontal" onClick={openAppearance} />} />

      {/* Map */}
      <div style={{ margin: '18px 16px 0', borderRadius: 'var(--r)', overflow: 'hidden', position: 'relative', border: 'var(--card-border)' }}>
        <CMap center={[NOW_HERE[0] + 0.0008, NOW_HERE[1] + 0.0012]} zoom={16} markers={markers} height={300} dark={dark} radius={{ ll: NOW_HERE, r: 500 }} onReady={m => mapRef.current = m} />
        <div style={{ position: 'absolute', left: 12, top: 12, zIndex: 500, background: 'var(--surface)', borderRadius: 'var(--btn-r)', padding: '7px 12px', fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6, boxShadow: '0 2px 10px rgba(0,0,0,0.1)' }}>
          <Icon name="Sparkles" size={14} color="var(--accent)" />반경 500m 안의 이야기 {ART_NEARBY.length}
        </div>
        <button onClick={() => mapRef.current && mapRef.current.setView(NOW_HERE, 16)} style={btnReset({ position: 'absolute', right: 12, bottom: 12, zIndex: 500, width: 40, height: 40, borderRadius: 20, background: 'var(--surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 10px rgba(0,0,0,0.12)' })}><Icon name="LocateFixed" size={19} /></button>
      </div>

      {/* Story cards */}
      <SectionHead title="근처 예술 이야기" action="오늘 만난 이야기" onAction={() => push(<MetStoriesPage />)} />
      <HScroll>
        {ART_NEARBY.map(a => {
          const on = a.id === active, done = read.includes(a.id);
          return (
            <div key={a.id} onClick={() => { setActive(a.id); push(<StoryPage art={a} />); }} style={{ width: 260, flexShrink: 0, scrollSnapAlign: 'start', cursor: 'pointer' }}>
              <Photo src={a.img} h={150} r="var(--r)" style={{ outline: on ? '2px solid var(--accent)' : 'none', outlineOffset: 2 }}>
                <div style={{ position: 'absolute', left: 10, top: 10, background: 'rgba(0,0,0,0.5)', color: '#fff', backdropFilter: 'blur(8px)', borderRadius: 'var(--btn-r)', padding: '4px 9px', fontSize: 12, fontWeight: 600 }}>{a.dist}m</div>
                {done && <div style={{ position: 'absolute', right: 10, top: 10, background: 'var(--accent)', color: 'var(--accent-ink)', borderRadius: 'var(--btn-r)', padding: '4px 9px', fontSize: 12, fontWeight: 600, display: 'flex', gap: 4, alignItems: 'center' }}><Icon name="Check" size={12} />읽음</div>}
              </Photo>
              <div style={{ display: 'flex', gap: 10, marginTop: 10, alignItems: 'flex-start' }}>
                <Avatar src={a.face} mono={a.mono} size={30} />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 15, fontWeight: 600, lineHeight: 1.35, textWrap: 'pretty' }}>{a.title}</div>
                  <div style={{ fontSize: 13, color: 'var(--ink3)', marginTop: 3 }}>{a.place} · {a.artist}, {a.year}</div>
                </div>
              </div>
            </div>
          );
        })}
      </HScroll>

      {/* Quick record */}
      <SectionHead title="이 자리 남기기" />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, padding: '0 16px' }}>
        {[['Camera', '찍기'], ['Sparkle', '작은 순간'], ['PenLine', '한 줄 메모'], ['Footprints', '걷기 모드']].map(([ic, l]) => (
          <button key={l} onClick={() => openCapture(l)} style={btnReset({ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: '14px 0 12px', background: 'var(--surface)', border: 'var(--card-border)', boxShadow: 'var(--card-shadow)', borderRadius: 'var(--r)' })}>
            <div style={{ width: 40, height: 40, borderRadius: 20, background: 'var(--accent-soft)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name={ic} size={20} /></div>
            <span style={{ fontSize: 13, fontWeight: 500 }}>{l}</span>
          </button>
        ))}
      </div>

      {/* Painting spot */}
      <SectionHead title="그림 속 그 자리" />
      <div style={{ padding: '0 16px' }}>
        <Card pad={0} style={{ overflow: 'hidden' }} onClick={() => push(<PaintingSpotPage />)}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', height: 150 }}>
            <Photo src={PAINTING_SPOT.img} h={150} r={0} />
            <Photo src="img/belvedere.jpg" h={150} r={0} style={{ filter: 'grayscale(0.2)' }}>
              <div style={{ position: 'absolute', inset: 0, border: '2px dashed rgba(255,255,255,0.8)', margin: 12, borderRadius: 4 }} />
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><div style={{ width: 44, height: 44, borderRadius: 22, background: 'rgba(255,255,255,0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#111' }}><Icon name="Aperture" size={22} /></div></div>
            </Photo>
          </div>
          <div style={{ padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 15.5, fontWeight: 600 }}>{PAINTING_SPOT.title}</div>
              <div style={{ fontSize: 13, color: 'var(--ink3)', marginTop: 2 }}>{PAINTING_SPOT.artist}, {PAINTING_SPOT.year} · {PAINTING_SPOT.dist}</div>
            </div>
            <Btn small kind="secondary">겹쳐 찍기</Btn>
          </div>
        </Card>
      </div>

      {/* Phrases */}
      <SectionHead title="여행 표현" action="독일어" onAction={() => push(<PhrasesPage />)} />
      <div style={{ padding: '0 16px' }}>
        <Card onClick={() => push(<PhrasesPage />)}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Label>지금 카페 근처예요</Label>
            <Icon name="Volume2" size={18} color="var(--accent)" />
          </div>
          <div style={{ fontSize: 22, fontWeight: 600, marginTop: 10, letterSpacing: '-0.01em' }}>Einen Melange, bitte.</div>
          <div style={{ fontSize: 14, color: 'var(--ink2)', marginTop: 4 }}>아이넨 멜랑쥬, 비테 · 멜랑주 한 잔 주세요.</div>
          <div style={{ display: 'flex', gap: 6, marginTop: 14, flexWrap: 'wrap' }}>
            {PHRASE_SITS.slice(0, 5).map(s => <span key={s} style={{ fontSize: 13, padding: '5px 10px', borderRadius: 'var(--btn-r)', background: 'var(--sunk)', color: 'var(--ink2)' }}>{s}</span>)}
          </div>
        </Card>
      </div>

      {/* Discover */}
      <SectionHead title="이 근처의 발견" />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, padding: '0 16px' }}>
        <Card pad={14} onClick={() => push(<CrossingsPage />)}>
          <div style={{ display: 'flex' }}>{['img/klimt-portrait.jpg', 'img/schiele.jpg', null].map((s, i) => <div key={i} style={{ marginLeft: i ? -10 : 0 }}><Avatar src={s} mono="GM" size={30} /></div>)}</div>
          <div style={{ fontSize: 15, fontWeight: 600, marginTop: 12 }}>예술가들의 교차점</div>
          <div style={{ fontSize: 12.5, color: 'var(--ink3)', marginTop: 2 }}>제체시온, 1902년</div>
        </Card>
        <Card pad={14} onClick={() => push(<FootstepsPage />)}>
          <Icon name="Footprints" size={26} color="var(--accent)" />
          <div style={{ fontSize: 15, fontWeight: 600, marginTop: 12 }}>클림트의 발자취</div>
          <div style={{ fontSize: 12.5, color: 'var(--ink3)', marginTop: 2 }}>6곳 중 4곳 가 봄</div>
        </Card>
      </div>

      {/* One year ago */}
      <SectionHead title="1년 전 오늘" />
      <div style={{ padding: '0 16px 40px' }}>
        <Card pad={0} style={{ overflow: 'hidden', display: 'flex' }} onClick={() => push(<DayPage day={{ d: 21, w: '금', city: '프라하', img: 'img/prague.jpg', places: 6, steps: '16,020' }} idx={1} />)}>
          <Photo src="img/prague.jpg" w={112} h={124} r={0} />
          <div style={{ padding: '14px 16px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: 12, color: 'var(--ink3)' }}>2025. 11. 21 · 프라하의 봄</div>
              <div style={{ marginTop: 6, color: 'var(--ink)' }}><Hand style={{ fontSize: 'calc(var(--hand-size) * 16px)' }}>“안개 낀 카를교를 혼자 건넜다. 동상들이 먼저 깨어 있었다.”</Hand></div>
            </div>
            <div style={{ fontSize: 13, color: 'var(--accent)', fontWeight: 600 }}>그날 펼쳐 보기</div>
          </div>
        </Card>
      </div>
      <div style={{ height: 90 }} />
    </div>
  );
}

function MetStoriesPage() {
  const { read, push } = useApp();
  const met = ART_NEARBY.filter(a => read.includes(a.id));
  const rest = ART_NEARBY.filter(a => !read.includes(a.id));
  const Row = ({ a, done }) => (
    <Card pad={10} onClick={() => push(<StoryPage art={a} />)} style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
      <Photo src={a.img} w={68} h={68} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 15, fontWeight: 600, lineHeight: 1.35 }}>{a.title}</div>
        <div style={{ fontSize: 12.5, color: 'var(--ink3)', marginTop: 3 }}>{a.place} · {done ? '읽음' : `${a.dist}m`}</div>
      </div>
      {done && <Icon name="BookmarkCheck" size={19} color="var(--accent)" />}
    </Card>
  );
  return (
    <Page title="오늘 만난 이야기" onBack={() => window.__pop()}>
      <div style={{ padding: '4px 16px 0', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {met.length === 0 && <div style={{ color: 'var(--ink3)', fontSize: 14, padding: 20, textAlign: 'center' }}>아직 읽은 이야기가 없어요</div>}
        {met.map(a => <Row key={a.id} a={a} done />)}
      </div>
      <SectionHead title="아직 읽지 않은 근처 이야기" />
      <div style={{ padding: '0 16px 60px', display: 'flex', flexDirection: 'column', gap: 8 }}>{rest.map(a => <Row key={a.id} a={a} />)}</div>
    </Page>
  );
}

// ── Story detail ───────────────────────────────────────
function StoryPage({ art }) {
  const { markRead, read, toast } = useApp();
  const done = read.includes(art.id);
  return (
    <Page transparent onBack={() => window.__pop()} right={<button style={btnReset({ width: 40, height: 40, borderRadius: 20, background: 'rgba(255,255,255,0.85)', color: '#111', display: 'flex', alignItems: 'center', justifyContent: 'center' })}><Icon name="Share" size={19} /></button>}>
      <Photo src={art.img} h={380} r={0}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0) 50%, rgba(0,0,0,0.55))' }} />
        <div style={{ position: 'absolute', left: 20, bottom: 18, color: '#fff', display: 'flex', gap: 8, alignItems: 'center', fontSize: 13 }}><Icon name="MapPin" size={15} />{art.place} · 여기서 {art.dist}m</div>
      </Photo>
      <div style={{ padding: '24px 22px 140px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Avatar src={art.face} mono={art.mono} size={34} />
          <div style={{ fontSize: 14, color: 'var(--ink2)' }}>{art.artist} · {art.year}</div>
        </div>
        <h1 style={{ fontFamily: 'var(--head)', fontWeight: 'var(--headW)', fontSize: 28, lineHeight: 1.3, letterSpacing: '-0.02em', margin: '16px 0 18px', textWrap: 'balance' }}>{art.title}</h1>
        {art.body.map((p, i) => <p key={i} style={{ fontSize: 16.5, lineHeight: 1.8, color: 'var(--ink)', margin: '0 0 16px', textWrap: 'pretty' }}>{p}</p>)}
        <div style={{ marginTop: 24, padding: '14px 16px', background: 'var(--sunk)', borderRadius: 'var(--r-sm)', fontSize: 13, color: 'var(--ink2)', display: 'flex', gap: 8 }}>
          <Icon name="Info" size={16} style={{ marginTop: 1 }} />위키백과 기반 설명이에요. 현장 확인 전인 장소입니다.
        </div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '14px 20px 38px', background: 'linear-gradient(transparent, var(--bg) 30%)' }}>
        <Btn full kind={done ? 'secondary' : 'primary'} icon={done ? 'Check' : 'BookmarkPlus'} onClick={() => { if (!done) { markRead(art.id); toast('오늘 만난 이야기에 담았어요'); } }}>{done ? '오늘 만난 이야기에 있어요' : '읽었어요 · 오늘에 담기'}</Btn>
      </div>
    </Page>
  );
}

// ── Painting spot overlay camera ───────────────────────
function PaintingSpotPage() {
  const [op, setOp] = useState(50);
  const { toast } = useApp();
  return (
    <Page title="" transparent bg="#000" onBack={() => window.__pop()}>
      <div style={{ position: 'absolute', inset: 0, background: '#000' }}>
        <img src="img/belvedere.jpg" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
        <img src={PAINTING_SPOT.img} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: op / 100, mixBlendMode: 'normal' }} />
        <div style={{ position: 'absolute', inset: '120px 24px 260px', border: '1px solid rgba(255,255,255,0.5)', borderRadius: 4 }}>
          {[0, 1].map(i => <div key={i} style={{ position: 'absolute', left: `${33.3 * (i + 1)}%`, top: 0, bottom: 0, width: 1, background: 'rgba(255,255,255,0.25)' }} />)}
          {[0, 1].map(i => <div key={'h' + i} style={{ position: 'absolute', top: `${33.3 * (i + 1)}%`, left: 0, right: 0, height: 1, background: 'rgba(255,255,255,0.25)' }} />)}
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '22px 24px 44px', background: 'linear-gradient(transparent, rgba(0,0,0,0.8) 25%)', color: '#fff' }}>
          <div style={{ fontSize: 13, opacity: 0.7 }}>{PAINTING_SPOT.artist}, {PAINTING_SPOT.year}</div>
          <div style={{ fontFamily: '"Noto Serif KR", serif', fontSize: 20, marginTop: 4 }}>{PAINTING_SPOT.title}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 18, fontSize: 12 }}>
            <span style={{ opacity: 0.7 }}>지금</span>
            <input type="range" min="0" max="100" value={op} onChange={e => setOp(+e.target.value)} style={{ flex: 1, accentColor: '#fff' }} />
            <span style={{ opacity: 0.7 }}>원작</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: 20 }}>
            <button onClick={() => toast('그림 속 그 자리를 남겼어요')} style={btnReset({ width: 72, height: 72, borderRadius: 36, border: '4px solid #fff', padding: 4 })}><div style={{ width: '100%', height: '100%', borderRadius: '50%', background: '#fff' }} /></button>
          </div>
        </div>
      </div>
    </Page>
  );
}

// ── Phrases ────────────────────────────────────────────
function PhrasesPage() {
  const [lang, setLang] = useState('de');
  const [sit, setSit] = useState('카페');
  const [big, setBig] = useState(null);
  const [fav, setFav] = useState(['계산할게요.']);
  const { toast } = useApp();
  const list = (PHRASES[lang] && PHRASES[lang][sit]) || [];
  const L_ = PHRASE_LANGS.find(l => l.id === lang);
  const speak = (txt, slow) => {
    try { const u = new SpeechSynthesisUtterance(txt); u.lang = L_.tts; u.rate = slow ? 0.6 : 0.95; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {}
  };
  return (
    <Page title="여행 표현" onBack={() => window.__pop()} right={<Icon name="Star" size={20} />}>
      <div style={{ padding: '4px 16px 0' }}>
        <Seg options={PHRASE_LANGS.map(l => ({ v: l.id, l: l.name }))} value={lang} onChange={v => { setLang(v); setSit('카페'); }} />
      </div>
      <div style={{ marginTop: 14 }}>
        <HScroll gap={8} pad={16}>{PHRASE_SITS.map(s => <Chip key={s} active={s === sit} onClick={() => setSit(s)}>{s}</Chip>)}</HScroll>
      </div>
      <div style={{ padding: '18px 16px 60px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {list.length === 0 && <div style={{ textAlign: 'center', color: 'var(--ink3)', padding: 40, fontSize: 14 }}>이 상황의 표현은 샘플에 들어 있지 않아요</div>}
        {list.map((p, i) => (
          <Card key={i} pad={16}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
              <div style={{ fontSize: 14, color: 'var(--ink2)' }}>{p.ko}</div>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                {p.used && <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--accent)', background: 'var(--accent-soft)', padding: '3px 7px', borderRadius: 'var(--btn-r)' }}>써봤어요</span>}
                <button onClick={() => setFav(f => f.includes(p.ko) ? f.filter(x => x !== p.ko) : [...f, p.ko])} style={btnReset({ color: fav.includes(p.ko) ? 'var(--accent)' : 'var(--ink3)' })}><Icon name="Star" size={18} fill={fav.includes(p.ko) ? 'currentColor' : 'none'} /></button>
              </div>
            </div>
            <div style={{ fontSize: 20, fontWeight: 600, marginTop: 6, letterSpacing: '-0.01em' }}>{p.o}</div>
            <div style={{ fontSize: 14, color: 'var(--ink3)', marginTop: 3 }}>{p.p}</div>
            {p.reply && <div style={{ marginTop: 12, fontSize: 13, color: 'var(--ink2)', padding: '9px 12px', background: 'var(--sunk)', borderRadius: 'var(--r-sm)' }}><b style={{ fontWeight: 600 }}>예상 대답</b> · {p.reply}</div>}
            {p.tip && <div style={{ marginTop: 8, fontSize: 13, color: 'var(--ink2)', display: 'flex', gap: 6 }}><Icon name="Lightbulb" size={15} color="var(--accent)" style={{ marginTop: 1 }} />{p.tip}</div>}
            <div style={{ display: 'flex', gap: 6, marginTop: 14 }}>
              <Btn small kind="secondary" icon="Volume2" onClick={() => speak(p.o)}>듣기</Btn>
              <Btn small kind="ghost" icon="Snail" onClick={() => speak(p.o, true)}>느리게</Btn>
              <Btn small kind="ghost" icon="Maximize2" onClick={() => setBig(p)}>크게</Btn>
              <div style={{ flex: 1 }} />
              <Btn small kind="ghost" icon="BookPlus" onClick={() => toast('나만의 여행 사전에 담았어요')} style={{ padding: '0 10px' }} />
            </div>
          </Card>
        ))}
      </div>
      {big && (
        <div onClick={() => setBig(null)} style={{ position: 'absolute', inset: 0, zIndex: 90, background: 'var(--surface)', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 30 }}>
          <div style={{ transform: 'rotate(90deg)', transformOrigin: 'center', width: 640, marginLeft: -170 }}>
            <div style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.2, textAlign: 'center' }}>{big.o}</div>
            <div style={{ fontSize: 20, color: 'var(--ink3)', textAlign: 'center', marginTop: 16 }}>{big.ko}</div>
          </div>
          <div style={{ position: 'absolute', bottom: 50, left: 0, right: 0, textAlign: 'center', fontSize: 13, color: 'var(--ink3)' }}>눌러서 닫기</div>
        </div>
      )}
    </Page>
  );
}

Object.assign(window, { MetStoriesPage, TopBar, RoundBtn, NowTab, StoryPage, PaintingSpotPage, PhrasesPage });
