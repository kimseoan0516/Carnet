// 그림 속 그 자리 — 명화가 그려진 실제 장소 목록
// ll: 그림과 같은 장면을 찍을 수 있는 자리 · look: 그 자리에서 바라볼 피사체의 좌표(방향 안내용)
// r: ‘이 자리예요’로 보는 반경(미터)
// exact: 화가가 서 있던 자리를 거의 그대로 찾을 수 있으면 true, 건물 안이거나 지금은 사라져 ‘일대’로만 안내하면 false
// 작품 이미지는 모두 작가 사후 70년이 지난 퍼블릭 도메인 (출처는 assets/img/CREDITS.md)
export const PAINTINGS = [
  // ── 파리 ──
  { id: 'renoir-galette', city: '파리', title: '물랭 드 라 갈레트의 무도회', artist: '피에르오귀스트 르누아르', year: '1876', img: 'img/p-renoir-galette.jpg',
    place: '몽마르트르 · 물랭 드 라 갈레트', ll: [48.88765, 2.3363], r: 70, exact: false,
    how: '일요일 오후 몽마르트르 사람들이 춤추던 야외 무도장이 그려진 곳이에요. 무도장 터는 지금 풍차 주변 건물과 식당이 되어, 르픽 거리 83번지의 풍차 앞에서 같은 동네의 빛과 분위기를 담아요.' },
  { id: 'caillebotte-rain', city: '파리', title: '파리의 거리, 비 오는 날', artist: '귀스타브 카유보트', year: '1877', img: 'img/p-caillebotte-rain.jpg',
    place: '더블린 광장 (8구)', ll: [48.88078, 2.32468], r: 40, exact: true,
    how: '그림 속 삼거리는 튀랭 거리와 모스크바 거리가 만나는 곳으로, 더블린 광장에서 바라본 모습이에요. 건물 윤곽이 지금도 거의 그대로라 같은 구도를 찾기 쉬워요.' },
  { id: 'monet-saint-lazare', city: '파리', title: '생라자르 역', artist: '클로드 모네', year: '1877', img: 'img/p-monet-saint-lazare.jpg',
    place: '생라자르 역', ll: [48.87704, 2.32507], r: 120, exact: false,
    how: '모네는 증기 가득한 철골 지붕 아래의 역을 연작으로 그렸어요. 승강장은 승차권이 있어야 들어갈 수 있으니, 역 안 홀에서 철골 지붕과 열차를 맞춰 찍어요.' },
  { id: 'monet-capucines', city: '파리', title: '카퓌신 대로', artist: '클로드 모네', year: '1873–74', img: 'img/p-monet-capucines.jpg',
    place: '카퓌신 대로 35번지 앞', ll: [48.87006, 2.32981], r: 50, exact: false,
    how: '모네는 사진가 나다르의 스튜디오(카퓌신 대로 35번지) 창가에서 대로를 내려다보고 그렸어요. 창가는 올라갈 수 없으니 35번지 앞 보도에서 가로수와 행인이 흐르는 대로를 담아요.' },
  { id: 'caillebotte-europe', city: '파리', title: '유럽 다리', artist: '귀스타브 카유보트', year: '1876', img: 'img/p-caillebotte-europe.jpg',
    place: '유럽 광장 · 유럽 다리', ll: [48.87897, 2.32334], r: 60, exact: true,
    how: '생라자르 역으로 들어가는 철길 위에 놓인 다리예요. 다리는 후대에 새로 지어졌지만 위치는 그대로라, 다리 위에서 철길을 내려다보는 같은 구도를 찾을 수 있어요.' },
  { id: 'lautrec-moulin-rouge', city: '파리', title: '물랭 루주, 춤', artist: '앙리 드 툴루즈로트레크', year: '1890', img: 'img/p-lautrec-moulin-rouge.jpg',
    place: '물랭 루주 (클리시 대로 82번지)', ll: [48.88411, 2.33236], r: 50, exact: false,
    how: '그림 속 무도장은 붉은 풍차 안쪽의 공연장이에요. 입장하려면 공연 표가 필요해서, 풍차 앞에서 같은 장소임을 담아요.' },
  { id: 'pissarro-opera', city: '파리', title: '오페라 대로, 겨울 아침의 햇살', artist: '카미유 피사로', year: '1898', img: 'img/p-pissarro-opera.jpg',
    place: '앙드레 말로 광장', ll: [48.86383, 2.33489], look: [48.87203, 2.33179], r: 80, exact: false,
    how: '피사로는 그랑 호텔 뒤 루브르의 객실 창에서 오페라 대로를 내려다보며 그렸어요. 대로 남쪽 끝 앙드레 말로 광장에서 오페라 가르니에를 향해 바라보면 같은 방향이에요.' },
  // ── 런던 ──
  { id: 'monet-parliament', city: '런던', title: '국회의사당, 석양', artist: '클로드 모네', year: '1900–01', img: 'img/p-monet-parliament.jpg',
    place: '템스 강 남쪽 · 세인트 토머스 병원 강변', ll: [51.4993, -0.1195], look: [51.49917, -0.12472], r: 150, exact: false,
    how: '모네는 세인트 토머스 병원 테라스에서 템스 강 건너 국회의사당을 연작으로 그렸어요. 병원 앞 강변 산책로(앨버트 엠뱅크먼트)에서 서쪽의 국회의사당을 바라봐요.' },
  { id: 'monet-charing-cross', city: '런던', title: '채링 크로스 다리', artist: '클로드 모네', year: '1899–1901', img: 'img/p-monet-charing-cross.jpg',
    place: '사보이 호텔 · 템스 강변', ll: [51.5099, -0.12022], r: 180, exact: false,
    how: '모네는 사보이 호텔 객실 발코니에서 안개 낀 템스 강과 철교를 그렸어요. 호텔 뒤 강변(빅토리아 엠뱅크먼트)에서 강과 철교를 바라보며 같은 안개빛을 담아요.' },
  // ── 빈 ──
  { id: 'bellotto-belvedere', city: '빈', title: '벨베데레에서 본 빈', artist: '베르나르도 벨로토', year: '1758–61', img: 'img/bellotto.jpg',
    place: '상궁 벨베데레 · 정원', ll: [48.19154, 16.38089], look: [48.20849, 16.37313], r: 70, exact: true,
    how: '상궁 앞 정원에서 슈테판 대성당을 향해 시내를 내려다보는 이 구도는 ‘카날레토 전망’이라 불려요. 건물 윤곽선이 그림과 거의 같아 겹쳐 찍기 좋아요.' },
  { id: 'bellotto-freyung', city: '빈', title: '프라이융 광장', artist: '베르나르도 벨로토', year: '1758–61', img: 'img/p-bellotto-freyung.jpg',
    place: '프라이융 광장 (쇼텐 수도원 앞)', ll: [48.21162, 16.36519], look: [48.21204, 16.36498], r: 80, exact: false,
    how: '그림은 광장 남동쪽에서 쇼텐 교회를 정면으로 바라본 장면이에요. 광장에 서서 쇼텐 교회 탑을 화면 중앙에 두면 같은 구도예요.' },
  { id: 'bellotto-schoenbrunn', city: '빈', title: '쇤브룬 궁전, 정문 안뜰', artist: '베르나르도 벨로토', year: '1759–61', img: 'img/p-bellotto-schoenbrunn.jpg',
    place: '쇤브룬 궁전 · 안뜰', ll: [48.18499, 16.31157], r: 120, exact: false,
    how: '궁전 정문 쪽 안뜰(에렌호프)에서 본 모습이에요. 안뜰은 입장권 없이 들어갈 수 있고, 궁전 정면을 넓게 담아요.' },
  // ── 로마 ──
  { id: 'panini-pantheon', city: '로마', title: '판테온 내부', artist: '조반니 파올로 파니니', year: '1730년대', img: 'img/p-panini-pantheon.jpg',
    place: '판테온 내부', ll: [41.8986, 12.4768], r: 40, exact: true,
    how: '돔 꼭대기의 둥근 구멍(오쿨루스)에서 빛이 쏟아지는 모습이에요. 안으로 들어가 돔과 벽면이 한 화면에 들어오도록 서요. 입장권이 필요해요.' },
  { id: 'corot-colosseum', city: '로마', title: '파르네세 정원에서 본 콜로세움', artist: '장바티스트 카미유 코로', year: '1826', img: 'img/p-corot-colosseum.jpg',
    place: '팔라티노 언덕 · 파르네세 정원', ll: [41.89028, 12.48645], look: [41.89094, 12.4919], r: 100, exact: false,
    how: '팔라티노 언덕의 파르네세 정원에서 동쪽의 콜로세움을 바라본 그림이에요. 팔라티노 입장권이 있으면 들어갈 수 있어요.' },
  // ── 베네치아 ──
  { id: 'canaletto-sanmarco', city: '베네치아', title: '산마르코 광장', artist: '카날레토', year: '18세기 전반', img: 'img/p-canaletto-sanmarco.jpg',
    place: '산마르코 광장 서쪽 끝', ll: [45.434, 12.3374], look: [45.43455, 12.33982], r: 120, exact: false,
    how: '광장 서쪽 끝에서 동쪽의 산마르코 대성당과 종탑을 바라본 구도예요. 종탑이 대성당 오른쪽에 오도록 서면 같은 장면이에요.' },
  { id: 'monet-palazzo', city: '베네치아', title: '산 조르조 마조레에서 본 두칼레 궁전', artist: '클로드 모네', year: '1908', img: 'img/p-monet-palazzo-ducale.jpg',
    place: '산 조르조 마조레 섬 · 선착장', ll: [45.42795, 12.34418], look: [45.43421, 12.34059], r: 100, exact: false,
    how: '모네는 베네치아 본섬 맞은편 산 조르조 마조레 섬에서 두칼레 궁전과 석호를 그렸어요. 섬의 선착장에서 북쪽의 두칼레 궁전을 바라봐요.' },
  // ── 드레스덴 ──
  { id: 'canaletto-dresden', city: '드레스덴', title: '엘베 강 오른쪽에서 본 드레스덴', artist: '베르나르도 벨로토 (카날레토)', year: '1748', img: 'img/p-canaletto-dresden.jpg',
    place: '엘베 강 북쪽 둑 · 카날레토 전망', ll: [51.057302, 13.738549], look: [51.0535, 13.73735], r: 80, exact: true,
    how: '노이슈타트 쪽 엘베 강변에서 구시가의 호프 교회와 아우구스투스 다리를 바라본 장면이에요. 드레스덴 사람들은 이 자리를 ‘카날레토 전망’이라 불러요.' },
  // ── 도쿄 ──
  { id: 'hiroshige-shinohashi', city: '도쿄', title: '오하시와 아타케의 소나기', artist: '우타가와 히로시게', year: '1857', img: 'img/p-hiroshige-shinohashi.jpg',
    place: '신오하시 (스미다 강)', ll: [35.68908, 139.79381], r: 150, exact: false,
    how: '소나기 속에 스미다 강을 가로지른 다리는 지금의 신오하시 자리예요. 다리는 새로 지어졌지만 위치는 같고, 강변에서 다리 전체를 담을 수 있어요.' },
  { id: 'hiroshige-nihonbashi', city: '도쿄', title: '도카이도 53역 · 니혼바시', artist: '우타가와 히로시게', year: '1833–34', img: 'img/p-hiroshige-nihonbashi.jpg',
    place: '니혼바시', ll: [35.68389, 139.77444], r: 60, exact: false,
    how: '도카이도의 출발점 니혼바시를 새벽에 지나는 행렬 장면이에요. 다리 위나 다리 앞에서 담으면 돼요. 지금 다리 위로는 고가 고속도로가 지나가요.' },
  { id: 'hiroshige-mannen', city: '도쿄', title: '후카가와 만넨바시', artist: '우타가와 히로시게', year: '1857', img: 'img/p-hiroshige-mannen.jpg',
    place: '만넨바시 (후카가와)', ll: [35.68349, 139.79467], r: 60, exact: false,
    how: '난간에 매단 거북이 바구니가 눈앞에 크게 보이는 대담한 구도예요. 지금은 현대식 다리지만 같은 자리에서 난간 너머를 바라보며 담아요.' },
  // ── 교토 ──
  { id: 'hiroshige-sanjo', city: '교토', title: '도카이도 53역 · 교토 산조 대교', artist: '우타가와 히로시게', year: '1833–34', img: 'img/p-hiroshige-sanjo.jpg',
    place: '산조 대교', ll: [35.00907, 135.77174], r: 80, exact: false,
    how: '도카이도의 종점 산조 대교예요. 가모 강 위의 이 다리는 지금도 같은 자리에 있고, 다리 위나 강변에서 같은 장면을 맞춰 볼 수 있어요.' },
  // ── 뉴욕 ──
  { id: 'hassam-arch', city: '뉴욕', title: '워싱턴 아치, 봄', artist: '차일드 하삼', year: '1893', img: 'img/p-hassam-arch.jpg',
    place: '워싱턴 스퀘어 공원', ll: [40.7309, -73.9971], look: [40.73123, -73.9971], r: 60, exact: true,
    how: '워싱턴 스퀘어 공원 안쪽에서 북쪽의 아치와 그 너머 5번가를 바라본 장면이에요. 아치를 화면 가운데 두고 봄꽃 핀 나무를 앞쪽에 넣어요.' },
];

export const paintingsIn = city => PAINTINGS.filter(p => p.city === city);
export const PAINTING_CITIES = [...new Set(PAINTINGS.map(p => p.city))];

// a → b 방향 (북쪽 0°, 시계방향)
export function bearing(a, b) {
  const rad = d => d * Math.PI / 180;
  const y = Math.sin(rad(b[1] - a[1])) * Math.cos(rad(b[0]));
  const x = Math.cos(rad(a[0])) * Math.sin(rad(b[0])) - Math.sin(rad(a[0])) * Math.cos(rad(b[0])) * Math.cos(rad(b[1] - a[1]));
  return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
}
const DIRS = ['북', '북동', '동', '남동', '남', '남서', '서', '북서'];
export const compassName = deg => DIRS[Math.round((((deg % 360) + 360) % 360) / 45) % 8] + '쪽';
