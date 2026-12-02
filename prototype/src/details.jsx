// Carnet — 발견·수집 세부 화면
// ── shared ────────────────────────────────────────────
function PageHead({ kicker, title, sub }) {
  return (
    <div style={{ padding: '4px 20px 0' }}>
      {kicker && <Label>{kicker}</Label>}
      <h1 style={{ fontFamily: 'var(--head)', fontWeight: 'var(--headW)', fontSize: 28, lineHeight: 1.3, margin: '6px 0 0', letterSpacing: '-0.02em', textWrap: 'balance' }}>{title}</h1>
      {sub && <p style={{ fontSize: 14.5, color: 'var(--ink2)', lineHeight: 1.6, margin: '8px 0 0', textWrap: 'pretty' }}>{sub}</p>}
    </div>
  );
}
function Pill({ children, tone = 'soft', style }) {
  const t = { soft: { background: 'var(--accent-soft)', color: 'var(--accent)' }, sunk: { background: 'var(--sunk)', color: 'var(--ink2)' }, ink: { background: 'var(--ink)', color: 'var(--bg)' } }[tone];
  return <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11.5, fontWeight: 600, padding: '3px 8px', borderRadius: 'var(--btn-r)', whiteSpace: 'nowrap', ...t, ...style }}>{children}</span>;
}
function Empty({ icon, text }) {
  return <div style={{ textAlign: 'center', color: 'var(--ink3)', padding: '40px 20px', fontSize: 14 }}><Icon name={icon} size={28} style={{ marginBottom: 10 }} /><div>{text}</div></div>;
}

// ── 1. 여행의 프롤로그 ───────────────────────────────
const FILMS = {
  '빈': [
    { id: 'bs', t: '비포 선라이즈', o: 'Before Sunrise', y: 1995, by: '리처드 링클레이터', kind: '영화', hue: 25, img: 'img/ring.jpg', rel: '도시가 두 번째 주인공', why: '하룻밤 동안 두 사람이 걸어 다니는 동선이 그대로 빈의 산책 코스예요. 대화가 멈출 때마다 도시가 말을 겁니다.', plot: '부다페스트발 기차에서 만난 제시와 셀린은 충동적으로 빈에서 내려, 해가 뜰 때까지 도시를 함께 걷기로 합니다.', spots: [{ n: '프라터 대관람차', s: '첫 키스 장면', ll: [48.2166, 16.3958] }, { n: '카페 슈페를', s: '전화 놀이 장면', ll: [48.1975, 16.3604] }, { n: '알베르티나 앞 계단', s: '마지막 아침', ll: [48.2045, 16.3683] }] },
    { id: 'tm', t: '제3의 사나이', o: 'The Third Man', y: 1949, by: '캐럴 리드', kind: '영화', hue: 250, img: 'img/belvedere-in.jpg', rel: '전후 빈의 기록', why: '폭격 자국이 남은 1948년의 빈을 실제로 찍었어요. 지금 같은 골목을 걸으면 70여 년의 간격이 겹쳐 보입니다.', plot: '미국 작가 홀리 마틴스는 친구 해리 라임을 만나러 빈에 오지만, 도착하자마자 그의 장례식에 서게 됩니다.', spots: [{ n: '프라터 대관람차', s: '뻐꾸기시계 대사', ll: [48.2166, 16.3958] }, { n: '요제프 광장', s: '해리의 아파트', ll: [48.2068, 16.3667] }] },
    { id: 'wg', t: '우먼 인 골드', o: 'Woman in Gold', y: 2015, by: '사이먼 커티스', kind: '영화', hue: 75, img: 'img/kiss.jpg', rel: '한 점의 그림을 둘러싼 이야기', why: '벨베데레에 걸려 있던 클림트의 「아델레 블로흐-바우어의 초상」을 되찾는 실화예요. 오늘 본 금빛이 다르게 보일 거예요.', plot: '나치에게 빼앗긴 숙모의 초상화를 되찾기 위해, 마리아 알트만은 젊은 변호사와 함께 오스트리아 정부를 상대로 소송을 시작합니다.', spots: [{ n: '벨베데레 상궁', s: '초상화가 걸렸던 곳', ll: [48.1915, 16.3809] }] },
    { id: 'am', t: '아마데우스', o: 'Amadeus', y: 1984, by: '밀로시 포르만', kind: '영화', hue: 330, more: true, rel: '음악의 도시', why: '', plot: '', spots: [] },
    { id: 'sissi', t: '시씨', o: 'Sissi', y: 1955, by: '에른스트 마리슈카', kind: '영화', hue: 160, more: true, rel: '황실의 빈', why: '', plot: '', spots: [] },
  ],
  '프라하': [
    { id: 'am2', t: '아마데우스', o: 'Amadeus', y: 1984, by: '밀로시 포르만', kind: '영화', hue: 330, img: 'img/prague.jpg', rel: '빈을 연기한 프라하', why: '18세기 빈의 거리를 찍기 위해 프라하를 골랐어요. 에스타테스 극장은 모차르트가 실제로 「돈 조반니」를 초연한 곳입니다.', plot: '궁정 작곡가 살리에리가 천재 모차르트를 질투하며 무너져 가는 과정을 회상합니다.', spots: [{ n: '에스타테스 극장', s: '오페라 장면', ll: [50.0862, 14.4234] }] },
  ],
  '파리': [
    { id: 'mp', t: '미드나잇 인 파리', o: 'Midnight in Paris', y: 2011, by: '우디 앨런', kind: '영화', hue: 270, rel: '시간을 건너는 도시', why: '자정의 종소리와 함께 1920년대로 넘어가는 이야기. 피카소와 헤밍웨이를 만나는 골목이 아직 그대로예요.', plot: '', spots: [] },
    { id: 'rt', t: '라따뚜이', o: 'Ratatouille', y: 2007, by: '브래드 버드', kind: '애니메이션', hue: 20, rel: '부엌에서 본 파리', why: '', plot: '', spots: [] },
  ],
  '잘츠부르크': [{ id: 'som', t: '사운드 오브 뮤직', o: 'The Sound of Music', y: 1965, by: '로버트 와이즈', kind: '영화', hue: 130, img: 'img/salzburg.jpg', rel: '노래로 남은 도시', why: '미라벨 정원 계단에서 「도레미」를 부르던 장면을 따라 걸을 수 있어요.', plot: '', spots: [] }],
  '부다페스트': [{ id: 'gs', t: '글루미 선데이', o: 'Gloomy Sunday', y: 1999, by: '롤프 슈벨', kind: '영화', hue: 200, rel: '한 곡의 노래', why: '', plot: '', spots: [] }],
  '인스부르크': [],
};

function LetterPoster({ f, w = 110, h = 160 }) {
  const bg = `oklch(0.38 0.08 ${f.hue})`;
  return (
    <div style={{ width: w, height: h, borderRadius: 6, background: bg, color: '#fff', position: 'relative', overflow: 'hidden', flexShrink: 0, boxShadow: '0 6px 16px -6px rgba(0,0,0,0.4)' }}>
      {f.img && <img src={f.img} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.35, mixBlendMode: 'luminosity' }} />}
      <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(transparent 35%, ${bg})` }} />
      <div style={{ position: 'absolute', left: w * 0.09, right: w * 0.09, bottom: w * 0.1 }}>
        <div style={{ fontFamily: '"Noto Serif KR", serif', fontSize: w * 0.13, fontWeight: 700, lineHeight: 1.2, textWrap: 'balance' }}>{f.t}</div>
        <div style={{ fontSize: w * 0.075, opacity: 0.7, marginTop: 4, letterSpacing: '0.04em' }}>{f.o.toUpperCase()} · {f.y}</div>
      </div>
    </div>
  );
}

function ProloguePage() {
  const { push } = useApp();
  const [city, setCity] = useState('빈');
  const [more, setMore] = useState(false);
  const all = FILMS[city] || [];
  const top = all.filter(f => !f.more), rest = all.filter(f => f.more);
  return (
    <Page title="여행의 프롤로그" onBack={() => window.__pop()}>
      <PageHead title="떠나기 전에, 그 도시를 먼저 만나요" sub="도시를 배경으로 한 영화와 애니메이션을 골라 두었어요." />
      <div style={{ marginTop: 18 }}><HScroll gap={8}>{CITIES.map(c => <Chip key={c} active={c === city} onClick={() => { setCity(c); setMore(false); }}>{c}</Chip>)}</HScroll></div>
      {all.length === 0 ? <Empty icon="Clapperboard" text="이 도시는 아직 정리 중이에요" /> : <>
        <SectionHead title={`${city}의 대표작`} />
        <div style={{ padding: '0 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
          {top.map(f => (
            <Card key={f.id} pad={12} onClick={() => push(<FilmPage f={f} />)} style={{ display: 'flex', gap: 14 }}>
              <LetterPoster f={f} w={84} h={122} />
              <div style={{ flex: 1, minWidth: 0, paddingTop: 2 }}>
                <Pill>{f.rel}</Pill>
                <div style={{ fontSize: 17, fontWeight: 600, marginTop: 8 }}>{f.t}</div>
                <div style={{ fontSize: 13, color: 'var(--ink3)', marginTop: 2 }}>{f.kind} · {f.y} · {f.by}</div>
                {f.why && <div style={{ fontSize: 13.5, color: 'var(--ink2)', marginTop: 8, lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{f.why}</div>}
              </div>
            </Card>
          ))}
        </div>
        {rest.length > 0 && <div style={{ padding: '14px 16px 0' }}>
          {!more ? <Btn full kind="ghost" onClick={() => setMore(true)}>더 보기 · {rest.length}편</Btn> :
            <HScroll pad={0} gap={10}>{rest.map(f => <LetterPoster key={f.id} f={f} w={100} h={146} />)}</HScroll>}
        </div>}
      </>}
      <div style={{ padding: '22px 20px 60px', fontSize: 12, color: 'var(--ink3)' }}>포스터는 TMDB 토큰이 있으면 실제 이미지로 바뀌어요.</div>
    </Page>
  );
}

function FilmPage({ f }) {
  const { toast, dark } = useApp();
  const [state, setState] = useState(null);
  const [note, setNote] = useState('');
  return (
    <Page transparent onBack={() => window.__pop()}>
      <Photo src={f.img} h={300} r={0} style={{ background: `oklch(0.38 0.08 ${f.hue})` }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(rgba(0,0,0,0.1), rgba(0,0,0,0.65))' }} />
        <div style={{ position: 'absolute', left: 20, bottom: -40 }}><LetterPoster f={f} w={100} h={146} /></div>
        <div style={{ position: 'absolute', left: 136, right: 20, bottom: 14, color: '#fff' }}>
          <div style={{ fontSize: 12, opacity: 0.75 }}>{f.kind} · {f.y}</div>
          <div style={{ fontFamily: '"Noto Serif KR", serif', fontSize: 23, fontWeight: 700, marginTop: 2 }}>{f.t}</div>
        </div>
      </Photo>
      <div style={{ padding: '14px 20px 0 136px', fontSize: 13, color: 'var(--ink3)' }}>{f.by} 감독</div>
      <div style={{ padding: '30px 20px 60px' }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <Btn small kind={state === 'want' ? 'primary' : 'secondary'} icon="Bookmark" onClick={() => setState('want')} style={{ flex: 1 }}>보고 싶어요</Btn>
          <Btn small kind={state === 'seen' ? 'primary' : 'secondary'} icon="Eye" onClick={() => setState('seen')} style={{ flex: 1 }}>봤어요</Btn>
        </div>
        {[['관계 유형', f.rel], ['왜 이 작품일까', f.why], ['줄거리', f.plot]].filter(x => x[1]).map(([k, v]) => (
          <div key={k} style={{ marginTop: 24 }}>
            <Label>{k}</Label>
            <div style={{ fontSize: k === '관계 유형' ? 18 : 15.5, fontWeight: k === '관계 유형' ? 600 : 400, lineHeight: 1.7, marginTop: 6, fontFamily: k === '관계 유형' ? 'var(--head)' : 'inherit' }}>{v}</div>
          </div>
        ))}
        {f.spots.length > 0 && <>
          <div style={{ marginTop: 26 }}><Label>찾아갈 곳</Label></div>
          <div style={{ marginTop: 10, borderRadius: 'var(--r)', overflow: 'hidden', border: 'var(--card-border)' }}>
            <CMap center={f.spots[0].ll} zoom={13} dark={dark} height={150} interactive={false} markers={f.spots.map((s, i) => ({ ll: s.ll, html: pinNum(i + 1), size: [26, 26], anchor: [13, 13] }))} fitTo={f.spots.length > 1 ? f.spots.map(s => s.ll) : null} />
          </div>
          {f.spots.map((s, i) => <ListRow key={s.n} icon="MapPin" title={`${i + 1}. ${s.n}`} sub={s.s} last={i === f.spots.length - 1} />)}
        </>}
        {state === 'seen' && <div style={{ marginTop: 22 }}>
          <Label>한 줄 감상</Label>
          <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
            <input value={note} onChange={e => setNote(e.target.value)} placeholder="본 뒤에 남기는 한 줄" style={{ flex: 1, height: 46, borderRadius: 'var(--r-sm)', border: 'var(--card-border)', background: 'var(--surface)', padding: '0 14px', fontFamily: 'var(--hand)', fontSize: 'calc(var(--hand-size) * 16px)', color: 'var(--ink)', outline: 'none' }} />
            <Btn small onClick={() => toast('감상을 남겼어요')} style={{ height: 46 }}>남기기</Btn>
          </div>
        </div>}
      </div>
    </Page>
  );
}

// ── 2. 예술가의 발자취 ───────────────────────────────
const FOOTSTEPS = {
  klimt: { n: '구스타프 클림트', life: '1862 – 1918', face: 'img/klimt-portrait.jpg', places: [
    { y: 1862, n: '바움가르텐 출생지', s: '14구 · 기념 명판', ll: [48.2035, 16.2855] },
    { y: 1888, n: '부르크극장', s: '계단 천장화', ll: [48.2104, 16.3612], v: true },
    { y: 1891, n: '미술사 박물관', s: '중앙 계단 벽화', ll: [48.2038, 16.3617], v: true },
    { y: 1902, n: '제체시온', s: '베토벤 프리즈', ll: [48.2003, 16.3657], v: true },
    { y: 1908, n: '벨베데레 상궁', s: '「키스」', ll: [48.1915, 16.3809], v: true },
    { y: 1911, n: '클림트 빌라', s: '마지막 작업실', ll: [48.1797, 16.2989] },
  ] },
  schiele: { n: '에곤 실레', life: '1890 – 1918', face: 'img/schiele.jpg', places: [
    { y: 1906, n: '빈 미술 아카데미', s: '최연소 입학', ll: [48.2008, 16.3656], v: true },
    { y: 1912, n: '카페 무제움', s: '창가 자리', ll: [48.2017, 16.3672], v: true },
    { y: 1917, n: '레오폴트 미술관', s: '최대 소장처', ll: [48.2030, 16.3593] },
  ] },
  wagner: { n: '오토 바그너', life: '1841 – 1918', mono: 'OW', places: [
    { y: 1899, n: '칼스플라츠 역', s: '파빌리온', ll: [48.2006, 16.3700], v: true },
    { y: 1899, n: '마요리카 하우스', s: '꽃무늬 타일 외벽', ll: [48.1965, 16.3593], v: true },
    { y: 1906, n: '우체국 저축은행', s: '알루미늄 리벳', ll: [48.2097, 16.3814] },
  ] },
};
function FootstepsPage() {
  const { dark, toast } = useApp();
  const [who, setWho] = useState('klimt');
  const [visited, setVisited] = useState(() => Object.fromEntries(Object.values(FOOTSTEPS).flatMap(a => a.places.filter(p => p.v).map(p => [p.n, true]))));
  const a = FOOTSTEPS[who];
  const count = a.places.filter(p => visited[p.n]).length;
  return (
    <Page title="예술가의 발자취" onBack={() => window.__pop()} right={<button onClick={() => toast('이미지로 저장했어요')} style={btnReset({ width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center' })}><Icon name="Download" size={20} /></button>}>
      <div style={{ padding: '4px 16px 0' }}><Seg options={Object.entries(FOOTSTEPS).map(([k, v]) => ({ v: k, l: v.n.split(' ').pop() }))} value={who} onChange={setWho} /></div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '20px 20px 0' }}>
        <Avatar src={a.face} mono={a.mono} size={56} ring="var(--bg)" />
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: 'var(--head)', fontWeight: 'var(--headW)', fontSize: 22 }}>{a.n}</div>
          <div style={{ fontSize: 13, color: 'var(--ink3)', marginTop: 2 }}>{a.life}</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontFamily: 'var(--head)', fontSize: 24, fontWeight: 'var(--headW)', color: 'var(--accent)' }}>{count}<span style={{ fontSize: 14, color: 'var(--ink3)' }}> / {a.places.length}</span></div>
          <div style={{ fontSize: 11.5, color: 'var(--ink3)' }}>가 본 곳</div>
        </div>
      </div>
      <div style={{ margin: '16px 16px 0', borderRadius: 'var(--r)', overflow: 'hidden', border: 'var(--card-border)' }}>
        <CMap key={who} center={a.places[0].ll} zoom={13} dark={dark} height={210} interactive={false}
          line={a.places.map(p => p.ll)} fitTo={a.places.map(p => p.ll)}
          markers={a.places.map((p, i) => ({ ll: p.ll, html: `<div class="pin-num" style="${visited[p.n] ? '' : 'background:var(--surface);color:var(--ink2)'}">${i + 1}</div>`, size: [26, 26], anchor: [13, 13] }))} />
      </div>
      <SectionHead title="생애순으로" />
      <div style={{ padding: '0 20px 60px' }}>
        {a.places.map((p, i) => (
          <div key={p.n} style={{ display: 'flex', gap: 14 }}>
            <div style={{ width: 44, flexShrink: 0, textAlign: 'right', paddingTop: 14, fontSize: 13, fontWeight: 600, color: 'var(--ink3)', fontVariantNumeric: 'tabular-nums' }}>{p.y}</div>
            <div style={{ width: 2, background: 'var(--line)', position: 'relative' }}><div style={{ position: 'absolute', left: -5, top: 18, width: 12, height: 12, borderRadius: 6, background: visited[p.n] ? 'var(--accent)' : 'var(--bg)', border: '2px solid var(--accent)' }} /></div>
            <div style={{ flex: 1, padding: '12px 0', borderBottom: i < a.places.length - 1 ? '1px solid var(--line)' : 'none', display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 15.5, fontWeight: 500 }}>{p.n}</div>
                <div style={{ fontSize: 13, color: 'var(--ink3)', marginTop: 2 }}>{p.s}</div>
              </div>
              <button onClick={() => setVisited(v => ({ ...v, [p.n]: !v[p.n] }))} style={btnReset({ width: 32, height: 32, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', background: visited[p.n] ? 'var(--accent)' : 'transparent', color: visited[p.n] ? 'var(--accent-ink)' : 'var(--ink3)', boxShadow: visited[p.n] ? 'none' : 'inset 0 0 0 1.5px var(--line)' })}><Icon name="Check" size={16} stroke={2.5} /></button>
            </div>
          </div>
        ))}
      </div>
    </Page>
  );
}

// ── 3. 예술가들의 교차점 ─────────────────────────────
const REL = {
  meet: { l: '실제 만남', style: 'solid' },
  work: { l: '공동 작업', style: 'double' },
  event: { l: '같은 행사', style: 'dashed' },
  none: { l: '교류 기록 없음', style: 'dotted' },
};
const CROSSINGS = {
  '제체시온': { img: 'img/secession.jpg', from: 1895, to: 1920, people: [
    { n: '클림트', a: 1862, b: 1918 }, { n: '올브리히', a: 1867, b: 1908 }, { n: '모저', a: 1868, b: 1918 }, { n: '말러', a: 1860, b: 1911 }, { n: '실레', a: 1890, b: 1918 }, { n: '바그너', a: 1841, b: 1918 },
  ], links: [
    { y: 1897, who: ['클림트', '올브리히', '모저'], r: 'work', t: '빈 분리파 결성', s: '아카데미를 떠난 젊은 예술가들이 새 전시 단체를 만들었어요. 올브리히가 이 건물을 설계했습니다.' },
    { y: 1902, who: ['클림트', '말러'], r: 'event', t: '베토벤 전시 개막', s: '개막일에 말러가 교향곡 9번 일부를 편곡해 관악기로 지휘했다고 전해져요. 둘이 직접 이야기를 나눴다는 기록은 확실하지 않아요.' },
    { y: 1907, who: ['클림트', '실레'], r: 'meet', t: '카페에서의 첫 만남', s: '열일곱 살 실레가 자기 그림을 들고 클림트를 찾아갔어요. 클림트는 그의 그림을 사 주고 모델을 소개해 주었습니다.' },
    { y: 1908, who: ['바그너', '실레'], r: 'none', t: '같은 도시, 다른 궤도', s: '같은 해 같은 거리를 지났지만, 둘이 교류했다는 기록은 남아 있지 않아요.' },
  ] },
  '카페 무제움': { img: 'img/cafe.jpg', from: 1899, to: 1920, people: [{ n: '실레', a: 1890, b: 1918 }, { n: '코코슈카', a: 1886, b: 1980 }, { n: '로스', a: 1870, b: 1933 }], links: [
    { y: 1899, who: ['로스'], r: 'work', t: '장식 없는 카페', s: '아돌프 로스가 실내를 설계했어요.' },
    { y: 1910, who: ['실레', '코코슈카'], r: 'event', t: '같은 단골 카페', s: '두 화가 모두 이곳을 드나들었지만 함께 있었다는 기록은 없어요.' },
  ] },
};
function CrossingsPage() {
  const [place, setPlace] = useState('제체시온');
  const [sel, setSel] = useState(0);
  const c = CROSSINGS[place];
  const span = c.to - c.from;
  const link = c.links[sel] || c.links[0];
  return (
    <Page title="예술가들의 교차점" onBack={() => window.__pop()}>
      <div style={{ padding: '0 0 0' }}><HScroll gap={8}>{[...Object.keys(CROSSINGS), '빈 국립오페라', '벨베데레', '부르크극장', '미술사 박물관', '카페 첸트랄', '빈 미술 아카데미'].map(p => <Chip key={p} active={p === place} onClick={() => CROSSINGS[p] && (setPlace(p), setSel(0))} style={{ opacity: CROSSINGS[p] ? 1 : 0.45 }}>{p}</Chip>)}</HScroll></div>
      <Photo src={c.img} h={140} r="var(--r)" style={{ margin: '16px 16px 0', width: 'calc(100% - 32px)' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(transparent 30%, rgba(0,0,0,0.6))' }} />
        <div style={{ position: 'absolute', left: 16, bottom: 12, color: '#fff' }}><div style={{ fontSize: 12, opacity: 0.8 }}>{c.from} – {c.to}</div><div style={{ fontFamily: '"Noto Serif KR", serif', fontSize: 22, fontWeight: 600 }}>{place}</div></div>
      </Photo>
      {/* timeline */}
      <div style={{ padding: '20px 16px 0' }}>
        <Card pad="14px 14px 10px">
          <div style={{ position: 'relative' }}>
            {c.links.map((l, i) => <div key={i} onClick={() => setSel(i)} style={{ position: 'absolute', top: 0, bottom: 18, left: `calc(64px + (100% - 64px) * ${(l.y - c.from) / span})`, width: 2, marginLeft: -1, background: i === sel ? 'var(--accent)' : 'var(--line)', cursor: 'pointer', zIndex: 1 }} />)}
            {c.people.map(p => {
              const on = link.who.includes(p.n);
              const a = Math.max(p.a, c.from), b = Math.min(p.b, c.to);
              return <div key={p.n} style={{ display: 'flex', alignItems: 'center', height: 26 }}>
                <div style={{ width: 64, fontSize: 12.5, fontWeight: on ? 700 : 400, color: on ? 'var(--ink)' : 'var(--ink3)' }}>{p.n}</div>
                <div style={{ flex: 1, position: 'relative', height: 8 }}>
                  <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${(a - c.from) / span * 100}%`, width: `${(b - a) / span * 100}%`, borderRadius: 4, background: on ? 'var(--accent)' : 'var(--sunk)', transition: 'background .25s' }} />
                </div>
              </div>;
            })}
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingLeft: 64, marginTop: 6, fontSize: 10.5, color: 'var(--ink3)', fontVariantNumeric: 'tabular-nums' }}>{[c.from, Math.round(c.from + span / 2), c.to].map(y => <span key={y}>{y}</span>)}</div>
          </div>
        </Card>
      </div>
      <div style={{ padding: '10px 16px 0', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {c.links.map((l, i) => {
          const on = i === sel;
          return <Card key={i} pad={14} onClick={() => setSel(i)} style={{ borderColor: on ? 'var(--accent)' : undefined, borderWidth: on ? 1.5 : undefined, borderStyle: on ? 'solid' : undefined }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent)', fontVariantNumeric: 'tabular-nums' }}>{l.y}</span>
              <span style={{ fontSize: 15.5, fontWeight: 600, flex: 1 }}>{l.t}</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11.5, color: 'var(--ink2)' }}><span style={{ width: 18, borderTop: `2.5px ${REL[l.r].style} var(--ink2)` }} />{REL[l.r].l}</span>
            </div>
            <div style={{ fontSize: 13, color: 'var(--ink3)', marginTop: 4 }}>{l.who.join(' · ')}</div>
            {on && <div style={{ fontSize: 14.5, lineHeight: 1.65, marginTop: 8, color: 'var(--ink)' }}>{l.s}</div>}
          </Card>;
        })}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 16px', padding: '18px 20px 60px' }}>
        {Object.values(REL).map(r => <span key={r.l} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--ink3)' }}><span style={{ width: 20, borderTop: `2.5px ${r.style} var(--ink3)` }} />{r.l}</span>)}
      </div>
    </Page>
  );
}

// ── 4. 나만의 여행 사전 ─────────────────────────────
const DICT = [
  { o: 'Zahlen, bitte.', ko: '계산할게요.', lang: '독일어', used: '11.21 · 카페 첸트랄', first: true },
  { o: 'Einen Melange, bitte.', ko: '멜랑주 한 잔 주세요.', lang: '독일어', used: '11.20 · 카페 무제움' },
  { o: 'Grüß Gott!', ko: '안녕하세요 (오스트리아식)', lang: '독일어', used: '11.18 · 잘츠부르크' },
  { o: 'Ist hier noch frei?', ko: '여기 앉아도 될까요?', lang: '독일어' },
  { o: 'Stehplatz', ko: '입석', lang: '독일어', used: '11.21 · 국립오페라', word: true },
  { o: 'Děkuji', ko: '고맙습니다', lang: '체코어', used: '2025 · 프라하' },
  { o: 'Wo hängt „Der Kuss“?', ko: '「키스」는 어디에 있나요?', lang: '독일어', used: '11.21 · 벨베데레' },
];
function DictPage() {
  const [tab, setTab] = useState('learned');
  const list = tab === 'learned' ? DICT.filter(d => d.used) : DICT;
  return (
    <Page title="나만의 여행 사전" onBack={() => window.__pop()}>
      <PageHead title={<>여행에서 <span style={{ color: 'var(--accent)' }}>{DICT.filter(d => d.used).length}마디</span>를 직접 말해 봤어요</>} />
      <div style={{ padding: '18px 16px 0' }}><Seg options={[{ v: 'learned', l: '배운 것들' }, { v: 'all', l: '담아 둔 말 전체' }]} value={tab} onChange={setTab} /></div>
      <div style={{ padding: '14px 16px 60px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {list.map(d => (
          <Card key={d.o} pad={14} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <span style={{ fontSize: 17, fontWeight: 600 }}>{d.o}</span>
                {d.first && <Pill>오늘 처음</Pill>}
              </div>
              <div style={{ fontSize: 13.5, color: 'var(--ink2)', marginTop: 3 }}>{d.ko}</div>
              <div style={{ fontSize: 12, color: 'var(--ink3)', marginTop: 6, display: 'flex', alignItems: 'center', gap: 4 }}>
                <span>{d.lang}</span>{d.used ? <><span>·</span><Icon name="MapPin" size={11} />{d.used}</> : <span>· 아직 안 써 봤어요</span>}
              </div>
            </div>
            <button style={btnReset({ width: 36, height: 36, borderRadius: 18, background: 'var(--sunk)', display: 'flex', alignItems: 'center', justifyContent: 'center' })}><Icon name="Volume2" size={17} /></button>
          </Card>
        ))}
      </div>
    </Page>
  );
}

// ── 5. 여행에 남겨 놓은 질문 ─────────────────────────
const Q_STATES = [{ k: 0, l: '궁금해요', ic: 'CircleHelp' }, { k: 1, l: '알아보는 중', ic: 'Search' }, { k: 2, l: '답을 찾았어요', ic: 'CircleCheck' }];
function QuestionsPage() {
  const { toast } = useApp();
  const [qs, setQs] = useState([
    { q: '제체시온 돔의 월계수 잎은 몇 장일까?', at: '제체시온 · 11.21', s: 0 },
    { q: '빈 사람들은 왜 트램을 ‘빔(Bim)’이라고 부를까?', at: '링슈트라세 · 11.19', s: 1 },
    { q: '「키스」의 금박은 진짜 금일까?', at: '벨베데레 · 11.21', s: 2, a: '진짜 금박이에요. 클림트의 아버지는 금 세공사였어요.' },
    { q: '오페라 입석 줄은 몇 시부터 서야 할까?', at: '국립오페라 · 11.20', s: 1 },
    { q: '잘츠부르크 성은 왜 한 번도 함락되지 않았을까?', at: '호엔잘츠부르크 · 11.18', s: 0 },
  ]);
  const [filter, setFilter] = useState(-1);
  const [draft, setDraft] = useState('');
  const shown = qs.map((q, i) => ({ ...q, i })).filter(q => filter < 0 || q.s === filter);
  return (
    <Page title="여행에 남겨 놓은 질문" onBack={() => window.__pop()}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8, padding: '4px 16px 0' }}>
        {Q_STATES.map(s => {
          const n = qs.filter(q => q.s === s.k).length, on = filter === s.k;
          return <button key={s.k} onClick={() => setFilter(on ? -1 : s.k)} style={btnReset({ padding: '12px 12px', borderRadius: 'var(--r)', background: on ? 'var(--ink)' : 'var(--surface)', color: on ? 'var(--bg)' : 'var(--ink)', border: on ? '1px solid transparent' : 'var(--card-border)' })}>
            <Icon name={s.ic} size={18} />
            <div style={{ fontSize: 22, fontWeight: 700, marginTop: 6, fontFamily: 'var(--head)' }}>{n}</div>
            <div style={{ fontSize: 12, opacity: 0.7 }}>{s.l}</div>
          </button>;
        })}
      </div>
      <div style={{ padding: '14px 16px 0', display: 'flex', gap: 8 }}>
        <input value={draft} onChange={e => setDraft(e.target.value)} placeholder="걷다가 궁금해진 것" style={{ flex: 1, height: 46, borderRadius: 'var(--btn-r)', border: 'var(--card-border)', background: 'var(--surface)', padding: '0 16px', fontSize: 15, color: 'var(--ink)', outline: 'none', fontFamily: 'inherit' }} />
        <Btn small style={{ height: 46, width: 46, padding: 0 }} icon="Plus" onClick={() => { if (draft) { setQs([{ q: draft, at: '제체시온 · 지금', s: 0 }, ...qs]); setDraft(''); toast('질문을 남겼어요'); } }} />
      </div>
      <div style={{ padding: '12px 16px 60px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {shown.map(q => (
          <Card key={q.q} pad={14}>
            <div style={{ fontSize: 15.5, fontWeight: 500, lineHeight: 1.45 }}>{q.q}</div>
            <div style={{ fontSize: 12, color: 'var(--ink3)', marginTop: 4 }}>{q.at}</div>
            {q.a && <div style={{ marginTop: 10, padding: '10px 12px', background: 'var(--accent-soft)', borderRadius: 'var(--r-sm)' }}><Hand style={{ fontSize: 'calc(var(--hand-size) * 15px)' }}>{q.a}</Hand></div>}
            <div style={{ display: 'flex', gap: 4, marginTop: 12 }}>
              {Q_STATES.map(s => <button key={s.k} onClick={() => setQs(a => a.map((x, j) => j === q.i ? { ...x, s: s.k } : x))} style={btnReset({ flex: 1, height: 30, borderRadius: 'var(--btn-r)', fontSize: 12, fontWeight: 600, textAlign: 'center',
                background: q.s === s.k ? 'var(--accent)' : 'var(--sunk)', color: q.s === s.k ? 'var(--accent-ink)' : 'var(--ink3)' })}>{s.l}</button>)}
            </div>
          </Card>
        ))}
      </div>
    </Page>
  );
}

// ── 6. 작은 용기 ─────────────────────────────────────
function CouragePage() {
  const items = [
    { t: '혼자 오페라 입석 줄에 섰다', at: '빈 국립오페라 · 11.21 18:10', img: 'img/ring.jpg' },
    { t: '처음으로 독일어로만 주문했다', at: '카페 첸트랄 · 11.21', quote: 'Zahlen, bitte.' },
    { t: '길을 잃었는데 지도를 덮고 걸었다', at: '노이바우 · 11.20' },
    { t: '모르는 사람에게 사진을 부탁했다', at: '미라벨 정원 · 11.18', img: 'img/salzburg.jpg' },
  ];
  return (
    <Page title="작은 용기" onBack={() => window.__pop()}>
      <PageHead kicker="#작은용기" title="내가 해낸 것들" sub="메모에 #작은용기 를 붙이면 여기에 모여요." />
      <div style={{ padding: '20px 16px 60px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {items.map((it, i) => (
          <Card key={i} pad={0} style={{ overflow: 'hidden', display: 'flex' }}>
            <div style={{ width: 52, flexShrink: 0, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: 16, fontFamily: 'var(--head)', fontSize: 20, fontWeight: 'var(--headW)', color: 'var(--accent)' }}>{String(items.length - i).padStart(2, '0')}</div>
            <div style={{ flex: 1, padding: '14px 14px 14px 0' }}>
              <Hand style={{ fontSize: 'calc(var(--hand-size) * 17px)', color: 'var(--ink)' }}>{it.t}</Hand>
              <div style={{ fontSize: 12, color: 'var(--ink3)', marginTop: 6 }}>{it.at}</div>
              {it.quote && <div style={{ marginTop: 8, fontSize: 14, fontWeight: 600 }}>“{it.quote}”</div>}
            </div>
            {it.img && <Photo src={it.img} w={84} h="auto" r={0} />}
          </Card>
        ))}
      </div>
    </Page>
  );
}

// ── 7. 미래 보관함 ───────────────────────────────────
function FuturePage() {
  const { toast } = useApp();
  const [compose, setCompose] = useState(false);
  const [when, setWhen] = useState('1년 뒤');
  const [txt, setTxt] = useState('');
  const box = [
    { kind: '미래 엽서', to: '1년 뒤의 나에게', open: '2027. 11. 21', left: 355, img: 'img/belvedere.jpg' },
    { kind: '타임캡슐', to: '사진 12장 · 소리 1개', open: '2028. 11. 18', left: 718 },
    { kind: '미래 엽서', to: '서른 살 생일에', open: '2027. 03. 04', left: 93, opened: false },
    { kind: '미래 엽서', to: '프라하의 나에게서', open: '2026. 11. 20', opened: true, img: 'img/prague.jpg', msg: '1년 뒤 너는 또 어딘가를 걷고 있겠지. 그때도 아침 일찍 일어나길.' },
  ];
  return (
    <Page title="미래 보관함" onBack={() => window.__pop()}>
      <PageHead title="열 날까지 아무도 볼 수 없어요" sub="나도 포함해서요. 여는 날, 앱을 열면 알려 드려요." />
      <div style={{ padding: '20px 16px 0', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {box.map((b, i) => b.opened ? (
          <Card key={i} pad={0} style={{ overflow: 'hidden' }}>
            <Photo src={b.img} h={130} r={0} />
            <div style={{ padding: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><Pill>열렸어요 · {b.open}</Pill><span style={{ fontSize: 12, color: 'var(--ink3)' }}>{b.to}</span></div>
              <div style={{ marginTop: 10, lineHeight: 1.4 }}><Hand style={{ fontSize: 'calc(var(--hand-size) * 17px)' }}>{b.msg}</Hand></div>
            </div>
          </Card>
        ) : (
          <Card key={i} pad={16} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 54, height: 54, borderRadius: 'var(--r-sm)', background: b.img ? 'var(--sunk)' : 'var(--accent-soft)', position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)' }}>
              {b.img && <img src={b.img} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(6px)', transform: 'scale(1.3)' }} />}
              <Icon name="Lock" size={20} color={b.img ? '#fff' : 'currentColor'} style={{ position: 'relative' }} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 12, color: 'var(--ink3)' }}>{b.kind}</div>
              <div style={{ fontSize: 15.5, fontWeight: 600, marginTop: 2 }}>{b.to}</div>
              <div style={{ fontSize: 12.5, color: 'var(--ink2)', marginTop: 2 }}>{b.open}에 열려요</div>
            </div>
            <div style={{ textAlign: 'right' }}><div style={{ fontFamily: 'var(--head)', fontSize: 22, fontWeight: 'var(--headW)' }}>{b.left}</div><div style={{ fontSize: 11, color: 'var(--ink3)' }}>일 남음</div></div>
          </Card>
        ))}
      </div>
      <div style={{ padding: '18px 16px 60px', display: 'flex', gap: 8 }}>
        <Btn icon="Mail" style={{ flex: 1 }} onClick={() => setCompose(true)}>미래 엽서 쓰기</Btn>
        <Btn kind="secondary" icon="Package" style={{ flex: 1 }} onClick={() => toast('타임캡슐에 넣을 것을 골라 주세요')}>타임캡슐</Btn>
      </div>
      <Sheet open={compose} onClose={() => setCompose(false)} title="미래 엽서">
        <div style={{ padding: '0 20px' }}>
          <div style={{ background: '#FBF6EA', borderRadius: 4, padding: 16, boxShadow: '0 4px 14px rgba(0,0,0,0.08)', display: 'grid', gridTemplateColumns: '1fr 70px', gap: 12, color: '#2b2620' }}>
            <textarea value={txt} onChange={e => setTxt(e.target.value)} placeholder="미래의 나에게" rows={5} style={{ border: 0, background: 'transparent', resize: 'none', outline: 'none', fontFamily: '"Nanum Pen Script", cursive', fontSize: 21, lineHeight: 1.25, color: '#2b2620', backgroundImage: 'repeating-linear-gradient(transparent 0 25px, rgba(0,0,0,0.1) 25px 26px)' }} />
            <div><div style={{ width: 70, height: 84, border: '2px dashed rgba(0,0,0,0.2)', padding: 3 }}><img src="img/secession.jpg" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></div><div style={{ fontSize: 9, textAlign: 'center', marginTop: 4, color: '#777' }}>WIEN · 21.XI</div></div>
          </div>
          <Label style={{ margin: '18px 0 8px' }}>여는 날</Label>
          <div style={{ display: 'flex', gap: 8 }}>{['1년 뒤', '다음 생일', '다음 여행 첫날', '직접'].map(w => <Chip key={w} active={when === w} onClick={() => setWhen(w)}>{w}</Chip>)}</div>
          <div style={{ marginTop: 20 }}><Btn full icon="Lock" onClick={() => { setCompose(false); toast(`${when}에 열리도록 보관했어요`); }}>봉인하기</Btn></div>
        </div>
      </Sheet>
    </Page>
  );
}

// ── 8. 여행 유물함 ───────────────────────────────────
const RELICS = [
  { k: '티켓', t: '빈 국립오페라 입석', d: '11.21', render: 'opera' },
  { k: '티켓', t: '벨베데레 상궁 입장권', d: '11.21', render: 'belv' },
  { k: '영수증', t: '카페 첸트랄', d: '11.21', render: 'receipt' },
  { k: '교통', t: '레일젯 잘츠부르크 → 빈', d: '11.19', render: 'rail' },
  { k: '엽서', t: '제체시온 기념품점', d: '11.21', render: 'post' },
  { k: '교통', t: '빈 24시간권', d: '11.20', render: 'pass' },
  { k: '기타', t: '모차르트 쿠겔 포장지', d: '11.18', render: 'wrap' },
];
function RelicArt({ r, h = 120 }) {
  const base = { height: h, borderRadius: 3, boxShadow: '0 2px 6px rgba(0,0,0,0.15)', position: 'relative', overflow: 'hidden', fontFamily: '"Noto Serif KR", serif' };
  if (r.render === 'opera') return <div style={{ ...base, background: '#F4E7C8', color: '#5a3a1a', padding: 10 }}><div style={{ fontSize: 8, letterSpacing: '0.15em' }}>WIENER STAATSOPER</div><div style={{ fontSize: 15, fontWeight: 700, marginTop: 6 }}>Don Giovanni</div><div style={{ fontSize: 9, marginTop: 4 }}>Stehplatz · Parterre</div><div style={{ position: 'absolute', bottom: 8, left: 10, fontSize: 9 }}>€ 15,00</div></div>;
  if (r.render === 'belv') return <div style={{ ...base, background: '#1d1d1b', color: '#d9b45a', padding: 10 }}><div style={{ fontSize: 9, letterSpacing: '0.2em' }}>BELVEDERE</div><div style={{ fontSize: 22, fontWeight: 700, marginTop: 10, letterSpacing: '-0.02em' }}>Oberes</div><div style={{ position: 'absolute', bottom: 8, left: 10, right: 10, height: 14, background: 'repeating-linear-gradient(90deg,#d9b45a 0 2px,transparent 2px 4px,#d9b45a 4px 5px,transparent 5px 8px)' }} /></div>;
  if (r.render === 'receipt') return <div style={{ ...base, background: '#FAFAF5', color: '#333', padding: '10px 12px', fontFamily: 'ui-monospace, monospace', fontSize: 8.5, lineHeight: 1.55 }}><div style={{ textAlign: 'center', fontWeight: 700 }}>CAFÉ CENTRAL</div><div>Melange ........ 5,90</div><div>Apfelstrudel ... 7,20</div><div style={{ borderTop: '1px dashed #999', marginTop: 4, paddingTop: 2 }}>SUMME ......... 13,10</div></div>;
  if (r.render === 'rail') return <div style={{ ...base, background: '#fff', color: '#c00', padding: 10, borderTop: '8px solid #c8102e' }}><div style={{ fontSize: 9, color: '#333' }}>ÖBB Railjet</div><div style={{ fontSize: 13, fontWeight: 700, marginTop: 6, color: '#222' }}>Salzburg Hbf<br />→ Wien Hbf</div><div style={{ position: 'absolute', bottom: 8, left: 10, fontSize: 9, color: '#555' }}>19.11 · 10:08</div></div>;
  if (r.render === 'post') return <div style={{ ...base, padding: 5, background: '#fff' }}><img src="img/secession-detail.jpg" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></div>;
  if (r.render === 'pass') return <div style={{ ...base, background: '#E3002B', color: '#fff', padding: 10 }}><div style={{ fontSize: 9, fontWeight: 700 }}>WIENER LINIEN</div><div style={{ fontSize: 26, fontWeight: 800, marginTop: 8, fontFamily: 'Pretendard Variable' }}>24h</div><div style={{ position: 'absolute', bottom: 8, left: 10, fontSize: 9 }}>20.11 09:12</div></div>;
  return <div style={{ ...base, background: 'radial-gradient(circle at 50% 45%, #d4a843 0 22%, #b8202f 23%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><div style={{ color: '#fff', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', marginTop: 60 }}>MOZART</div></div>;
}
function RelicsPage() {
  const { push } = useApp();
  const [k, setK] = useState('전체');
  const kinds = ['전체', '티켓', '영수증', '교통', '엽서', '기타'];
  const list = RELICS.filter(r => k === '전체' || r.k === k);
  return (
    <Page title="여행 유물함" onBack={() => window.__pop()} right={<button onClick={() => push(<RelicScanPage />)} style={btnReset({ width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)' })}><Icon name="ScanLine" size={22} /></button>}>
      <PageHead title="종이로 남은 것들" sub="사진과는 따로 보관해요. 티켓, 영수증, 엽서를 스캔해 두세요." />
      <div style={{ marginTop: 16 }}><HScroll gap={8}>{kinds.map(x => <Chip key={x} active={x === k} onClick={() => setK(x)}>{x}</Chip>)}</HScroll></div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px 12px', padding: '18px 16px 0' }}>
        {list.map((r, i) => (
          <div key={r.t} style={{ transform: `rotate(${[-1.5, 1, 0.5, -1, 1.5, -0.5, 1][i % 7]}deg)` }}>
            <RelicArt r={r} />
            <div style={{ fontSize: 13, fontWeight: 500, marginTop: 8 }}>{r.t}</div>
            <div style={{ fontSize: 11.5, color: 'var(--ink3)' }}>{r.k} · {r.d}</div>
          </div>
        ))}
      </div>
      <div style={{ padding: '24px 16px 60px' }}><Btn full icon="ScanLine" onClick={() => push(<RelicScanPage />)}>새 유물 스캔</Btn></div>
    </Page>
  );
}
function RelicScanPage() {
  const { toast } = useApp();
  const [c, setC] = useState(130), [b, setB] = useState(108);
  const [kind, setKind] = useState('티켓');
  return (
    <Page title="유물 스캔" onBack={() => window.__pop()}>
      <div style={{ margin: '4px 16px 0', height: 300, borderRadius: 'var(--r)', background: '#4a4540', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(45deg, rgba(255,255,255,0.03) 0 8px, transparent 8px 16px)' }} />
        <div style={{ width: 190, transform: 'rotate(-4deg)', filter: `contrast(${c}%) brightness(${b}%)` }}><RelicArt r={RELICS[0]} h={150} /></div>
        {[[24, 30], [null, 30], [24, null], [null, null]].map((p, i) => <div key={i} style={{ position: 'absolute', width: 22, height: 22, borderColor: '#fff', borderStyle: 'solid', borderWidth: 0, ...(i % 2 ? { right: 50, borderRightWidth: 3 } : { left: 50, borderLeftWidth: 3 }), ...(i < 2 ? { top: 54, borderTopWidth: 3 } : { bottom: 54, borderBottomWidth: 3 }) }} />)}
      </div>
      <div style={{ padding: '20px 20px 0' }}>
        {[['대비', c, setC, 80, 200], ['밝기', b, setB, 70, 150]].map(([l, v, set, mn, mx]) => (
          <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <span style={{ width: 32, fontSize: 13, color: 'var(--ink2)' }}>{l}</span>
            <input type="range" min={mn} max={mx} value={v} onChange={e => set(+e.target.value)} style={{ flex: 1, accentColor: 'var(--accent)' }} />
            <span style={{ width: 34, fontSize: 12, color: 'var(--ink3)', textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{v}</span>
          </div>
        ))}
        <Label style={{ margin: '10px 0 8px' }}>종류</Label>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{['티켓', '영수증', '교통', '엽서', '기타'].map(x => <Chip key={x} active={x === kind} onClick={() => setKind(x)}>{x}</Chip>)}</div>
        <div style={{ fontSize: 12, color: 'var(--ink3)', marginTop: 12 }}>종이 자동 오려내기는 아직 지원하지 않아요.</div>
      </div>
      <div style={{ padding: '22px 16px 60px', display: 'flex', gap: 8 }}>
        <Btn kind="secondary" icon="RotateCcw" onClick={() => { setC(100); setB(100); }} style={{ flex: 1 }}>원본</Btn>
        <Btn icon="Check" style={{ flex: 1.6 }} onClick={() => { toast('유물함에 넣었어요'); window.__pop(); }}>유물함에 넣기</Btn>
      </div>
    </Page>
  );
}

Object.assign(window, { PageHead, Pill, Empty, ProloguePage, FilmPage, FootstepsPage, CrossingsPage, DictPage, QuestionsPage, CouragePage, FuturePage, RelicsPage, RelicScanPage, LetterPoster });
