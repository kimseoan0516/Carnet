// 앱 지도 — react-native-maps (iOS 는 Apple 지도)
import React, { useEffect, useRef } from 'react';
import { View, Text } from 'react-native';
import { Image } from '../ui';
import MapView, { Marker, Polyline, Circle } from 'react-native-maps';
import Svg, { Path, Circle as SvgCircle } from 'react-native-svg';
import { useT } from '../theme';
import { useSrc } from '../lib/src';

// 말풍선 모양: 지름 44의 원 + 짧고 넓은 꼬리 (웹 지도와 같은 모양)
const BUBBLE_PATH = 'M24 53 Q21 47.5 12.3 42.7 A22 22 0 1 1 35.7 42.7 Q27 47.5 24 53 Z';
function Pin({ m, t }) {
  const s = useSrc(m.kind === 'face' ? m.src : null);
  if (m.kind === 'me') return <View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: '#2F7BF6', borderWidth: 3, borderColor: '#fff' }} />;
  if (m.kind === 'face') return (
    <View style={{ width: 52, height: 56, transform: [{ translateY: m.active ? -5.6 : 0 }, { scale: m.active ? 1.2 : 1 }] }}>
      <Svg width={52} height={56} viewBox="-2 -2 52 56" style={{ position: 'absolute', left: 0, top: 0 }}>
        <Path d={BUBBLE_PATH} fill={m.active ? t.accent : t.gilt} stroke={t.surface} strokeWidth={3.5} strokeLinejoin="round" />
      </Svg>
      <View style={{ position: 'absolute', left: 6, top: 6, width: 40, height: 40, borderRadius: 20, overflow: 'hidden', backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center' }}>
        {s ? <Image source={s} resizeMode="cover" style={m.place ? { width: '100%', height: '100%' } : { width: '100%', height: '100%', transform: [{ scale: 1.2 }], transformOrigin: '50% 25%' }} /> : <Text style={{ color: t.accentInk, fontWeight: '700', fontSize: 13 }}>{m.mono}</Text>}
      </View>
      {m.badge ? <View style={{ position: 'absolute', right: -3, top: -3, width: 20, height: 20, borderRadius: 10, backgroundColor: t.ink, borderWidth: 2, borderColor: t.surface, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={11} height={11} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round"><Path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" /><SvgCircle cx={12} cy={13} r={3} /></Svg>
      </View> : null}
    </View>
  );
  if (m.kind === 'city') return (
    <View style={{ alignItems: 'center', paddingHorizontal: 4 }}>
      {m.sub ? <View style={{ backgroundColor: t.accent, borderRadius: 999, borderWidth: 2, borderColor: t.surface, paddingVertical: 3, paddingHorizontal: 9, marginBottom: -4, zIndex: 1 }}><Text style={{ color: t.accentInk, fontWeight: '700', fontSize: 11.5 }}>{m.sub}</Text></View> : null}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: t.surface, borderRadius: 999, borderWidth: 3, borderColor: t.gilt, paddingVertical: 6, paddingRight: 12, paddingLeft: m.n ? 7 : 12 }}>
        {m.n ? <View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: t.ink, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: t.surface, fontSize: 10.5, fontWeight: '700' }}>{m.n}</Text></View> : null}
        <Text style={{ color: t.ink, fontWeight: '700', fontSize: 13 }}>{m.label}</Text>
      </View>
      <Svg width={14} height={9} viewBox="0 0 14 9" style={{ marginTop: -1 }}><Path d="M0 0 L14 0 L7 9 Z" fill={t.gilt} /></Svg>
      <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: t.accent, borderWidth: 2, borderColor: t.surface, marginTop: 1 }} />
    </View>
  );
  return <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: m.dim ? t.surface : t.accent, borderWidth: 2, borderColor: t.gilt, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: m.dim ? t.ink2 : t.accentInk, fontWeight: '700', fontSize: 12 }}>{m.n}</Text></View>;
}

// 핀 그림이 바뀔 때(사진이 늦게 불러와지거나 선택이 바뀔 때)만 잠깐 다시 그리게 해서 성능과 표시를 모두 챙겨요.
function PinMarker({ m, t }) {
  const [track, setTrack] = React.useState(true);
  const stamp = `${m.sub || ''}|${m.label || ''}|${m.active ? 1 : 0}|${m.dim ? 1 : 0}|${m.n || ''}|${m.src || ''}|${m.place ? 1 : 0}|${m.badge ? 1 : 0}|${t.accent}`;
  useEffect(() => {
    setTrack(true);
    const id = setTimeout(() => setTrack(false), 1200);
    return () => clearTimeout(id);
  }, [stamp]);
  return (
    <Marker coordinate={{ latitude: m.ll[0], longitude: m.ll[1] }} onPress={m.onPress} tracksViewChanges={track} anchor={{ x: 0.5, y: m.kind === 'face' || m.kind === 'city' ? 1 : 0.5 }} zIndex={m.z || 0}>
      <Pin m={m} t={t} />
    </Marker>
  );
}

export default function CMap({ center, zoom = 15, markers = [], line, height = 260, interactive = true, fitTo, radius, onReady, style }) {
  const t = useT();
  const ref = useRef(null);
  const delta = 360 / Math.pow(2, zoom) * 1.4;
  useEffect(() => {
    onReady && onReady({
      panTo: ll => ref.current && ref.current.animateCamera({ center: { latitude: ll[0], longitude: ll[1] } }, { duration: 300 }),
      setView: (ll) => ref.current && ref.current.animateCamera({ center: { latitude: ll[0], longitude: ll[1] } }, { duration: 300 }),
    });
  }, []);
  useEffect(() => {
    if (fitTo && fitTo.length > 1 && ref.current) setTimeout(() => ref.current && ref.current.fitToCoordinates(fitTo.map(p => ({ latitude: p[0], longitude: p[1] })), { edgePadding: markers.some(x => x.kind === 'city') ? { top: 90, right: 56, bottom: 30, left: 56 } : { top: 40, right: 40, bottom: 40, left: 40 }, animated: false }), 200);
  }, [JSON.stringify(fitTo)]);
  return (
    <View style={[{ height, width: '100%', overflow: 'hidden' }, style]}>
      <MapView ref={ref} style={{ flex: 1 }} userInterfaceStyle={t.dark ? 'dark' : 'light'} scrollEnabled={interactive} zoomEnabled={interactive} rotateEnabled={false} pitchEnabled={false} toolbarEnabled={false}
        initialRegion={{ latitude: center[0], longitude: center[1], latitudeDelta: delta, longitudeDelta: delta }}>
        {radius ? <Circle center={{ latitude: radius.ll[0], longitude: radius.ll[1] }} radius={radius.r} strokeColor={t.accent} fillColor={t.accent + '14'} strokeWidth={1} /> : null}
        {line && line.length > 1 ? <Polyline coordinates={line.map(p => ({ latitude: p[0], longitude: p[1] }))} strokeColor={t.accent} strokeWidth={3.5} lineDashPattern={markers.some(x => x.kind === 'city') ? [7, 9] : [1, 6]} lineCap={markers.some(x => x.kind === 'city') ? 'butt' : 'round'} /> : null}
        {markers.map((m, i) => <PinMarker key={i} m={m} t={t} />)}
      </MapView>
    </View>
  );
}
