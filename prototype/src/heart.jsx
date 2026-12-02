// Carnet — 마음과 시간 · 공통 기반 세부 화면

// ── 나와의 대화 ───────────────────────────────────────
const DIALOG = [
  { when: '출발 전', d: '11.15', q: '이번 여행에서 무엇을 내려놓고 싶나요?', a: '매일 아침 확인하던 메일. 그리고 “잘해야 한다”는 마음.' },
  { when: '첫날', d: '11.18', q: '도착해서 처음 든 생각은?', a: '공기가 차갑고 맑다. 생각보다 조용한 도시.' },
  { when: '중반', d: '11.20', q: '출발 전의 나에게 한마디 한다면?', a: '메일은 사흘째 안 봤어. 아무 일도 일어나지 않았어.', reply: true },
  { when: '마지막 날', d: '11.21', q: '집에 가져가고 싶은 습관 하나는?', a: null },
  { when: '귀국 후', d: '열리지 않음', q: '돌아와서, 여행의 나에게', a: null, locked: true },
];
function DialogPage() {
  const { toast } = useApp();
  const [ans, setAns] = useState('');
  const [items, setItems] = useState(DIALOG);
  return (
    <Page title="나와의 대화" onBack={() => window.__pop()}>
      <PageHead sub="출발 전부터 돌아온 뒤까지, 같은 사람과 이어지는 하나의 대화예요." />
      <div style={{ padding: '22px 16px 0' }}>
        {items.map((it, i) => (
          <div key={i} style={{ marginBottom: 22, opacity: it.locked ? 0.45 : 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center', marginBottom: 10 }}>
              <div style={{ height: 1, flex: 1, background: 'var(--line)' }} /><span style={{ fontSize: 12, color: 'var(--ink3)', fontWeight: 600 }}>{it.when} · {it.d}</span><div style={{ height: 1, flex: 1, background: 'var(--line)' }} />
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
              <div style={{ width: 28, height: 28, borderRadius: 14, background: 'var(--sunk)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Icon name={it.locked ? 'Lock' : 'BookOpen'} size={14} color="var(--ink2)" /></div>
              <div style={{ background: 'var(--surface)', border: 'var(--card-border)', borderRadius: '18px 18px 18px 6px', padding: '10px 14px', fontSize: 15, lineHeight: 1.5, maxWidth: '78%' }}>{it.q}</div>
            </div>
            {it.a && <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
              <div style={{ background: 'var(--accent)', color: 'var(--accent-ink)', borderRadius: '18px 18px 6px 18px', padding: '10px 14px', maxWidth: '80%', lineHeight: 1.35 }}>
                {it.reply && <div style={{ fontSize: 11.5, opacity: 0.75, marginBottom: 4, paddingLeft: 8, borderLeft: '2px solid currentColor' }}>출발 전의 나: 매일 아침 확인하던 메일…</div>}
                <Hand style={{ fontSize: 'calc(var(--hand-size) * 16px)' }}>{it.a}</Hand>
              </div>
            </div>}
          </div>
        ))}
      </div>
      <div style={{ position: 'sticky', bottom: 0, padding: '10px 16px 34px', background: 'linear-gradient(transparent, var(--bg) 30%)', display: 'flex', gap: 8 }}>
        <input value={ans} onChange={e => setAns(e.target.value)} placeholder="마지막 날의 대답" style={{ flex: 1, height: 48, borderRadius: 'var(--btn-r)', border: 'var(--card-border)', background: 'var(--surface)', padding: '0 18px', fontFamily: 'var(--hand)', fontSize: 'calc(var(--hand-size) * 16px)', color: 'var(--ink)', outline: 'none' }} />
        <Btn icon="ArrowUp" style={{ width: 48, height: 48, padding: 0 }} onClick={() => { if (!ans) return; setItems(a => a.map((x, j) => j === 3 ? { ...x, a: ans } : x)); setAns(''); toast('대화에 남겼어요'); }} />
      </div>
    </Page>
  );
}

// ── 여행 사운드트랙 ───────────────────────────────────
const TRACKS = [
  { d: 18, t: 'Eine kleine Nachtmusik', a: '모차르트', at: '게트라이데가세 거리 연주', hue: 130 },
  { d: 19, t: 'An der schönen blauen Donau', a: '요한 슈트라우스 2세', at: '레일젯 안에서', hue: 230 },
  { d: 20, t: 'Symphony No. 5 — Adagietto', a: '말러', at: '카페 무제움', hue: 300 },
  { d: 21, t: 'Là ci darem la mano', a: '모차르트', at: '빈 국립오페라', hue: 25 },
];
function SoundtrackPage() {
  const [play, setPlay] = useState(3);
  return (
    <Page title="여행 사운드트랙" onBack={() => window.__pop()}>
      <div style={{ display: 'flex', justifyContent: 'center', padding: '10px 0 0' }}>
        <div style={{ position: 'relative', width: 250, height: 210 }}>
          <div style={{ position: 'absolute', right: 0, top: 10, width: 190, height: 190, borderRadius: '50%', background: 'radial-gradient(circle, var(--cover) 0 15%, #111 16% 17%, #1c1c1c 18% 100%)', animation: play >= 0 ? 'spin 6s linear infinite' : 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.3)' }}>
            {[30, 40, 50, 60].map(r => <div key={r} style={{ position: 'absolute', inset: `${50 - r * 0.8}%`, borderRadius: '50%', border: '1px solid rgba(255,255,255,0.05)' }} />)}
          </div>
          <div style={{ position: 'absolute', left: 0, top: 0, width: 190, height: 210, background: 'var(--cover)', borderRadius: 4, boxShadow: '0 12px 30px -8px rgba(0,0,0,0.4)', color: '#fff', padding: 18, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div style={{ fontSize: 11, letterSpacing: '0.2em', opacity: 0.75 }}>CARNET · SIDE A</div>
            <div><div style={{ fontFamily: '"Noto Serif KR", serif', fontSize: 22, fontWeight: 600, lineHeight: 1.25 }}>빈, 겨울 수첩</div><div style={{ fontSize: 12, opacity: 0.75, marginTop: 6 }}>하루 한 곡 · 4곡</div></div>
          </div>
        </div>
      </div>
      <div style={{ padding: '24px 16px 0' }}>
        <Card pad="0 16px">
          {TRACKS.map((t, i) => (
            <button key={i} onClick={() => setPlay(i)} style={btnReset({ display: 'flex', alignItems: 'center', gap: 12, width: '100%', padding: '13px 0', borderBottom: i < TRACKS.length - 1 ? '1px solid var(--line)' : 'none' })}>
              <div style={{ width: 28, fontSize: 13, color: play === i ? 'var(--accent)' : 'var(--ink3)', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{play === i ? <Icon name="AudioLines" size={18} /> : `${t.d}일`}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 15, fontWeight: 500, color: play === i ? 'var(--accent)' : 'var(--ink)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.t}</div>
                <div style={{ fontSize: 12.5, color: 'var(--ink3)', marginTop: 2 }}>{t.a} · {t.at}</div>
              </div>
            </button>
          ))}
        </Card>
      </div>
      <div style={{ padding: '16px 16px 60px', display: 'flex', gap: 8 }}>
        <Btn kind="ink" icon="Music" style={{ flex: 1 }}>Apple Music</Btn>
        <Btn kind="secondary" icon="Disc3" style={{ flex: 1 }}>Spotify</Btn>
      </div>
    </Page>
  );
}

// ── 도시의 첫 장과 마지막 장 ──────────────────────────
function FirstLastPage() {
  const pairs = [
    { city: '잘츠부르크', a: { img: 'img/salzburg.jpg', t: '11.18 09:42', n: '잘차흐 강 다리 위에서' }, b: { img: 'img/salzburg.jpg', t: '11.19 09:51', n: '중앙역 가는 길', f: 'grayscale(0.4) brightness(0.9)' } },
    { city: '빈', a: { img: 'img/secession.jpg', t: '11.19 13:20', n: '첫 번째로 본 황금 돔' }, b: { img: 'img/ring.jpg', t: '11.21 22:14', n: '오페라를 나서며' } },
  ];
  return (
    <Page title="도시의 첫 장과 마지막 장" onBack={() => window.__pop()}>
      <div style={{ padding: '4px 16px 60px', display: 'flex', flexDirection: 'column', gap: 26 }}>
        {pairs.map(p => (
          <div key={p.city}>
            <div style={{ fontFamily: 'var(--head)', fontWeight: 'var(--headW)', fontSize: 22, padding: '0 4px 10px' }}>{p.city}</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {[['첫 장', p.a], ['마지막 장', p.b]].map(([l, x]) => (
                <div key={l}>
                  <Photo src={x.img} h={190} style={{ filter: x.f }}><div style={{ position: 'absolute', left: 8, top: 8 }}><Pill tone="ink">{l}</Pill></div></Photo>
                  <div style={{ fontSize: 12, color: 'var(--ink3)', marginTop: 6, fontVariantNumeric: 'tabular-nums' }}>{x.t}</div>
                  <div style={{ marginTop: 2 }}><Hand style={{ fontSize: 'calc(var(--hand-size) * 14px)' }}>{x.n}</Hand></div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Page>
  );
}

// ── 사운드 포스트카드 ─────────────────────────────────
function SoundPostcardPage() {
  const { toast } = useApp();
  const [rec, setRec] = useState(false);
  const [sec, setSec] = useState(0);
  useEffect(() => { if (!rec) return; const iv = setInterval(() => setSec(s => { if (s >= 15) { setRec(false); return 15; } return s + 1; }), 1000); return () => clearInterval(iv); }, [rec]);
  const bars = useMemo(() => Array.from({ length: 48 }, (_, i) => 0.25 + Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)) * 0.75), []);
  const cards = [{ t: '슈테판 대성당 정오 종소리', d: '11.20 · 0:12', img: 'img/belvedere-in.jpg' }, { t: '나슈마르크트의 아침', d: '11.21 · 0:09', img: 'img/naschmarkt.jpg' }];
  return (
    <Page title="사운드 포스트카드" onBack={() => window.__pop()}>
      <div style={{ padding: '4px 16px 0' }}>
        <Card pad={0} style={{ overflow: 'hidden' }}>
          <Photo src="img/secession.jpg" h={160} r={0}><div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(transparent, rgba(0,0,0,0.5))' }} /><div style={{ position: 'absolute', left: 14, bottom: 12, color: '#fff', fontSize: 13 }}><Icon name="MapPin" size={13} /> 제체시온 앞 · 지금</div></Photo>
          <div style={{ padding: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 2, height: 48 }}>
              {bars.map((h, i) => <div key={i} style={{ flex: 1, height: `${h * 100}%`, borderRadius: 2, background: i / bars.length <= sec / 15 ? 'var(--accent)' : 'var(--sunk)', transition: 'background .2s' }} />)}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--ink3)', marginTop: 8, fontVariantNumeric: 'tabular-nums' }}><span>0:{String(sec).padStart(2, '0')}</span><span>5–15초</span></div>
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 14 }}>
              <button onClick={() => { if (!rec) { setSec(0); setRec(true); } else { setRec(false); if (sec >= 5) toast('포스트카드로 만들었어요'); } }} style={btnReset({ width: 70, height: 70, borderRadius: 35, border: '3px solid var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' })}>
                <div style={{ width: rec ? 24 : 52, height: rec ? 24 : 52, borderRadius: rec ? 5 : 26, background: 'var(--accent)', transition: 'all .2s' }} />
              </button>
            </div>
          </div>
        </Card>
      </div>
      <SectionHead title="담아 둔 소리" />
      <div style={{ padding: '0 16px 60px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {cards.map(c => <Card key={c.t} pad={10} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Photo src={c.img} w={56} h={56} />
          <div style={{ flex: 1 }}><div style={{ fontSize: 15, fontWeight: 500 }}>{c.t}</div><div style={{ fontSize: 12.5, color: 'var(--ink3)', marginTop: 2 }}>{c.d}</div></div>
          <button style={btnReset({ width: 38, height: 38, borderRadius: 19, background: 'var(--accent-soft)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' })}><Icon name="Play" size={16} fill="currentColor" /></button>
        </Card>)}
      </div>
    </Page>
  );
}

// ── 처음의 수집 ───────────────────────────────────────
function FirstsPage() {
  const firsts = [
    { ic: 'TrainFront', t: '처음 탄 야간 열차', d: '아직', none: true },
    { ic: 'Music', t: '처음 본 오페라', d: '11.21 · 돈 조반니' },
    { ic: 'Coffee', t: '처음 마신 멜랑주', d: '11.20 · 카페 무제움' },
    { ic: 'MessageCircle', t: '처음 써 본 독일어', d: '11.18 · Grüß Gott' },
    { ic: 'Snowflake', t: '올겨울 첫눈', d: '11.19 · 레일젯 창밖' },
    { ic: 'Frame', t: '처음 본 클림트 원화', d: '11.21 · 키스' },
    { ic: 'TramFront', t: '처음 탄 트램', d: '11.19 · D선' },
    { ic: 'Croissant', t: '처음 먹은 슈트루델', d: '11.21 · 카페 첸트랄' },
    { ic: 'Mountain', t: '처음 본 알프스', d: '아직', none: true },
  ];
  return (
    <Page title="처음의 수집" onBack={() => window.__pop()}>
      <PageHead title={<>이번 여행의 처음 <span style={{ color: 'var(--accent)' }}>7가지</span></>} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, padding: '20px 16px 60px' }}>
        {firsts.map(f => (
          <div key={f.t} style={{ aspectRatio: '0.82', borderRadius: 'var(--r)', padding: 12, display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
            background: f.none ? 'transparent' : 'var(--surface)', border: f.none ? '1.5px dashed var(--line)' : 'var(--card-border)', boxShadow: f.none ? 'none' : 'var(--card-shadow)' }}>
            <div style={{ width: 36, height: 36, borderRadius: 18, background: f.none ? 'var(--sunk)' : 'var(--accent-soft)', color: f.none ? 'var(--ink3)' : 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name={f.ic} size={18} /></div>
            <div><div style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.3, color: f.none ? 'var(--ink3)' : 'var(--ink)' }}>{f.t}</div><div style={{ fontSize: 11, color: 'var(--ink3)', marginTop: 3 }}>{f.d}</div></div>
          </div>
        ))}
      </div>
    </Page>
  );
}

// ── 기억의 서랍 ───────────────────────────────────────
const MEM = [
  { img: 'img/cafe.jpg', tags: ['빈', '카페', '아침', '혼자'] }, { img: 'img/kiss.jpg', tags: ['빈', '미술관', '오전', '금빛'] },
  { img: 'img/belvedere.jpg', tags: ['빈', '정원', '오전'] }, { img: 'img/naschmarkt.jpg', tags: ['빈', '시장', '오후', '비 오는 날'] },
  { img: 'img/secession.jpg', tags: ['빈', '미술관', '오후', '금빛'] }, { img: 'img/ring.jpg', tags: ['빈', '공연', '밤'] },
  { img: 'img/salzburg.jpg', tags: ['잘츠부르크', '강', '아침', '혼자'] }, { img: 'img/prague.jpg', tags: ['프라하', '다리', '아침', '혼자'] },
  { img: 'img/belvedere-in.jpg', tags: ['빈', '미술관', '오전'] }, { img: 'img/secession-detail.jpg', tags: ['빈', '미술관', '금빛'] },
];
function DrawerPage() {
  const [sel, setSel] = useState(['미술관']);
  const groups = { '자동 · 도시': ['빈', '잘츠부르크', '프라하'], '자동 · 장소': ['카페', '미술관', '시장', '공연', '정원', '강', '다리'], '자동 · 시간대': ['아침', '오전', '오후', '밤'], '내 태그': ['금빛', '혼자', '비 오는 날'] };
  const res = MEM.filter(m => sel.every(t => m.tags.includes(t)));
  return (
    <Page title="기억의 서랍" onBack={() => window.__pop()}>
      <div style={{ padding: '4px 16px 0' }}>
        <div style={{ height: 46, borderRadius: 'var(--btn-r)', background: 'var(--surface)', border: 'var(--card-border)', display: 'flex', alignItems: 'center', gap: 6, padding: '0 8px 0 14px', overflowX: 'auto' }} className="noscroll">
          <Icon name="Search" size={17} color="var(--ink3)" />
          {sel.length === 0 && <span style={{ fontSize: 14, color: 'var(--ink3)' }}>태그를 골라 겹쳐 찾기</span>}
          {sel.map(t => <Pill key={t} tone="ink" style={{ fontSize: 13, padding: '5px 10px', cursor: 'pointer' }}><span onClick={() => setSel(s => s.filter(x => x !== t))}>{t} ✕</span></Pill>)}
        </div>
      </div>
      <div style={{ padding: '14px 16px 0' }}>
        {Object.entries(groups).map(([g, ts]) => (
          <div key={g} style={{ marginBottom: 12 }}>
            <Label style={{ marginBottom: 7 }}>{g}</Label>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{ts.map(t => <Chip key={t} active={sel.includes(t)} onClick={() => setSel(s => s.includes(t) ? s.filter(x => x !== t) : [...s, t])} style={{ height: 30, fontSize: 13 }}>{t}</Chip>)}</div>
          </div>
        ))}
      </div>
      <div style={{ padding: '6px 20px 10px', fontSize: 13, color: 'var(--ink2)' }}>{sel.length ? `${sel.join(' + ')} · ` : ''}{res.length}장</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 3, padding: '0 16px 60px' }}>
        {res.map((m, i) => <Photo key={i} src={m.img} h={110} r={4} />)}
        {res.length === 0 && <div style={{ gridColumn: '1/-1' }}><Empty icon="Archive" text="겹치는 기억이 없어요" /></div>}
      </div>
    </Page>
  );
}

// ── 나만의 여행 전시회 ────────────────────────────────
function ExhibitionPage() {
  const { toast } = useApp();
  const works = [{ img: 'img/kiss.jpg', t: '금빛 22분', c: '벨베데레, 11.21' }, { img: 'img/cafe.jpg', t: '세 번 접힌 신문', c: '카페 첸트랄, 11.21' }, { img: 'img/salzburg.jpg', t: '강은 먼저 깨어 있다', c: '잘츠부르크, 11.18' }, { img: 'img/secession.jpg', t: '양배추 아래에서', c: '제체시온, 11.21' }];
  return (
    <Page title="" onBack={() => window.__pop()} bg="#F7F5F0" right={<button onClick={() => toast('HTML로 내보냈어요')} style={btnReset({ color: '#111', fontSize: 15, fontWeight: 600, padding: '0 6px' })}>내보내기</button>}>
      <div style={{ color: '#151412', padding: '10px 28px 60px', fontFamily: '"Noto Serif KR", serif' }}>
        <div style={{ fontSize: 11, letterSpacing: '0.3em', color: '#8a857c', fontFamily: 'Pretendard Variable' }}>EXHIBITION · 2026</div>
        <h1 style={{ fontSize: 34, fontWeight: 400, lineHeight: 1.2, margin: '14px 0 8px', letterSpacing: '-0.02em' }}>겨울빛,<br />빈에서</h1>
        <div style={{ fontSize: 13, color: '#6b665e', fontFamily: 'Pretendard Variable' }}>사진 4점 · 2026. 11. 18 — 21</div>
        <div style={{ height: 1, background: '#d9d4ca', margin: '26px 0' }} />
        {works.map((w, i) => (
          <div key={i} style={{ marginBottom: 40 }}>
            <div style={{ background: '#fff', padding: 14, boxShadow: '0 1px 2px rgba(0,0,0,0.06), 0 10px 30px -10px rgba(0,0,0,0.15)' }}><img src={w.img} style={{ width: '100%', height: i % 2 ? 220 : 280, objectFit: 'cover', display: 'block' }} /></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 12 }}>
              <div style={{ fontSize: 17 }}>{w.t}</div><div style={{ fontSize: 11, color: '#8a857c', fontFamily: 'Pretendard Variable' }}>No. {String(i + 1).padStart(2, '0')}</div>
            </div>
            <div style={{ fontSize: 12.5, color: '#8a857c', marginTop: 3, fontFamily: 'Pretendard Variable' }}>{w.c}</div>
          </div>
        ))}
      </div>
    </Page>
  );
}

// ── 여행 한 권 (인쇄) ─────────────────────────────────
function BookPrintPage() {
  const { trip, toast } = useApp();
  const [pg, setPg] = useState(0);
  const pages = [
    <div style={{ height: '100%', background: COVERS[trip.cover].c, color: '#fff', padding: 26, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}><div style={{ fontFamily: '"Noto Serif KR", serif', fontSize: 26, fontWeight: 600 }}>{trip.title}</div><div style={{ fontSize: 12, opacity: 0.75, marginTop: 6 }}>{trip.dates}</div></div>,
    <div style={{ height: '100%', background: '#fff', padding: 20, color: '#222' }}><div style={{ fontSize: 10, color: '#999' }}>4일째 · 11월 21일</div><div style={{ fontFamily: '"Noto Serif KR", serif', fontSize: 18, margin: '6px 0 12px' }}>빈, 금빛 하루</div><img src="img/kiss.jpg" style={{ width: '100%', height: 150, objectFit: 'cover', objectPosition: 'center 30%' }} /><div style={{ fontFamily: '"Nanum Pen Script", cursive', fontSize: 18, marginTop: 10, lineHeight: 1.2 }}>키스 앞에서 22분. 금박이 생각보다 거칠었다.</div></div>,
    <div style={{ height: '100%', background: '#fff', padding: 20, color: '#222', display: 'grid', gridTemplateColumns: '1fr 1fr', gridTemplateRows: '1fr 1fr', gap: 6 }}>{['img/cafe.jpg', 'img/secession.jpg', 'img/naschmarkt.jpg', 'img/ring.jpg'].map(s => <img key={s} src={s} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />)}</div>,
  ];
  return (
    <Page title="여행 한 권" onBack={() => window.__pop()}>
      <div style={{ display: 'flex', justifyContent: 'center', padding: '14px 0 0' }}>
        <div style={{ width: 240, height: 340, boxShadow: '0 20px 40px -12px rgba(0,0,0,0.35), 0 0 0 1px var(--line)', borderRadius: 3, overflow: 'hidden' }}>{pages[pg]}</div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, marginTop: 16 }}>
        <button onClick={() => setPg(Math.max(0, pg - 1))} style={btnReset({ width: 36, height: 36, borderRadius: 18, background: 'var(--sunk)', display: 'flex', alignItems: 'center', justifyContent: 'center' })}><Icon name="ChevronLeft" size={18} /></button>
        <span style={{ fontSize: 13, color: 'var(--ink2)', fontVariantNumeric: 'tabular-nums' }}>{pg + 1} / 38쪽</span>
        <button onClick={() => setPg(Math.min(pages.length - 1, pg + 1))} style={btnReset({ width: 36, height: 36, borderRadius: 18, background: 'var(--sunk)', display: 'flex', alignItems: 'center', justifyContent: 'center' })}><Icon name="ChevronRight" size={18} /></button>
      </div>
      <div style={{ padding: '20px 16px 0' }}>
        <Card pad="0 16px">
          {[['판형', 'A5 세로'], ['포함', '하루 페이지 · 회고 · 스크랩북'], ['사진 품질', '인쇄용 (높음)']].map(([k, v], i) => (
            <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 0', borderBottom: i < 2 ? '1px solid var(--line)' : 'none', fontSize: 15 }}><span style={{ color: 'var(--ink2)' }}>{k}</span><span style={{ fontWeight: 500 }}>{v}</span></div>
          ))}
        </Card>
      </div>
      <div style={{ padding: '18px 16px 60px', display: 'flex', gap: 8 }}>
        <Btn kind="secondary" icon="FileDown" style={{ flex: 1 }} onClick={() => toast('PDF로 저장했어요')}>PDF</Btn>
        <Btn icon="Printer" style={{ flex: 1 }} onClick={() => toast('인쇄 창을 열었어요')}>인쇄</Btn>
      </div>
    </Page>
  );
}

// ── 백업 · 데이터 ─────────────────────────────────────
function BackupPage() {
  const { toast } = useApp();
  return (
    <Page title="백업 · 내보내기" onBack={() => window.__pop()}>
      <div style={{ padding: '4px 16px 0' }}>
        <Card style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 46, height: 46, borderRadius: 23, background: 'var(--accent-soft)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="HardDrive" size={22} /></div>
          <div style={{ flex: 1 }}><div style={{ fontSize: 15.5, fontWeight: 600 }}>이 기기에 412MB</div><div style={{ fontSize: 13, color: 'var(--ink3)', marginTop: 2 }}>마지막 백업 · 11월 17일</div></div>
        </Card>
        <div style={{ height: 8, borderRadius: 4, background: 'var(--sunk)', overflow: 'hidden', display: 'flex', margin: '14px 4px 6px' }}>
          {[['사진', 62, 'var(--accent)'], ['유물', 12, 'oklch(0.65 0.1 65)'], ['소리', 8, 'oklch(0.6 0.08 150)'], ['기록', 4, 'var(--ink3)']].map(([l, w, c]) => <div key={l} style={{ width: `${w}%`, background: c }} />)}
        </div>
        <div style={{ display: 'flex', gap: 12, padding: '0 4px', fontSize: 11.5, color: 'var(--ink3)' }}>{['사진', '유물', '소리', '기록'].map(l => <span key={l}>{l}</span>)}</div>
      </div>
      <SectionHead title="백업 파일" />
      <div style={{ padding: '0 16px' }}><Card pad="0 16px">
        <ListRow icon="Archive" title="백업 파일 내보내기" sub="모든 수첩과 새 기록 포함 · .carnet" onClick={() => toast('백업 파일을 만들었어요')} />
        <ListRow icon="ArchiveRestore" title="백업 불러오기" sub="다른 기기에서 옮겨 올 때" last />
      </Card></div>
      <SectionHead title="데이터" />
      <div style={{ padding: '0 16px 60px' }}><Card pad="0 16px">
        <ListRow icon="Braces" title="JSON으로 내보내기" sub="개발자용 전체 데이터" onClick={() => toast('JSON을 저장했어요')} />
        <ListRow icon="Sheet" title="CSV로 내보내기" sub="장소 · 시각 · 좌표 표" onClick={() => toast('CSV를 저장했어요')} last />
      </Card></div>
    </Page>
  );
}

// ── 설정 · 오프라인 ───────────────────────────────────
function Toggle({ on, onChange }) {
  return <button onClick={() => onChange(!on)} style={btnReset({ width: 50, height: 30, borderRadius: 15, background: on ? 'var(--accent)' : 'var(--sunk)', position: 'relative', transition: 'background .2s', flexShrink: 0 })}>
    <div style={{ position: 'absolute', top: 2, left: on ? 22 : 2, width: 26, height: 26, borderRadius: 13, background: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,0.2)', transition: 'left .2s' }} /></button>;
}
function SettingsPage() {
  const { push } = useApp();
  const [s, setS] = useState({ geo: true, city: true, note: true });
  const Row = ({ k, t, sub, last }) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 0', borderBottom: last ? 'none' : '1px solid var(--line)' }}>
      <div style={{ flex: 1 }}><div style={{ fontSize: 15.5, fontWeight: 500 }}>{t}</div><div style={{ fontSize: 12.5, color: 'var(--ink3)', marginTop: 2, lineHeight: 1.45 }}>{sub}</div></div>
      <Toggle on={s[k]} onChange={v => setS({ ...s, [k]: v })} />
    </div>
  );
  return (
    <Page title="설정" onBack={() => window.__pop()}>
      <SectionHead title="개인정보" style={{ marginTop: 8 }} />
      <div style={{ padding: '0 16px' }}><Card pad="0 16px">
        <Row k="geo" t="장소 이름 자동 찾기" sub="좌표를 OpenStreetMap에 보내 장소 이름을 받아 와요. 끄면 좌표로만 남아요." />
        <Row k="city" t="공유할 때 도시 단위로만" sub="회고 카드 · 전시회에서 정확한 위치를 숨겨요." last />
      </Card></div>
      <SectionHead title="알림" />
      <div style={{ padding: '0 16px' }}><Card pad="0 16px"><Row k="note" t="미래 엽서 알림" sub="여는 날, 앱을 열면 알려 드려요." last /></Card></div>
      <SectionHead title="저장" />
      <div style={{ padding: '0 16px 30px' }}><Card pad="0 16px">
        <ListRow icon="CloudOff" title="오프라인 기억 보관함" sub="도시별 이미지 · 본 지도 타일" onClick={() => push(<OfflinePage />)} />
        <ListRow icon="Archive" title="백업 · 내보내기" onClick={() => push(<BackupPage />)} last />
      </Card></div>
      <div style={{ textAlign: 'center', fontSize: 12, color: 'var(--ink3)', paddingBottom: 60, lineHeight: 1.7 }}>Carnet 0.9 · 프로토타입<br />모든 기록은 이 기기(IndexedDB)에만 있어요</div>
    </Page>
  );
}
function OfflinePage() {
  const { toast } = useApp();
  const [dl, setDl] = useState({ '빈': 100, '잘츠부르크': 100, '프라하': 0, '파리': 0, '부다페스트': 0, '인스부르크': 0 });
  const start = c => { let p = 0; const iv = setInterval(() => { p += 10; setDl(d => ({ ...d, [c]: Math.min(p, 100) })); if (p >= 100) { clearInterval(iv); toast(`${c}를 내려받았어요`); } }, 120); };
  return (
    <Page title="오프라인 기억 보관함" onBack={() => window.__pop()}>
      <PageHead sub="데이터가 없는 곳에서도 예술 이야기와 지도를 볼 수 있도록 미리 받아 두세요." />
      <div style={{ padding: '18px 16px 0' }}><Card pad="0 16px">
        {Object.entries(dl).map(([c, p], i, a) => (
          <div key={c} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 0', borderBottom: i < a.length - 1 ? '1px solid var(--line)' : 'none' }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 15.5, fontWeight: 500 }}>{c}</div>
              <div style={{ fontSize: 12.5, color: 'var(--ink3)', marginTop: 2 }}>{p === 100 ? '받아 둠 · 이야기 · 그림' : p > 0 ? `${p}%` : `약 ${[18, 12, 22, 9, 14, 6][i]}MB`}</div>
              {p > 0 && p < 100 && <div style={{ height: 3, background: 'var(--sunk)', borderRadius: 2, marginTop: 6 }}><div style={{ height: '100%', width: `${p}%`, background: 'var(--accent)', borderRadius: 2 }} /></div>}
            </div>
            {p === 100 ? <Icon name="CircleCheck" size={22} color="var(--accent)" /> : <Btn small kind="secondary" icon="Download" onClick={() => start(c)} style={{ padding: '0 12px' }}>받기</Btn>}
          </div>
        ))}
      </Card></div>
      <div style={{ padding: '16px 16px 60px' }}><Card style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Icon name="Map" size={20} color="var(--accent)" />
        <div style={{ flex: 1 }}><div style={{ fontSize: 15, fontWeight: 500 }}>본 지도 타일</div><div style={{ fontSize: 12.5, color: 'var(--ink3)' }}>자동으로 기억 중 · 1,284장 · 31MB</div></div>
      </Card></div>
    </Page>
  );
}

// ── 하루 페이지 (여행 탭 날짜 카드) ───────────────────
function DayPage({ day, idx }) {
  const { dark } = useApp();
  return (
    <Page transparent onBack={() => window.__pop()}>
      <Photo src={day.img} h={320} r={0}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(rgba(0,0,0,0.15), rgba(0,0,0,0.6))' }} />
        <div style={{ position: 'absolute', left: 22, bottom: 20, color: '#fff' }}>
          <div style={{ fontSize: 13, opacity: 0.8 }}>{idx + 1}일째 · 11월 {day.d}일 {day.w}요일</div>
          <div style={{ fontFamily: '"Noto Serif KR", serif', fontSize: 30, fontWeight: 600, marginTop: 4 }}>{day.city}</div>
        </div>
      </Photo>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', padding: '18px 16px 0' }}>
        {[[day.places, '머문 곳'], [day.steps, '걸음'], [[34, 22, 41, 84][idx], '사진']].map(([v, l], i) => (
          <div key={l} style={{ textAlign: 'center', borderLeft: i ? '1px solid var(--line)' : 'none' }}><div style={{ fontFamily: 'var(--head)', fontSize: 22, fontWeight: 'var(--headW)' }}>{v}</div><div style={{ fontSize: 12, color: 'var(--ink3)' }}>{l}</div></div>
        ))}
      </div>
      <div style={{ padding: '22px 22px 0' }}>
        <Label>그날의 한 줄</Label>
        <div style={{ marginTop: 8, lineHeight: 1.4 }}><Hand style={{ fontSize: 'calc(var(--hand-size) * 19px)' }}>{['강가 벤치에서 빵을 반쯤 먹고, 나머지는 비둘기 몫.', '창밖으로 첫눈. 기차가 조용해졌다.', '카페에서 세 시간. 아무것도 안 해도 되는 하루.', '키스 앞에서 22분. 금박이 생각보다 거칠었다.'][idx]}</Hand></div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gridTemplateRows: '110px 110px', gap: 4, padding: '22px 16px 60px' }}>
        <Photo src={day.img} h="100%" style={{ gridRow: 'span 2' }} />
        <Photo src="img/secession-detail.jpg" h="100%" />
        <Photo src="img/cafe.jpg" h="100%" />
      </div>
    </Page>
  );
}

Object.assign(window, { DialogPage, SoundtrackPage, FirstLastPage, SoundPostcardPage, FirstsPage, DrawerPage, ExhibitionPage, BookPrintPage, BackupPage, SettingsPage, OfflinePage, DayPage, Toggle });
