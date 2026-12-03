// 그림 속 그 자리 — 명화가 그려진 실제 장소 목록
// ll: 그림과 같은 장면을 찍을 수 있는 자리 · look: 그 자리에서 바라볼 피사체의 좌표(방향 안내용)
// r: ‘이 자리예요’로 보는 반경(미터)
// exact: 화가가 서 있던 자리를 거의 그대로 찾을 수 있으면 true, 건물 안이거나 지금은 사라져 ‘일대’로만 안내하면 false
// 작품 이미지는 모두 작가 사후 70년이 지난 퍼블릭 도메인 (출처는 assets/img/CREDITS.md)
export const PAINTINGS = [
  // ── 파리 ──
  { id: 'renoir-galette', city: '파리', title: '물랭 드 라 갈레트의 무도회', artist: '피에르오귀스트 르누아르', year: '1876', img: 'img/p-renoir-galette.jpg',
    place: '몽마르트르 · 물랭 드 라 갈레트', ll: [48.88765, 2.3376], r: 70, exact: false, own: '오르세 미술관(큰 버전)',
    how: '일요일 오후 몽마르트르 사람들이 춤추던 야외 무도장이 그려진 곳이에요. 무도장 터는 지금 풍차 주변 건물과 식당이 되어, 르픽 거리 83번지의 풍차 앞에서 같은 동네의 빛과 분위기를 담아요. 다만 이 풍차(물랭 라데)는 그림 속 무도장의 풍차(블뤼트팽)가 아니라 그 옆 풍차예요.' },
  { id: 'caillebotte-rain', city: '파리', title: '파리의 거리, 비 오는 날', artist: '귀스타브 카유보트', year: '1877', img: 'img/p-caillebotte-rain.jpg',
    place: '더블린 광장 (8구)', ll: [48.88078, 2.32468], r: 40, exact: true, own: '시카고 미술관',
    how: '그림 속 삼거리는 튀랭 거리와 모스크바 거리가 만나는 곳으로, 더블린 광장에서 바라본 모습이에요. 건물 윤곽이 지금도 거의 그대로라 같은 구도를 찾기 쉬워요.' },
  { id: 'monet-saint-lazare', city: '파리', title: '생라자르 역', artist: '클로드 모네', year: '1877', img: 'img/p-monet-saint-lazare.jpg',
    place: '생라자르 역', ll: [48.87704, 2.32507], r: 120, exact: false,
    how: '모네는 증기 가득한 철골 지붕 아래의 역을 연작으로 그렸어요. 승강장은 승차권이 있어야 들어갈 수 있으니, 역 안 홀에서 철골 지붕과 열차를 맞춰 찍어요.' },
  { id: 'monet-capucines', city: '파리', title: '카퓌신 대로', artist: '클로드 모네', year: '1873–74', img: 'img/p-monet-capucines.jpg',
    place: '카퓌신 대로 35번지 앞', ll: [48.87006, 2.32981], r: 50, exact: false,
    how: '모네는 사진가 나다르의 스튜디오(카퓌신 대로 35번지) 창가에서 대로를 내려다보고 그렸어요. 창가는 올라갈 수 없으니 35번지 앞 보도에서 가로수와 행인이 흐르는 대로를 담아요.' },
  { id: 'caillebotte-europe', city: '파리', title: '유럽 다리', artist: '귀스타브 카유보트', year: '1876', img: 'img/p-caillebotte-europe.jpg',
    place: '유럽 광장 · 유럽 다리', ll: [48.87897, 2.32334], r: 60, exact: true, own: '제네바 프티 팔레 미술관',
    how: '생라자르 역으로 들어가는 철길 위에 놓인 다리예요. 다리는 1930년에 철제 격자형에서 지금 모양으로 바뀌었지만 위치는 그대로라, 다리 위에서 철길을 내려다보는 같은 구도를 찾을 수 있어요.' },
  { id: 'lautrec-moulin-rouge', city: '파리', title: '물랭 루주, 춤', artist: '앙리 드 툴루즈로트레크', year: '1890', img: 'img/p-lautrec-moulin-rouge.jpg',
    place: '물랭 루주 (클리시 대로 82번지)', ll: [48.88411, 2.33236], r: 50, exact: false, own: '필라델피아 미술관',
    how: '그림 속 무도장은 1889년에 문을 연 붉은 풍차 안쪽의 공연장이에요. 입장하려면 공연 표가 필요해서, 풍차 앞에서 같은 장소임을 담아요.' },
  { id: 'pissarro-opera', city: '파리', title: '오페라 대로, 겨울 아침의 햇살', artist: '카미유 피사로', year: '1898', img: 'img/p-pissarro-opera.jpg',
    place: '앙드레 말로 광장', ll: [48.86383, 2.33489], look: [48.87203, 2.33179], r: 80, exact: false, own: '랭스 미술관',
    how: '피사로는 그랑 오텔 뒤 루브르(Grand Hôtel du Louvre) 객실 창에서 오페라 대로를 내려다보며 그렸어요. 대로 남쪽 끝 앙드레 말로 광장에서 오페라 가르니에를 향해 바라보면 같은 방향이에요.' },
  // ── 런던 ──
  { id: 'monet-parliament', city: '런던', title: '국회의사당, 석양', artist: '클로드 모네', year: '1900–04', img: 'img/p-monet-parliament.jpg',
    place: '템스 강 남쪽 · 세인트 토머스 병원 강변', ll: [51.4993, -0.1195], look: [51.49917, -0.12472], r: 150, exact: false,
    how: '모네는 세인트 토머스 병원 테라스에서 템스 강 건너 국회의사당을 연작으로 그렸어요(1900–01년에 그리기 시작해 1904년까지 지베르니에서 마무리했어요). 병원 앞 강변 산책로(앨버트 엠뱅크먼트)에서 서쪽의 국회의사당을 바라봐요.' },
  { id: 'monet-charing-cross', city: '런던', title: '채링 크로스 다리', artist: '클로드 모네', year: '1899–1901', img: 'img/p-monet-charing-cross.jpg',
    place: '사보이 호텔 · 템스 강변', ll: [51.5099, -0.12022], r: 180, exact: false,
    how: '모네는 사보이 호텔 객실 발코니에서 안개 낀 템스 강과 철교를 그렸어요. 호텔 뒤 강변(빅토리아 엠뱅크먼트)에서 강과 철교를 바라보며 같은 안개빛을 담아요. 그림 속 철교는 지금의 헝거퍼드 철교 자리예요.' },
  // ── 빈 ──
  { id: 'bellotto-belvedere', city: '빈', title: '벨베데레에서 본 빈', artist: '베르나르도 벨로토', year: '1758–61', img: 'img/bellotto.jpg',
    place: '상궁 벨베데레 · 정원', ll: [48.19154, 16.38089], look: [48.20849, 16.37313], r: 70, exact: false,
    how: '상궁 앞에서 슈테판 대성당을 향해 시내를 내려다보는 이 구도는 ‘카날레토 전망’이라 불려요. 그림에는 도시 성벽이 있고 링슈트라세는 없으니, 슈테판 대성당과 카를 성당의 위치를 맞춰 보세요. 벨로토는 정원이 아니라 상궁 위층에서 내려다봤다는 해석이 많아요.' },
  { id: 'bellotto-freyung', city: '빈', title: '프라이융 광장', artist: '베르나르도 벨로토', year: '1758–61', img: 'img/p-bellotto-freyung.jpg',
    place: '프라이융 광장 (쇼텐 수도원 앞)', ll: [48.21162, 16.36519], look: [48.21204, 16.36498], r: 80, exact: false,
    how: '그림(원제 「Freyung, von Südosten」)은 광장 남동쪽에서 쇼텐 교회를 바라본 장면이에요. 미술사 박물관에는 북서쪽에서 본 그림도 따로 있어요. 광장에 서서 쇼텐 교회 탑을 화면 중앙에 두면 같은 구도예요.' },
  { id: 'bellotto-schoenbrunn', city: '빈', title: '쇤브룬 궁전, 정문 안뜰', artist: '베르나르도 벨로토', year: '1759–61', img: 'img/p-bellotto-schoenbrunn.jpg',
    place: '쇤브룬 궁전 · 안뜰', ll: [48.18499, 16.31157], r: 120, exact: false,
    how: '궁전 정문 쪽 안뜰(에렌호프)에서 본 모습이에요. 안뜰은 입장권 없이 들어갈 수 있고, 궁전 정면을 넓게 담아요. 11월 6일~1월 6일에는 안뜰에 크리스마스 마켓이 서서 궁전 정면이 가려져요.' },
  // ── 로마 ──
  { id: 'panini-pantheon', city: '로마', title: '판테온 내부', artist: '조반니 파올로 파니니', year: '1730년대', img: 'img/p-panini-pantheon.jpg',
    place: '판테온 내부', ll: [41.8986, 12.4768], r: 40, exact: true, own: '워싱턴 국립미술관(1734년경)',
    how: '돔 꼭대기의 둥근 구멍(오쿨루스)에서 빛이 쏟아지는 모습이에요. 안으로 들어가 돔과 벽면이 한 화면에 들어오도록 서요. 입장권이 필요해요(2023년 7월부터 5유로).' },
  { id: 'corot-colosseum', city: '로마', title: '파르네세 정원에서 본 콜로세움', artist: '장바티스트 카미유 코로', year: '1826', img: 'img/p-corot-colosseum.jpg',
    place: '팔라티노 언덕 · 파르네세 정원', ll: [41.89028, 12.48645], look: [41.89094, 12.4919], r: 100, exact: false, own: '루브르 박물관',
    how: '팔라티노 언덕의 파르네세 정원에서 동쪽의 콜로세움을 바라본 그림이에요. 팔라티노 입장권이 있으면 들어갈 수 있어요.' },
  // ── 베네치아 ──
  { id: 'canaletto-sanmarco', city: '베네치아', title: '산마르코 광장', artist: '카날레토', year: '18세기 전반', img: 'img/p-canaletto-sanmarco.jpg',
    place: '산마르코 광장 서쪽 끝', ll: [45.434, 12.3374], look: [45.43455, 12.33982], r: 120, exact: false,
    how: '광장 서쪽 끝에서 동쪽의 산마르코 대성당과 종탑을 바라본 구도예요. 종탑이 대성당 오른쪽에 오도록 서면 같은 장면이에요.' },
  { id: 'monet-palazzo', city: '베네치아', title: '산 조르조 마조레에서 본 두칼레 궁전', artist: '클로드 모네', year: '1908', img: 'img/p-monet-palazzo-ducale.jpg',
    place: '산 조르조 마조레 섬 · 선착장', ll: [45.42795, 12.34418], look: [45.43421, 12.34059], r: 100, exact: false,
    how: '모네는 베네치아 본섬 맞은편 산 조르조 마조레 섬에서 두칼레 궁전과 석호를 그렸어요. 섬의 선착장에서 북서쪽의 두칼레 궁전을 바라봐요.' },
  // ── 드레스덴 ──
  { id: 'canaletto-dresden', city: '드레스덴', title: '엘베 강 오른쪽에서 본 드레스덴', artist: '베르나르도 벨로토 (카날레토)', year: '1748', img: 'img/p-canaletto-dresden.jpg',
    place: '엘베 강 북쪽 둑 · 카날레토 전망', ll: [51.057302, 13.738549], look: [51.0535, 13.73735], r: 80, exact: true,
    how: '노이슈타트 쪽 엘베 강변에서 구시가의 호프 교회와 아우구스투스 다리를 바라본 장면이에요. 드레스덴 사람들은 이 자리를 ‘카날레토 전망’이라 불러요.' },
  // ── 도쿄 ──
  { id: 'hiroshige-shinohashi', city: '도쿄', title: '오하시와 아타케의 소나기', artist: '우타가와 히로시게', year: '1857', img: 'img/p-hiroshige-shinohashi.jpg',
    place: '신오하시 (스미다 강)', ll: [35.68908, 139.79381], r: 150, exact: false,
    how: '소나기 속에 스미다 강을 가로지른 다리는 거의 같은 자리예요. 지금의 신오하시는 에도 시대 다리보다 조금 상류로 옮겨 놓았다는 설명이 있고, 강변에서 다리 전체를 담을 수 있어요.' },
  { id: 'hiroshige-nihonbashi', city: '도쿄', title: '도카이도 53역 · 니혼바시', artist: '우타가와 히로시게', year: '1833–34', img: 'img/p-hiroshige-nihonbashi.jpg',
    place: '니혼바시', ll: [35.68389, 139.77444], r: 60, exact: false,
    how: '도카이도의 출발점 니혼바시를 새벽에 지나는 행렬 장면이에요. 다리 위나 다리 앞에서 담으면 돼요. 지금 다리 위로는 고가 고속도로가 지나가요(지하로 옮기는 공사가 진행 중이고 2040년 무렵이 목표예요).' },
  { id: 'hiroshige-mannen', city: '도쿄', title: '후카가와 만넨바시', artist: '우타가와 히로시게', year: '1857', img: 'img/p-hiroshige-mannen.jpg',
    place: '만넨바시 (후카가와)', ll: [35.68349, 139.79467], r: 60, exact: false,
    how: '나무 물통의 손잡이에 끈으로 매달린 거북이 눈앞에 크게 보이고, 그 뒤로 후지산이 보이는 대담한 구도예요. 지금은 현대식 다리지만 같은 자리에서 난간 너머를 바라보며 담아요.' },
  // ── 교토 ──
  { id: 'hiroshige-sanjo', city: '교토', title: '도카이도 53역 · 교토 산조 대교', artist: '우타가와 히로시게', year: '1833–34', img: 'img/p-hiroshige-sanjo.jpg',
    place: '산조 대교', ll: [35.00907, 135.77174], r: 80, exact: false,
    how: '도카이도의 종점 산조 대교예요. 가모 강 위의 이 다리는 지금도 같은 자리에 있고, 다리 위나 강변에서 같은 장면을 맞춰 볼 수 있어요.' },
  // ── 뉴욕 ──
  { id: 'hassam-arch', city: '뉴욕', title: '워싱턴 아치, 봄', artist: '차일드 하삼', year: '1893년경', img: 'img/p-hassam-arch.jpg',
    place: '5번가 (워싱턴 스퀘어 북쪽)', ll: [40.7330, -73.9963], look: [40.7312, -73.9971], r: 60, exact: false, own: '필립스 컬렉션',
    how: '하삼은 공원 안이 아니라 5번가에서 남쪽을 보고 그렸어요. 아치는 5번가 끝에 나무에 일부 가려진 채 비스듬히 보여요. 5번가 9~10번 스트리트 부근에서 남쪽 아치를 바라봐요.' },
  // ── 추가 풍경화 (좌표는 대략값) ──
  // ── 파리 (+근교) ──
  { id: 'renoir-pontneuf', img: 'img/p-renoir-pontneuf.jpg', city: '파리', title: '퐁뇌프', artist: '피에르오귀스트 르누아르', year: '1872', place: '루브르 강변(Quai du Louvre) 카페 위층', ll: [48.8590, 2.3420], r: 80, exact: false, own: '워싱턴 국립미술관', how: '퐁뇌프를 내려다보는 쪽의 카페 위층에서 그렸어요. 동생 에드몽이 지나가는 사람을 붙잡고 길을 묻는 척해 시간을 끌었고, 그동안 르누아르가 인물을 그렸다는 일화가 있어요.' },
  { id: 'monet-montorgueil', img: 'img/p-monet-montorgueil.jpg', city: '파리', title: '몽토르괴유 거리, 1878년 6월 30일 축제', artist: '클로드 모네', year: '1878', place: '몽토르괴유 거리 북쪽 구간', ll: [48.8660, 2.3475], r: 60, exact: false, own: '오르세 미술관', how: '파리 만국박람회 축제 날 거리를 뒤덮은 삼색기를 발코니에서 그렸어요. 지금도 보행자 거리라 같은 구도를 찾기 쉬워요.' },
  { id: 'monet-tuileries', img: 'img/p-monet-tuileries.jpg', city: '파리', title: '튈르리 정원', artist: '클로드 모네', year: '1876', place: '리볼리 거리 198번지 근처', ll: [48.8640, 2.3290], r: 80, exact: false, own: '마르모탕 모네 미술관', how: '후원자 빅토르 쇼케의 아파트 창에서 내려다본 정원이에요.' },
  { id: 'pissarro-montmartre-night', img: 'img/p-pissarro-montmartre-night.jpg', city: '파리', title: '몽마르트르 대로, 밤', artist: '카미유 피사로', year: '1897', place: '몽마르트르 대로와 드루오 거리 모퉁이', ll: [48.8718, 2.3404], r: 60, exact: false, own: '런던 내셔널 갤러리', how: '피사로가 이 대로를 그린 연작 가운데 유일한 밤 그림이에요. 가스등 불빛을 점처럼 찍었습니다.' },
  { id: 'matisse-notredame', img: 'img/p-matisse-notredame.jpg', city: '파리', title: '노트르담 풍경', artist: '앙리 마티스', year: '1914', place: '생미셸 강변 19번지 앞', ll: [48.8531, 2.3448], r: 60, exact: false, own: '뉴욕 현대미술관', how: '마티스의 작업실이 이 건물에 있었어요. 같은 창에서 본 노트르담을 십수 년 동안 여러 번 그렸습니다.' },
  { id: 'seurat-grandejatte', img: 'img/p-seurat-grandejatte.jpg', city: '파리', title: '그랑드 자트 섬의 일요일 오후', artist: '조르주 쇠라', year: '1884–86', place: '그랑드 자트 섬 남쪽 강변', ll: [48.8920, 2.2690], r: 100, exact: false, own: '시카고 미술관', how: '쇠라는 2년 동안 섬에 나가 스케치만 수십 장 했어요. 섬은 지금 공원과 산책로가 됐습니다.' },
  { id: 'utrillo-lapin-agile', img: 'img/p-utrillo-lapin-agile.jpg', city: '파리', title: '라팽 아질 연작', artist: '모리스 위트릴로', year: '1910년대', place: '솔 거리 22번지 앞', ll: [48.8886, 2.3398], r: 50, exact: false, own: '오랑주리 미술관 등', how: '피카소와 아폴리네르가 드나들던 카바레가 지금도 영업해요. 바토 라부아르와 묶기 좋아요.' },
  { id: 'vangogh-auvers-church', img: 'img/p-vangogh-auvers-church.jpg', city: '파리', title: '오베르의 교회', artist: '빈센트 반 고흐', year: '1890', place: '오베르쉬르우아즈 교회 뒤편', ll: [49.0721, 2.1705], r: 80, exact: false, own: '오르세 미술관', how: '파리에서 기차로 약 1시간. 고흐와 테오가 나란히 묻힌 묘지가 바로 위에 있어 ‘발자취’와 이어져요.' },
  // ── 런던 ──
  { id: 'canaletto-somerset', img: 'img/p-canaletto-somerset.jpg', city: '런던', title: '서머싯 하우스 테라스에서 본 템스 강과 시티', artist: '카날레토', year: '1750년경', place: '서머싯 하우스 강변 테라스', ll: [51.5105, -0.1169], r: 80, exact: true, own: '영국 왕실 컬렉션', how: '세인트 폴 대성당 돔이 그림과 같은 자리에 있어요. 테라스는 무료로 개방됩니다.' },
  { id: 'whistler-battersea', img: 'img/p-whistler-battersea.jpg', city: '런던', title: '녹턴: 청색과 금색 — 옛 배터시 다리', artist: '제임스 맥닐 휘슬러', year: '1872–75년경', place: '첼시 강변, 배터시 다리 북단', ll: [51.4818, -0.1712], r: 100, exact: false, own: '테이트 브리튼', how: '휘슬러의 ‘녹턴’ 연작은 비평가 러스킨과의 유명한 명예훼손 재판으로 이어졌어요. 휘슬러는 이기고도 배상금으로 1파딩(동전 한 닢)을 받았습니다.' },
  { id: 'pissarro-lordship', img: 'img/p-pissarro-lordship.jpg', city: '런던', title: '로드십 레인 역, 덜위치', artist: '카미유 피사로', year: '1871', place: '시드넘 힐 콕스 워크 보행 육교', ll: [51.4380, -0.0700], r: 80, exact: false, own: '코톨드 미술관', how: '보불전쟁을 피해 런던에 온 피사로가 그린 기차 그림이에요. 그가 서 있던 육교가 지금도 남아 있어요.' },
  { id: 'derain-charingcross', img: 'img/p-derain-charingcross.jpg', city: '런던', title: '채링 크로스 다리', artist: '앙드레 드랭', year: '1906', place: '빅토리아 엠뱅크먼트', ll: [51.5080, -0.1220], r: 100, exact: false, own: '워싱턴 국립미술관', how: '화상 볼라르가 ‘모네의 런던을 다시 그려 오라’며 드랭을 보냈어요. 모네의 채링 크로스 다리와 짝으로 보세요.' },
  // ── 빈 · 오스트리아 근교 ──
  { id: 'moll-naschmarkt', img: 'img/p-moll-naschmarkt.jpg', city: '빈', title: '빈의 나슈마르크트', artist: '카를 몰', year: '1894', place: '나슈마르크트 카를스플라츠 쪽 끝', ll: [48.1995, 16.3655], r: 70, exact: false, own: '벨베데레 미술관', how: '클림트와 분리파를 함께 만든 몰의 그림이에요. 1890년대 시장 풍경 너머로 카를 성당이 보여 지금과 비교하기 좋아요.' },
  { id: 'bellotto-lobkowitz', img: 'img/p-bellotto-lobkowitz.jpg', city: '빈', title: '로브코비츠 광장', artist: '베르나르도 벨로토', year: '1759–60', place: '로브코비츠 광장', ll: [48.2052, 16.3681], r: 60, exact: false, own: '빈 미술사 박물관', how: '그림 속 로브코비츠 궁전은 지금 연극박물관이에요. 베토벤 교향곡 3번 「영웅」이 이 궁전에서 처음 연주됐습니다.' },
  { id: 'klimt-attersee', img: 'img/p-klimt-attersee.jpg', city: '할슈타트', title: '아터제 호숫가의 캄머 성', artist: '구스타프 클림트', year: '1908–10년경', place: '아터제 호수 제발헨 일대', ll: [47.9500, 13.5800], r: 300, exact: false, own: '벨베데레 미술관 외', how: '클림트는 여름마다 이 호수에 머물며 망원경으로 풍경을 잘라 그렸어요. 호숫가에 클림트 산책길(Klimt-Themenweg)이 있어요. 잘츠부르크에서 차로 약 1시간.' },
  { id: 'schiele-krumau', img: 'img/p-schiele-krumau.jpg', city: '프라하', title: '크루마우 풍경 연작', artist: '에곤 실레', year: '1910–17', place: '체스키크룸로프 망토 다리(Plášťový most) 부근', ll: [48.8127, 14.3150], r: 150, exact: false, own: '여러 미술관', how: '실레 어머니의 고향이에요. 실레가 동네 소녀를 모델로 그린다는 소문에 마을에서 쫓겨났습니다. 지금은 에곤 실레 아트센터가 있어요. 프라하에서 버스로 약 3시간.' },
  // ── 프라하 · 드레스덴 · 베를린 · 뮌헨 ──
  { id: 'bellotto-neumarkt', img: 'img/p-bellotto-neumarkt.jpg', city: '드레스덴', title: '유덴호프에서 본 드레스덴 노이마르크트', artist: '베르나르도 벨로토', year: '1749', place: '유덴호프', ll: [51.0525, 13.7395], r: 60, exact: false, own: '드레스덴 고전 거장 회화관', how: '전쟁으로 무너진 프라우엔키르헤와 주변 건물을 다시 지을 때 이 그림이 중요한 참고 자료가 됐어요. 그림과 지금을 겹쳐 보는 재미가 가장 큰 항목이에요.' },
  { id: 'kirchner-potsdamer', img: 'img/p-kirchner-potsdamer.jpg', city: '베를린', title: '포츠담 광장', artist: '에른스트 루트비히 키르히너', year: '1914', place: '포츠담 광장', ll: [52.5096, 13.3760], r: 100, exact: false, own: '베를린 신국립미술관', how: '표현주의 화가가 본 대도시의 불안이에요. 광장은 분단 때 빈터였다가 다시 지어졌어요.' },
  { id: 'kandinsky-schwabing', img: 'img/p-kandinsky-schwabing.jpg', city: '뮌헨', title: '성 우르술라 교회가 있는 뮌헨 슈바빙', artist: '바실리 칸딘스키', year: '1908', place: '슈바빙 성 우르술라 교회 앞', ll: [48.1622, 11.5869], r: 80, exact: false, own: '렌바흐하우스', how: '추상으로 넘어가기 직전 칸딘스키의 동네 풍경이에요. 렌바흐하우스에서 원작을 보고 걸어갈 수 있어요.' },
  // ── 로마 · 피렌체 · 베네치아 ──
  { id: 'corot-trinita', img: 'img/p-corot-trinita.jpg', city: '로마', title: '빌라 메디치에서 본 트리니타 데이 몬티', artist: '장바티스트 카미유 코로', year: '1826–28', place: '빌라 메디치 앞 테라스', ll: [41.9078, 12.4826], r: 60, exact: false, own: '루브르 박물관', how: '코로의 「파르네세 정원에서 본 콜로세움」과 같은 여행에서 그린 그림이에요. 스페인 계단 꼭대기라 「로마의 휴일」 항목과 묶을 수 있어요.' },
  { id: 'turner-campo-vaccino', img: 'img/p-turner-campo-vaccino.jpg', city: '로마', title: '현대 로마 — 캄포 바치노', artist: '윌리엄 터너', year: '1839', place: '캄피돌리오 뒤편 포로 로마노 전망 테라스', ll: [41.8929, 12.4846], r: 80, exact: false, own: '게티 미술관', how: '터너의 마지막 로마 그림이에요. 2010년 경매에서 약 3,000만 파운드에 팔렸습니다.' },
  { id: 'bellotto-signoria', img: 'img/p-bellotto-signoria.jpg', city: '피렌체', title: '피렌체 시뇨리아 광장', artist: '베르나르도 벨로토', year: '1742년경', place: '시뇨리아 광장', ll: [43.7696, 11.2556], r: 60, exact: false, own: '부다페스트 국립미술관', how: '피렌체 그림인데 부다페스트에 있어요. 두 도시 항목을 잇는 연결 고리가 됩니다.' },
  { id: 'canaletto-stonemason', img: 'img/p-canaletto-stonemason.jpg', city: '베네치아', title: '석공의 작업장', artist: '카날레토', year: '1725년경', place: '캄포 산 비달, 대운하 건너 아카데미아 쪽', ll: [45.4319, 12.3290], r: 60, exact: false, own: '런던 내셔널 갤러리', how: '관광 엽서가 아닌 베네치아 사람들의 일상을 그린 드문 카날레토예요. 그림 속 종탑은 지금은 없습니다.' },
  { id: 'monet-sangiorgio', img: 'img/p-monet-sangiorgio.jpg', city: '베네치아', title: '해 질 녘의 산 조르조 마조레', artist: '클로드 모네', year: '1908', place: '스키아보니 강변, 산 자카리아 선착장 부근', ll: [45.4337, 12.3425], r: 80, exact: false, own: '카디프 국립박물관', how: '모네의 「산 조르조 마조레에서 본 두칼레 궁전」의 반대 방향이에요. ‘섬에서 본 궁전’과 ‘궁전 쪽에서 본 섬’을 한 세트로 볼 수 있어요.' },
  // ── 암스테르담 (+델프트) ──
  { id: 'monet-zuiderkerk', img: 'img/p-monet-zuiderkerk.jpg', city: '암스테르담', title: '암스테르담 쥐더교회', artist: '클로드 모네', year: '1874', place: '흐루언뷔르흐발 운하 다리', ll: [52.3684, 4.8999], r: 60, exact: false, own: '필라델피아 미술관', how: '렘브란트 하우스에서 걸어서 5분이에요. 지금도 엽서 같은 구도가 그대로 남아 있어요.' },
  { id: 'breitner-singel', img: 'img/p-breitner-singel.jpg', city: '암스테르담', title: '팔레이스 거리의 싱엘 다리', artist: '조지 헨드릭 브레이트너르', year: '1898', place: '싱엘 운하 × 팔레이스 거리', ll: [52.3735, 4.8880], r: 60, exact: false, own: '라익스 미술관', how: '브레이트너르는 사진을 찍어 두고 그림을 그린 ‘사진 쓰는 화가’였어요. 앱의 ‘사진 찍기’ 콘셉트와 딱 맞아요.' },
  { id: 'vermeer-delft', img: 'img/p-vermeer-delft.jpg', city: '암스테르담', title: '델프트 풍경', artist: '요하네스 페르메이르', year: '1660–61년경', place: '델프트 호이카더 강변', ll: [52.0076, 4.3609], r: 80, exact: false, own: '헤이그 마우리츠하위스', how: '프루스트가 ‘세상에서 가장 아름다운 그림’이라 했던 작품이에요. 암스테르담에서 기차로 1시간.' },
  { id: 'vermeer-littlestreet', img: 'img/p-vermeer-littlestreet.jpg', city: '암스테르담', title: '작은 거리', artist: '요하네스 페르메이르', year: '1658년경', place: '델프트 플라밍스트라트 40–42번지', ll: [52.0109, 4.3626], r: 40, exact: true, own: '라익스 미술관', how: '2015년 옛 세금 장부를 분석해 이 그림의 실제 장소가 밝혀졌어요. ‘그림 속 그 자리’ 콘셉트에 가장 잘 맞는 이야기예요.' },
  // ── 도쿄 · 서울 · 타이베이 · 뉴욕 ──
  { id: 'hiroshige-kinryuzan', img: 'img/p-hiroshige-kinryuzan.jpg', city: '도쿄', title: '아사쿠사 긴류잔', artist: '우타가와 히로시게', year: '1856', place: '센소지 가미나리몬 앞', ll: [35.7111, 139.7964], r: 50, exact: true, how: '눈 내린 가미나리몬의 붉은 등롱을 크게 앞에 둔 구도예요. 지금도 같은 등롱이 걸려 있어요.' },
  { id: 'hiroshige-kameido', img: 'img/p-hiroshige-kameido.jpg', city: '도쿄', title: '가메이도 매화 정원', artist: '우타가와 히로시게', year: '1857', place: '고토구 가메이도 3초메 부근', ll: [35.6985, 139.8260], r: 150, exact: false, how: '반 고흐가 이 그림도 따라 그렸어요. 정원은 없어지고 터를 알리는 비석만 있어 ‘사라진 풍경’ 항목으로 좋아요. 좌표는 지도에서 확정이 필요해요.' },
  { id: 'hokusai-mannen', img: 'img/p-hokusai-mannen.jpg', city: '도쿄', title: '후카가와 만넨바시 아래', artist: '가쓰시카 호쿠사이', year: '1830년대', place: '만넨바시', ll: [35.6835, 139.7947], r: 60, exact: false, how: '히로시게의 만넨바시와 같은 다리예요. 근처 스미다 호쿠사이 미술관과 묶으세요.' },
  { id: 'jeongseon-inwang', img: 'img/p-jeongseon-inwang.jpg', city: '서울', title: '인왕제색도', artist: '정선', year: '1751', place: '경복궁 서쪽~청운동 일대', ll: [37.5830, 126.9690], r: 300, exact: false, own: '국립중앙박물관(이건희 기증)', how: '비 갠 뒤 인왕산을 그린 국보예요. 정확한 시점은 학자마다 의견이 갈려서 ‘이 근처’로 안내해요. 윤동주문학관과 같은 동네예요.' },
  { id: 'jeongseon-gyeonggyo', img: 'img/p-jeongseon-gyeonggyo.jpg', city: '서울', title: '압구정 (경교명승첩)', artist: '정선', year: '1740년대', place: '압구정 일대 (한강 남쪽 기슭)', ll: [37.5272, 127.0284], r: 300, exact: false, own: '간송미술관', how: '정선이 한강 둘레의 명승을 그린 「경교명승첩」 가운데 압구정 그림이에요. 압구정은 한강 남쪽 기슭에 있던 정자예요. 정확한 시점은 학자마다 의견이 갈려서 ‘이 근처’로 안내해요.' },
  { id: 'chen-tamsui', img: 'img/p-chen-tamsui.jpg', city: '타이베이', title: '단수이', artist: '천청보(陳澄波)', year: '1935', place: '단수이 구시가 언덕', ll: [25.1696, 121.4410], r: 200, exact: false, own: '개인·기관 소장', how: '대만 근대미술의 대표 화가예요. 1947년 2·28 사건으로 희생됐어요. 영화 「말할 수 없는 비밀」의 단수이와 묶기 좋아요.' },
  { id: 'hassam-allies-day', img: 'img/p-hassam-allies-day.jpg', city: '뉴욕', title: '연합국의 날, 1917년 5월', artist: '차일드 하삼', year: '1917', place: '5번가 50번대 스트리트 부근', ll: [40.7598, -73.9760], r: 80, exact: false, own: '워싱턴 국립미술관', how: '1차 세계대전 때 5번가를 뒤덮은 깃발 연작 중 대표작이에요. 「워싱턴 아치, 봄」과 이어지는 ‘5번가 시리즈’가 됩니다.' },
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
