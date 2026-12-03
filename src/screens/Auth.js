// 로그인 · 회원가입 · 회원탈퇴
// 계정은 이 기기에만 보관하는 간단한 프로필이에요(서버 연결 전). 비밀번호는 저장하지 않아요.
import React, { useEffect, useRef, useState } from 'react';
import { View, Pressable, ScrollView, Animated, Easing, Platform, StyleSheet } from 'react-native';
import { useT, paperStyle, alpha } from '../theme';
import { T, Icon, Card, Btn, Label, Field, OrnRule, Toggle, Page, SectionHead, useApp, useTop, useBottom } from '../ui';
import { register, nav } from '../nav';
import { eraseEverything } from '../lib/backup';

const SALMON = '#A8574A';

function AField({ label, value, onChangeText, placeholder, secure, error, keyboardType, right }) {
  const t = useT();
  const [focus, setFocus] = useState(false);
  return (
    <View>
      <Label style={{ marginBottom: 7 }}>{label}</Label>
      <View>
        <Field value={value} onChangeText={onChangeText} placeholder={placeholder} secureTextEntry={secure} keyboardType={keyboardType}
          autoCapitalize="none" autoCorrect={false} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
          style={{ height: 50, fontSize: 16, paddingRight: right ? 46 : 14, borderColor: focus ? t.accent : t.cardBorder }} />
        {right ? <View style={{ position: 'absolute', right: 4, top: 6 }}>{right}</View> : null}
      </View>
      {error ? <T size={12.5} color={SALMON} style={{ marginTop: 6 }}>{error}</T> : null}
    </View>
  );
}
const EyeBtn = ({ show, onPress }) => (
  <Pressable onPress={onPress} style={{ width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' }}>
    <Icon name={show ? 'EyeOff' : 'Eye'} size={18} color="ink3" />
  </Pressable>
);

export function CheckRow({ on, onChange, label, tag, last }) {
  const t = useT();
  return (
    <Pressable onPress={() => onChange(!on)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 13, borderBottomWidth: last ? 0 : 1, borderBottomColor: t.line }}>
      <View style={{ width: 20, height: 20, borderRadius: 3, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? t.accent : 'transparent', borderWidth: on ? 0 : 1.5, borderColor: t.line }}>
        {on ? <Icon name="Check" size={13} stroke={3} color="accentInk" /> : null}
      </View>
      <T size={14.5}>{label}</T>
      {tag ? <T size={11} weight={600} color={tag === '필수' ? 'gilt' : 'ink3'} style={{ letterSpacing: 0.4 }}>{tag}</T> : null}
    </Pressable>
  );
}

export function AuthScreen({ mode: initialMode = 'login', onClose, onAuthed }) {
  const t = useT();
  const top = useTop(), bottom = useBottom();
  const [mode, setMode] = useState(initialMode);
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [name, setName] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [terms, setTerms] = useState({ tos: false, privacy: false, news: false });
  const [err, setErr] = useState('');
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(a, { toValue: 1, duration: 300, easing: Easing.out(Easing.cubic), useNativeDriver: Platform.OS !== 'web' }).start(); }, []);
  useEffect(() => { setErr(''); setShowPw(false); }, [mode]);
  const close = () => Animated.timing(a, { toValue: 0, duration: 240, easing: Easing.in(Easing.cubic), useNativeDriver: Platform.OS !== 'web' }).start(onClose);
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
    onAuthed({ name: isLogin ? em.split('@')[0] : name.trim(), email: em }, mode);
  };
  const eye = <EyeBtn show={showPw} onPress={() => setShowPw(!showPw)} />;
  return (
    <Animated.View style={[{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 90, backgroundColor: t.bg, transform: [{ translateX: a.interpolate({ inputRange: [0, 1], outputRange: [420, 0] }) }] }, paperStyle(t)]}>
      {t.classic ? <>
        <View pointerEvents="none" style={{ position: 'absolute', top: top + 14, left: 14, right: 14, bottom: bottom, borderWidth: 1, borderColor: t.line }} />
        <View pointerEvents="none" style={{ position: 'absolute', top: top + 20, left: 20, right: 20, bottom: bottom + 6, borderWidth: 1, borderColor: alpha(t.gilt, 0.4) }} />
      </> : null}
      <Pressable onPress={close} accessibilityLabel="닫기" style={{ position: 'absolute', top: top + 12, right: 20, zIndex: 5, width: 34, height: 34, borderRadius: 17, backgroundColor: t.sunk, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="X" size={17} />
      </Pressable>
      <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: top + 56, paddingBottom: bottom + 40, paddingHorizontal: 34 }}>
        <View style={{ alignItems: 'center' }}>
          <T latin weight={600} size={12} color="gilt" style={{ letterSpacing: 6 }}>{isLogin ? 'BONJOUR' : 'NOUVELLE PAGE'}</T>
          <T latin size={42} style={{ letterSpacing: 5, marginTop: 8, lineHeight: 48 }}>Carnet</T>
          <T latin italic size={14} color="ink2" style={{ marginTop: 4 }}>a travelling notebook</T>
          <OrnRule style={{ width: '64%', marginTop: 18 }} />
          <T size={22} style={{ marginTop: 18 }}>{isLogin ? '다시 만나서 반가워요' : '여행 수첩을 함께할 분'}</T>
          <T size={13.5} color="ink3" style={{ marginTop: 8, lineHeight: 22, textAlign: 'center' }}>{isLogin ? '로그인하면 여러 기기에서 수첩을 이어 쓸 수 있어요.' : '이름은 수첩 표지와 손글씨 메모에 쓰여요.'}</T>
        </View>
        <View style={{ gap: 14, marginTop: 26 }}>
          {!isLogin ? <AField label="이름 · 수첩에 쓸 이름" value={name} onChangeText={setName} placeholder="예) 느긋한 걸음" /> : null}
          <AField label="이메일" value={email} onChangeText={setEmail} placeholder="name@example.com" keyboardType="email-address" />
          <AField label="비밀번호" value={pw} onChangeText={setPw} secure={!showPw} placeholder={isLogin ? '비밀번호' : '8자 이상'} right={eye} />
          {!isLogin ? <AField label="비밀번호 확인" value={pw2} onChangeText={setPw2} secure={!showPw} placeholder="다시 한 번 적어 주세요" right={eye} /> : null}
        </View>
        {isLogin ? <Pressable onPress={() => nav.toast('비밀번호 재설정은 서버 연결 후 열려요')} style={{ alignSelf: 'center', marginTop: 14 }}><T latin italic size={13.5} color="gilt">비밀번호를 잊으셨나요?</T></Pressable> : null}
        {!isLogin ? <Card pad={0} style={{ marginTop: 24 }}><View style={{ paddingHorizontal: 16 }}>
          <CheckRow on={terms.tos} onChange={v => setTerms({ ...terms, tos: v })} label="이용약관 동의" tag="필수" />
          <CheckRow on={terms.privacy} onChange={v => setTerms({ ...terms, privacy: v })} label="개인정보 처리방침 동의" tag="필수" />
          <CheckRow on={terms.news} onChange={v => setTerms({ ...terms, news: v })} label="여행 이야기 소식 받기" tag="선택" last />
        </View></Card> : null}
        {err ? <T size={13.5} color={SALMON} style={{ marginTop: 14 }}>{err}</T> : null}
        <View style={{ marginTop: 22 }}><Btn full onPress={submit}>{isLogin ? '로그인' : '가입하기'}</Btn></View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 22, marginBottom: 12 }}>
          <View style={{ flex: 1, height: 1, backgroundColor: t.line }} /><T size={12} color="ink3">또는</T><View style={{ flex: 1, height: 1, backgroundColor: t.line }} />
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Btn kind="ghost" icon="Apple" style={{ flex: 1, height: 48 }} onPress={() => onAuthed({ name: 'Apple 여행자', email: 'apple@carnet.app' }, mode)}>Apple</Btn>
          <Btn kind="ghost" icon="Globe" style={{ flex: 1, height: 48 }} onPress={() => onAuthed({ name: 'Google 여행자', email: 'google@carnet.app' }, mode)}>Google</Btn>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 26 }}>
          <T size={14} color="ink2">{isLogin ? '아직 계정이 없나요? ' : '이미 계정이 있나요? '}</T>
          <Pressable onPress={() => setMode(isLogin ? 'signup' : 'login')}><T head weight={700} size={14.5} color="gilt">{isLogin ? '회원가입' : '로그인'}</T></Pressable>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 5, marginTop: 16 }}>
          <Icon name="Lock" size={12} color="ink3" /><T size={12} color="ink3">여행 기록은 계정과 무관하게 이 기기에만 저장돼요</T>
        </View>
      </ScrollView>
    </Animated.View>
  );
}

function InfoRow({ icon, ti, sub, tone, last }) {
  const t = useT();
  return (
    <View style={{ flexDirection: 'row', gap: 12, paddingVertical: 13, borderBottomWidth: last ? 0 : 1, borderBottomColor: t.line }}>
      <View style={{ marginTop: 2 }}><Icon name={icon} size={17} color={tone || 'ink3'} /></View>
      <View style={{ flex: 1 }}><T size={14.5} weight={500}>{ti}</T><T size={12.5} color="ink3" style={{ marginTop: 2, lineHeight: 19 }}>{sub}</T></View>
    </View>
  );
}

function DeleteAccountPage() {
  const { user, setUser, toast } = useApp();
  const t = useT();
  const [agree, setAgree] = useState(false);
  const [wipe, setWipe] = useState(false);
  const [pw, setPw] = useState('');
  const [confirm, setConfirm] = useState('');
  const ok = agree && pw.length >= 6 && confirm.trim() === '탈퇴합니다';
  const done = async () => {
    if (wipe) await eraseEverything();
    setUser(null);
    nav.pop();
    setTimeout(() => toast('탈퇴했어요 · 그동안 함께해 주셔서 고마웠어요'), 320);
  };
  return (
    <Page title="회원탈퇴">
      <View style={{ paddingHorizontal: 16, paddingTop: 20, paddingBottom: 70 }}>
        <Card style={{ flexDirection: 'row', gap: 14, alignItems: 'flex-start' }}>
          <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: alpha(SALMON, 0.14), alignItems: 'center', justifyContent: 'center' }}><Icon name="DoorOpen" size={20} color={SALMON} /></View>
          <View style={{ flex: 1 }}>
            <T head weight={700} size={17}>정말 떠나시나요?</T>
            <T size={13.5} color="ink2" style={{ lineHeight: 22, marginTop: 6 }}>{user ? `${user.name} 님의` : '회원의'} 계정과 동기화 정보가 삭제돼요. 한 번 지우면 되돌릴 수 없어요.</T>
          </View>
        </Card>
        <SectionHead title="사라지는 것 · 남는 것" style={{ marginTop: 28 }} />
        <Card pad={0}><View style={{ paddingHorizontal: 16 }}>
          <InfoRow icon="CloudOff" tone={SALMON} ti="사라져요 · 계정 정보" sub="이메일 · 이름 · 기기 간 동기화 데이터" />
          <InfoRow icon="Lock" ti="남아요 · 이 기기의 수첩" sub="여행 기록, 사진, 메모는 계정과 무관하게 이 기기에 그대로 남아요" />
          <InfoRow icon="BookOpen" ti="앱은 계속 쓸 수 있어요" sub="로그인 없이도 새 수첩을 만들고 여행을 기록할 수 있어요" last />
        </View></Card>
        <Card pad={14} style={{ marginTop: 12, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ flex: 1 }}><T size={14.5} weight={500}>이 기기의 여행 기록도 함께 삭제</T><T size={12.5} color="ink3" style={{ marginTop: 2 }}>수첩 · 사진 · 메모를 전부 지워요. 되돌릴 수 없어요.</T></View>
          <Toggle on={wipe} onChange={setWipe} />
        </Card>
        <View style={{ marginTop: 24 }}><AField label="비밀번호 확인" value={pw} onChangeText={setPw} secure placeholder="비밀번호를 다시 적어 주세요" /></View>
        <View style={{ marginTop: 14 }}><AField label="확인 문구" value={confirm} onChangeText={setConfirm} placeholder="탈퇴합니다" error={confirm && confirm.trim() !== '탈퇴합니다' ? '정확히 “탈퇴합니다”라고 적어 주세요.' : undefined} /></View>
        <Card pad={0} style={{ marginTop: 18 }}><View style={{ paddingHorizontal: 16 }}><CheckRow on={agree} onChange={setAgree} label="삭제되는 내용을 모두 확인했어요" last /></View></Card>
        <View style={{ marginTop: 26, opacity: ok ? 1 : 0.35 }} pointerEvents={ok ? 'auto' : 'none'}>
          <Btn full onPress={done} style={{ backgroundColor: SALMON }}>탈퇴하기</Btn>
        </View>
        <T size={12} color="ink3" style={{ textAlign: 'center', marginTop: 16, lineHeight: 20 }}>탈퇴 후 같은 이메일로 다시 가입할 수 있어요.{'\n'}단, 이전 기록은 새로 시작돼요.</T>
      </View>
    </Page>
  );
}

register({ DeleteAccount: DeleteAccountPage });
