// Carnet — 책장 & 새 수첩 만들기
function ShelfPage() {
  const { trips, setTripId, tripId, push, isOnboarding } = useApp();
  const ongoing = trips.filter(t => t.status === '여행 중');
  const past = trips.filter(t => t.status !== '여행 중');
  return (
    <Page title="" onBack={() => window.__pop()} right={<button onClick={() => push(<SettingsPage />)} style={btnReset({ width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center' })}><Icon name="Settings" size={21} /></button>}>
      <div style={{ padding: '0 20px' }}>
        <h1 style={{ fontFamily: 'var(--head)', fontWeight: 'var(--headW)', fontSize: 32, margin: '4px 0 4px', letterSpacing: '-0.02em' }}>책장</h1>
        <div style={{ fontSize: 14, color: 'var(--ink3)' }}>수첩 {trips.length}권 · 도시 {new Set(trips.flatMap(t => t.sub.split(' · '))).size}곳 · {trips.reduce((a, t) => a + t.days, 0)}일</div>
      </div>

      {ongoing.length > 0 && <>
        <SectionHead title="지금 쓰는 수첩" style={{ marginTop: 26 }} />
        <div style={{ padding: '0 16px' }}>
          {ongoing.map(t => (
            <Card key={t.id} pad={16} onClick={() => { setTripId(t.id); window.__pop(); }} style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
              <BookCover title={t.title} sub={t.sub} cover={t.cover} photo={t.photo} w={84} h={112} />
              <div style={{ flex: 1 }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12, fontWeight: 600, color: 'var(--accent)' }}><span style={{ width: 6, height: 6, borderRadius: 3, background: 'var(--accent)' }} />{t.status}</div>
                <div style={{ fontFamily: 'var(--head)', fontWeight: 'var(--headW)', fontSize: 19, marginTop: 4 }}>{t.title}</div>
                <div style={{ fontSize: 13, color: 'var(--ink3)', marginTop: 4, fontVariantNumeric: 'tabular-nums' }}>{t.dates}</div>
                <div style={{ fontSize: 13, color: 'var(--ink2)', marginTop: 8 }}>{t.places}곳 · 사진 {t.pics}장</div>
              </div>
            </Card>
          ))}
        </div>
      </>}

      <SectionHead title="지난 여행" />
      {/* shelf */}
      <div style={{ padding: '0 20px' }}>
        <div style={{ display: 'flex', gap: 18, alignItems: 'flex-end', flexWrap: 'wrap', paddingBottom: 0 }}>
          {past.map(t => (
            <button key={t.id} onClick={() => { setTripId(t.id); window.__pop(); }} style={btnReset({ textAlign: 'left' })}>
              <BookCover title={t.title} sub={t.sub} cover={t.cover} photo={t.photo} w={100} h={134} />
              <div style={{ fontSize: 12, color: 'var(--ink3)', marginTop: 8, fontVariantNumeric: 'tabular-nums' }}>{t.dates.slice(0, 4)} · {t.days}일</div>
            </button>
          ))}
          <button onClick={() => push(<NewTripPage />)} style={btnReset({ width: 100, height: 134, borderRadius: '3px 8px 8px 3px', border: '1.5px dashed var(--line)', color: 'var(--ink2)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, fontSize: 13, fontWeight: 500, marginBottom: 26 })}>
            <Icon name="Plus" size={22} />새 수첩
          </button>
        </div>
        <div style={{ height: 10, marginTop: -2, borderRadius: 2, background: 'linear-gradient(var(--sunk), color-mix(in srgb, var(--sunk) 70%, var(--ink) 8%))' }} />
      </div>

      <div style={{ padding: '30px 16px 60px' }}>
        <Btn full icon="Plus" onClick={() => push(<NewTripPage />)}>새 수첩 만들기</Btn>
      </div>
    </Page>
  );
}

// ── Welcome (first run) ────────────────────────────
function WelcomeScreen({ onSample, onNew, onLogin }) {
  const classic = useClassic();
  if (classic) return (
    <div className="paper-bg" style={{ position: 'absolute', inset: 0, zIndex: 70, backgroundColor: 'var(--bg)', color: 'var(--ink)', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '84px 30px 44px' }}>
      <div style={{ position: 'absolute', inset: '62px 14px 18px', border: '1px solid var(--line)', outline: '1px solid color-mix(in srgb, var(--gilt) 40%, transparent)', outlineOffset: -6, pointerEvents: 'none' }} />
      <div style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: 12, letterSpacing: '0.5em', color: 'var(--gilt)', fontWeight: 600, marginTop: 14 }}>EST. MMXXVI</div>
      <div style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: 52, fontWeight: 500, letterSpacing: '0.12em', lineHeight: 1, marginTop: 10 }}>Carnet</div>
      <div style={{ fontFamily: '"Cormorant Garamond", serif', fontStyle: 'italic', fontSize: 15, color: 'var(--ink2)', marginTop: 6 }}>a travelling notebook</div>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', width: '100%' }}>
        <div style={{ position: 'absolute', transform: 'translate(-74px, 14px) rotate(-8deg)' }}><BookCover title="프라하의 봄" cover="ink" photo="img/prague.jpg" w={118} h={158} /></div>
        <div style={{ position: 'absolute', transform: 'translate(74px, 14px) rotate(8deg)' }}><BookCover title="음악이 있는 사흘" cover="olive" photo="img/salzburg.jpg" w={118} h={158} /></div>
        <div style={{ position: 'relative' }}><BookCover title="빈, 겨울 수첩" sub="잘츠부르크 · 빈" cover="burgundy" photo="img/belvedere.jpg" w={140} h={188} /></div>
      </div>
      <OrnRule style={{ width: '70%', marginBottom: 18 }} />
      <h1 style={{ fontWeight: 400, fontSize: 25, lineHeight: 1.45, margin: '0 0 10px', fontFamily: 'var(--body) !important' }}>걸으며 쓰고,<br />다시 펼쳐 보는 여행 수첩</h1>
      <p style={{ fontSize: 14.5, lineHeight: 1.7, color: 'var(--ink2)', margin: 0 }}>사진을 넣으면 하루를 정리해 드려요.<br />확인하고 고치기만 하면 돼요.</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 24, width: '100%' }}>
        <Btn full onClick={onNew}>새 수첩 만들기</Btn>
        <Btn full kind="ghost" onClick={onSample}>샘플 여행으로 둘러보기</Btn>
      </div>
      {onLogin && <button onClick={onLogin} style={btnReset({ marginTop: 14, fontSize: 13.5, color: 'var(--ink2)' })}>이미 계정이 있어요 · <span style={{ color: 'var(--gilt)', fontWeight: 700 }}>로그인</span></button>}
    </div>
  );
  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 70, background: 'var(--bg)', color: 'var(--ink)', display: 'flex', flexDirection: 'column', padding: '90px 26px 44px' }}>
      <div style={{ fontSize: 13, letterSpacing: '0.3em', color: 'var(--ink3)', fontWeight: 600 }}>CARNET</div>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
        <div style={{ position: 'absolute', transform: 'translate(-70px, 12px) rotate(-10deg)' }}><BookCover title="프라하의 봄" cover="ink" photo="img/prague.jpg" w={130} h={174} /></div>
        <div style={{ position: 'absolute', transform: 'translate(72px, 18px) rotate(9deg)' }}><BookCover title="음악이 있는 사흘" cover="olive" photo="img/salzburg.jpg" w={130} h={174} /></div>
        <div style={{ position: 'relative' }}><BookCover title="빈, 겨울 수첩" sub="잘츠부르크 · 빈" cover="burgundy" photo="img/belvedere.jpg" w={150} h={200} /></div>
      </div>
      <h1 style={{ fontFamily: 'var(--head)', fontWeight: 'var(--headW)', fontSize: 30, lineHeight: 1.3, margin: '0 0 12px', letterSpacing: '-0.02em' }}>걸으며 쓰고,<br />다시 펼쳐 보는 여행 수첩</h1>
      <p style={{ fontSize: 15.5, lineHeight: 1.6, color: 'var(--ink2)', margin: 0, textWrap: 'pretty' }}>사진을 넣으면 하루를 정리해 드려요. 확인하고 고치기만 하면 돼요.</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 28 }}>
        <Btn full onClick={onNew}>새 수첩 만들기</Btn>
        <Btn full kind="ghost" onClick={onSample}>샘플 여행으로 둘러보기</Btn>
      </div>
      {onLogin && <button onClick={onLogin} style={btnReset({ marginTop: 12, alignSelf: 'center', fontSize: 13.5, color: 'var(--ink2)' })}>이미 계정이 있어요 · <span style={{ color: 'var(--accent)', fontWeight: 700 }}>로그인</span></button>}
      <div style={{ textAlign: 'center', fontSize: 12, color: 'var(--ink3)', marginTop: 16, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 5 }}><Icon name="Lock" size={12} />기록은 서버로 올라가지 않아요</div>
    </div>
  );
}

// ── New trip flow ──────────────────────────────────
function NewTripPage() {
  const { addTrip, setCover } = useApp();
  const [step, setStep] = useState(0);
  const [title, setTitle] = useState('');
  const [cities, setCities] = useState(['파리']);
  const [cover, setCv] = useState('ink');
  const [start, setStart] = useState(4);
  const [len, setLen] = useState(5);
  const [prog, setProg] = useState(0);
  const autoTitle = title || `${cities[0] || '어딘가'}, 겨울`;
  useEffect(() => {
    if (step !== 2) return;
    setProg(0);
    const iv = setInterval(() => setProg(p => { if (p >= 100) { clearInterval(iv); return 100; } return p + 2; }), 50);
    return () => clearInterval(iv);
  }, [step]);
  const steps = ['수첩', '사진', '정리'];
  const days = Array.from({ length: 35 }, (_, i) => i - 1); // Dec 2026 starts Tuesday

  return (
    <Page title="새 수첩" onBack={() => window.__pop()}>
      <div style={{ display: 'flex', gap: 6, padding: '4px 20px 0' }}>
        {steps.map((s, i) => <div key={s} style={{ flex: 1 }}><div style={{ height: 3, borderRadius: 2, background: i <= step ? 'var(--accent)' : 'var(--sunk)', transition: 'background .3s' }} /><div style={{ fontSize: 11.5, marginTop: 6, color: i <= step ? 'var(--ink)' : 'var(--ink3)', fontWeight: i === step ? 600 : 400 }}>{s}</div></div>)}
      </div>

      {step === 0 && <div style={{ padding: '18px 20px 40px' }}>
        <div style={{ display: 'flex', justifyContent: 'center', padding: '10px 0 22px' }}>
          <div style={{ transition: 'transform .3s', transform: 'rotate(-2deg)' }}><BookCover title={autoTitle} sub={cities.join(' · ')} cover={cover} w={132} h={176} dates={`2026. 12. ${String(start).padStart(2, '0')} — ${start + len - 1}`} /></div>
        </div>

        <Label style={{ marginBottom: 8 }}>이름</Label>
        <input value={title} onChange={e => setTitle(e.target.value)} placeholder={autoTitle}
          style={{ width: '100%', boxSizing: 'border-box', height: 50, borderRadius: 'var(--r-sm)', border: 'var(--card-border)', background: 'var(--surface)', padding: '0 14px', fontSize: 17, color: 'var(--ink)', fontFamily: 'inherit', outline: 'none' }} />

        <Label style={{ margin: '22px 0 8px' }}>표지 색</Label>
        <div style={{ display: 'flex', gap: 12 }}>
          {Object.entries(COVERS).map(([k, v]) => (
            <button key={k} onClick={() => { setCv(k); }} style={btnReset({ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 })}>
              <div style={{ width: 46, height: 46, borderRadius: 23, background: v.c, boxShadow: cover === k ? '0 0 0 3px var(--bg), 0 0 0 5px ' + v.c : 'none', transition: 'box-shadow .2s' }} />
              <span style={{ fontSize: 12, color: cover === k ? 'var(--ink)' : 'var(--ink3)' }}>{v.name}</span>
            </button>
          ))}
        </div>

        <Label style={{ margin: '22px 0 8px' }}>도시</Label>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {CITIES.map(c => <Chip key={c} active={cities.includes(c)} onClick={() => setCities(cs => cs.includes(c) ? cs.filter(x => x !== c) : [...cs, c])}>{c}</Chip>)}
        </div>

        <Label style={{ margin: '22px 0 8px' }}>기간 · 2026년 12월</Label>
        <Card pad={12}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', textAlign: 'center', fontSize: 11, color: 'var(--ink3)', marginBottom: 6 }}>{['일', '월', '화', '수', '목', '금', '토'].map(d => <div key={d}>{d}</div>)}</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', rowGap: 4 }}>
            {days.map((d, i) => {
              const valid = d >= 1 && d <= 31;
              const inR = d >= start && d < start + len;
              const edge = d === start || d === start + len - 1;
              return <button key={i} disabled={!valid} onClick={() => { if (d < start || d >= start + len) { if (d < start) { setStart(d); } else setLen(d - start + 1); } else { setStart(d); setLen(1); } }}
                style={btnReset({ height: 36, fontSize: 14, textAlign: 'center', color: !valid ? 'transparent' : edge ? 'var(--accent-ink)' : 'var(--ink)', background: edge ? 'var(--accent)' : inR ? 'var(--accent-soft)' : 'transparent', borderRadius: edge ? 18 : inR ? 0 : 18, fontWeight: edge ? 700 : 400, fontVariantNumeric: 'tabular-nums' })}>{valid ? d : ''}</button>;
            })}
          </div>
        </Card>
        <div style={{ marginTop: 28 }}><Btn full onClick={() => setStep(1)}>다음</Btn></div>
      </div>}

      {step === 1 && <div style={{ padding: '28px 20px 40px' }}>
        <h2 style={{ fontFamily: 'var(--head)', fontWeight: 'var(--headW)', fontSize: 25, lineHeight: 1.35, margin: 0, letterSpacing: '-0.02em' }}>지난 사진이 있나요?</h2>
        <p style={{ fontSize: 15, color: 'var(--ink2)', lineHeight: 1.6, margin: '10px 0 22px' }}>촬영 시각과 위치로 날짜와 동선을 만들어 드려요. 사진은 이 기기 밖으로 나가지 않아요.</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 3, borderRadius: 'var(--r)', overflow: 'hidden' }}>
          {['img/salzburg.jpg', 'img/secession.jpg', 'img/cafe.jpg', 'img/kiss.jpg', 'img/belvedere.jpg', 'img/naschmarkt.jpg', 'img/ring.jpg', 'img/belvedere-in.jpg'].map((p, i) => (
            <div key={i} style={{ position: 'relative' }}><Photo src={p} h={84} r={0} />
              <div style={{ position: 'absolute', right: 5, top: 5, width: 20, height: 20, borderRadius: 10, background: 'var(--accent)', color: 'var(--accent-ink)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 0 1.5px #fff' }}><Icon name="Check" size={12} stroke={3} /></div></div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 10, marginTop: 14, padding: '12px 14px', borderRadius: 'var(--r-sm)', background: 'var(--sunk)', fontSize: 13, color: 'var(--ink2)', lineHeight: 1.5 }}>
          <Icon name="MapPinOff" size={16} style={{ marginTop: 2 }} /><span>아이폰에서는 사진 선택 화면의 <b>옵션 → 위치 포함</b>을 켜야 동선이 정확해요.</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 26 }}>
          <Btn full icon="Images" onClick={() => setStep(2)}>사진 8장으로 시작</Btn>
          <Btn full kind="ghost" onClick={() => setStep(2)}>사진 없이 빈 수첩으로</Btn>
        </div>
      </div>}

      {step === 2 && <div style={{ padding: '40px 20px 40px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
        <div style={{ position: 'relative', height: 220, width: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ transform: `rotate(${prog < 100 ? -3 : 0}deg) scale(${prog < 100 ? 1 : 1.04})`, transition: 'transform .5s' }}><BookCover title={autoTitle} sub={cities.join(' · ')} cover={cover} photo={prog > 40 ? 'img/naschmarkt.jpg' : null} w={140} h={186} /></div>
        </div>
        <h2 style={{ fontFamily: 'var(--head)', fontWeight: 'var(--headW)', fontSize: 23, margin: '18px 0 8px' }}>{prog < 100 ? '하루를 정리하고 있어요' : '수첩이 준비됐어요'}</h2>
        <div style={{ width: '100%', marginTop: 14, textAlign: 'left' }}>
          {[['사진 8장의 시각·위치 읽기', 20], ['머문 곳 5곳 감지', 50], ['장소 이름 찾기', 75], ['하루 페이지 2장 만들기', 98]].map(([t, at]) => {
            const ok = prog >= at;
            return <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 0', color: ok ? 'var(--ink)' : 'var(--ink3)', fontSize: 15, transition: 'color .3s' }}>
              <div style={{ width: 22, height: 22, borderRadius: 11, background: ok ? 'var(--accent)' : 'var(--sunk)', color: 'var(--accent-ink)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background .3s' }}>{ok && <Icon name="Check" size={13} stroke={3} />}</div>{t}</div>;
          })}
        </div>
        <div style={{ width: '100%', marginTop: 30, opacity: prog >= 100 ? 1 : 0.35, pointerEvents: prog >= 100 ? 'auto' : 'none', transition: 'opacity .3s' }}>
          <Btn full onClick={() => { addTrip({ id: 'new' + Date.now(), title: autoTitle, sub: cities.join(' · '), dates: `2026. 12. ${String(start).padStart(2, '0')} — 12. ${String(start + len - 1).padStart(2, '0')}`, days: len, cover, photo: 'img/naschmarkt.jpg', status: '여행 중', places: 5, pics: 8 }); }}>수첩 펼치기</Btn>
        </div>
      </div>}
    </Page>
  );
}

Object.assign(window, { ShelfPage, WelcomeScreen, NewTripPage });
