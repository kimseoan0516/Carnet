import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, ActivityIndicator, Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import { GowunBatang_400Regular, GowunBatang_700Bold } from '@expo-google-fonts/gowun-batang';
import { CormorantGaramond_500Medium, CormorantGaramond_500Medium_Italic, CormorantGaramond_600SemiBold, CormorantGaramond_600SemiBold_Italic } from '@expo-google-fonts/cormorant-garamond';
import { NanumPenScript_400Regular } from '@expo-google-fonts/nanum-pen-script';
import { initStore } from './src/lib/store';
import { seedSampleOnce } from './src/lib/sample';
import Root from './src/Root';
import { setupWeb } from './src/webSetup';

// 화면 하나에서 예상 못 한 오류가 나도 앱 전체가 하얗게 멈추지 않게 해요. 기록은 그대로 남아 있어요.
class Boundary extends React.Component {
  state = { err: null };
  static getDerivedStateFromError(err) { return { err }; }
  componentDidCatch(err) { console.warn('화면 오류', err); }
  render() {
    if (!this.state.err) return this.props.children;
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, backgroundColor: '#F1E9D8' }}>
        <Text style={{ fontSize: 18, color: '#241C13', textAlign: 'center', marginBottom: 8 }}>잠깐 문제가 생겼어요</Text>
        <Text style={{ fontSize: 14, color: '#5C4F3E', textAlign: 'center', lineHeight: 21, marginBottom: 20 }}>기록은 이 기기에 그대로 있어요.{'\n'}아래 버튼으로 다시 열어 보세요.</Text>
        <Pressable onPress={() => this.setState({ err: null })} style={{ backgroundColor: '#7B2B25', paddingVertical: 12, paddingHorizontal: 24, borderRadius: 2 }}><Text style={{ color: '#fff', fontSize: 15 }}>다시 열기</Text></Pressable>
      </View>
    );
  }
}

export default function App() {
  const [fontsOk, fontErr] = useFonts({
    GowunBatang_400Regular, GowunBatang_700Bold,
    CormorantGaramond_500Medium, CormorantGaramond_500Medium_Italic, CormorantGaramond_600SemiBold, CormorantGaramond_600SemiBold_Italic,
    NanumPenScript_400Regular,
  });
  const [ready, setReady] = useState(false);
  useEffect(() => { setupWeb(); initStore().then(() => { try { seedSampleOnce(); } catch (e) { console.warn('샘플 준비 실패', e); } setReady(true); }); }, []);
  if ((!fontsOk && !fontErr) || !ready) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F1E9D8' }}><ActivityIndicator color="#A3813A" /></View>;
  return (
    <SafeAreaProvider>
      <StatusBar style="auto" />
      <View style={{ flex: 1, backgroundColor: Platform.OS === 'web' ? '#E7E3DC' : '#F1E9D8', alignItems: 'center' }}>
        <View style={{ flex: 1, width: '100%', maxWidth: 480, overflow: 'hidden' }}><Boundary><Root /></Boundary></View>
      </View>
    </SafeAreaProvider>
  );
}
