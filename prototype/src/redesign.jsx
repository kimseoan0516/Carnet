// Carnet — 리디자인: 여행 히어로 · 사운드트랙 · 여행 한 권 · 감상기록 + 추가 팝업
const R_SALMON = '#A8574A';

function styleOf() {
  const a = useApp();
  return (a && a.appearance && a.appearance.style) || 'classic';
}
// 스타일별 오너먼트 라벨 (클래식 ◆·금선 / 갤러리 대문자 자간 / 노트북 세리프 / 모던 굵은 산세리프)
function OrnLabel({ children, center, style }) {
  const st = styleOf();
  const tick = k => <span key={k} style={{ width: 14, height: 3, borderTop: '1px solid var(--gilt)', borderBottom: '1px solid var(--gilt)', opacity: 0.75, flexShrink: 0 }} />;
  if (st === 'classic') return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, ...style, justifyContent: center ? 'center' : undefined }}>
      {tick('l')}
      <span style={{ fontSize: 11.5, fontWeight: 600, letterSpacing: '0.2em', color: 'var(--gilt)' }}>{children}</span>
      {tick('r')}
    </div>
  );
  if (st === 'gallery') return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, ...style, justifyContent: center ? 'center' : undefined }}>
      <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.24em', textTransform: 'uppercase', color: 'var(--ink2)' }}>{children}</span>
      <div style={{ flex: 1, height: 1, background: 'var(--line)' }} />
    </div>
  );
  return (
    <div style={{ ...style, textAlign: center ? 'center' : 'left' }}>
      <span style={{ fontSize: st === 'modern' ? 12.5 : 12, fontWeight: 700, letterSpacing: st === 'modern' ? '-0.01em' : '0.06em', color: 'var(--ink2)' }}>{children}</span>
    </div>
  );
}
function hair(extra) { return { height: 1, background: 'var(--line)', ...extra }; }

// ═══════════ 1. 여행 탭 히어로 (머문 도시 · 기간) ═══════════
const R_CITY = { '잘츠부르크': [47.8095, 13.0550], '빈': [48.2082, 16.3738], '인스부르크': [47.2692, 11.4041], '파리': [48.8566, 2.3522], '프라하': [50.0755, 14.4378], '부다페스트': [47.4979, 19.0402] };

function TripHero() {
  const { trip, dark } = useApp();
  const st = styleOf();
  const serif = '"Cormorant Garamond", serif';
  const stats = [['4', '일'], ['2', '도시'], ['23', '머문 곳'], ['148', '사진'], ['51.7', 'km 걸음'], ['9', '이야기']];
  const r = st === 'modern' ? 18 : st === 'notebook' ? 14 : 3;
  // 도시 핀 — 티켓 태그 느낌
  const pin = (city, days, n) => `<div style="transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center">
    <div style="display:flex;align-items:stretch;border-radius:${st === 'modern' ? 10 : st === 'notebook' ? 8 : 2}px;overflow:hidden;box-shadow:0 3px 10px rgba(0,0,0,.22);background:var(--surface)">
      <div style="background:var(--accent);color:var(--accent-ink);padding:4px 7px;font:600 10.5px/1 var(--body);display:flex;align-items:center">${n}·${days}일</div>
      <div style="color:var(--ink);padding:4px 9px;font:700 12px/1 var(--body);letter-spacing:.04em">${city}</div>
    </div>
    <div style="width:7px;height:7px;background:var(--surface);transform:rotate(45deg);margin-top:-4px"></div>
  </div>`;
  const cities = Object.keys(R_CITY).filter(c => trip.sub.includes(c.slice(0, 2)) || trip.sub.includes(c));
  const pts = (cities.length ? cities : ['잘츠부르크', '빈']).map(c => R_CITY[c]);
  return (
    <div>
      {/* 표지 + 대장 */}
      <div style={{ padding: '22px 20px 0', display: 'flex', gap: 18 }}>
        <div style={{ transform: st === 'modern' ? 'none' : 'rotate(-2deg)' }}><BookCover title={trip.title} sub={trip.sub} cover={trip.cover} photo={trip.photo} w={116} h={156} /></div>
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', paddingBottom: 4 }}>
          <div>
            <OrnLabel>PERIOD · 여행 기간</OrnLabel>
            <div style={{ fontFamily: serif, fontStyle: 'italic', fontSize: 19, color: 'var(--ink)', marginTop: 8, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>11.18 — 11.21</div>
            <div style={{ fontSize: 12.5, color: 'var(--ink3)', marginTop: 3, fontVariantNumeric: 'tabular-nums' }}>3박 4일 · {trip.sub}</div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', rowGap: 12, columnGap: 6 }}>
            {stats.map(([v, l], i) => (
              <div key={l}>
                <div style={{ fontFamily: 'var(--head)', fontWeight: 'var(--headW)', fontSize: 20, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>{v}</div>
                <div style={{ fontSize: 10.5, color: 'var(--ink3)', marginTop: 4, letterSpacing: st === 'gallery' ? '0.1em' : '0', textTransform: st === 'gallery' ? 'uppercase' : 'none' }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 머문 도시 지도 카드 */}
      <div style={{ margin: '20px 16px 0', background: 'var(--surface)', border: 'var(--card-border)', boxShadow: 'var(--card-shadow)', borderRadius: 'var(--r)', overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 14px', borderBottom: '1px solid var(--line)' }}>
          <span style={{ fontSize: 13.5, fontWeight: 700, fontFamily: 'var(--head)' }}>머문 도시</span>
          <span style={{ fontSize: 12, color: 'var(--ink3)' }}>{cities.join(' · ')}</span>
          <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 5, fontSize: 11.5, fontWeight: 600, color: 'var(--accent)' }}><Icon name="TrainFront" size={13} />레일젯 2h 22m</span>
        </div>
        <div style={{ position: 'relative' }}>
          <CityAtlas cities={cities} />
          {st === 'classic' && <div style={{ position: 'absolute', inset: 6, border: '1px solid rgba(232,205,140,.55)', pointerEvents: 'none', zIndex: 500 }} />}
          <div style={{ position: 'absolute', left: 10, bottom: 10, zIndex: 500, fontSize: 11, color: 'var(--ink2)', background: 'color-mix(in srgb, var(--surface) 88%, transparent)', backdropFilter: 'blur(6px)', borderRadius: 'var(--btn-r)', padding: '4px 9px', border: '1px solid var(--line)' }}>점선 = 이동 경로</div>
        </div>
      </div>
    </div>
  );
}


// ═══ 7. 머문 도시 — 종이 아틀라스 (네트워크 타일 없는 자체 지화) ═══
function CityAtlas({ cities }) {
  const list = (cities && cities.length >= 2) ? cities : ['잘츠부르크', '빈'];
  const d = 'M 16 34 C 32 52, 44 22, 50 30 S 70 62, 84 58';
  const Node = ({ x, y, n, name, days }) => (
    <div style={{ position: 'absolute', left: x + '%', top: y + '%', transform: 'translate(-50%, -50%)', display: 'flex', alignItems: 'center', zIndex: 5 }}>
      <div style={{ width: 24, height: 24, borderRadius: 12, background: 'var(--accent)', color: 'var(--accent-ink)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, fontFamily: '"Cormorant Garamond", serif', boxShadow: '0 0 0 2px var(--surface), 0 0 0 3.5px color-mix(in srgb, var(--gilt) 50%, transparent), 0 3px 8px rgba(0,0,0,0.18)', flexShrink: 0 }}>{n}</div>
      <div style={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 'var(--btn-r)', padding: '4px 9px', fontSize: 12, fontWeight: 700, boxShadow: '0 2px 6px rgba(0,0,0,0.12)', whiteSpace: 'nowrap' }}>
        {name} <span style={{ color: 'var(--ink3)', fontWeight: 500, fontVariantNumeric: 'tabular-nums' }}>{days}일</span>
      </div>
    </div>
  );
  return (
    <div style={{ position: 'relative', height: 168, overflow: 'hidden',
      background: 'color-mix(in srgb, var(--sunk) 78%, var(--surface))',
      backgroundImage: 'repeating-linear-gradient(0deg, var(--line) 0 1px, transparent 1px 44px), repeating-linear-gradient(90deg, var(--line) 0 1px, transparent 1px 44px)' }}>
      <div style={{ position: 'absolute', right: 10, top: 8, fontFamily: '"Cormorant Garamond", serif', fontStyle: 'italic', fontSize: 10.5, letterSpacing: '0.18em', color: 'var(--gilt)' }}>CARNET ATLAS</div>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <path d={d} fill="none" stroke="var(--accent)" strokeWidth="5" opacity="0.10" strokeLinecap="round" />
        <path d={d} fill="none" stroke="var(--accent)" strokeWidth="1.1" strokeDasharray="1.8 2.4" strokeLinecap="round" opacity="0.9" />
      </svg>
      <span style={{ position: 'absolute', left: '50%', top: '28%', width: 6, height: 6, background: 'var(--gilt)', transform: 'translate(-50%, -50%) rotate(45deg)', zIndex: 4 }} />
      <span style={{ position: 'absolute', left: '50%', top: '22%', transform: 'translateX(-50%)', fontSize: 10, color: 'var(--ink3)', whiteSpace: 'nowrap' }}>리ンツ 경유</span>
      <Node x={16} y={34} n={1} name={list[0]} days={2} />
      <Node x={84} y={58} n={2} name={list[1]} days={2} />
      <div style={{ position: 'absolute', left: 10, bottom: 10, fontSize: 11, color: 'var(--ink2)', background: 'color-mix(in srgb, var(--surface) 88%, transparent)', backdropFilter: 'blur(6px)', borderRadius: 'var(--btn-r)', padding: '4px 9px', border: '1px solid var(--line)', zIndex: 5 }}>점선 = 이동 경로</div>
    </div>
  );
}

// ═══════════ 2. 여행 사운드트랙 ═══════════
function EqBars() {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 16 }}>
      {[0, 1, 2].map(i => <div key={i} style={{ width: 3, height: '100%', background: 'var(--accent)', borderRadius: 1, transformOrigin: 'bottom', animation: `eq .9s ${i * 0.18}s infinite ease-in-out` }} />)}
    </div>
  );
}
const R_TRACKS = [
  { d: 18, t: 'Eine kleine Nachtmusik', a: '모차르트', at: '게트라이데가세 거리 연주', img: 'img/salzburg.jpg' },
  { d: 19, t: 'An der schönen blauen Donau', a: '요한 슈트라우스 2세', at: '레일젯 안에서', img: 'img/ring.jpg' },
  { d: 20, t: 'Symphonie No. 5 — Adagietto', a: '구스타프 말러', at: '벨베데레 정원 산책', img: 'img/belvedere.jpg' },
  { d: 21, t: 'Là ci darem la mano', a: '모차르트 · 「돈 조반니」', at: '빈 국립오페라', img: 'img/ring.jpg' },
];
function SoundtrackPage() {
  const [play, setPlay] = useState(0);
  const { trip } = useApp();
  const st = styleOf();
  const serif = '"Cormorant Garamond", serif';
  const sleeve = st === 'modern' ? 16 : st === 'notebook' ? 14 : 4;
  return (
    <Page title="여행 사운드트랙" onBack={() => window.__pop()}>
      {/* 슬리브 + 레코드 */}
      <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 16 }}>
        <div style={{ position: 'relative', width: 264, height: 226 }}>
          <div style={{ position: 'absolute', right: 0, top: 18, width: 192, height: 192, borderRadius: '50%',
            background: 'radial-gradient(circle, var(--cover) 0 17%, #141210 18% 19%, #1d1b18 20% 100%)',
            animation: 'spin 6s linear infinite', boxShadow: '0 14px 34px rgba(0,0,0,0.35)' }}>
            {[26, 34, 42, 50, 58, 66].map(p => <div key={p} style={{ position: 'absolute', inset: `${p}%`, borderRadius: '50%', border: '1px solid rgba(255,255,255,0.06)' }} />)}
            <div style={{ position: 'absolute', inset: '34%', borderRadius: '50%', background: 'var(--cover)', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.25)' }}>
              <div style={{ position: 'absolute', left: 0, right: 0, top: '46%', textAlign: 'center', color: 'rgba(255,255,255,0.9)', fontSize: 8, letterSpacing: '0.18em' }}>CARNET</div>
            </div>
          </div>
          <div style={{ position: 'absolute', left: 0, top: 0, width: 196, height: 196, borderRadius: sleeve, overflow: 'hidden',
            boxShadow: '0 16px 36px -10px rgba(0,0,0,0.45), 0 0 0 1px var(--line)' }}>
            <img src="img/belvedere.jpg" alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'sepia(.2) saturate(.9) contrast(1.05)' }} />
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(rgba(20,14,8,0.05) 30%, rgba(20,14,8,0.72))' }} />
            {st === 'classic' && <div style={{ position: 'absolute', inset: 8, border: '1px solid rgba(240,222,178,.6)', outline: '1px solid rgba(240,222,178,.3)', outlineOffset: 2 }} />}
            <div style={{ position: 'absolute', left: 16, right: 14, top: 14, display: 'flex', justifyContent: 'space-between', color: 'rgba(255,248,232,0.85)', fontFamily: serif, fontSize: 10, letterSpacing: '0.22em' }}>
              <span>CARNET RECORDS</span><span>{trip.dates.slice(0, 4)}</span>
            </div>
            <div style={{ position: 'absolute', left: 16, right: 14, bottom: 14, color: '#FFF6E6' }}>
              <div style={{ fontFamily: 'var(--head)', fontWeight: 'var(--headW)', fontSize: 21, lineHeight: 1.25 }}>{trip.title}</div>
              <div style={{ fontFamily: serif, fontStyle: 'italic', fontSize: 12, opacity: 0.85, marginTop: 4 }}>Side A · 하루 한 곡, 4일</div>
            </div>
          </div>
        </div>
      </div>

      {/* 트랙리스트 */}
      <div style={{ padding: '24px 16px 0' }}>
        <OrnLabel style={{ padding: '0 4px', marginBottom: 10 }}>TRACKLIST · 하루 한 곡</OrnLabel>
        <Card pad="0 16px">
          {R_TRACKS.map((t, i) => {
            const on = play === i;
            return (
              <button key={i} onClick={() => setPlay(i)} style={btnReset({ display: 'flex', alignItems: 'center', gap: 12, width: '100%', padding: '12px 0', borderBottom: i < R_TRACKS.length - 1 ? '1px solid var(--line)' : 'none', textAlign: 'left' })}>
                <div style={{ width: 24, textAlign: 'center', fontFamily: serif, fontStyle: 'italic', fontSize: 15, color: on ? 'var(--accent)' : 'var(--ink3)', fontVariantNumeric: 'tabular-nums' }}>{on ? <EqBars /> : i + 1}</div>
                <div style={{ width: 40, height: 40, borderRadius: 'var(--r-sm)', overflow: 'hidden', flexShrink: 0, boxShadow: '0 0 0 1px var(--line)' }}>
                  <img src={t.img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                    <span style={{ fontSize: 11, color: 'var(--gilt)', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{t.d}일</span>
                    <span style={{ flex: 1, minWidth: 0, fontSize: 15, fontWeight: 600, color: on ? 'var(--accent)' : 'var(--ink)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.t}</span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--ink3)', marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.a} · {t.at}</div>
                </div>
                <Icon name={on ? 'Pause' : 'Play'} size={16} color={on ? 'var(--accent)' : 'var(--ink3)'} fill={on ? 'currentColor' : 'none'} />
              </button>
            );
          })}
        </Card>
      </div>
      <div style={{ padding: '18px 16px 60px', display: 'flex', gap: 8 }}>
        <Btn kind="ink" icon="Music" style={{ flex: 1 }} onClick={() => {}}>Apple Music에서 듣기</Btn>
        <Btn kind="secondary" icon="Disc3" style={{ flex: 1 }} onClick={() => {}}>Spotify</Btn>
      </div>
    </Page>
  );
}

// ═══════════ 3. 여행 한 권 (책 프리뷰) ═══════════
function BookPage({ children, bg = '#FBF6EA', pad = 22, style }) {
  return <div style={{ height: '100%', background: bg, padding: pad, boxSizing: 'border-box', position: 'relative', color: '#2A2318', fontFamily: '"Noto Serif KR", serif', ...style }}>{children}</div>;
}
function BookPrintPage() {
  const { trip, toast } = useApp();
  const [pg, setPg] = useState(0);
  const cov = COVERS[trip.cover].c;
  const serif = '"Cormorant Garamond", serif';
  const pages = [
    // 표지
    <BookPage bg={cov} pad={0}>
      <div style={{ position: 'absolute', inset: 12, border: '1px solid rgba(240,222,178,.65)', outline: '1px solid rgba(240,222,178,.3)', outlineOffset: 3 }} />
      <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '30px 24px 24px', color: '#FFF3DC' }}>
        <div style={{ fontFamily: serif, fontSize: 9.5, letterSpacing: '0.42em', textIndent: '0.42em', opacity: 0.8 }}>EST. MMXXVI</div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
          <div style={{ width: 118, height: 118, overflow: 'hidden', boxShadow: '0 4px 14px rgba(0,0,0,0.3)' }}>
            <img src={trip.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'sepia(.15) saturate(.92)' }} />
          </div>
          <div style={{ fontFamily: '"Noto Serif KR", serif', fontWeight: 700, fontSize: 25, lineHeight: 1.3, marginTop: 18 }}>{trip.title}</div>
          <div style={{ fontFamily: serif, fontStyle: 'italic', fontSize: 13, opacity: 0.8, marginTop: 6 }}>a travelling notebook</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontFamily: serif, fontSize: 10, letterSpacing: '0.2em', opacity: 0.85 }}>
          <span style={{ width: 14, height: 1, background: 'rgba(240,222,178,.6)' }} />◆<span style={{ width: 14, height: 1, background: 'rgba(240,222,178,.6)' }} />
        </div>
        <div style={{ fontFamily: serif, fontSize: 12, marginTop: 8, fontVariantNumeric: 'tabular-nums' }}>{trip.dates}</div>
      </div>
    </BookPage>,
    // 표제지
    <BookPage>
      <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
        <div style={{ fontFamily: serif, fontSize: 13, letterSpacing: '0.34em', textIndent: '0.34em', color: '#8A6D2F' }}>CARNET</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, margin: '14px 0' }}>
          <div style={{ width: 26, height: 3, borderTop: '1px solid #C9B98E', borderBottom: '1px solid #C9B98E' }} />◆<div style={{ width: 26, height: 3, borderTop: '1px solid #C9B98E', borderBottom: '1px solid #C9B98E' }} />
        </div>
        <div style={{ fontSize: 22, fontWeight: 700, lineHeight: 1.4 }}>{trip.title}</div>
        <div style={{ fontSize: 12.5, color: '#6B5F4C', marginTop: 10, fontVariantNumeric: 'tabular-nums' }}>{trip.dates}</div>
        <div style={{ fontSize: 12, color: '#6B5F4C', marginTop: 3 }}>{trip.days}일 · {trip.sub}</div>
        <div style={{ marginTop: 'auto', fontFamily: serif, fontStyle: 'italic', fontSize: 11, color: '#8A7A5E' }}>printed in vienna · 38 pages</div>
      </div>
    </BookPage>,
    // 하루 페이지
    <BookPage>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderBottom: '1px solid #D8CBAA', paddingBottom: 8 }}>
        <span style={{ fontFamily: serif, fontSize: 12, letterSpacing: '0.16em', color: '#8A6D2F' }}>4일째 · 11월 21일 토</span>
        <span style={{ fontFamily: serif, fontStyle: 'italic', fontSize: 11, color: '#8A7A5E' }}>wien</span>
      </div>
      <div style={{ fontSize: 19, fontWeight: 700, marginTop: 14 }}>빈, 금빛 하루</div>
      <div style={{ marginTop: 12, padding: 5, background: '#fff', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', border: '1px solid #E4D8BC' }}>
        <img src="img/kiss.jpg" alt="" style={{ width: '100%', height: 152, objectFit: 'cover', objectPosition: 'center 30%', display: 'block' }} />
      </div>
      <div style={{ fontFamily: '"Nanum Pen Script", cursive', fontSize: 18, lineHeight: 1.35, marginTop: 12 }}>키스 앞에서 22분. 금박이 생각보다 거칠었고, 손으로 그린 흔적이 그대로 보였다.</div>
      <div style={{ position: 'absolute', bottom: 18, left: 22, right: 22, textAlign: 'center', fontFamily: serif, fontSize: 10, color: '#9A8C6E' }}>— 21 —</div>
    </BookPage>,
    // 사진 모자이크
    <BookPage>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderBottom: '1px solid #D8CBAA', paddingBottom: 8 }}>
        <span style={{ fontFamily: serif, fontSize: 12, letterSpacing: '0.16em', color: '#8A6D2F' }}>사진들 · 4일째</span>
        <span style={{ fontFamily: serif, fontStyle: 'italic', fontSize: 11, color: '#8A7A5E' }}>wien</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 12, height: 218 }}>
        {['img/cafe.jpg', 'img/secession.jpg', 'img/naschmarkt.jpg', 'img/ring.jpg'].map((s, i) => (
          <div key={s} style={{ position: 'relative', background: '#fff', padding: 4, boxShadow: '0 1px 5px rgba(0,0,0,0.08)', border: '1px solid #E4D8BC' }}>
            <img src={s} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
          </div>
        ))}
      </div>
      <div style={{ fontFamily: serif, fontStyle: 'italic', fontSize: 11, color: '#8A7A5E', marginTop: 10, textAlign: 'center' }}>fig. 12 — 15 · naschmarkt, café central</div>
      <div style={{ position: 'absolute', bottom: 18, left: 22, right: 22, textAlign: 'center', fontFamily: serif, fontSize: 10, color: '#9A8C6E' }}>— 22 —</div>
    </BookPage>,
  ];
  const titles = ['표지', '표제지', '4일째', '사진들'];
  return (
    <Page title="여행 한 권" onBack={() => window.__pop()}>
      <OrnLabel center style={{ marginTop: 18 }}>{titles[pg]}</OrnLabel>
      <div style={{ display: 'flex', justifyContent: 'center', padding: '12px 0 0' }}>
        <div style={{ position: 'relative' }}>
          <div style={{ width: 238, height: 336, boxShadow: '0 24px 48px -14px rgba(0,0,0,0.4), 0 0 0 1px var(--line)', borderRadius: '2px 6px 6px 2px', overflow: 'hidden' }}>{pages[pg]}</div>
          <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 10, background: 'linear-gradient(90deg, rgba(0,0,0,0.28), rgba(0,0,0,0.06) 60%, transparent)', pointerEvents: 'none' }} />
        </div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, marginTop: 16 }}>
        <button onClick={() => setPg(Math.max(0, pg - 1))} disabled={pg === 0} style={btnReset({ width: 36, height: 36, borderRadius: 18, background: 'var(--sunk)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: pg === 0 ? 0.35 : 1 })}><Icon name="ChevronLeft" size={18} /></button>
        <span style={{ fontSize: 13, color: 'var(--ink2)', fontVariantNumeric: 'tabular-nums' }}>{pg + 1} / 38쪽</span>
        <button onClick={() => setPg(Math.min(pages.length - 1, pg + 1))} disabled={pg === pages.length - 1} style={btnReset({ width: 36, height: 36, borderRadius: 18, background: 'var(--sunk)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: pg === pages.length - 1 ? 0.35 : 1 })}><Icon name="ChevronRight" size={18} /></button>
      </div>
      <div style={{ padding: '20px 16px 0' }}>
        <Card pad="0 16px">
          {[['판형', 'A5 세로'], ['포함', '하루 페이지 · 회고 · 스크랩북'], ['사진 품질', '인쇄용 (높음)']].map(([k, v], i, a) => (
            <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 0', borderBottom: i < a.length - 1 ? '1px solid var(--line)' : 'none', fontSize: 15 }}><span style={{ color: 'var(--ink2)' }}>{k}</span><span style={{ fontWeight: 500 }}>{v}</span></div>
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

// ═══════════ 4. 감상 기록 (작품 · 공연) ═══════════
const R_WORKS = [
  { t: '키스', a: '구스타프 클림트 · 1908', at: '벨베데레 상궁', img: 'img/kiss.jpg', min: 22, day: '21일', note: '금박이 생각보다 거칠었다.' },
  { t: '베토벤 프리즈', a: '구스타프 클림트 · 1902', at: '제체시온', img: 'img/secession-detail.jpg', min: 15, day: '20일' },
];
const R_SHOWS = [
  { t: '돈 조반니', a: '모차르트', at: '빈 국립오페라', img: 'img/ring.jpg', d: '11.21 · 19:00', seat: '입석 · 파르테르', cond: '필리프 조던', best: '2막 묘지 장면', note: '세 시간 서 있었는데 다리가 아픈 줄 몰랐다.' },
];
const R_SEARCH = ['유디트 I', '해바라기', '아델레 블로흐-바우어의 초상 I', '죽음과 삶'];
const R_SHOW_SEARCH = ['돈 조반니', '마술피리', '카르멘', '라 보엠'];

function RAddRow({ t, sub, thumb, onClick, last }) {
  return (
    <button onClick={onClick} style={btnReset({ display: 'flex', alignItems: 'center', gap: 12, width: '100%', padding: '11px 0', borderBottom: last ? 'none' : '1px solid var(--line)', textAlign: 'left' })}>
      {thumb || <div style={{ width: 42, height: 42, borderRadius: 'var(--r-sm)', background: 'var(--sunk)', flexShrink: 0 }} />}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 15, fontWeight: 600 }}>{t}</div>
        <div style={{ fontSize: 12.5, color: 'var(--ink3)', marginTop: 2 }}>{sub}</div>
      </div>
      <div style={{ width: 26, height: 26, borderRadius: 13, background: 'var(--accent-soft)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="Plus" size={14} /></div>
    </button>
  );
}
function RMemo({ v, set, ph }) {
  return (
    <div style={{ background: 'var(--sunk)', borderRadius: 'var(--r-sm)', padding: '10px 12px' }}>
      <textarea value={v} onChange={e => set(e.target.value)} placeholder={ph} rows={2}
        style={{ width: '100%', border: 0, background: 'transparent', resize: 'none', outline: 'none', fontFamily: 'var(--hand)', fontSize: 'calc(var(--hand-size) * 16px)', color: 'var(--ink)', lineHeight: 1.4 }} />
    </div>
  );
}
function AddWorkSheet({ open, onClose }) {
  const { toast } = useApp();
  const [q, setQ] = useState('');
  const [pick, setPick] = useState(null);
  const [day, setDay] = useState('21일');
  const [min, setMin] = useState('15분');
  const [note, setNote] = useState('');
  useEffect(() => { if (open) { setQ(''); setPick(null); setNote(''); } }, [open]);
  const list = R_SEARCH.filter(x => !q || x.includes(q));
  return (
    <Sheet open={open} onClose={onClose} title="작품 담기" height={640}>
      <div style={{ padding: '0 20px' }}>
        <div style={{ height: 46, borderRadius: 'var(--btn-r)', background: 'var(--sunk)', display: 'flex', alignItems: 'center', gap: 8, padding: '0 14px' }}>
          <Icon name="Search" size={17} color="var(--ink3)" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="작품 · 전시 검색" style={{ flex: 1, border: 0, background: 'transparent', outline: 'none', fontSize: 15, color: 'var(--ink)', fontFamily: 'inherit' }} />
        </div>
        {q && <Card pad="0 14px" style={{ marginTop: 8 }}>{list.map((s, i) => <RAddRow key={s} t={s} sub="클림트 · 벨베데레" last={i === list.length - 1} onClick={() => setPick(s)} />)}</Card>}
        {!pick && !q && <div style={{ marginTop: 14 }}>
          <OrnLabel style={{ marginBottom: 6 }}>방문한 미술관에서</OrnLabel>
          <Card pad="0 14px">
            <RAddRow t="벨베데레 상궁" sub="클림트 · 실레 · 12작품" thumb={<Photo src="img/belvedere-in.jpg" w={42} h={42} />} onClick={() => setQ('')} />
            <RAddRow t="제체시온" sub="베토벤 프리즈 상설" thumb={<Photo src="img/secession.jpg" w={42} h={42} />} last onClick={() => setQ('')} />
          </Card>
        </div>}
        {pick && <>
          <Card pad={14} style={{ marginTop: 14, display: 'flex', gap: 12, alignItems: 'center' }}>
            <Photo src="img/kiss.jpg" w={54} h={54} />
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: 'var(--head)', fontWeight: 'var(--headW)', fontSize: 17 }}>{pick}</div>
              <div style={{ fontSize: 12.5, color: 'var(--ink3)', marginTop: 2 }}>클림트 · 벨베데레 상궁</div>
            </div>
            <button onClick={() => setPick(null)} style={btnReset({ fontSize: 12.5, color: 'var(--gilt)', fontFamily: 'var(--head)', fontStyle: 'italic' })}>다시 고르기</button>
          </Card>
          <OrnLabel style={{ margin: '18px 0 8px' }}>본 날</OrnLabel>
          <div style={{ display: 'flex', gap: 6 }}>{['18일', '19일', '20일', '21일'].map(d => <Chip key={d} active={day === d} onClick={() => setDay(d)}>{d}</Chip>)}</div>
          <OrnLabel style={{ margin: '16px 0 8px' }}>머문 시간</OrnLabel>
          <div style={{ display: 'flex', gap: 6 }}>{['5분', '15분', '30분', '1시간'].map(m => <Chip key={m} active={min === m} onClick={() => setMin(m)}>{m}</Chip>)}</div>
          <OrnLabel style={{ margin: '16px 0 8px' }}>한 줄 감상</OrnLabel>
          <RMemo v={note} set={setNote} ph="기억에 남은 한 가지를 적어 두세요" />
          <div style={{ marginTop: 18 }}><Btn full icon="Check" onClick={() => { onClose(); toast(`‘${pick}’를 감상 기록에 담았어요`); }}>담기</Btn></div>
        </>}
      </div>
    </Sheet>
  );
}
function AddShowSheet({ open, onClose }) {
  const { toast } = useApp();
  const [genre, setGenre] = useState('오페라');
  const [q, setQ] = useState('');
  const [pick, setPick] = useState(null);
  const [place, setPlace] = useState('');
  const [note, setNote] = useState('');
  useEffect(() => { if (open) { setQ(''); setPick(null); setNote(''); setPlace(''); } }, [open]);
  const list = R_SHOW_SEARCH.filter(x => !q || x.includes(q));
  return (
    <Sheet open={open} onClose={onClose} title="공연 기록 추가" height={640}>
      <div style={{ padding: '0 20px' }}>
        <OrnLabel style={{ marginBottom: 8 }}>장르</OrnLabel>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{['오페라', '콘서트', '발레', '연극', '뮤지컬'].map(g => <Chip key={g} active={genre === g} onClick={() => setGenre(g)}>{g}</Chip>)}</div>
        <OrnLabel style={{ margin: '18px 0 8px' }}>공연 검색</OrnLabel>
        <div style={{ height: 46, borderRadius: 'var(--btn-r)', background: 'var(--sunk)', display: 'flex', alignItems: 'center', gap: 8, padding: '0 14px' }}>
          <Icon name="Search" size={17} color="var(--ink3)" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="공연 제목 검색" style={{ flex: 1, border: 0, background: 'transparent', outline: 'none', fontSize: 15, color: 'var(--ink)', fontFamily: 'inherit' }} />
        </div>
        {q && <Card pad="0 14px" style={{ marginTop: 8 }}>{list.map((s, i) => <RAddRow key={s} t={s} sub={genre} last={i === list.length - 1} onClick={() => setPick(s)} />)}</Card>}
        {pick && <>
          <Card pad={14} style={{ marginTop: 14, display: 'flex', gap: 12, alignItems: 'center' }}>
            <div style={{ width: 54, height: 54, borderRadius: 'var(--r-sm)', background: 'var(--accent-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)', flexShrink: 0 }}><Icon name="Music" size={22} /></div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: 'var(--head)', fontWeight: 'var(--headW)', fontSize: 17 }}>{pick}</div>
              <div style={{ fontSize: 12.5, color: 'var(--ink3)', marginTop: 2 }}>{genre} · 곡 정보 자동으로 찾았어요</div>
            </div>
            <button onClick={() => setPick(null)} style={btnReset({ fontSize: 12.5, color: 'var(--gilt)', fontFamily: 'var(--head)', fontStyle: 'italic' })}>다시 고르기</button>
          </Card>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 16 }}>
            <Field label="본 날" value="11월 21일 · 토" onChange={() => {}} />
            <Field label="시간" value="19:00" onChange={() => {}} />
          </div>
          <div style={{ marginTop: 14 }}><Field label="장소" value={place} onChange={setPlace} placeholder="빈 국립오페라" /></div>
          <div style={{ marginTop: 14 }}><Field label="좌석" value="" onChange={() => {}} placeholder="입석 · 파르테르" /></div>
          <OrnLabel style={{ margin: '16px 0 8px' }}>가장 좋았던 장면</OrnLabel>
          <RMemo v={note} set={setNote} ph="2막 묘지 장면 처럼 한 줄로" />
          <div style={{ marginTop: 18 }}><Btn full icon="Check" onClick={() => { onClose(); toast(`‘${pick}’ 기록을 남겼어요`); }}>기록하기</Btn></div>
        </>}
      </div>
    </Sheet>
  );
}
function AddSongSheet({ open, onClose }) {
  const { toast } = useApp();
  const [q, setQ] = useState('');
  const [pick, setPick] = useState(null);
  useEffect(() => { if (open) { setQ(''); setPick(null); } }, [open]);
  const R_SONGS = [
    { t: 'Là ci darem la mano', a: '모차르트 · 「돈 조반니」', al: '돈 조반니 하이라이트', min: '5:21' },
    { t: 'An der schönen blauen Donau', a: '요한 슈트라우스 2세', al: '빈 왈츠 컬렉션', min: '9:14' },
    { t: 'Adagietto', a: '구스타프 말러', al: '교향곡 5번', min: '10:02' },
    { t: 'Ellens dritter Gesang', a: '슈베르트', al: '아베 마리아', min: '4:48' },
  ];
  const list = R_SONGS.filter(x => !q || x.t.toLowerCase().includes(q.toLowerCase()) || x.a.includes(q));
  return (
    <Sheet open={open} onClose={onClose} title="오늘의 노래" height={620}>
      <div style={{ padding: '0 20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '2px 0 12px', fontSize: 13, color: 'var(--ink2)' }}>
          <div style={{ width: 34, height: 34, borderRadius: 17, background: 'var(--accent-soft)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Icon name="Music" size={17} /></div>
          Apple Music과 연결해 검색해요 · 곡을 고르면 오늘에 담겨요
        </div>
        <div style={{ height: 46, borderRadius: 'var(--btn-r)', background: 'var(--sunk)', display: 'flex', alignItems: 'center', gap: 8, padding: '0 14px' }}>
          <Icon name="Search" size={17} color="var(--ink3)" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="노래 · 아티스트 검색" style={{ flex: 1, border: 0, background: 'transparent', outline: 'none', fontSize: 15, color: 'var(--ink)', fontFamily: 'inherit' }} />
        </div>
        {pick && <Card pad={12} style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 46, height: 46, borderRadius: 'var(--r-sm)', background: 'var(--accent)', color: 'var(--accent-ink)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Icon name="Music" size={20} /></div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 15, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{pick.t}</div>
            <div style={{ fontSize: 12.5, color: 'var(--ink3)', marginTop: 2 }}>{pick.a}</div>
          </div>
          <Icon name="Check" size={18} color="var(--accent)" />
        </Card>}
        {!q && <>
          <OrnLabel style={{ margin: '16px 0 6px' }}>오늘의 기록에서 추천</OrnLabel>
          <div style={{ fontSize: 12.5, color: 'var(--ink3)', marginBottom: 8 }}>오후 5시 · 게트라이데가세 거리의 사진 4장</div>
          {R_SONGS.slice(0, 2).map((s, i) => <RAddRow key={s.t} t={s.t} sub={`${s.a} · ${s.min}`} last={i === 1} onClick={() => setPick(s)} />)}
        </>}
        {(q || !pick) && <>
          <OrnLabel style={{ margin: '16px 0 6px' }}>검색 결과</OrnLabel>
          <Card pad="0 14px">{list.map((s, i) => (
            <button key={s.t} onClick={() => setPick(s)} style={btnReset({ display: 'flex', alignItems: 'center', gap: 12, width: '100%', padding: '11px 0', borderBottom: i < list.length - 1 ? '1px solid var(--line)' : 'none', textAlign: 'left' })}>
              <div style={{ width: 42, height: 42, borderRadius: 'var(--r-sm)', background: 'var(--accent-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)', flexShrink: 0 }}><Icon name="Music" size={18} /></div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 15, fontWeight: 600 }}>{s.t}</div>
                <div style={{ fontSize: 12.5, color: 'var(--ink3)', marginTop: 2 }}>{s.a} · {s.al}</div>
              </div>
              <span style={{ fontSize: 12, color: 'var(--ink3)', fontVariantNumeric: 'tabular-nums' }}>{s.min}</span>
            </button>
          ))}</Card>
        </>}
        <div style={{ marginTop: 18, opacity: pick ? 1 : 0.35, pointerEvents: pick ? 'auto' : 'none', transition: 'opacity .2s' }}>
          <Btn full icon="Check" onClick={() => { onClose(); toast(`‘${pick.t}’을 오늘의 노래로 담았어요`); }}>이 노래로 정했어요</Btn>
        </div>
      </div>
    </Sheet>
  );
}

function AppreciationPage({ initialMode }) {
  const { toast } = useApp();
  const [mode, setMode] = useState(initialMode || 'art');
  const [q, setQ] = useState('');
  const [addW, setAddW] = useState(false);
  const [addS, setAddS] = useState(false);
  const st = styleOf();
  const serif = '"Cormorant Garamond", serif';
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
          {q && <Card pad="0 14px" style={{ marginTop: 6 }}>{R_SEARCH.filter(x => !q || x.includes(q)).map((s, i, a) => <RAddRow key={s} t={s} sub="클림트 · 벨베데레" last={i === a.length - 1} onClick={() => { setQ(''); toast(`‘${s}’를 담았어요`); }} />)}</Card>}
        </div>
        {/* 카탈로그 플레이트 */}
        <div style={{ padding: '16px 16px 60px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          {R_WORKS.map((w, i) => (
            <Card key={w.t} pad={0} style={{ overflow: 'hidden' }}>
              <div style={{ position: 'relative' }}>
                <Photo src={w.img} h={172} r={0} />
                {st === 'classic' && <div style={{ position: 'absolute', inset: 8, border: '1px solid rgba(240,222,178,.6)', pointerEvents: 'none' }} />}
                <div style={{ position: 'absolute', left: 12, top: 12, background: 'color-mix(in srgb, var(--surface) 92%, transparent)', borderRadius: 'var(--btn-r)', padding: '3px 9px', fontFamily: serif, fontStyle: 'italic', fontSize: 12, color: 'var(--gilt)' }}>No. {String(i + 1).padStart(2, '0')}</div>
              </div>
              <div style={{ padding: '13px 16px 15px' }}>
                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 10 }}>
                  <div style={{ fontFamily: 'var(--head)', fontWeight: 'var(--headW)', fontSize: 19 }}>{w.t}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12.5, color: 'var(--ink3)', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}><Icon name="Timer" size={13} />{w.min}분</div>
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--ink3)', marginTop: 3 }}>{w.a}</div>
                <div style={{ ...hair({ margin: '11px 0' }) }} />
                <div style={{ display: 'flex', gap: 12, fontSize: 12.5, color: 'var(--ink2)' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Icon name="MapPin" size={13} color="var(--accent)" />{w.at}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Icon name="Calendar" size={13} color="var(--accent)" />{w.day}에 본 작품</span>
                </div>
                {w.note && <div style={{ marginTop: 9 }}><Hand style={{ fontSize: 'calc(var(--hand-size) * 15px)' }}>{w.note}</Hand></div>}
              </div>
            </Card>
          ))}
          <Btn full kind="ghost" icon="Plus" onClick={() => setAddW(true)}>작품 담기</Btn>
        </div>
      </> : (
        <div style={{ padding: '16px 16px 60px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          {R_SHOWS.map(s => (
            <Card key={s.t} pad={0} style={{ overflow: 'hidden', position: 'relative' }}>
              <div style={{ position: 'relative' }}>
                <Photo src={s.img} h={128} r={0} />
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(transparent 30%, rgba(10,7,4,0.65))' }} />
                <div style={{ position: 'absolute', left: 14, bottom: 10, color: '#FFF3DC', fontFamily: serif, fontSize: 12, letterSpacing: '0.14em' }}>{s.d}</div>
                <div style={{ position: 'absolute', right: 12, top: 12, background: 'color-mix(in srgb, var(--surface) 92%, transparent)', borderRadius: 'var(--btn-r)', padding: '3px 9px', fontSize: 11, fontWeight: 700, color: 'var(--accent)' }}>'오페라'</div>
              </div>
              {/* 티켓 절취선 */}
              <div style={{ position: 'relative', height: 0, borderTop: '1.5px dashed var(--line)' }}>
                <div style={{ position: 'absolute', left: -7, top: -7, width: 14, height: 14, borderRadius: 7, background: 'var(--bg)', border: 'var(--card-border)' }} />
                <div style={{ position: 'absolute', right: -7, top: -7, width: 14, height: 14, borderRadius: 7, background: 'var(--bg)', border: 'var(--card-border)' }} />
              </div>
              <div style={{ padding: '13px 16px 15px' }}>
                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 10 }}>
                  <div style={{ fontFamily: 'var(--head)', fontWeight: 'var(--headW)', fontSize: 21 }}>{s.t}</div>
                  <div style={{ fontFamily: serif, fontStyle: 'italic', fontSize: 12.5, color: 'var(--ink3)' }}>{s.a}</div>
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--ink3)', marginTop: 3, display: 'flex', alignItems: 'center', gap: 4 }}><Icon name="Landmark" size={13} />{s.at}</div>
                <div style={{ ...hair({ margin: '11px 0' }) }} />
                {[['자리', s.seat], ['지휘', s.cond], ['가장 좋았던 장면', s.best]].map(([k, v]) => (
                  <div key={k} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '7px 0', fontSize: 13.5 }}>
                    <span style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--label-color)', letterSpacing: '0.1em', paddingTop: 2, whiteSpace: 'nowrap' }}>{k}</span>
                    <span style={{ textAlign: 'right' }}>{v}</span>
                  </div>
                ))}
                <div style={{ ...hair({ margin: '6px 0 10px' }) }} />
                <Hand style={{ fontSize: 'calc(var(--hand-size) * 16px)' }}>{s.note}</Hand>
              </div>
            </Card>
          ))}
          <Btn full kind="ghost" icon="Plus" onClick={() => setAddS(true)}>공연 기록 추가</Btn>
        </div>
      )}
      <AddWorkSheet open={addW} onClose={() => setAddW(false)} />
      <AddShowSheet open={addS} onClose={() => setAddS(false)} />
    </Page>
  );
}


// ═══ 5. 그림 속 그 자리 카드 (뷰파인더식) ═══
function PaintingSpotCard({ onClick }) {
  const st = styleOf();
  const BR = [['top', 'left', 'borderTop', 'borderLeft'], ['top', 'right', 'borderTop', 'borderRight'], ['bottom', 'left', 'borderBottom', 'borderLeft'], ['bottom', 'right', 'borderBottom', 'borderRight']];
  return (
    <div style={{ padding: '0 16px' }}>
      <Card pad={0} onClick={onClick} style={{ overflow: 'hidden' }}>
        <div style={{ display: 'flex', height: 126 }}>
          <div style={{ width: '46%', position: 'relative', flexShrink: 0 }}>
            <Photo src="img/belvedere.jpg" h="100%" r={0} pos="center 65%" />
            {st === 'classic' && <div style={{ position: 'absolute', inset: 7, border: '1px solid rgba(243,223,174,0.75)', pointerEvents: 'none' }} />}
            <div style={{ position: 'absolute', left: 10, bottom: 9, background: 'color-mix(in srgb, var(--surface) 92%, transparent)', borderRadius: 'var(--btn-r)', padding: '3px 8px', fontSize: 10.5, fontWeight: 600, color: 'var(--ink2)' }}>벨베데레 · 1908</div>
          </div>
          <div style={{ flex: 1, position: 'relative', background: 'var(--sunk)' }}>
            <img className="ph" src="img/ring.jpg" alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.92, filter: 'saturate(0.8) brightness(0.94)' }} />
            {BR.map(([v, o, b1, b2], i) => (
              <span key={i} style={{ position: 'absolute', [v]: 12, [o]: 12, width: 16, height: 16, [b1]: '2px solid #FFF3DC', [b2]: '2px solid #FFF3DC' }} />
            ))}
            <div style={{ position: 'absolute', top: 14, right: 14, display: 'flex', alignItems: 'center', gap: 4, background: 'rgba(20,14,8,0.55)', color: '#FFF3DC', borderRadius: 999, padding: '2.5px 8px', fontSize: 10, fontWeight: 700, letterSpacing: '0.12em' }}>
              <span style={{ width: 5, height: 5, borderRadius: 3, background: '#FF7A59', animation: 'pulse 2s infinite' }} />LIVE
            </div>
            <div style={{ position: 'absolute', left: '50%', top: '46%', transform: 'translate(-50%,-50%)', width: 7, height: 7, borderRadius: 4, border: '1.5px solid #FFF3DC', boxShadow: '0 0 0 1px rgba(0,0,0,0.25)' }} />
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '18px 10px 10px', background: 'linear-gradient(transparent, rgba(12,8,4,0.62))', display: 'flex', alignItems: 'center', gap: 7, color: '#FFF6E6' }}>
              <span style={{ width: 24, height: 24, borderRadius: 12, background: 'var(--accent)', boxShadow: '0 0 0 2px #FFF3DC, 0 0 0 3.5px rgba(246,232,200,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Icon name="Camera" size={12} color="#FFF6E6" /></span>
              <span style={{ fontSize: 12.5, fontWeight: 600 }}>카메라로 겹쳐 보기</span>
              <Icon name="ArrowRight" size={14} style={{ marginLeft: 'auto' }} />
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}

// ═══ 6. 핀 쇼케이스 (말풍선 → 메달 핀) ═══
function PinShowcase() {
  const P = [
    [70, 150, 'img/kiss.jpg', '', '클림트', false],
    [230, 140, '', 'KB', '클림트', true],
    [320, 380, 'img/schiele.jpg', '', '실레', false],
    [130, 480, 'img/secession-detail.jpg', '', '프리즈', false],
    [250, 600, 'img/cafe.jpg', '', '카페 중앙', true],
  ];
  return (
    <div style={{ position: 'relative', height: '100%', overflow: 'hidden',
      background: 'color-mix(in srgb, var(--sunk) 72%, var(--surface))',
      backgroundImage: 'repeating-linear-gradient(0deg, var(--line) 0 1px, transparent 1px 44px), repeating-linear-gradient(90deg, var(--line) 0 1px, transparent 1px 44px)' }}>
      {P.map(([x, y, src, mono, name, on], i) => (
        <div key={i} style={{ position: 'absolute', left: x, top: y }} dangerouslySetInnerHTML={{ __html: pinFace(src, mono, on, name) }} />
      ))}
      <div style={{ position: 'absolute', left: 340, top: 700 }} dangerouslySetInnerHTML={{ __html: pinMe() }} />
      <div style={{ position: 'absolute', left: 10, bottom: 10, background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 'var(--btn-r)', padding: '4px 9px', fontSize: 11, color: 'var(--ink2)' }}>반경 500m 안의 이야기 5</div>
    </div>
  );
}


// ═══ 8. 백업 · 데이터 (기존 '백업'/'데이터' 두 화면을 하나로 통합) ═══
// 배치 권장안: ① 상단 저장 상태(현황) → ② 가져가기·들여오기(가장 자주 쓰는 동작) → ③ 데이터 내보내기(가끔 쓰는 고급)
function DataBackupPage() {
  const { toast } = useApp();
  const st = styleOf();
  const [auto, setAuto] = useState(true);
  const bar = [['사진', 62, 'var(--accent)'], ['유물', 12, 'oklch(0.65 0.1 65)'], ['소리', 8, 'oklch(0.6 0.08 150)'], ['기록', 4, 'var(--ink3)']];
  return (
    <Page title="백업 · 데이터" onBack={() => window.__pop()}>
      {/* ① 저장 상태 */}
      <div style={{ padding: '16px 16px 0' }}>
        <Card pad={16}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 46, height: 46, borderRadius: st === 'modern' ? 14 : 23, background: 'var(--accent-soft)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Icon name="HardDrive" size={22} /></div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontFamily: 'var(--head)', fontWeight: 'var(--headW)', fontSize: 17 }}>이 기기에 412MB</div>
              <div style={{ fontSize: 12.5, color: 'var(--ink3)', marginTop: 2 }}>마지막 백업 · 11월 17일 · 사진 148장</div>
            </div>
          </div>
          <div style={{ height: 8, borderRadius: 4, background: 'var(--sunk)', overflow: 'hidden', display: 'flex', marginTop: 14 }}>
            {bar.map(([l, w, c]) => <div key={l} style={{ width: `${w}%`, background: c }} />)}
          </div>
          <div style={{ display: 'flex', gap: 14, marginTop: 8, fontSize: 11.5, color: 'var(--ink3)', flexWrap: 'wrap' }}>
            {bar.map(([l, w, c]) => <span key={l} style={{ display: 'flex', alignItems: 'center', gap: 5 }}><span style={{ width: 7, height: 7, borderRadius: 2, background: c }} />{l} {w}%</span>)}
          </div>
        </Card>
      </div>

      {/* ② 가져가기 · 들여오기 */}
      <SectionHead title="가져가기 · 들여오기" />
      <div style={{ padding: '0 16px' }}><Card pad="0 16px">
        <ListRow icon="Archive" title="백업 파일 내보내기" sub="모든 수첩과 설정 · .carnet 파일 1장"
          right={<Chip small style={{ height: 26, fontSize: 12, padding: '0 9px' }} onClick={() => {}}>내보내기</Chip>} onClick={() => toast('백업 파일을 만들었어요')} />
        <ListRow icon="ArchiveRestore" title="백업 불러오기" sub="다른 기기에서 옮겨 올 때 · .carnet" last onClick={() => toast('백업 파일을 골라 주세요')} />
      </Card></div>
      <div style={{ padding: '10px 16px 0' }}>
        <Card pad={14} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 14.5, fontWeight: 500 }}>자동 백업해 두기</div>
            <div style={{ fontSize: 12.5, color: 'var(--ink3)', marginTop: 2 }}>이 기기 폴더에만 보관해요 · 밖으로 나가지 않아요</div>
          </div>
          <Toggle on={auto} onChange={setAuto} />
        </Card>
      </div>

      {/* ③ 데이터 내보내기 */}
      <SectionHead title="데이터로 내보내기" />
      <div style={{ padding: '0 16px' }}><Card pad="0 16px">
        <ListRow icon="Braces" title="JSON · 전체 데이터" sub="모든 기록을 구조 그대로 · 개발자용" onClick={() => toast('JSON을 저장했어요')} />
        <ListRow icon="Sheet" title="CSV · 표로 내보내기" sub="장소 · 시각 · 좌표 — 스프레드시트에서 열려요" last onClick={() => toast('CSV를 저장했어요')} />
      </Card></div>
      <div style={{ textAlign: 'center', fontSize: 12, color: 'var(--ink3)', padding: '26px 30px 70px', display: 'flex', justifyContent: 'center', gap: 6, alignItems: 'center' }}>
        <Icon name="Lock" size={13} />모든 기록은 이 기기에만 저장돼요
      </div>
    </Page>
  );
}

Object.assign(window, { DataBackupPage, CityAtlas, TripHero, PaintingSpotCard, PinShowcase, SoundtrackPage, BookPrintPage, AppreciationPage, AddWorkSheet, AddShowSheet, AddSongSheet, OrnLabel, EqBars, styleOf });
