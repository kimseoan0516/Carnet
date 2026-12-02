# Carnet — 여행 수첩

사진을 넣으면 하루를 자동으로 만들어 주는 로컬 우선 여행 수첩.
**Expo (React Native + react-native-web)** 로 만들어서, 지금은 **웹앱(PWA)** 으로 쓰고
나중에 Mac 이 생기면 같은 코드로 **iOS 앱**을 만들 수 있어요.

## 실행 (Windows 에서)

> **Node 22.13 이상이 필요해요.** (Expo SDK 58) — https://nodejs.org 에서 LTS 설치

```powershell
npm install
npm run web          # 개발 서버 → http://localhost:8081
```

배포용 웹 파일 만들기:

```powershell
npm run build:web    # dist/ 에 생성
npm run serve:web    # dist/ 를 로컬에서 열어 보기
```

`dist/` 폴더를 Netlify · Vercel · GitHub Pages · Cloudflare Pages 같은 정적 호스팅에 올리면
아이폰 Safari 에서 열고 **공유 → 홈 화면에 추가** 로 앱처럼 설치돼요 (Mac 불필요).
HTTPS 주소여야 위치 · 카메라 · 마이크가 동작해요.

## 나중에 iOS 앱으로 (Mac 필요)

```bash
npx expo run:ios            # 시뮬레이터 / 내 아이폰에 설치
npx eas-cli build -p ios    # 또는 EAS 클라우드 빌드 (Mac 없이도 가능, Apple 개발자 계정 필요)
```

코드는 그대로예요. 웹과 앱이 달라지는 부분은 **플랫폼 파일** 로만 나뉘어 있어요.

| 기능 | 웹 (`.web.js`) | 앱 (`.native.js`) |
|---|---|---|
| 지도 | `src/map/CMap.web.js` — Leaflet + OSM | `src/map/CMap.native.js` — react-native-maps |
| 사진 · 소리 저장 | `src/lib/blobs.web.js` — IndexedDB | `src/lib/blobs.native.js` — 기기 파일 |

그 외(저장소 `AsyncStorage`, 위치 `expo-location`, 사진 `expo-image-picker`, 녹음 `expo-audio`,
음성 `expo-speech`, 내보내기 `expo-sharing`)는 Expo 모듈이라 웹/앱 공통이에요.

## 기능

- **지금** — 내 위치 · 반경 500m 예술 이야기(위키백과 요약) · 이 자리 남기기(사진/메모/소리/유물/걷기 기록) · 그림 속 그 자리(카메라 겹쳐 찍기) · 여행 표현(음성)
- **오늘** — 사진의 EXIF 시각·위치로 만든 타임라인, 이동 구간 자동 계산, 장소 이름 고르기·합치기·나누기·숨기기, 오늘의 노래·질문, 감상 기록
- **여행** — 한 권 요약, 도시 지도, 날짜별 페이지, 회고 카드(PNG), 스크랩북(끌어서 편집·PNG), 발견과 수집 10종, 마음과 시간 4종
- **내보내기** — 여행 한 권(인쇄/PDF), 나만의 전시회(HTML/PNG), 백업(.carnet), JSON, CSV
- 모든 기록은 **이 기기에만** 저장돼요 (서버 없음). 장소 이름 찾기만 OpenStreetMap(Nominatim)에 좌표를 보내며 설정에서 끌 수 있어요.

## 폴더

```
App.js                앱 진입 (글꼴 · 저장소 · 웹 설정)
src/Root.js           앱 셸 · 탭바 · 이 자리 남기기
src/screens/          Now · Today · Trip · Shelf · Details · Heart
src/ui.js · theme.js  디자인 토큰 · 기본 컴포넌트
src/lib/              store · blobs · geo · media · trips · backup · exporter · wiki
src/data/             예술 이야기 · 여행 표현 · 영화 · 발자취 · 교차점
public/               manifest · 서비스 워커 · 아이콘 (웹)
prototype/            처음 받은 HTML 디자인 시안과 디자인 명세(DESIGN-HANDOFF.md)
```

## 알아 둘 점

- 웹에서 큰 한글 글꼴(Gowun Batang)을 쓰기 때문에 첫 로딩은 몇 초 걸려요. 이후엔 서비스 워커가 기억해요.
- 지도 타일은 OSM 이용 정책상 한꺼번에 내려받지 않고, 본 곳만 기억해요.
- 앱(iOS) 쪽 코드(`*.native.js`, 파일 저장, 녹음)는 웹에서만 실행해 보았고 실기기에서는 아직 확인하지 못했어요.
