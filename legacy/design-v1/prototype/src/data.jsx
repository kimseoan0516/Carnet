// Carnet — sample data
const COVERS = {
  burgundy: { name: '버건디', c: 'oklch(0.44 0.11 25)', d: 'oklch(0.72 0.10 25)' },
  ink:      { name: '잉크',   c: 'oklch(0.42 0.09 255)', d: 'oklch(0.74 0.08 255)' },
  olive:    { name: '올리브', c: 'oklch(0.48 0.08 125)', d: 'oklch(0.76 0.08 125)' },
  ochre:    { name: '오커',   c: 'oklch(0.60 0.11 65)',  d: 'oklch(0.78 0.10 65)' },
  plum:     { name: '플럼',   c: 'oklch(0.42 0.10 340)', d: 'oklch(0.74 0.09 340)' },
  teal:     { name: '청록',   c: 'oklch(0.47 0.07 195)', d: 'oklch(0.76 0.07 195)' },
};

const CITIES = ['빈', '잘츠부르크', '인스부르크', '파리', '프라하', '부다페스트'];

const TRIPS_SEED = [
  { id: 'wien', title: '빈, 겨울 수첩', sub: '잘츠부르크 · 빈', dates: '2026. 11. 18 — 11. 21', days: 4, cover: 'burgundy', photo: 'img/belvedere.jpg', status: '여행 중', places: 23, pics: 148 },
  { id: 'praha', title: '프라하의 봄', sub: '프라하', dates: '2025. 11. 20 — 11. 26', days: 7, cover: 'ink', photo: 'img/prague.jpg', status: '회고 완료', places: 41, pics: 312 },
  { id: 'salz', title: '음악이 있는 사흘', sub: '잘츠부르크', dates: '2024. 08. 02 — 08. 04', days: 3, cover: 'olive', photo: 'img/salzburg.jpg', status: '회고 완료', places: 15, pics: 96 },
];

const NOW_HERE = [48.2001, 16.3672];

const ART_NEARBY = [
  { id: 'beethoven', place: '제체시온', title: '황금 양배추 아래의 베토벤 프리즈', artist: '구스타프 클림트', year: 1902, dist: 140, img: 'img/secession-detail.jpg', face: 'img/klimt-portrait.jpg', ll: [48.2003, 16.3657],
    body: ['제체시온 건물 꼭대기의 금빛 돔을 빈 사람들은 ‘황금 양배추’라고 불렀습니다. 1902년, 젊은 예술가들은 이곳에서 베토벤에게 바치는 전시를 열었고, 클림트는 지하 전시실 세 벽을 따라 34미터짜리 벽화를 그렸습니다.', '전시가 끝나면 떼어 낼 생각이었던 그림은 결국 살아남아, 지금도 같은 자리에서 교향곡 9번의 마지막 합창을 그려 내고 있습니다.', '입구 위 문장을 찾아보세요. “시대에는 그 시대의 예술을, 예술에는 자유를.”'] },
  { id: 'wagner', place: '칼스플라츠 역 파빌리온', title: '지하철역이 된 아르누보', artist: '오토 바그너', year: 1899, dist: 230, img: 'img/secession.jpg', mono: 'OW', ll: [48.2006, 16.3700],
    body: ['오토 바그너는 빈 도시철도의 역 서른여 곳을 설계했습니다. 칼스플라츠의 두 파빌리온은 초록 철골에 해바라기 무늬를 얹은, 그중 가장 화려한 역입니다.'] },
  { id: 'museum', place: '카페 무제움', title: '실레가 앉던 창가 자리', artist: '에곤 실레', year: 1912, dist: 310, img: 'img/cafe.jpg', face: 'img/schiele.jpg', ll: [48.2017, 16.3672],
    body: ['아돌프 로스가 장식을 걷어 내고 설계해 ‘허무주의 카페’라 불린 곳. 스물두 살의 실레는 이곳 창가에서 스케치북을 펼쳤다고 전해집니다.'] },
  { id: 'opera', place: '빈 국립오페라', title: '말러가 지휘봉을 든 10년', artist: '구스타프 말러', year: 1897, dist: 420, img: 'img/ring.jpg', mono: 'GM', ll: [48.2030, 16.3690],
    body: ['1897년부터 10년 동안 말러는 이 극장의 감독이었습니다. 공연 중 늦게 온 관객을 들여보내지 않는 규칙도 그가 만들었습니다.'] },
];

const PAINTING_SPOT = { title: '벨베데레에서 본 빈', artist: '베르나르도 벨로토', year: 1758, img: 'img/bellotto.jpg', dist: '1.2km' };

const DAYS = [
  { d: 18, w: '수', city: '잘츠부르크', img: 'img/salzburg.jpg', places: 5, steps: '12,104' },
  { d: 19, w: '목', city: '잘츠부르크 → 빈', img: 'img/secession.jpg', places: 4, steps: '8,930' },
  { d: 20, w: '금', city: '빈', img: 'img/cafe.jpg', places: 7, steps: '18,402' },
  { d: 21, w: '토', city: '빈', img: 'img/belvedere.jpg', places: 6, steps: '14,280', today: true },
];

// Today's timeline (Day 4)
const TIMELINE = [
  { kind: 'stay', id: 't1', time: '08:40', end: '09:15', name: '숙소', sub: '노이바우 · 7구', type: '숙소', ll: [48.2010, 16.3500], guess: true },
  { kind: 'move', mode: 'tram', label: '트램 49번', dur: '14분', dist: '2.1km' },
  { kind: 'stay', id: 't2', time: '09:30', end: '10:20', name: '카페 첸트랄', sub: '헤렌가세 14', type: '카페', ll: [48.2104, 16.3655], photos: ['img/cafe.jpg'], memo: '멜랑주는 생각보다 연했다. 옆자리 할머니가 신문을 세 번 접었다.' },
  { kind: 'move', mode: 'walk', label: '걸어서', dur: '32분', dist: '2.4km' },
  { kind: 'stay', id: 't3', time: '10:55', end: '13:45', name: '벨베데레 상궁', sub: '클림트 「키스」 앞에서 22분', type: '미술관', ll: [48.1915, 16.3809], photos: ['img/belvedere.jpg', 'img/kiss.jpg', 'img/belvedere-in.jpg'], story: '「키스」의 금박은 진짜 금이다' },
  { kind: 'move', mode: 'walk', label: '걸어서', dur: '18분', dist: '1.3km' },
  { kind: 'stay', id: 't4', time: '14:05', end: '14:50', name: null, sub: '좌표 48.198, 16.363', type: '?', ll: [48.1986, 16.3626], photos: ['img/naschmarkt.jpg'],
    candidates: [{ n: '나슈마르크트', t: '시장 · 40m' }, { n: '케텐브뤼켄가세 역', t: '지하철 · 90m' }, { n: '마요리카 하우스', t: '건축 · 120m' }] },
  { kind: 'move', mode: 'walk', label: '걸어서', dur: '6분', dist: '450m' },
  { kind: 'stay', id: 't5', time: '15:00', end: '15:40', name: '제체시온', sub: '베토벤 프리즈', type: '미술관', ll: [48.2003, 16.3657], photos: ['img/secession.jpg', 'img/secession-detail.jpg'] },
  { kind: 'move', mode: 'walk', label: '걸어서', dur: '5분', dist: '380m' },
  { kind: 'stay', id: 't6', time: '19:00', end: '22:10', name: '빈 국립오페라', sub: '모차르트 「돈 조반니」', type: '공연', ll: [48.2030, 16.3690], photos: ['img/ring.jpg'], show: true },
];

const PHRASE_LANGS = [
  { id: 'de', name: '독일어', tts: 'de-DE' },
  { id: 'fr', name: '프랑스어', tts: 'fr-FR' },
  { id: 'cs', name: '체코어', tts: 'cs-CZ' },
  { id: 'hu', name: '헝가리어', tts: 'hu-HU' },
];
const PHRASE_SITS = ['카페', '길 찾기', '교통', '숙소', '미술관', '가게', '긴급'];
const PHRASES = {
  de: {
    '카페': [
      { ko: '멜랑주 한 잔 주세요.', o: 'Einen Melange, bitte.', p: '아이넨 멜랑쥬, 비테', reply: 'Gerne! Sonst noch etwas? — 네! 더 필요한 건요?', used: true },
      { ko: '계산할게요.', o: 'Zahlen, bitte.', p: '찰렌, 비테', reply: 'Zusammen oder getrennt? — 같이요, 따로요?', tip: '빈 카페에서는 직원을 부를 때 손을 살짝 들면 돼요. 팁은 5~10%를 반올림해 말로 전합니다.', used: true },
      { ko: '여기 앉아도 될까요?', o: 'Ist hier noch frei?', p: '이스트 히어 노흐 프라이?' },
      { ko: '물 한 잔 주실 수 있나요?', o: 'Kann ich ein Glas Wasser haben?', p: '칸 이히 아인 글라스 바서 하벤?' },
    ],
    '길 찾기': [
      { ko: '벨베데레는 어느 쪽인가요?', o: 'Wo ist das Belvedere?', p: '보 이스트 다스 벨베데레?' },
      { ko: '걸어서 갈 수 있나요?', o: 'Kann man zu Fuß gehen?', p: '칸 만 추 푸스 게엔?' },
    ],
    '교통': [{ ko: '이 트램이 오페라에 가나요?', o: 'Fährt diese Straßenbahn zur Oper?', p: '페어트 디제 슈트라센반 추어 오퍼?' }],
    '숙소': [{ ko: '짐을 맡길 수 있을까요?', o: 'Kann ich mein Gepäck hier lassen?', p: '칸 이히 마인 게펙 히어 라센?' }],
    '미술관': [{ ko: '「키스」는 어디에 있나요?', o: 'Wo hängt „Der Kuss“?', p: '보 헹트 데어 쿠스?' }],
    '가게': [{ ko: '그냥 둘러보는 중이에요.', o: 'Ich schaue nur.', p: '이히 샤우에 누어' }],
    '긴급': [{ ko: '도와주세요!', o: 'Hilfe!', p: '힐페!', tip: '유럽 공통 긴급번호 112 · 오스트리아 경찰 133 · 구급 144' }],
  },
};
// simple fallbacks for other languages
PHRASES.fr = { '카페': [{ ko: '커피 한 잔 주세요.', o: 'Un café, s’il vous plaît.', p: '앙 카페, 실 부 플레' }, { ko: '계산서 주세요.', o: 'L’addition, s’il vous plaît.', p: '라디시옹, 실 부 플레' }] };
PHRASES.cs = { '카페': [{ ko: '커피 한 잔 주세요.', o: 'Jednu kávu, prosím.', p: '예드누 카부, 프로심' }, { ko: '계산할게요.', o: 'Zaplatím, prosím.', p: '자플라팀, 프로심' }] };
PHRASES.hu = { '카페': [{ ko: '커피 한 잔 주세요.', o: 'Egy kávét kérek.', p: '에지 카베트 케렉' }, { ko: '계산서 주세요.', o: 'A számlát, kérem.', p: '어 삼라트, 케렘' }] };

const COLLECT = [
  { id: 'prologue', t: '여행의 프롤로그', s: '빈을 배경으로 한 영화 3편', n: '보고 싶어요 2' },
  { id: 'footsteps', t: '예술가의 발자취', s: '클림트 · 실레 · 바그너', n: '9 / 14곳' },
  { id: 'cross', t: '예술가들의 교차점', s: '제체시온, 1902년', n: '3곳' },
  { id: 'dict', t: '나만의 여행 사전', s: '써 본 말 · 담은 말', n: '12' },
  { id: 'q', t: '여행에 남겨 놓은 질문', s: '알아보는 중 2 · 답을 찾았어요 1', n: '5' },
  { id: 'courage', t: '작은 용기', s: '#작은용기 로 남긴 순간', n: '4' },
  { id: 'future', t: '미래 보관함', s: '2027. 11. 21에 열리는 엽서', n: '1' },
  { id: 'relic', t: '여행 유물함', s: '티켓 · 영수증 · 엽서', n: '7' },
  { id: 'firsts', t: '처음의 수집', s: '처음 본 오페라, 처음 마신 멜랑주', n: '7' },
  { id: 'postcard', t: '사운드 포스트카드', s: '5~15초의 소리 엽서', n: '2' },
];

Object.assign(window, { COVERS, CITIES, TRIPS_SEED, NOW_HERE, ART_NEARBY, PAINTING_SPOT, DAYS, TIMELINE, PHRASE_LANGS, PHRASE_SITS, PHRASES, COLLECT });
