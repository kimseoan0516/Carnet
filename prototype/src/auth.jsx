// Carnet — 로그인 · 회원가입 · 회원탈퇴
const SALMON = '#A8574A';

// ── Input field (NewTripPage input + focus ring) ──────
function Field({ label, type = 'text', value, onChange, placeholder, error, right }) {
  const [focus, setFocus] = useState(false);
  return (
    <div>
      <Label style={{ marginBottom: 7 }}>{label}</Label>
      <div style={{ position: 'relative' }}>
        <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
          onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
          style={{ width: '100%', boxSizing: 'border-box', height: 50, borderRadius: 'var(--r-sm)', border: 'var(--card-border)', background: 'var(--surface)', padding: right ? '0 46px 0 14px' : '0 14px', fontSize: 16, color: 'var(--ink)', fontFamily: 'inherit', outline: 'none', boxShadow: focus ? 'inset 0 0 0 1.5px var(--accent)' : 'none', transition: 'box-shadow .15s' }} />
        {right && <div style={{ position: 'absolute', right: 4, top: 6 }}>{right}</div>}
      </div>
      {error && <div style={{ fontSize: 12.5, color: SALMON, marginTop: 6 }}>{error}</div>}
    </div>
  );
}

const EyeBtn = ({ show, onClick }) => (
  <button onClick={onClick} tabIndex={-1} style={btnReset({ width: 38, height: 38, borderRadius: 19, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ink3)' })}>
    <Icon name={show ? 'EyeOff' : 'Eye'} size={18} />
  </button>
);

// ── Check row (약관 동의) ─────────────────────────────
function CheckRow({ on, onChange, label, tag, last }) {
  return (
    <button onClick={() => onChange(!on)} style={btnReset({ display: 'flex', alignItems: 'center', gap: 10, width: '100%', padding: '13px 0', borderBottom: last ? 'none' : '1px solid var(--line)', textAlign: 'left' })}>
      <span style={{ width: 20, height: 20, borderRadius: 3, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: on ? 'var(--accent)' : 'transparent', boxShadow: on ? 'none' : 'inset 0 0 0 1.5px var(--line)', color: 'var(--accent-ink)', transition: 'all .15s' }}>
        {on && <Icon name="Check" size={13} stroke={3} />}
      </span>
      <span style={{ fontSize: 14.5, color: 'var(--ink)' }}>{label}</span>
      {tag && <span style={{ fontSize: 11, fontWeight: 600, color: tag === '필수' ? 'var(--gilt)' : 'var(--ink3)', letterSpacing: '0.04em' }}>{tag}</span>}
    </button>
  );
}

// ── 로그인 · 회원가입 (full-screen, Welcome과 같은 무대) ──
function AuthScreen({ mode: initialMode = 'login', onClose, onAuthed }) {
  const [mode, setMode] = useState(initialMode);
  const [shown, setShown] = useState(false);
  const classic = useClassic();
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [name, setName] = useState('');
  const [pw2, setPw2] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [terms, setTerms] = useState({ tos: false, privacy: false, news: false });
  const [err, setErr] = useState('');
  useEffect(() => { requestAnimationFrame(() => requestAnimationFrame(() => setShown(true))); }, []);
  useEffect(() => { setErr(''); setShowPw(false); }, [mode]);
  const close = () => { setShown(false); setTimeout(onClose, 260); };
  const isLogin = mode === 'login';
  const submit = () => {
    const em = email.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return setErr(isLogin ? '이메일 주소를 확인해 주세요.' : '올바른 이메일 주소를 적어 주세요.');
    if (pw.length < (isLogin ? 6 : 8)) return setErr(isLogin ? '비밀번호를 확인해 주세요.' : '비밀번호는 8자 이상이어야 해요.');
    if (!isLogin) {
      if (!name.trim()) return setErr('수첩에 쓸 이름을 정해 주세요.');
      if (pw !== pw2) return setErr('비밀번호가 서로 같지 않아요.');
      if (!terms.tos || !terms.privacy) return setErr('필수 약관에 동의해 주세요.');
    }
    onAuthed({ name: (isLogin ? (name.trim() || em.split('@')[0]) : name.trim()), email: em });
  };

  return (
    <div className="paper-bg" style={{ position: 'absolute', inset: 0, zIndex: 90, backgroundColor: 'var(--bg)', color: 'var(--ink)',
      transform: shown ? 'none' : 'translateX(100%)', transition: 'transform .3s cubic-bezier(.2,.8,.2,1)', display: 'flex', flexDirection: 'column' }}>
      {classic && <div style={{ position: 'absolute', inset: '62px 14px 18px', border: '1px solid var(--line)', outline: '1px solid color-mix(in srgb, var(--gilt) 40%, transparent)', outlineOffset: -6, pointerEvents: 'none' }} />}
      <button onClick={close} aria-label="닫기" style={btnReset({ position: 'absolute', top: 60, right: 20, zIndex: 5, width: 34, height: 34, borderRadius: 17, background: 'var(--sunk)', display: 'flex', alignItems: 'center', justifyContent: 'center' })}>
        <Icon name="X" size={17} />
      </button>

      <div className="noscroll" style={{ flex: 1, overflowY: 'auto', padding: '92px 34px 40px' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: 12, letterSpacing: '0.5em', textIndent: '0.5em', color: 'var(--gilt)', fontWeight: 600 }}>{isLogin ? 'BONJOUR' : 'NOUVELLE PAGE'}</div>
          <div style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: 42, fontWeight: 500, letterSpacing: '0.12em', lineHeight: 1, marginTop: 10 }}>Carnet</div>
          <div style={{ fontFamily: '"Cormorant Garamond", serif', fontStyle: 'italic', fontSize: 14, color: 'var(--ink2)', marginTop: 6 }}>a travelling notebook</div>
          <OrnRule style={{ width: '64%', margin: '18px auto 0' }} />
          <h1 style={{ fontFamily: 'var(--body) !important', fontWeight: 400, fontSize: 22, margin: '18px 0 0', letterSpacing: '-0.01em' }}>{isLogin ? '다시 만나서 반가워요' : '여행 수첩을 함께할 분'}</h1>
          <p style={{ fontSize: 13.5, color: 'var(--ink3)', lineHeight: 1.6, margin: '8px 0 0' }}>{isLogin ? '로그인하면 여러 기기에서 수첩을 이어 쓸 수 있어요.' : '이름은 수첩 표지와 손글씨 메모에 쓰여요.'}</p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 26 }}>
          {!isLogin && <Field label="이름 · 수첩에 쓸 이름" value={name} onChange={setName} placeholder="예) 느긋한 걸음" />}
          <Field label="이메일" type="email" value={email} onChange={setEmail} placeholder="name@example.com" />
          <Field label="비밀번호" type={showPw ? 'text' : 'password'} value={pw} onChange={setPw} placeholder={isLogin ? '비밀번호' : '8자 이상'}
            right={<EyeBtn show={showPw} onClick={() => setShowPw(!showPw)} />} />
          {!isLogin && <Field label="비밀번호 확인" type={showPw ? 'text' : 'password'} value={pw2} onChange={setPw2} placeholder="다시 한 번 적어 주세요"
            right={<EyeBtn show={showPw} onClick={() => setShowPw(!showPw)} />} />}
        </div>

        {isLogin && <button onClick={() => {}} style={btnReset({ display: 'block', margin: '14px auto 0', fontSize: 13, color: 'var(--gilt)', fontStyle: 'italic', fontFamily: 'var(--head)' })}>비밀번호를 잊으셨나요?</button>}

        {!isLogin && <Card pad="0 16px" style={{ marginTop: 24 }}>
          <CheckRow on={terms.tos} onChange={v => setTerms({ ...terms, tos: v })} label="이용약관 동의" tag="필수" />
          <CheckRow on={terms.privacy} onChange={v => setTerms({ ...terms, privacy: v })} label="개인정보 처리방침 동의" tag="필수" />
          <CheckRow on={terms.news} onChange={v => setTerms({ ...terms, news: v })} label="여행 이야기 소식 받기" tag="선택" last />
        </Card>}

        {err && <div style={{ marginTop: 14, fontSize: 13.5, color: SALMON }}>{err}</div>}

        <div style={{ marginTop: 22 }}><Btn full onClick={submit}>{isLogin ? '로그인' : '가입하기'}</Btn></div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '22px 0 12px' }}>
          <div style={{ flex: 1, height: 1, background: 'var(--line)' }} />
          <span style={{ fontSize: 12, color: 'var(--ink3)' }}>또는</span>
          <div style={{ flex: 1, height: 1, background: 'var(--line)' }} />
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Btn kind="ghost" icon="Apple" onClick={() => onAuthed({ name: 'Apple 여행자', email: 'apple@carnet.app' })} style={{ flex: 1, height: 48, fontSize: 15 }}>Apple</Btn>
          <Btn kind="ghost" icon="Chrome" onClick={() => onAuthed({ name: 'Google 여행자', email: 'google@carnet.app' })} style={{ flex: 1, height: 48, fontSize: 15 }}>Google</Btn>
        </div>

        <div style={{ textAlign: 'center', marginTop: 26, fontSize: 14, color: 'var(--ink2)' }}>
          {isLogin ? '아직 계정이 없나요? ' : '이미 계정이 있나요? '}
          <button onClick={() => setMode(isLogin ? 'signup' : 'login')} style={btnReset({ color: 'var(--gilt)', fontWeight: 700, fontFamily: 'var(--head)', fontSize: 14.5 })}>{isLogin ? '회원가입' : '로그인'}</button>
        </div>
        <div style={{ textAlign: 'center', fontSize: 12, color: 'var(--ink3)', marginTop: 16, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 5, lineHeight: 1.6 }}>
          <Icon name="Lock" size={12} />여행 기록은 계정과 무관하게 이 기기에만 저장돼요
        </div>
      </div>
    </div>
  );
}

// ── 회원탈퇴 (설정에서 진입하는 push 페이지) ──────────
function DeleteAccountPage() {
  const { user, setUser, toast } = useApp();
  const [agree, setAgree] = useState(false);
  const [wipe, setWipe] = useState(false);
  const [pw, setPw] = useState('');
  const [confirm, setConfirm] = useState('');
  const ok = agree && pw.length >= 6 && confirm.trim() === '탈퇴합니다';
  const done = () => {
    if (wipe) ['carnet.welcomed', 'carnet.trip', 'carnet.tab', 'carnet.user'].forEach(k => localStorage.removeItem(k));
    setUser(null);
    window.__pop();
    setTimeout(() => toast('탈퇴했어요 · 그동안 함께해 주셔서 고마웠어요'), 320);
  };
  const InfoRow = ({ icon, t, sub, tone, last }) => (
    <div style={{ display: 'flex', gap: 12, padding: '13px 0', borderBottom: last ? 'none' : '1px solid var(--line)' }}>
      <Icon name={icon} size={17} color={tone || 'var(--ink3)'} style={{ marginTop: 2 }} />
      <div><div style={{ fontSize: 14.5, fontWeight: 500 }}>{t}</div><div style={{ fontSize: 12.5, color: 'var(--ink3)', marginTop: 2, lineHeight: 1.5 }}>{sub}</div></div>
    </div>
  );
  return (
    <Page title="회원탈퇴" onBack={() => window.__pop()}>
      <div style={{ padding: '20px 16px 70px' }}>
        <Card style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
          <div style={{ width: 40, height: 40, borderRadius: 20, background: `color-mix(in srgb, ${SALMON} 14%, var(--surface))`, color: SALMON, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Icon name="DoorOpen" size={20} />
          </div>
          <div>
            <div style={{ fontFamily: 'var(--head)', fontWeight: 'var(--headW)', fontSize: 17 }}>정말 떠나시나요?</div>
            <div style={{ fontSize: 13.5, color: 'var(--ink2)', lineHeight: 1.65, marginTop: 6 }}>
              {user ? `${user.name} 님의` : '회원의'} 계정과 동기화 정보가 삭제돼요. 한 번 지우면 되돌릴 수 없어요.
            </div>
          </div>
        </Card>

        <SectionHead title="사라지는 것 · 남는 것" />
        <Card pad="0 16px">
          <InfoRow icon="CloudOff" tone={SALMON} t="사라져요 · 계정 정보" sub="이메일 · 이름 · 기기 간 동기화 데이터" />
          <InfoRow icon="Lock" t="남아요 · 이 기기의 수첩" sub="여행 기록, 사진, 메모는 계정과 무관하게 이 기기에 그대로 남아요" />
          <InfoRow icon="BookOpen" t="앱은 계속 쓸 수 있어요" sub="로그인 없이도 새 수첩을 만들고 여행을 기록할 수 있어요" last />
        </Card>

        <Card pad={14} style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 14.5, fontWeight: 500 }}>이 기기의 여행 기록도 함께 삭제</div>
            <div style={{ fontSize: 12.5, color: 'var(--ink3)', marginTop: 2 }}>수첩 · 사진 · 메모를 전부 지워요. 되돌릴 수 없어요.</div>
          </div>
          <Toggle on={wipe} onChange={setWipe} />
        </Card>

        <div style={{ marginTop: 24 }}><Field label="비밀번호 확인" type="password" value={pw} onChange={setPw} placeholder="비밀번호를 다시 적어 주세요" /></div>
        <div style={{ marginTop: 14 }}><Field label="확인 문구" value={confirm} onChange={setConfirm} placeholder="탈퇴합니다"
          error={confirm && confirm.trim() !== '탈퇴합니다' ? '정확히 “탈퇴합니다”라고 적어 주세요.' : undefined} /></div>

        <Card pad="0 16px" style={{ marginTop: 18 }}>
          <CheckRow on={agree} onChange={setAgree} label="삭제되는 내용을 모두 확인했어요" last />
        </Card>

        <div style={{ marginTop: 26, opacity: ok ? 1 : 0.35, pointerEvents: ok ? 'auto' : 'none', transition: 'opacity .3s' }}>
          <Btn full onClick={done} style={{ background: SALMON, color: '#FFF6F0' }}>탈퇴하기</Btn>
        </div>
        <div style={{ textAlign: 'center', fontSize: 12, color: 'var(--ink3)', marginTop: 16, lineHeight: 1.7 }}>
          탈퇴 후 같은 이메일로 다시 가입할 수 있어요.<br />단, 이전 기록은 새로 시작돼요.
        </div>
      </div>
    </Page>
  );
}

Object.assign(window, { AuthScreen, DeleteAccountPage, Field, CheckRow });
