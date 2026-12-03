// Carnet — 오늘 탭
const MODE_ICON = { walk: 'Footprints', tram: 'TramFront', train: 'TrainFront', bus: 'Bus' };
const TYPE_ICON = { '숙소': 'BedDouble', '카페': 'Coffee', '미술관': 'Frame', '공연': 'Music', '?': 'CircleHelp', '시장': 'ShoppingBasket' };

function toMin(t) { const [h, m] = t.split(':').map(Number); return h * 60 + m; }

function DayBar({ items }) {
  const stays = items.filter(i => i.kind === 'stay');
  return (
    <div>
      <div style={{ position: 'relative', height: 26, borderRadius: 6, background: 'var(--sunk)', overflow: 'hidden' }}>
        {stays.map((s, i) => {
          const a = toMin(s.time), b = toMin(s.end);
          return <div key={i} style={{ position: 'absolute', top: 0, bottom: 0, left: `${a / 14.4}%`, width: `${(b - a) / 14.4}%`, background: 'var(--accent)', opacity: s.name ? 0.85 : 0.4, borderRadius: 3 }} />;
        })}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 11, color: 'var(--ink3)', fontVariantNumeric: 'tabular-nums' }}>
        {['0', '6', '12', '18', '24'].map(h => <span key={h}>{h}</span>)}
      </div>
    </div>
  );
}

function TodayTab() {
  const { openAppearance, trip, push, dark, timeline, setTimeline, toast } = useApp();
  const [day, setDay] = useState(21);
  const [fix, setFix] = useState(null);
  const [focus, setFocus] = useState(null);
  const [songOpen, setSongOpen] = useState(false);
  const stays = timeline.filter(t => t.kind === 'stay' && !t.hidden);
  const markers = stays.map((s, i) => ({ ll: s.ll, html: pinNum(i + 1, focus === s.id), size: [26, 26], anchor: [13, 13], z: focus === s.id ? 100 : 0 }));
  let n = 0;

  return (
    <div>
      <TopBar art="today" title={trip.title} sub="오늘 · 11월 21일 토요일" right={<RoundBtn icon="SlidersHorizontal" onClick={openAppearance} />} />

      {/* Day selector */}
      <div style={{ marginTop: 16 }}>
        <HScroll gap={8} pad={20}>
          {DAYS.map((d, i) => {
            const on = d.d === day;
            return (
              <button key={d.d} onClick={() => setDay(d.d)} style={btnReset({ width: 58, flexShrink: 0, padding: '9px 0', borderRadius: 'var(--r)', textAlign: 'center',
                background: on ? 'var(--ink)' : 'var(--surface)', color: on ? 'var(--bg)' : 'var(--ink)', border: on ? '1px solid transparent' : 'var(--card-border)' })}>
                <div style={{ fontSize: 11, opacity: 0.6 }}>{i + 1}일째</div>
                <div style={{ fontSize: 20, fontWeight: 700, marginTop: 1 }}>{d.d}</div>
                <div style={{ fontSize: 11, opacity: 0.6 }}>{d.w}</div>
              </button>
            );
          })}
        </HScroll>
      </div>

      {/* Song + summary */}
      <div style={{ padding: '18px 16px 0' }}>
        <Card pad={0} style={{ overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 14, borderBottom: '1px solid var(--line)' }}>
            <div style={{ width: 46, height: 46, borderRadius: 'var(--r-sm)', background: 'var(--cover)', position: 'relative', overflow: 'hidden', flexShrink: 0 }}>
              <div style={{ position: 'absolute', inset: 9, borderRadius: '50%', background: 'radial-gradient(circle, var(--cover) 18%, rgba(0,0,0,0.75) 20%, #222 60%)' }} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <Label>오늘의 노래</Label>
              <div style={{ fontSize: 15, fontWeight: 600, marginTop: 3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Là ci darem la mano</div>
              <div style={{ fontSize: 13, color: 'var(--ink3)' }}>모차르트 · 「돈 조반니」</div>
            </div>
            <button onClick={() => setSongOpen(true)} style={btnReset({ width: 36, height: 36, borderRadius: 18, background: 'var(--sunk)', display: 'flex', alignItems: 'center', justifyContent: 'center' })}><Icon name="Plus" size={16} /></button>
            <button style={btnReset({ width: 36, height: 36, borderRadius: 18, background: 'var(--sunk)', display: 'flex', alignItems: 'center', justifyContent: 'center' })}><Icon name="Play" size={16} fill="currentColor" /></button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', padding: '14px 4px' }}>
            {[['6', '머문 곳'], ['14.2', 'km 걸음'], ['84', '사진'], ['2', '이야기']].map(([v, l], i) => (
              <div key={l} style={{ textAlign: 'center', borderLeft: i ? '1px solid var(--line)' : 'none' }}>
                <div style={{ fontFamily: 'var(--head)', fontSize: 22, fontWeight: 'var(--headW)', fontVariantNumeric: 'tabular-nums' }}>{v}</div>
                <div style={{ fontSize: 12, color: 'var(--ink3)', marginTop: 2 }}>{l}</div>
              </div>
            ))}
          </div>
          <div style={{ padding: '0 16px 16px' }}><DayBar items={timeline} /></div>
        </Card>
      </div>

      {/* Route map */}
      <div style={{ margin: '12px 16px 0', borderRadius: 'var(--r)', overflow: 'hidden', border: 'var(--card-border)' }}>
        <CMap center={[48.200, 16.366]} zoom={14} markers={markers} line={stays.map(s => s.ll)} fitTo={stays.map(s => s.ll)} height={200} dark={dark} interactive={false} />
      </div>

      {/* Timeline */}
      <SectionHead title="타임라인" action="고치기" />
      <div style={{ padding: '0 16px' }}>
        {timeline.map((it, idx) => {
          if (it.hidden) return null;
          if (it.kind === 'move') return (
            <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '2px 0', marginLeft: 13 }}>
              <div style={{ width: 2, height: 40, background: 'repeating-linear-gradient(var(--line) 0 4px, transparent 4px 8px)', marginRight: 14 }} />
              <Icon name={MODE_ICON[it.mode]} size={15} color="var(--ink3)" />
              <span style={{ fontSize: 13, color: 'var(--ink3)' }}>{it.label} · {it.dur} · {it.dist}</span>
            </div>
          );
          n++;
          const unnamed = !it.name;
          return (
            <div key={it.id} onMouseEnter={() => setFocus(it.id)} style={{ display: 'flex', gap: 12 }}>
              <div style={{ width: 28, flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 14 }}>
                <div style={{ width: 28, height: 28, borderRadius: 14, background: unnamed ? 'transparent' : 'var(--accent)', color: unnamed ? 'var(--accent)' : 'var(--accent-ink)', border: unnamed ? '1.5px dashed var(--accent)' : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700 }}>{n}</div>
              </div>
              <Card pad={14} style={{ flex: 1, minWidth: 0, borderStyle: unnamed ? 'dashed' : 'solid', borderColor: unnamed ? 'var(--accent)' : undefined, borderWidth: unnamed ? 1.5 : undefined }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, color: 'var(--ink3)', fontVariantNumeric: 'tabular-nums' }}>
                  <Icon name={TYPE_ICON[it.type] || 'MapPin'} size={14} />{it.time} – {it.end}
                  {it.guess && <span style={{ marginLeft: 'auto', fontSize: 11, padding: '2px 7px', borderRadius: 'var(--btn-r)', background: 'var(--sunk)' }}>숙소 추정</span>}
                  {it.show && <span style={{ marginLeft: 'auto', fontSize: 11, padding: '2px 7px', borderRadius: 'var(--btn-r)', background: 'var(--accent-soft)', color: 'var(--accent)', fontWeight: 600 }}>공연 기록</span>}
                </div>
                {unnamed ? (
                  <>
                    <div style={{ fontSize: 16, fontWeight: 600, marginTop: 5 }}>여기는 어디였나요?</div>
                    <div style={{ fontSize: 13, color: 'var(--ink3)', marginTop: 2 }}>{it.sub}</div>
                    <div style={{ display: 'flex', gap: 6, marginTop: 10, flexWrap: 'wrap' }}>
                      {it.candidates.map(c => <Chip key={c.n} onClick={() => { setTimeline(tl => tl.map(t => t.id === it.id ? { ...t, name: c.n, sub: c.t.split(' · ')[0], type: '시장' } : t)); toast(`‘${c.n}’(으)로 정했어요`); }} style={{ height: 32, fontSize: 13 }}>{c.n}</Chip>)}
                      <Chip icon="Search" style={{ height: 32, fontSize: 13 }}>직접</Chip>
                    </div>
                  </>
                ) : (
                  <>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 4 }}>
                      <div style={{ fontSize: 16, fontWeight: 600 }}>{it.name}</div>
                      <button onClick={() => setFix(it)} style={btnReset({ color: 'var(--ink3)', padding: 2 })}><Icon name="Ellipsis" size={18} /></button>
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--ink2)', marginTop: 1 }}>{it.sub}</div>
                  </>
                )}
                {it.photos && <div style={{ display: 'flex', gap: 5, marginTop: 10 }}>
                  {it.photos.map((p, i) => <Photo key={i} src={p} w={it.photos.length === 1 ? '100%' : `calc(${100 / it.photos.length}% - 3px)`} h={it.photos.length === 1 ? 130 : 84} />)}
                </div>}
                {it.memo && <div style={{ marginTop: 10, color: 'var(--ink)', lineHeight: 1.4 }}><Hand style={{ fontSize: 'calc(var(--hand-size) * 15px)' }}>{it.memo}</Hand></div>}
                {it.story && <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', background: 'var(--accent-soft)', borderRadius: 'var(--r-sm)', fontSize: 13 }}>
                  <Icon name="BookOpen" size={15} color="var(--accent)" /><span>오늘 만난 이야기 · {it.story}</span></div>}
              </Card>
            </div>
          );
        })}
        <button style={btnReset({ marginLeft: 40, marginTop: 12, width: 'calc(100% - 40px)', padding: '14px', borderRadius: 'var(--r)', border: '1.5px dashed var(--line)', color: 'var(--ink2)', fontSize: 14, fontWeight: 500, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 })}>
          <Icon name="Plus" size={16} />여기도 갔었어요
        </button>
      </div>

      {/* Reflections */}
      <SectionHead title="오늘의 질문" />
      <div style={{ padding: '0 16px' }}>
        <Card>
          <div style={{ fontFamily: 'var(--head)', fontWeight: 'var(--headW)', fontSize: 17, lineHeight: 1.45 }}>오늘 가장 오래 바라본 것은 무엇이었나요?</div>
          <div style={{ marginTop: 12, padding: '12px 14px', background: 'var(--sunk)', borderRadius: 'var(--r-sm)', minHeight: 60, color: 'var(--ink)' }}>
            <Hand style={{ fontSize: 'calc(var(--hand-size) * 16px)' }}>키스 앞에서 22분. 금박이 생각보다 거칠어서, 손으로 그린 흔적이 보였다.</Hand>
          </div>
        </Card>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, padding: '10px 16px 0' }}>
        <Card pad={14} onClick={() => push(<DictPage />)}>
          <Label>오늘 처음 써 본 말</Label>
          <div style={{ fontSize: 16, fontWeight: 600, marginTop: 8 }}>Zahlen, bitte.</div>
          <div style={{ fontSize: 12.5, color: 'var(--ink3)', marginTop: 2 }}>카페 첸트랄에서</div>
        </Card>
        <Card pad={14} onClick={() => push(<AppreciationPage />)}>
          <Label>감상 기록</Label>
          <div style={{ fontSize: 16, fontWeight: 600, marginTop: 8 }}>작품 2 · 공연 1</div>
          <div style={{ fontSize: 12.5, color: 'var(--ink3)', marginTop: 2 }}>키스, 베토벤 프리즈</div>
        </Card>
      </div>
      <div style={{ height: 120 }} />

      <Sheet open={!!fix} onClose={() => setFix(null)} title={fix && fix.name}>
        <div style={{ padding: '0 20px' }}>
          {[['Pencil', '이름 바꾸기'], ['Merge', '앞 장소와 합치기'], ['Split', '두 곳으로 나누기'], ['Route', '이동 수단 바꾸기'], ['EyeOff', '숨기기']].map(([ic, l], i, a) => (
            <ListRow key={l} icon={ic} title={l} last={i === a.length - 1} onClick={() => {
              if (l === '숨기기') { setTimeline(tl => tl.map(t => t.id === fix.id ? { ...t, hidden: true } : t)); toast('타임라인에서 숨겼어요'); }
              setFix(null);
            }} />
          ))}
        </div>
      </Sheet>
      <AddSongSheet open={songOpen} onClose={() => setSongOpen(false)} />
    </div>
  );
}

function AppreciationPage() {
  const { toast } = useApp();
  const [mode, setMode] = useState('art');
  const [q, setQ] = useState('');
  const works = [
    { t: '키스', a: '구스타프 클림트 · 1908', at: '벨베데레 상궁', img: 'img/kiss.jpg', min: 22, note: '금박이 생각보다 거칠었다.' },
    { t: '베토벤 프리즈', a: '구스타프 클림트 · 1902', at: '제체시온', img: 'img/secession-detail.jpg', min: 15 },
  ];
  const search = ['유디트 I', '해바라기', '아델레 블로흐-바우어의 초상 I', '죽음과 삶'].filter(x => !q || x.includes(q));
  return (
    <Page title="감상 기록" onBack={() => window.__pop()}>
      <div style={{ padding: '4px 16px 0' }}><Seg options={[{ v: 'art', l: '작품' }, { v: 'show', l: '공연' }]} value={mode} onChange={setMode} /></div>
      {mode === 'art' ? <>
        <div style={{ padding: '14px 16px 0' }}>
          <div style={{ height: 46, borderRadius: 'var(--btn-r)', background: 'var(--surface)', border: 'var(--card-border)', display: 'flex', alignItems: 'center', gap: 8, padding: '0 14px' }}>
            <Icon name="Search" size={17} color="var(--ink3)" />
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="작품 검색 · 내 사진에서 찾기" style={{ flex: 1, border: 0, background: 'transparent', outline: 'none', fontSize: 15, color: 'var(--ink)', fontFamily: 'inherit' }} />
            <Icon name="Camera" size={18} color="var(--ink2)" />
          </div>
          {q && <Card pad="0 14px" style={{ marginTop: 6 }}>{search.map((s, i) => <ListRow key={s} title={s} sub="클림트 · 벨베데레" last={i === search.length - 1} onClick={() => { setQ(''); toast(`‘${s}’를 담았어요`); }} />)}</Card>}
        </div>
        <div style={{ padding: '16px 16px 60px', display: 'flex', flexDirection: 'column', gap: 10 }}>
          {works.map(w => (
            <Card key={w.t} pad={0} style={{ overflow: 'hidden', display: 'flex' }}>
              <Photo src={w.img} w={110} h={150} r={0} pos="center 30%" />
              <div style={{ padding: 14, flex: 1 }}>
                <div style={{ fontFamily: 'var(--head)', fontWeight: 'var(--headW)', fontSize: 18 }}>{w.t}</div>
                <div style={{ fontSize: 12.5, color: 'var(--ink3)', marginTop: 2 }}>{w.a}</div>
                <div style={{ fontSize: 12.5, color: 'var(--ink2)', marginTop: 8, display: 'flex', alignItems: 'center', gap: 4 }}><Icon name="Timer" size={13} />{w.at}에서 {w.min}분</div>
                {w.note && <div style={{ marginTop: 8 }}><Hand style={{ fontSize: 'calc(var(--hand-size) * 15px)' }}>{w.note}</Hand></div>}
              </div>
            </Card>
          ))}
        </div>
      </> : (
        <div style={{ padding: '16px 16px 60px' }}>
          <Card pad={0} style={{ overflow: 'hidden' }}>
            <Photo src="img/ring.jpg" h={150} r={0} />
            <div style={{ padding: 16 }}>
              <Pill>오페라</Pill>
              <div style={{ fontFamily: 'var(--head)', fontWeight: 'var(--headW)', fontSize: 22, marginTop: 8 }}>돈 조반니</div>
              <div style={{ fontSize: 13, color: 'var(--ink3)', marginTop: 2 }}>모차르트 · 빈 국립오페라 · 11.21 19:00</div>
              {[['자리', '입석 · 파르테르'], ['지휘', '필리프 조던'], ['가장 좋았던 장면', '2막 묘지 장면']].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '11px 0', borderBottom: '1px solid var(--line)', fontSize: 14.5 }}><span style={{ color: 'var(--ink2)' }}>{k}</span><span>{v}</span></div>
              ))}
              <div style={{ marginTop: 12 }}><Hand style={{ fontSize: 'calc(var(--hand-size) * 16px)' }}>세 시간 서 있었는데 다리가 아픈 줄 몰랐다.</Hand></div>
            </div>
          </Card>
          <div style={{ marginTop: 12 }}><Btn full kind="ghost" icon="Plus">공연 기록 추가</Btn></div>
        </div>
      )}
    </Page>
  );
}

Object.assign(window, { TodayTab, DayBar, AppreciationPage });
