// 화면 꾸미기 시트 (디자인 appearance.jsx) + 내보내기 메뉴
import React from 'react';
import { View, Pressable, Share } from 'react-native';
import { useT, COVERS, STYLE_PRESETS, FONTS, alpha } from '../theme';
import { T, Hand, Label, Icon, Sheet, Seg, Toggle, ListRow, Card, Btn, BookCover, useApp } from '../ui';
import { nav } from '../nav';
import { useSettings } from '../settings';
import { updateTrip, tripStats } from '../lib/trips';
import { fmtRange } from '../lib/util';

const STYLE_META = {
  classic:  { name: '클래식', desc: '예술 · 양피지와 금선', headW: 700 },
  notebook: { name: '수첩',   desc: '부드러운 종이 수첩', headW: 700 },
  modern:   { name: '모던',   desc: '또렷한 카드', headW: 700 },
  gallery:  { name: '갤러리', desc: '조용한 전시장', headW: 400 },
};
// 각 스타일의 제목 글꼴 (모던은 시스템 글꼴)
const headFont = k => (STYLE_PRESETS[k].sans ? undefined : FONTS.serif[STYLE_META[k].headW]);

// 각 스타일을 실제 팔레트로 그린 54×70 미리보기 페이지
function StyleThumb({ k, dark, cover }) {
  const p = STYLE_PRESETS[k];
  const c = p[dark ? 'dark' : 'light'];
  const cov = COVERS[cover] || COVERS.burgundy;
  const acc = dark ? cov.d : cov.c;
  const r = Math.min(p.radius, 8) * 0.5;
  const classic = k === 'classic';
  return (
    <View style={{ width: 54, height: 70, backgroundColor: c.bg, borderRadius: 4, padding: 6, gap: 4, borderWidth: 1, borderColor: c.line, overflow: 'hidden' }}>
      <T size={13} color={c.ink} style={{ lineHeight: 14, fontFamily: headFont(k), fontWeight: headFont(k) ? 'normal' : '700' }}>Aa</T>
      <View style={{ height: 2, width: 22, backgroundColor: classic ? c.gilt : c.ink3, opacity: 0.8 }} />
      <View style={{ flex: 1, backgroundColor: c.surface, borderRadius: r, borderWidth: p.noBorder ? 0 : 1, borderColor: c.line, padding: 4, gap: 3,
        ...(p.noBorder ? { shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 3, shadowOffset: { width: 0, height: 1 } } : null) }}>
        {classic ? <View pointerEvents="none" style={{ position: 'absolute', top: 1.5, left: 1.5, right: 1.5, bottom: 1.5, borderWidth: 0.5, borderColor: alpha(c.gilt, 0.4) }} /> : null}
        <View style={{ height: 3, width: '80%', backgroundColor: c.ink2, opacity: 0.5, borderRadius: 1 }} />
        <View style={{ height: 3, width: '55%', backgroundColor: c.ink3, opacity: 0.5, borderRadius: 1 }} />
        <View style={{ marginTop: 'auto', height: 6, width: 18, backgroundColor: acc, borderRadius: classic || k === 'gallery' ? 1 : 3 }} />
      </View>
    </View>
  );
}

function Group({ title, sub, children, style }) {
  return (
    <View style={[{ marginTop: 22 }, style]}>
      <Label>{title}</Label>
      {sub ? <T size={12.5} color="ink3" style={{ marginTop: 4 }}>{sub}</T> : null}
      <View style={{ marginTop: 10 }}>{children}</View>
    </View>
  );
}

export function TweaksSheet({ open, onClose }) {
  const { trip, dark } = useApp();
  const t = useT();
  const [s, set] = useSettings();
  const cover = trip ? trip.cover : 'burgundy';
  return (
    <Sheet open={open} onClose={onClose} title="화면 꾸미기">
      <View style={{ paddingHorizontal: 20, paddingBottom: 12 }}>
        <Group title="스타일" style={{ marginTop: 4 }}>
          <View style={{ gap: 8 }}>
            {Object.keys(STYLE_META).map(k => {
              const on = s.style === k;
              return (
                <Pressable key={k} onPress={() => set({ style: k })} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 10, paddingRight: 16, borderRadius: t.rSm,
                  backgroundColor: on ? t.accentSoft : t.sunk, borderWidth: 1.5, borderColor: on ? t.accent : 'transparent' }}>
                  <StyleThumb k={k} dark={dark} cover={cover} />
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <T size={16} weight={600} style={{ fontFamily: headFont(k), fontWeight: headFont(k) ? 'normal' : '700' }}>{STYLE_META[k].name}</T>
                    <T size={13} color="ink3" style={{ marginTop: 3 }}>{STYLE_META[k].desc}</T>
                  </View>
                  <View style={{ width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? t.accent : 'transparent', borderWidth: on ? 0 : 1.5, borderColor: t.line }}>
                    {on ? <Icon name="Check" size={14} stroke={2.6} color="accentInk" /> : null}
                  </View>
                </Pressable>
              );
            })}
          </View>
        </Group>

        <Group title="밝기">
          <Seg value={s.dark === 'auto' ? 'system' : s.dark} onChange={v => set({ dark: v === 'system' ? 'auto' : v })} options={[{ v: 'system', l: '기기 설정' }, { v: 'light', l: '밝게' }, { v: 'dark', l: '어둡게' }]} style={{ padding: 4 }} />
        </Group>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 22, paddingVertical: 14, borderTopWidth: 1, borderBottomWidth: 1, borderColor: t.line }}>
          <View style={{ flex: 1 }}>
            <T size={16} weight={500}>손글씨 포인트</T>
            <T size={13} color="ink3" style={{ marginTop: 3 }}>메모와 한 줄 기록을 <Hand size={13} color="ink2">손글씨로</Hand></T>
          </View>
          <Toggle on={!!s.hand} onChange={v => set({ hand: v })} />
        </View>

        <Group title="표지 색 · 포인트 색 (현재 수첩)" sub="고른 색이 이 수첩의 표지와 앱 전체의 포인트 색이 돼요.">
          <View style={{ flexDirection: 'row' }}>
            {Object.entries(COVERS).map(([k, v]) => {
              const on = cover === k;
              return (
                <Pressable key={k} onPress={() => trip && updateTrip(trip.id, { cover: k })} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
                  <View style={{ width: 54, height: 54, borderRadius: 27, borderWidth: 2, borderColor: on ? v.c : 'transparent', padding: 3, alignItems: 'center', justifyContent: 'center' }}>
                    <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: v.c, alignItems: 'center', justifyContent: 'center', borderWidth: on ? 0 : 1, borderColor: 'rgba(0,0,0,0.08)' }}>
                      {on ? <Icon name="Check" size={18} stroke={2.6} color="#fff" /> : null}
                    </View>
                  </View>
                  <T size={12} color={on ? 'ink' : 'ink3'} weight={on ? 600 : 400}>{v.name}</T>
                </Pressable>
              );
            })}
          </View>
        </Group>

        <Group title="미리보기">
          <Card pad={14}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <BookCover title="빈, 겨울 수첩" cover={cover} w={46} h={62} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <T head size={17}>카페 첸트랄</T>
                <T size={12.5} color="ink3" style={{ marginTop: 2 }}>09:30 – 10:20 · 헤렌가세 14</T>
                <View style={{ marginTop: 6 }}><Hand size={14}>멜랑주는 생각보다 연했다.</Hand></View>
              </View>
            </View>
            <View style={{ flexDirection: 'row', gap: 6, marginTop: 12 }}>
              <Btn small>남기기</Btn><Btn small kind="secondary">고치기</Btn>
            </View>
          </Card>
        </Group>

        <View style={{ marginTop: 18 }}><Btn full kind="ink" onPress={onClose}>완료</Btn></View>
      </View>
    </Sheet>
  );
}

export function ExportSheet({ open, onClose }) {
  const { trip, toast } = useApp();
  const go = name => { onClose(); setTimeout(() => nav.push(name), 330); };
  const shareText = async () => {
    onClose();
    const s = tripStats(trip);
    const msg = `${trip.title}\n${fmtRange(trip.start, trip.end)}${trip.sub ? ' · ' + trip.sub : ''}\n머문 곳 ${s.places}곳 · ${s.km.toFixed(1)}km · 사진 ${s.photos}장 — Carnet 여행 수첩`;
    try { await Share.share({ message: msg }); } catch (e) { toast('공유하지 못했어요'); }
  };
  const rows = [
    ['Printer', '여행 한 권', '인쇄 · PDF', () => go('BookPrint')],
    ['GalleryVerticalEnd', '나만의 전시회', '이미지 · HTML', () => go('Exhibition')],
    ['Sparkles', '회고 카드', '이미지로 저장', () => go('Retro')],
    ['BookImage', '스크랩북', '하루를 한 장으로', () => go('Scrapbook')],
    ['Archive', '백업 · 데이터', '.carnet · JSON · CSV', () => go('Backup')],
    ['Share', '요약 공유하기', '기간 · 머문 곳 · 사진 수', shareText],
  ];
  return (
    <Sheet open={open} onClose={onClose} title="내보내기">
      <View style={{ paddingHorizontal: 20 }}>
        {rows.map(([ic, ti, su, fn], i) => <ListRow key={ti} icon={ic} title={ti} sub={su} last={i === rows.length - 1} onPress={fn} />)}
      </View>
    </Sheet>
  );
}
