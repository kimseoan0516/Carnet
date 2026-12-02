// 탭 공통 머리글
import React from 'react';
import { View, Pressable } from 'react-native';
import { useT } from '../theme';
import { T, Icon, useApp, useTop } from '../ui';

const CHAPTER = { now: ['I', 'Maintenant'], today: ['II', 'Aujourd’hui'], trip: ['III', 'Le voyage'] };

export function TopBar({ title, sub, right, art = 'now' }) {
  const { openShelf } = useApp();
  const t = useT();
  const top = useTop();
  const [num, fr] = CHAPTER[art] || CHAPTER.now;
  return (
    <View style={{ paddingTop: top + 10, paddingHorizontal: 20 }}>
      {t.classic ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, height: 40 }}>
          <T latin italic size={14} color="gilt">{num}. {fr}</T>
          <View style={{ flex: 1, height: 1, backgroundColor: t.line }} />
          {right}
        </View>
      ) : null}
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: t.classic ? 10 : 0 }}>
        <Pressable onPress={openShelf} style={{ flex: 1, minWidth: 0 }}>
          {!t.classic ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>{sub}</View> : null}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <T head weight={t.classic ? 600 : 700} size={t.classic ? 30 : 26} numberOfLines={1} style={{ flexShrink: 1 }}>{title}</T>
            <Icon name="ChevronDown" size={15} color="ink3" />
          </View>
          {t.classic ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 3 }}>{sub}</View> : null}
        </Pressable>
        {!t.classic ? right : null}
      </View>
    </View>
  );
}

export const SubText = ({ children }) => <T size={13} color="ink2" numberOfLines={1}>{children}</T>;
