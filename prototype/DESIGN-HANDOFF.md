> **참고** — 이 문서는 초기 웹 프로토타입(React · Vite · Dexie 기준)의 디자인 명세예요. 현재 앱은 Expo(React Native) 기반이며, 구조와 실행 방법은 루트의 [README.md](../README.md)를 기준으로 합니다. 색, 글꼴, 간격 같은 디자인 값은 여전히 참고할 수 있어요.

# Handoff: Carnet — 여행 수첩 (Travel Notebook PWA)

## Overview
Carnet is a local-first travel notebook PWA. The user adds photos, and the app builds each day automatically: places they stayed, routes, and a timeline. The user only confirms and corrects. On top of that it collects art stories, travel phrases, a scrapbook, a retrospective, and personal collections. Supported cities: 빈 (Vienna), 잘츠부르크 (Salzburg), 인스부르크 (Innsbruck), 파리 (Paris), 프라하 (Prague), 부다페스트 (Budapest). All data stays on the device (IndexedDB); nothing is uploaded.

Target stack (from product README): **React 18 · Vite 5 · Dexie (IndexedDB) · Leaflet**.

## About the Design Files
The files in this bundle are **design references built in HTML**: React plus in-browser Babel prototypes that show the intended look and behaviour. They are **not production code to copy directly**. Recreate these designs in the real Vite/React codebase (`src/tabs`, `src/components`, `src/lib`), using its patterns (Dexie for persistence, real EXIF parsing, and so on). Sample data in `src/data.jsx` is mock data; real data comes from `src/data/*.js` in the product repo.

Open `Carnet.html` in a browser to explore the prototype, from inside the unzipped folder, because it loads `src/` and `img/`. An internet connection is required for CDN fonts, React, Leaflet and lucide. Style, brightness, handwriting and cover colour are changed **in-app** from the **화면 꾸미기** sheet (the top-right sliders button on every tab; see Screen 7). The floating "Tweaks" button is prototype-only scaffolding.

## Fidelity
**High-fidelity.** Colours, typography, spacing, radii and interactions are final. The **클래식 (Classic)** style is the chosen primary direction. 수첩 (Notebook), 모던 (Modern) and 갤러리 (Gallery) are alternates that use the same component tree with different tokens. Implement Classic first, and keep the token layer theme-able so the others are cheap to add.

---

## Design Tokens

All tokens are CSS custom properties set on the app root by `themeVars(style, dark, cover, hand)` in `src/ui.jsx`.

### Classic (primary)
| Token | Light | Dark |
|---|---|---|
| `--bg` | `#F1E9D8` | `#15110C` |
| `--surface` | `#F8F2E4` | `#1E1912` |
| `--sunk` | `#E6DBC4` | `#2A231A` |
| `--ink` | `#241C13` | `#EEE4CD` |
| `--ink2` | `#5C4F3E` | `#BBAD90` |
| `--ink3` | `#93856C` | `#857860` |
| `--line` | `rgba(70,52,28,0.20)` | `rgba(238,228,205,0.15)` |
| `--gilt` | `#A3813A` | `#C9A962` |

- Radius: cards `2px`, buttons/chips/segments `2px` (`--btn-r`). Classic has **no pill shapes**.
- Card: `1px solid var(--line)` plus an inset gilt hairline: `inset 0 0 0 3px var(--surface), inset 0 0 0 4px color-mix(in srgb, var(--gilt) 38%, transparent)`.
- Paper texture: an SVG fractalNoise overlay (opacity about 0.07) plus a soft top radial highlight on scroll containers (`.paper-bg`).
- Photos (≥96px): 1px cream inner frame `rgba(243,223,174,0.75)` inset 7px, and image filter `sepia(.18) saturate(.88) contrast(1.03)`.
- Map tiles (OSM): `grayscale(1) sepia(.55) contrast(.8) brightness(1.08)`, opacity 0.62.

### Cover / accent colours (per notebook; drive `--accent`)
| Key | Name | Light (`--accent`, `--cover`) | Dark accent |
|---|---|---|---|
| burgundy | 버건디 | `oklch(0.44 0.11 25)` | `oklch(0.72 0.10 25)` |
| ink | 잉크 | `oklch(0.42 0.09 255)` | `oklch(0.74 0.08 255)` |
| olive | 올리브 | `oklch(0.48 0.08 125)` | `oklch(0.76 0.08 125)` |
| ochre | 오커 | `oklch(0.60 0.11 65)` | `oklch(0.78 0.10 65)` |
| plum | 플럼 | `oklch(0.42 0.10 340)` | `oklch(0.74 0.09 340)` |
| teal | 청록 | `oklch(0.47 0.07 195)` | `oklch(0.76 0.07 195)` |

`--accent-soft = color-mix(in oklch, accent 14%, surface)`. Use **srgb** mixing whenever you mix with `transparent`, because oklch + transparent turns pink.

### Other styles (alternates)
- **수첩 Notebook**: bg `#F3EEE4`, surface `#FBF8F2`, ink `#2B2620`, radius 14, Noto Serif KR headings, pill buttons.
- **모던 Modern**: bg `#F4F4F2`, surface `#FFF`, ink `#17171A`, radius 22, Pretendard 700, shadowed borderless cards.
- **갤러리 Gallery**: bg `#FAF9F6`, ink `#111110`, radius 4, Noto Serif KR 400, uppercase spaced labels.
- Full light and dark values are in `STYLE_PRESETS` (src/ui.jsx).

### Typography
| Role | Classic | Size / weight |
|---|---|---|
| Heading (`--head`) | Gowun Batang | 700. Page H1 28, tab title 30, section 20, card title 15–18 |
| Body (`--body`) | Gowun Batang → Noto Serif KR | 13–16.5, line-height 1.5–1.8 for reading |
| Latin ornament | Cormorant Garamond italic | running heads 14, captions 11–13 |
| Labels | body font, 12 / 600, uppercase, letter-spacing .18em, colour `--gilt` | |
| Handwriting (`--hand`) | Nanum Pen Script (fallback Hi Melody), scaled ×1.28 | memos, user notes only |

Numbers: always `font-variant-numeric: lining-nums tabular-nums` in Classic.
Fonts: Google Fonts (Gowun Batang, Cormorant Garamond, Noto Serif KR, Nanum Pen Script, Hi Melody). Production ships a subsetted 나눔손글씨 세화체 (~495KB).

### Spacing
- Horizontal page gutter **16px** for cards and **20px** for text and section heads.
- Section head margins: `38px 0 14px` (Classic), `30px 0 12px` (others).
- Card padding 14–16px. Grid gaps 8 / 10 / 12px.
- Bottom spacer 90–120px so content clears the tab bar.

### Ornaments (Classic)
- **Diamond**: 6×6 square rotated 45°, `--gilt`.
- **OrnRule**: double hairline, then ◆◆◆ (5/7/5px), then double hairline.
- **SectionHead**: ◆ + title + gradient hairline fading right + optional italic gilt action (`모두 ›`).

---

## Shell

- Device: iPhone frame 402×874 (the prototype only; production runs full-screen PWA with safe-area insets).
- **Classic Tab Bar** (`ClassicTabBar`, src/app.jsx): fixed bottom, height 66 plus 24 bottom inset. Background is `--surface` at 90% with blur(16), top border `--line` plus a gilt inner hairline.
  - Three tabs, equal width. Each shows a Roman numeral (Cormorant italic 13, gilt when active) above a label (body 14, letter-spacing .12em, weight 700 active / 400 inactive). The active tab gets a gilt `—◆—` underline marker.
  - After the tabs: a 1×30 divider, then the **capture button** (48px circle, `--accent`, cream feather icon, inset gilt ring).
- **Header** (`ClassicHeader` in src/now.jsx). It is text only, so it works for any city or notebook.
  - Running head row (40px): `I. Maintenant` / `II. Aujourd'hui` / `III. Le voyage` in Cormorant italic 14 gilt, then a fading hairline, then a square 36px icon button (radius 2).
  - Title: Gowun Batang 700, 30px, with a chevron-down. Tapping it opens the **책장 (Shelf)**.
  - Subtitle: 13px `--ink2`, `white-space: nowrap`.
  - Do **not** add photos, leather bands or seals here. These were tried and rejected because they made the header look separate from the rest of the screen.
- Navigation stack: pages slide in from the right (`transform .3s cubic-bezier(.2,.8,.2,1)`), with a back chevron at top-left. Bottom sheets slide up (.34s) with a scrim of `rgba(0,0,0,.32)`. Toasts drop from the top (`top: 62`) and auto-hide after 1.8s.
- Persist `carnet.tab`, `carnet.trip` and `carnet.welcomed` in localStorage. Production should store them in Dexie settings.

## Screens

### 0. Welcome (first run)
The screen is bordered by a double frame. Content, top to bottom:
- `EST. MMXXVI` label
- *Carnet* wordmark (Cormorant 52, letter-spacing .12em)
- *a travelling notebook* tagline
- three fanned book covers
- OrnRule
- copy: 「걸으며 쓰고, 다시 펼쳐 보는 여행 수첩」
- buttons: **새 수첩 만들기** (primary) / **샘플 여행으로 둘러보기** (ghost)

### 1. 지금 (Now)
1. Header.
2. **Map** card (300px). Contents:
   - "me" dot with pulse
   - dashed 500m radius circle
   - artist-face speech-bubble pins (40px face, 2.5px gilt border, gilt tail). Tapping a pin selects it and pans the map.
   - chip `반경 500m 안의 이야기 N`
   - locate button
3. **근처 예술 이야기**: horizontal snap list of 260px cards. Each card has a 150px photo, distance badge, `읽음` badge, artist avatar, title and `place · artist, year`. Tapping opens the **Story page**. The section action is `오늘 만난 이야기`.
4. **이 자리 남기기**: 4-col grid of 찍기 / 작은 순간 / 한 줄 메모 / 걷기 모드. Each opens the capture sheet.
5. **그림 속 그 자리**: split card (painting | live view with dashed frame) leading to the **overlay camera**, where a slider controls painting opacity.
6. **여행 표현** preview card leading to the **Phrases page**.
7. **이 근처의 발견**: 2 cards, 예술가들의 교차점 and 클림트의 발자취.
8. **1년 전 오늘**: card leading to that day's page.

**Story page**: 380px hero photo, artist row, H1 28, paragraphs 16.5/1.8, and the note "위키백과 기반 · 현장 확인 전". The sticky CTA `읽었어요 · 오늘에 담기` toggles to `오늘 만난 이야기에 있어요`.
**Phrases page**:
- Segmented control for language (독일어 / 프랑스어 / 체코어 / 헝가리어), then situation chips (카페, 길 찾기, 교통, 숙소, 미술관, 가게, 긴급).
- Phrase card contents: Korean line, original (20/600), pronunciation, 예상 대답, 문화 팁, star (favourite) and a `써봤어요` badge.
- Phrase card actions: 듣기 / 느리게 (Web Speech API, rate .95 / .6), 크게 (full-screen text rotated 90°), and add to dictionary.

### 2. 오늘 (Today)
1. Header (subtitle `오늘 · 11월 21일 토요일`).
2. Day selector: 58px cells (N일째 / date / weekday). The active cell is ink-filled.
3. Summary card:
   - 오늘의 노래 row (record art, title, play button)
   - 4 stats: 머문 곳 / km 걸음 / 사진 / 이야기
   - **24h bar**: stays are positioned as `left = start/1440`. Unnamed stays render at 40% opacity.
4. Route map (200px, non-interactive) with numbered circular pins (26px, gilt ring) and a dotted accent polyline, fit to bounds.
5. **타임라인**:
   - Stays and moves alternate. A move row shows a dashed vertical line plus mode icon, label, duration and distance.
   - Stay card contents: time range, type icon, name, sub, photos (1 = 130px, otherwise 84px), handwritten memo, `오늘 만난 이야기` chip. Badges: `숙소 추정`, `공연 기록`.
   - **Unnamed stay**: dashed accent border, title 「여기는 어디였나요?」 and 3 candidate chips plus `직접`. Picking a candidate names the stay and shows a toast.
   - The `⋯` menu opens a sheet with 이름 바꾸기 / 앞 장소와 합치기 / 두 곳으로 나누기 / 이동 수단 바꾸기 / 숨기기.
   - A `여기도 갔었어요` dashed add button sits at the end.
6. **오늘의 질문** card with a handwritten answer.
7. Two mini cards: 오늘 처음 써 본 말 (leads to 사전) and 감상 기록 (leads to the **Appreciation page**, with segments 작품 / 공연, artwork search, artwork cards with viewing time, and a performance record card).

### 3. 여행 (Trip)
1. Header (subtitle shows the date range).
2. Hero: BookCover (118×158) plus a 2×3 stat grid.
3. City map (170px): city pills `빈 2일` and a dashed route line, with a transport chip `레일젯 2시간 22분`.
4. **날짜별 페이지**: 132×150 photo cards with day colour dot, date, weekday and city. Tapping opens the **Day page** (hero, stats, handwritten line, photo mosaic).
5. **되돌아보기**:
   - Retro card on `--cover` background. Leads to the **Retro flow**: 3 steps (chips / photo pick / lined text), then the **Retro card** with cover colour, big word, polaroid photo, stats and handwritten "다음엔 —" line, plus 저장 / 스크랩북 열기.
   - **Scrapbook** card with a mini preview. Leads to the **Scrapbook page**:
     - Canvas 340×540 on cream dotted paper.
     - Layout segments 콜라주 / 격자 / 한 장. Changing layout animates positions over .5s.
     - 다시 섞기 randomises positions (seeded).
     - 자유 편집 enables pointer dragging. Double-tap pins an item; pinned items survive shuffle and layout changes.
     - Items: taped polaroids, opera ticket, sticky note, round stamp, handwritten date.
6. **발견과 수집**: list of 10 rows, each leading to its page (see below).
7. **마음과 시간**: list of 4 rows.
8. **내보내기**: a 2×2 grid of 여행 한 권, 나만의 전시회, 백업 and 데이터.
9. Footer: 🔒 「모든 기록은 이 기기에만 저장돼요」.

### 4. 책장 (Shelf) and 새 수첩 만들기
- **Shelf**:
  - H1 책장 and the line `수첩 N권 · 도시 N곳 · N일`.
  - `지금 쓰는 수첩` card, then `지난 여행` as books standing on a shelf plank, plus a dashed `새 수첩` tile.
  - Gear icon leads to 설정.
- **New notebook flow** (3-step progress: 수첩 / 사진 / 정리):
  1. Live BookCover preview, then 이름 (the placeholder is auto-generated as `{city}, 겨울`), 표지 색 (4 swatches), 도시 chips (multi-select) and a calendar range picker (Dec 2026).
  2. Photo grid with check marks and the iOS hint "옵션 → 위치 포함". Buttons `사진 8장으로 시작` / `사진 없이 빈 수첩으로`.
  3. Processing animation with 4 checklist steps (시각·위치 읽기, then 머문 곳 감지, then 장소 이름 찾기, then 하루 페이지 만들기). `수첩 펼치기` is enabled at 100% and opens the new trip on the 오늘 tab.

### 5. 발견과 수집 detail pages (src/details.jsx)
- **여행의 프롤로그**: city chips, then featured films (poster 84×122, relation pill, why).
  - `더 보기` reveals more films.
  - **Film page**: hero, poster, 보고 싶어요 / 봤어요, then 관계 유형, 왜 이 작품일까, 줄거리, and 찾아갈 곳 (map + list).
  - 한 줄 감상 input appears after 봤어요.
  - Letter posters are generated (`oklch(0.38 0.08 hue)` + title). The real app uses TMDB posters when a token is set.
- **예술가의 발자취**: artist segments (클림트 / 실레 / 바그너), header with visited count, route map, then a life-ordered timeline with check toggles and image export.
- **예술가들의 교차점**:
  - Place chips (places without data shown at 45% opacity), hero.
  - **Lifespan timeline**: horizontal bars per person, with vertical year markers per link. Selecting a link highlights the people involved.
  - Link cards with a relation legend: 실제 만남 = solid, 공동 작업 = double, 같은 행사 = dashed, 교류 기록 없음 = dotted line.
- **나만의 여행 사전**: segments 배운 것들 / 담아 둔 말 전체. Card fields: original, meaning, language, where and when it was used, `오늘 처음` pill.
- **여행에 남겨 놓은 질문**: 3 state counters that also act as filters, an add input, and cards with a 3-state segmented control (궁금해요 → 알아보는 중 → 답을 찾았어요) plus a handwritten answer.
- **작은 용기**: numbered handwritten list (`#작은용기`) with an optional photo.
- **미래 보관함**:
  - Locked items show a blurred thumbnail plus lock and a `N일 남음` counter. Opened postcards show photo and message.
  - Compose sheet: postcard paper (lined, handwriting) and 여는 날 chips, then 봉인하기.
- **여행 유물함**: kind chips, then a 2-col rotated grid of rendered relics (ticket, receipt, rail, pass…).
  - **Scan page**: contrast and brightness sliders (CSS filter), kind chips, 원본 / 유물함에 넣기.
- **처음의 수집**: 3-col tiles. Unfulfilled ones are dashed and labelled "아직".
- **사운드 포스트카드**: photo, waveform (48 bars filling with progress), record button (5–15s, morphs circle to square), and a saved list.

### 6. 마음과 시간 · 공통 (src/heart.jsx)
- **나와의 대화**: one chat thread across 출발 전, 첫날, 중반, 마지막 날, 귀국 후 (the last is locked). Questions sit on the left as app bubbles, answers on the right as accent bubbles in handwriting, and replies quote earlier answers. A sticky input sits at the bottom.
- **여행 사운드트랙**: album sleeve plus a spinning record, a 1-song-per-day tracklist, and Apple Music / Spotify buttons.
- **도시의 첫 장과 마지막 장**: per city, a 2-col first/last photo with time and handwritten caption.
- **기억의 서랍**: a search field of selected tags, tag groups (자동·도시, 자동·장소, 자동·시간대, 내 태그), AND filtering, and a 3-col result grid.
- **나만의 여행 전시회**: gallery layout on `#F7F5F0` with serif title, matted works, captions and No. labels. 내보내기 exports HTML.
- **여행 한 권**: A5 page preview with prev/next, settings list, PDF / 인쇄.
- **백업 · 내보내기**: storage card, stacked usage bar (사진 / 유물 / 소리 / 기록), backup export/import, JSON / CSV.
- **설정**: toggles for 장소 이름 자동 찾기 (Nominatim/Photon), 공유 시 도시 단위로만 and 미래 엽서 알림, plus links to 오프라인 기억 보관함 and 백업.
- **오프라인 기억 보관함**: per-city download rows with progress, and a tile-cache card.

### 7. 화면 꾸미기 (Appearance sheet) — `src/appearance.jsx`
- **Trigger:** the top-right square sliders button in the header of 지금 / 오늘 / 여행. It opens a bottom sheet with title `화면 꾸미기` and a close button (32px circle, `--sunk`).
- **스타일:** 4 selectable rows, gap 8.
  - Row: padding 10/16, radius `--r-sm`, background `--sunk`. Selected rows use `--accent-soft` with an inset 1.5px `--accent` ring.
  - Left: a **StyleThumb** (54×70 mini page drawn with that style's real palette: bg, "Aa" in its heading font, a rule, a card with text lines, and an accent chip).
  - Middle: name (16/600, in that style's heading font) and description (13, `--ink3`).
    - 클래식: "예술 · 양피지와 금선"
    - 수첩: "부드러운 종이 수첩"
    - 모던: "또렷한 카드"
    - 갤러리: "조용한 전시장"
  - Right: a 24px radio. When checked it is an `--accent` fill with a check.
  - Selecting a row applies the style **live** to the whole app.
- **밝기:** segmented control `기기 설정 / 밝게 / 어둡게`. `system` follows `prefers-color-scheme`.
- **손글씨 포인트:** row with the description "메모와 한 줄 기록을 손글씨로" (the last word is rendered in the hand font) and a 50×30 toggle. The row has hairlines above and below.
- **표지 색 · 포인트 색 (현재 수첩):**
  - Helper text: "고른 색이 이 수첩의 표지와 앱 전체의 포인트 색이 돼요."
  - 6-column grid of 44px swatches with names. The selected swatch gets a white check and a double ring (`0 0 0 3px surface, 0 0 0 5px color`).
  - The colour is saved **per trip**.
- **미리보기:** live sample card showing a book cover, a timeline item and a handwritten memo, plus a primary and a secondary button.
- **완료:** full-width ink button that closes the sheet.
- **Persistence:** store `{style, mode, hand}` globally in settings, and `cover` on the trip.

## Interactions & Behavior (summary)
- Button press: `scale(.97)` on pointerdown.
- Sheet open .34s, page push .3s, toast 1.8s, scrapbook item .5s.
- Map pin tap: select the pin, pan to it, and outline the matching card.
- Story read: adds to `read[]`, shows the badge on the card and in 오늘 만난 이야기.
- Timeline candidate pick: names the stay and changes its type. Hide removes the stay from the timeline.
- The capture sheet's 소리 담기 opens Sound Postcard and 유물 스캔 opens Relic Scan. Saving with `#작은용기` shows a toast and files the note into 작은 용기.
- Cover change: re-themes the accent app-wide (the Tweak is wired to the current trip's cover).

## State Management
App-level context (`AppCtx`) holds:
- `trips`, `tripId`, `tab` and `stack` (navigation)
- `read` (story IDs), `timeline`, `retroDone`, `toast`
- `classic` / `dark` flags

In production, persist to Dexie tables: trips, days, stays, moves, photos, notes, stories_read, phrases (fav/used), questions, relics, postcards, sounds, settings. Day assembly comes from EXIF time and GPS (`lib/build.js`), and place names from `lib/places.js`.

## Assets
`img/` holds reference photos and public-domain paintings found by image search (Wikimedia/Flickr CC/PD). Replace them with the product's `public/art` and `public/sample` assets and their credits (`_meta.json`, `_credits.json`):
- `kiss.jpg`, `klimt-portrait.jpg`, `schiele.jpg`, `bellotto.jpg`
- `belvedere.jpg`, `belvedere-in.jpg`, `secession.jpg`, `secession-detail.jpg`
- `cafe.jpg`, `naschmarkt.jpg`, `ring.jpg`, `prague.jpg`, `salzburg.jpg`

Icons: **lucide** (the prototype uses UMD 0.460; use `lucide-react` in production). Map tiles: OpenStreetMap standard (respect the usage policy, or use your own tile provider in production).

## Files
| File | Contents |
|---|---|
| `Carnet.html` | Entry: fonts, Leaflet, lucide, global CSS (classic texture, pins, tile filters), Tweaks |
| `src/ui.jsx` | Tokens (`STYLE_PRESETS`, `themeVars`), primitives: Icon, Card, Btn, Chip, Seg, Photo, Avatar, BookCover, Sheet, Page, Toast, ListRow, SectionHead, Diamond, OrnRule |
| `src/map.jsx` | Leaflet wrapper `CMap` and pin HTML helpers |
| `src/data.jsx` | Mock data (trips, art, timeline, phrases, collections) |
| `src/now.jsx` | ClassicHeader, TopBar, Now tab, Story, Painting-spot camera, Phrases, Met stories |
| `src/today.jsx` | Today tab, DayBar, Appreciation page |
| `src/trip.jsx` | Trip tab, Retro flow and card, Scrapbook |
| `src/shelf.jsx` | Shelf, Welcome, New-notebook flow |
| `src/details.jsx` | Prologue/Film, Footsteps, Crossings, Dictionary, Questions, Courage, Future box, Relics + Scan |
| `src/heart.jsx` | Dialog, Soundtrack, First/Last, Sound postcard, Firsts, Drawer, Exhibition, Book print, Backup, Settings, Offline, Day page |
| `src/appearance.jsx` | 화면 꾸미기 sheet: style rows with StyleThumb, brightness, handwriting, cover colours, live preview |
| `src/app.jsx` | App shell, tab bars, capture sheet, appearance state, context |
| `ios_frame.jsx`, `tweaks_panel.jsx` | Prototype-only scaffolding (device frame, tweak panel); not for production |
