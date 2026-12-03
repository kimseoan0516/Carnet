// 여러 화면이 같이 쓰는 작은 조각들
import React, { useEffect, useState } from 'react';
import { View, Alert, Platform, Pressable } from 'react-native';
import { useT } from '../theme';
import { T, Sheet, Btn, Field, Input, Chip, Label, Icon } from '../ui';

// 글 쓰기 시트 (한 줄 / 여러 줄)
export function TextSheet({ open, title, value = '', placeholder, multiline, hand, onSave, onClose, saveLabel = '저장', extra }) {
  const t = useT();
  const [v, setV] = useState(value);
  useEffect(() => { if (open) setV(value || ''); }, [open]);
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      <View style={{ paddingHorizontal: 20, paddingBottom: 6 }}>
        {multiline ? (
          <View style={{ backgroundColor: t.bg, borderRadius: t.rSm, borderWidth: 1, borderColor: t.cardBorder, padding: 12 }}>
            <Input hand={hand} value={v} onChangeText={setV} placeholder={placeholder} multiline autoFocus style={{ minHeight: 110, textAlignVertical: 'top', fontSize: hand ? 20 : 16 }} />
          </View>
        ) : <Field value={v} onChangeText={setV} placeholder={placeholder} autoFocus />}
        {extra}
        <View style={{ marginTop: 16 }}><Btn full onPress={() => { onSave(v.trim()); onClose(); }}>{saveLabel}</Btn></View>
      </View>
    </Sheet>
  );
}

export function confirmAsk(title, msg, yesLabel, onYes) {
  if (Platform.OS === 'web') { if (window.confirm(`${title}\n${msg}`)) onYes(); }
  else Alert.alert(title, msg, [{ text: '취소', style: 'cancel' }, { text: yesLabel, style: 'destructive', onPress: onYes }]);
}

// 고르기 목록 시트
export function ChoiceSheet({ open, title, options, onPick, onClose }) {
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      <View style={{ paddingHorizontal: 20 }}>
        {options.map(([k, label, icon], i) => (
          <Pressable key={k} onPress={() => { onPick(k); onClose(); }} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, borderBottomWidth: i < options.length - 1 ? 1 : 0, borderBottomColor: 'rgba(128,128,128,0.2)' }}>
            {icon ? <Icon name={icon} size={19} /> : null}<T size={15.5}>{label}</T>
          </Pressable>
        ))}
      </View>
    </Sheet>
  );
}

// 모든 사진 가져오기: kv 의 photos 에서 trip 의 사진 src 목록
import { getKV, useKV } from '../lib/store';
export const useTripPhotos = tripId => useKV('photos:' + tripId, [])[0];

// 값 고르는 막대 (0~1)
import { PanResponder } from 'react-native';
export function Slider({ value, onChange, min = 0, max = 1, color, track, thumb = 20, style }) {
  const t = useT();
  const [w, setW] = useState(0);
  const set = x => { if (w) onChange(min + Math.min(1, Math.max(0, x / w)) * (max - min)); };
  const frac = (value - min) / (max - min);
  return (
    <View onLayout={e => setW(e.nativeEvent.layout.width)} style={[{ height: 34, justifyContent: 'center' }, style]}
      onStartShouldSetResponder={() => true} onMoveShouldSetResponder={() => true}
      onResponderGrant={e => set(e.nativeEvent.locationX)} onResponderMove={e => set(e.nativeEvent.locationX)}>
      <View style={{ height: 4, borderRadius: 2, backgroundColor: track || t.sunk }}><View style={{ width: `${frac * 100}%`, height: 4, borderRadius: 2, backgroundColor: color || t.accent }} /></View>
      <View style={{ position: 'absolute', left: `${frac * 100}%`, marginLeft: -thumb / 2, width: thumb, height: thumb, borderRadius: thumb / 2, backgroundColor: '#fff', borderWidth: 1, borderColor: t.line }} />
    </View>
  );
}

// 웹/앱 공통 이미지 보정 스타일 (대비 · 밝기, 100 = 원본)
export function filterStyle(contrast = 100, brightness = 100) {
  if (Platform.OS === 'web') return { filter: `contrast(${contrast}%) brightness(${brightness}%)` };
  return { filter: [{ contrast: contrast / 100 }, { brightness: brightness / 100 }] };
}
