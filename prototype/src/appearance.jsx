// Carnet — 화면 꾸미기 (상단 오른쪽 버튼 → 바텀 시트)
const STYLE_META = {
  classic:  { name: '클래식', desc: '예술 · 양피지와 금선' },
  notebook: { name: '수첩',   desc: '부드러운 종이 수첩' },
  modern:   { name: '모던',   desc: '또렷한 카드' },
  gallery:  { name: '갤러리', desc: '조용한 전시장' },
};

// 각 스타일을 실제 팔레트로 그린 작은 미리보기 페이지
function StyleThumb({ k, dark, cover }) {
  const p = STYLE_PRESETS[k];
  const c = p[dark ? 'dark' : 'light'];
  const acc = dark ? COVERS[cover].d : COVERS[cover].c;
  const r = Math.min(p.radius, 8) * 0.5;
  return (
    <div style={{ width: 54, height: 70, flexShrink: 0, background: c.bg, borderRadius: 4, padding: 6, display: 'flex', flexDirection: 'column', gap: 4, boxShadow: `0 0 0 1px ${c.line}`, overflow: 'hidden' }}>
      <div style={{ fontFamily: p.head, fontWeight: p.headW, fontSize: 13, lineHeight: 1, color: c.ink }}>Aa</div>
      <div style={{ height: 2, width: 22, background: k === 'classic' ? c.gilt : c.ink3, opacity: 0.8 }} />
      <div style={{ flex: 1, background: c.surface, borderRadius: r, border: p.cardBorder ? `1px solid ${c.line}` : 'none',
        boxShadow: k === 'classic' ? `inset 0 0 0 1.5px ${c.surface}, inset 0 0 0 2px ${c.gilt}66` : (p.cardBorder ? 'none' : '0 1px 3px rgba(0,0,0,0.08)'), padding: 4, display: 'flex', flexDirection: 'column', gap: 3 }}>
        <div style={{ height: 3, width: '80%', background: c.ink2, opacity: 0.5, borderRadius: 1 }} />
        <div style={{ height: 3, width: '55%', background: c.ink3, opacity: 0.5, borderRadius: 1 }} />
        <div style={{ marginTop: 'auto', height: 6, width: 18, background: acc, borderRadius: k === 'classic' || k === 'gallery' ? 1 : 3 }} />
      </div>
    </div>
  );
}

function AppearanceSheet({ open, onClose }) {
  const { appearance: a, setAppearance: set, dark } = useApp();
  const Group = ({ title, sub, children, style }) => (
    <div style={{ marginTop: 22, ...style }}>
      <Label>{title}</Label>
      {sub && <div style={{ fontSize: 12.5, color: 'var(--ink3)', marginTop: 4 }}>{sub}</div>}
      <div style={{ marginTop: 10 }}>{children}</div>
    </div>
  );
  return (
    <Sheet open={open} onClose={onClose} title="화면 꾸미기">
      <div style={{ padding: '0 20px 12px' }}>
        <Group title="스타일" style={{ marginTop: 4 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {Object.keys(STYLE_META).map(k => {
              const on = a.style === k;
              return (
                <button key={k} onClick={() => set('style', k)} style={btnReset({ display: 'flex', alignItems: 'center', gap: 14, padding: 10, paddingRight: 16, borderRadius: 'var(--r-sm)',
                  background: on ? 'var(--accent-soft)' : 'var(--sunk)', boxShadow: on ? 'inset 0 0 0 1.5px var(--accent)' : 'none', transition: 'background .2s, box-shadow .2s' })}>
                  <StyleThumb k={k} dark={dark} cover={a.cover} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 16, fontWeight: 600, fontFamily: STYLE_PRESETS[k].head }}>{STYLE_META[k].name}</div>
                    <div style={{ fontSize: 13, color: 'var(--ink3)', marginTop: 3 }}>{STYLE_META[k].desc}</div>
                  </div>
                  <div style={{ width: 24, height: 24, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                    background: on ? 'var(--accent)' : 'transparent', boxShadow: on ? 'none' : 'inset 0 0 0 1.5px var(--line)', color: 'var(--accent-ink)' }}>
                    {on && <Icon name="Check" size={14} stroke={2.6} />}
                  </div>
                </button>
              );
            })}
          </div>
        </Group>

        <Group title="밝기">
          <Seg value={a.mode} onChange={v => set('mode', v)} options={[{ v: 'system', l: '기기 설정' }, { v: 'light', l: '밝게' }, { v: 'dark', l: '어둡게' }]} style={{ padding: 4 }} />
        </Group>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 22, padding: '14px 0', borderTop: '1px solid var(--line)', borderBottom: '1px solid var(--line)' }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 16, fontWeight: 500 }}>손글씨 포인트</div>
            <div style={{ fontSize: 13, color: 'var(--ink3)', marginTop: 3 }}>메모와 한 줄 기록을 <Hand style={{ color: 'var(--ink2)' }}>손글씨로</Hand></div>
          </div>
          <Toggle on={a.hand} onChange={v => set('hand', v)} />
        </div>

        <Group title="표지 색 · 포인트 색 (현재 수첩)" sub="고른 색이 이 수첩의 표지와 앱 전체의 포인트 색이 돼요.">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 6 }}>
            {Object.entries(COVERS).map(([k, v]) => {
              const on = a.cover === k;
              return (
                <button key={k} onClick={() => set('cover', k)} style={btnReset({ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 })}>
                  <div style={{ width: 44, height: 44, borderRadius: 22, background: v.c, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff',
                    boxShadow: on ? `0 0 0 3px var(--surface), 0 0 0 5px ${v.c}` : 'inset 0 0 0 1px rgba(0,0,0,0.08)', transition: 'box-shadow .2s' }}>
                    {on && <Icon name="Check" size={18} stroke={2.6} color="#fff" />}
                  </div>
                  <span style={{ fontSize: 12, color: on ? 'var(--ink)' : 'var(--ink3)', fontWeight: on ? 600 : 400 }}>{v.name}</span>
                </button>
              );
            })}
          </div>
        </Group>

        {/* 실시간 미리보기 */}
        <Group title="미리보기">
          <Card pad={14}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <BookCover title="빈, 겨울 수첩" cover={a.cover} w={46} h={62} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: 'var(--head)', fontWeight: 'var(--headW)', fontSize: 17 }}>카페 첸트랄</div>
                <div style={{ fontSize: 12.5, color: 'var(--ink3)', marginTop: 2 }}>09:30 – 10:20 · 헤렌가세 14</div>
                <div style={{ marginTop: 6 }}><Hand style={{ fontSize: 'calc(var(--hand-size) * 14px)' }}>멜랑주는 생각보다 연했다.</Hand></div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6, marginTop: 12 }}>
              <Btn small>남기기</Btn><Btn small kind="secondary">고치기</Btn>
            </div>
          </Card>
        </Group>

        <div style={{ marginTop: 18 }}><Btn full kind="ink" onClick={onClose}>완료</Btn></div>
      </div>
    </Sheet>
  );
}

Object.assign(window, { AppearanceSheet, StyleThumb });
