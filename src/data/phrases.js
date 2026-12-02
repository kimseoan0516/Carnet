// 여행 표현 — 언어 12개 × 상황 7개, 상황마다 5~7개
// o: 현지어 · p: 한글 발음(대략) · ko: 뜻 · reply: 예상 대답 · tip: 문화 팁
import { MORE_LANGS, MORE_RAW } from './phrases2';
const BASE_LANGS = [
  { id: 'de', name: '독일어', tts: 'de-DE' },
  { id: 'fr', name: '프랑스어', tts: 'fr-FR' },
  { id: 'cs', name: '체코어', tts: 'cs-CZ' },
  { id: 'hu', name: '헝가리어', tts: 'hu-HU' },
  { id: 'en', name: '영어', tts: 'en-US' },
];
export const PHRASE_LANGS = [...BASE_LANGS.slice(0, 4), ...MORE_LANGS, BASE_LANGS[4]];
export const PHRASE_SITS = ['카페', '길 찾기', '교통', '숙소', '미술관', '가게', '긴급'];

const BASE_PHRASES = {
  // ── 독일어 (오스트리아 · 빈 기준) ─────────────────────
  de: {
    '카페': [
      { ko: '멜랑주 한 잔 주세요.', o: 'Eine Melange, bitte.', p: '아이네 멜랑쥬, 비테', reply: 'Gerne! Sonst noch etwas? — 네! 더 필요한 건요?' },
      { ko: '계산할게요.', o: 'Zahlen, bitte.', p: '찰렌, 비테', reply: 'Zusammen oder getrennt? — 같이요, 따로요?', tip: '빈 카페에서는 직원을 부를 때 손을 살짝 들면 돼요. 팁은 5~10%를 반올림해 말로 전합니다.' },
      { ko: '여기 앉아도 될까요?', o: 'Ist hier noch frei?', p: '이스트 히어 노흐 프라이?' },
      { ko: '물 한 잔 주실 수 있나요?', o: 'Kann ich ein Glas Wasser haben?', p: '칸 이히 아인 글라스 바서 하벤?', tip: '그냥 「Wasser」라고 하면 유료 생수가 나와요. 공짜 수돗물은 「Leitungswasser(라이퉁스바서)」라고 말하세요.' },
      { ko: '메뉴판 좀 주세요.', o: 'Die Speisekarte, bitte.', p: '디 슈파이제카르테, 비테' },
      { ko: '사과 슈트루델 하나 주세요.', o: 'Einen Apfelstrudel, bitte.', p: '아이넨 압펠슈트루델, 비테' },
      { ko: '카드로 계산해도 되나요?', o: 'Kann ich mit Karte zahlen?', p: '칸 이히 밋 카르테 찰렌?' },
    ],
    '길 찾기': [
      { ko: '벨베데레는 어느 쪽인가요?', o: 'Wo ist das Belvedere?', p: '보 이스트 다스 벨베데레?' },
      { ko: '걸어서 갈 수 있나요?', o: 'Kann man zu Fuß gehen?', p: '칸 만 추 푸스 게엔?' },
      { ko: '여기서 멀어요?', o: 'Ist es weit von hier?', p: '이스트 에스 바이트 폰 히어?' },
      { ko: '길을 잃었어요.', o: 'Ich habe mich verlaufen.', p: '이히 하베 미히 페어라우펜' },
      { ko: '지도에서 보여 주실 수 있나요?', o: 'Können Sie es mir auf der Karte zeigen?', p: '쾨넨 지 에스 미어 아우프 데어 카르테 차이겐?' },
      { ko: '이 근처에 화장실이 있나요?', o: 'Gibt es hier in der Nähe eine Toilette?', p: '깁트 에스 히어 인 데어 네에 아이네 토일레테?' },
    ],
    '교통': [
      { ko: '이 트램이 오페라에 가나요?', o: 'Fährt diese Straßenbahn zur Oper?', p: '페어트 디제 슈트라센반 추어 오퍼?', tip: '빈 지하철에는 개찰구가 없어요. 종이 표는 각인기에 찍고, Tap+Ride 단말기가 있으면 카드를 찍기만 해도 돼요(2026년 5월부터 시범 운영).' },
      { ko: '중앙역까지 표 한 장 주세요.', o: 'Eine Fahrkarte zum Hauptbahnhof, bitte.', p: '아이네 파르카르테 춤 하우프트반호프, 비테' },
      { ko: '24시간권 주세요.', o: 'Eine 24-Stunden-Karte, bitte.', p: '아이네 피어운트츠반치히-슈툰덴-카르테, 비테', tip: '공식 이름은 「24 Stunden WIEN」이에요. 앱 9.70유로, 종이 10.20유로(2027년 1월 요금 변경 예정).' },
      { ko: '다음 정류장이 어디예요?', o: 'Welche Haltestelle ist die nächste?', p: '벨헤 할테슈텔레 이스트 디 네히스테?' },
      { ko: '어디서 내려야 해요?', o: 'Wo muss ich aussteigen?', p: '보 무스 이히 아우스슈타이겐?' },
      { ko: '이 자리 비어 있나요?', o: 'Ist dieser Platz frei?', p: '이스트 디저 플라츠 프라이?' },
    ],
    '숙소': [
      { ko: '짐을 맡길 수 있을까요?', o: 'Kann ich mein Gepäck hier lassen?', p: '칸 이히 마인 게펙 히어 라센?' },
      { ko: '체크인하고 싶어요. 예약했어요.', o: 'Ich möchte einchecken. Ich habe reserviert.', p: '이히 뫼히테 아인첵켄. 이히 하베 레저비어트' },
      { ko: '체크아웃은 몇 시예요?', o: 'Um wie viel Uhr ist der Check-out?', p: '움 비 필 우어 이스트 데어 첵아웃?' },
      { ko: '와이파이 비밀번호가 뭐예요?', o: 'Wie lautet das WLAN-Passwort?', p: '비 라우테트 다스 베엘란-파스보르트?' },
      { ko: '수건이 더 필요해요.', o: 'Ich brauche mehr Handtücher.', p: '이히 브라우헤 메어 한트튀허' },
      { ko: '난방이 안 돼요.', o: 'Die Heizung funktioniert nicht.', p: '디 하이충 풍크치오니어트 니히트' },
    ],
    '미술관': [
      { ko: '「키스」는 어디에 있나요?', o: 'Wo hängt „Der Kuss“?', p: '보 헹트 데어 쿠스?' },
      { ko: '표 두 장 주세요.', o: 'Zwei Eintrittskarten, bitte.', p: '츠바이 아인트리츠카르텐, 비테' },
      { ko: '학생 할인이 있나요?', o: 'Gibt es einen Studentenrabatt?', p: '깁트 에스 아이넨 슈투덴텐라바트?' },
      { ko: '여기서 사진 찍어도 되나요?', o: 'Darf ich hier fotografieren?', p: '다르프 이히 히어 포토그라피렌?' },
      { ko: '오디오 가이드가 있나요?', o: 'Gibt es einen Audioguide?', p: '깁트 에스 아이넨 아우디오가이드?' },
      { ko: '짐 보관소는 어디예요?', o: 'Wo ist die Garderobe?', p: '보 이스트 디 가르데로베?' },
    ],
    '가게': [
      { ko: '그냥 둘러보는 중이에요.', o: 'Ich schaue nur.', p: '이히 샤우에 누어' },
      { ko: '이건 얼마예요?', o: 'Wie viel kostet das?', p: '비 필 코스테트 다스?' },
      { ko: '입어 봐도 되나요?', o: 'Kann ich das anprobieren?', p: '칸 이히 다스 안프로비어렌?' },
      { ko: '카드 되나요?', o: 'Nehmen Sie Karten?', p: '네멘 지 카르텐?' },
      { ko: '봉투 하나 주세요.', o: 'Eine Tüte, bitte.', p: '아이네 튀테, 비테' },
      { ko: '영수증 주세요.', o: 'Eine Quittung, bitte.', p: '아이네 크비퉁, 비테' },
    ],
    '긴급': [
      { ko: '도와주세요!', o: 'Hilfe!', p: '힐페!', tip: '유럽 공통 긴급번호 112 · 오스트리아 경찰 133 · 구급 144' },
      { ko: '경찰을 불러 주세요.', o: 'Rufen Sie bitte die Polizei!', p: '루펜 지 비테 디 폴리차이!' },
      { ko: '구급차가 필요해요.', o: 'Ich brauche einen Krankenwagen.', p: '이히 브라우헤 아이넨 크랑켄바겐' },
      { ko: '여권을 잃어버렸어요.', o: 'Ich habe meinen Reisepass verloren.', p: '이히 하베 마이넨 라이제파스 페어로렌' },
      { ko: '병원은 어디예요?', o: 'Wo ist das Krankenhaus?', p: '보 이스트 다스 크랑켄하우스?' },
      { ko: '약국은 어디예요?', o: 'Wo ist die Apotheke?', p: '보 이스트 디 아포테케?' },
    ],
  },

  // ── 프랑스어 ─────────────────────────────────────────
  fr: {
    '카페': [
      { ko: '커피 한 잔 주세요.', o: 'Un café, s’il vous plaît.', p: '앙 카페, 실 부 플레', tip: '가게나 카페에 들어가면 먼저 ‘Bonjour(봉주르)’ 하고 인사하는 게 예의예요.' },
      { ko: '계산서 주세요.', o: 'L’addition, s’il vous plaît.', p: '라디시옹, 실 부 플레' },
      { ko: '여기 앉아도 될까요?', o: 'Puis-je m’asseoir ici ?', p: '퓌-즈 마수아르 이시?' },
      { ko: '물 한 잔 주세요.', o: 'Un verre d’eau, s’il vous plaît.', p: '앙 베르 도, 실 부 플레', tip: '그냥 물을 달라고 하면 유료 생수가 나올 수 있어요. 공짜 수돗물은 「Une carafe d’eau」라고 하세요.' },
      { ko: '크루아상 하나 주세요.', o: 'Un croissant, s’il vous plaît.', p: '앙 크루아상, 실 부 플레' },
      { ko: '카드로 계산할 수 있나요?', o: 'Je peux payer par carte ?', p: '즈 푀 페이에 파르 카르트?' },
    ],
    '길 찾기': [
      { ko: '루브르는 어디예요?', o: 'Où est le Louvre ?', p: '우 에 르 루브르?' },
      { ko: '걸어서 갈 수 있나요?', o: 'C’est faisable à pied ?', p: '세 프자블 아 피에?' },
      { ko: '여기서 멀어요?', o: 'C’est loin d’ici ?', p: '세 루앙 디시?' },
      { ko: '길을 잃었어요.', o: 'Je suis perdu(e).', p: '즈 쉬 페르뒤' },
      { ko: '지도에서 보여 주실 수 있나요?', o: 'Pouvez-vous me montrer sur la carte ?', p: '푸베-부 므 몽트레 쉬르 라 카르트?' },
      { ko: '화장실이 어디예요?', o: 'Où sont les toilettes ?', p: '우 송 레 투알레트?' },
    ],
    '교통': [
      { ko: '이 지하철이 오페라에 가나요?', o: 'Ce métro va à l’Opéra ?', p: '스 메트로 바 아 로페라?' },
      { ko: '표 한 장 주세요.', o: 'Un ticket, s’il vous plaît.', p: '앙 티케, 실 부 플레', tip: '역에서 종이 표를 팔지 않아요(2025년 11월 종료). Navigo Easy 카드나 앱으로 사세요.' },
      { ko: '다음 역이 어디예요?', o: 'Quelle est la prochaine station ?', p: '켈 에 라 프로셴 스타시옹?' },
      { ko: '어디서 내려야 해요?', o: 'Où dois-je descendre ?', p: '우 두아-즈 데상드르?' },
      { ko: '표는 어디서 살 수 있나요?', o: 'Où puis-je acheter un billet ?', p: '우 퓌-즈 아슈테 앙 비예?' },
      { ko: '막차는 몇 시예요?', o: 'À quelle heure part le dernier métro ?', p: '아 켈 뢰르 파르 르 데르니에 메트로?' },
    ],
    '숙소': [
      { ko: '짐을 맡길 수 있을까요?', o: 'Puis-je laisser mes bagages ici ?', p: '퓌-즈 레세 메 바가주 이시?' },
      { ko: '예약했어요.', o: 'J’ai une réservation.', p: '줴 윈 레제르바시옹' },
      { ko: '몇 시까지 방을 비워야 하나요?', o: 'À quelle heure dois-je libérer la chambre ?', p: '아 켈 뢰르 두아-즈 리베레 라 샹브르?' },
      { ko: '와이파이 비밀번호가 뭐예요?', o: 'Quel est le mot de passe du Wi-Fi ?', p: '켈 에 르 모 드 파스 뒤 위피?' },
      { ko: '수건을 더 받을 수 있을까요?', o: 'Pourrais-je avoir des serviettes en plus ?', p: '푸레-즈 아부아르 데 세르비에트 앙 플뤼?' },
    ],
    '미술관': [
      { ko: '「모나리자」는 어디에 있나요?', o: 'Où est la Joconde ?', p: '우 에 라 조콩드?' },
      { ko: '표 두 장 주세요.', o: 'Deux billets, s’il vous plaît.', p: '되 비예, 실 부 플레' },
      { ko: '학생 요금이 있나요?', o: 'Y a-t-il un tarif étudiant ?', p: '이 아-틸 앙 타리프 에튀디앙?' },
      { ko: '사진 찍어도 되나요?', o: 'Puis-je prendre des photos ?', p: '퓌-즈 프랑드르 데 포토?' },
      { ko: '오디오 가이드가 있나요?', o: 'Y a-t-il un audioguide ?', p: '이 아-틸 앙 오디오기드?' },
      { ko: '물품 보관소는 어디예요?', o: 'Où est le vestiaire ?', p: '우 에 르 베스티에르?' },
    ],
    '가게': [
      { ko: '그냥 둘러보는 중이에요.', o: 'Je regarde, merci.', p: '즈 르가르드, 메르시' },
      { ko: '얼마예요?', o: 'C’est combien ?', p: '세 콩비앵?' },
      { ko: '입어 봐도 되나요?', o: 'Puis-je l’essayer ?', p: '퓌-즈 레세이예?' },
      { ko: '카드 받나요?', o: 'Vous acceptez la carte ?', p: '부 작셉테 라 카르트?' },
      { ko: '봉투 하나 주세요.', o: 'Un sac, s’il vous plaît.', p: '앙 삭, 실 부 플레' },
    ],
    '긴급': [
      { ko: '도와주세요!', o: 'Au secours !', p: '오 스쿠르!', tip: '유럽 공통 긴급번호 112 · 프랑스 경찰 17 · 구급 15 · 소방 18' },
      { ko: '경찰을 불러 주세요.', o: 'Appelez la police, s’il vous plaît.', p: '아플레 라 폴리스, 실 부 플레' },
      { ko: '구급차가 필요해요.', o: 'J’ai besoin d’une ambulance.', p: '줴 브주앙 뒨 앙뷜랑스' },
      { ko: '여권을 잃어버렸어요.', o: 'J’ai perdu mon passeport.', p: '줴 페르뒤 몽 파스포르' },
      { ko: '가장 가까운 약국은 어디예요?', o: 'Où est la pharmacie la plus proche ?', p: '우 에 라 파르마시 라 플뤼 프로슈?' },
    ],
  },

  // ── 체코어 ───────────────────────────────────────────
  cs: {
    '카페': [
      { ko: '커피 한 잔 주세요.', o: 'Jednu kávu, prosím.', p: '예드누 카부, 프로심', tip: '‘Děkuji(고맙습니다)’와 ‘Prosím(부탁해요 / 여기 있어요)’ 두 마디만 잘 써도 인상이 좋아요.' },
      { ko: '계산할게요.', o: 'Zaplatím, prosím.', p: '자플라팀, 프로심' },
      { ko: '여기 자리 있나요?', o: 'Je tu volno?', p: '예 투 볼노?' },
      { ko: '물 한 잔 주세요.', o: 'Sklenici vody, prosím.', p: '스클레니치 보디, 프로심', tip: '수돗물은 「kohoutková voda(코호우트코바 보다)」예요. 수돗물을 안 주거나 돈을 받는 식당도 있어요.' },
      { ko: '카드로 계산해도 되나요?', o: 'Můžu platit kartou?', p: '무주 플라티트 카르토우?' },
      { ko: '맥주 한 잔 주세요.', o: 'Jedno pivo, prosím.', p: '예드노 피보, 프로심' },
    ],
    '길 찾기': [
      { ko: '카를교는 어디예요?', o: 'Kde je Karlův most?', p: '그데 예 카를루프 모스트?' },
      { ko: '걸어서 갈 수 있나요?', o: 'Dá se tam dojít pěšky?', p: '다 세 탐 도이트 페슈키?' },
      { ko: '여기서 멀어요?', o: 'Je to odsud daleko?', p: '예 토 오트수트 달레코?' },
      { ko: '길을 잃었어요.', o: 'Zabloudil jsem.', p: '자블로우딜 옘', tip: '여성이 말할 때는 ‘Zabloudila jsem(자블로우딜라 옘)’이라고 해요.' },
      { ko: '지도에서 보여 주실 수 있나요?', o: 'Můžete mi to ukázat na mapě?', p: '무제테 미 토 우카자트 나 마페?' },
      { ko: '화장실이 어디예요?', o: 'Kde jsou toalety?', p: '그데 소우 토알레티?' },
    ],
    '교통': [
      { ko: '이 트램이 중앙역에 가나요?', o: 'Jede tato tramvaj na Hlavní nádraží?', p: '예데 타토 트람바이 나 흘라브니 나드라지?' },
      { ko: '표 한 장 주세요.', o: 'Jednu jízdenku, prosím.', p: '예드누 이즈덴쿠, 프로심' },
      { ko: '다음 정류장이 어디예요?', o: 'Která je další stanice?', p: '크테라 예 달시 스타니체?' },
      { ko: '어디서 내려야 해요?', o: 'Kde mám vystoupit?', p: '그데 맘 비스토우피트?' },
      { ko: '표는 어디서 살 수 있나요?', o: 'Kde si můžu koupit jízdenku?', p: '그데 시 무주 코우피트 이즈덴쿠?' },
      { ko: '지하철 막차는 몇 시예요?', o: 'V kolik jede poslední metro?', p: '프 콜릭 예데 포슬레드니 메트로?' },
    ],
    '숙소': [
      { ko: '짐을 맡길 수 있을까요?', o: 'Můžu si tu nechat zavazadla?', p: '무주 시 투 네하트 자바자들라?' },
      { ko: '예약했어요.', o: 'Mám rezervaci.', p: '맘 레제르바치' },
      { ko: '몇 시까지 방을 비워야 하나요?', o: 'Kdy musím uvolnit pokoj?', p: '그디 무심 우볼니트 포코이?' },
      { ko: '와이파이 비밀번호가 뭐예요?', o: 'Jaké je heslo k Wi-Fi?', p: '야케 예 헤슬로 크 위피?' },
      { ko: '수건을 더 받을 수 있을까요?', o: 'Mohu dostat další ručníky?', p: '모후 도스타트 달시 루츠니키?' },
    ],
    '미술관': [
      { ko: '무하 미술관은 어디예요?', o: 'Kde je Muchovo muzeum?', p: '그데 예 무호보 무제움?' },
      { ko: '표 두 장 주세요.', o: 'Dvě vstupenky, prosím.', p: '드베 프스투펜키, 프로심' },
      { ko: '학생 할인이 있나요?', o: 'Máte studentskou slevu?', p: '마테 스투덴츠코우 슬레부?' },
      { ko: '사진 찍어도 되나요?', o: 'Mohu fotografovat?', p: '모후 포토그라포바트?' },
      { ko: '오디오 가이드가 있나요?', o: 'Máte audioprůvodce?', p: '마테 아우디오프루보드체?' },
      { ko: '물품 보관소는 어디예요?', o: 'Kde je šatna?', p: '그데 예 샤트나?' },
    ],
    '가게': [
      { ko: '그냥 둘러보는 중이에요.', o: 'Jen se dívám.', p: '옌 세 디밤' },
      { ko: '얼마예요?', o: 'Kolik to stojí?', p: '콜릭 토 스토이?' },
      { ko: '입어 봐도 되나요?', o: 'Můžu si to vyzkoušet?', p: '무주 시 토 비스코우셰트?' },
      { ko: '카드 받나요?', o: 'Berete karty?', p: '베레테 카르티?' },
      { ko: '고맙습니다.', o: 'Děkuji.', p: '데쿠이' },
    ],
    '긴급': [
      { ko: '도와주세요!', o: 'Pomoc!', p: '포모츠!', tip: '유럽 공통 긴급번호 112 · 체코 경찰 158 · 구급 155' },
      { ko: '경찰을 불러 주세요.', o: 'Zavolejte policii, prosím.', p: '자볼레이테 폴리치이, 프로심' },
      { ko: '구급차가 필요해요.', o: 'Potřebuji sanitku.', p: '포트셰부이 사니트쿠' },
      { ko: '여권을 잃어버렸어요.', o: 'Ztratil jsem pas.', p: '스트라틸 옘 파스', tip: '여성은 「Ztratila jsem pas(스트라틸라 옘 파스)」라고 해요.' },
      { ko: '가장 가까운 약국은 어디예요?', o: 'Kde je nejbližší lékárna?', p: '그데 예 네이블리시 레카르나?' },
    ],
  },

  // ── 헝가리어 ─────────────────────────────────────────
  hu: {
    '카페': [
      { ko: '커피 한 잔 주세요.', o: 'Egy kávét kérek.', p: '에지 카베트 케렉', tip: '‘Köszönöm(쾨쇠뇜, 고맙습니다)’ 한마디가 큰 힘이 돼요.' },
      { ko: '계산서 주세요.', o: 'A számlát, kérem.', p: '어 삼라트, 케렘' },
      { ko: '여기 앉아도 될까요?', o: 'Szabad itt ülni?', p: '서버드 잇 윌니?' },
      { ko: '물 한 잔 주세요.', o: 'Egy pohár vizet kérek.', p: '에지 포하르 비제트 케렉', tip: '수돗물은 「csapvíz(차프비즈)」예요. 공짜로 주는 곳이 많지만 돈을 받는 곳도 있어요.' },
      { ko: '카드로 계산해도 되나요?', o: 'Kártyával fizethetek?', p: '카르티야벌 피제테텍?' },
      { ko: '맥주 한 잔 주세요.', o: 'Egy sört kérek.', p: '에지 쇠르트 케렉' },
    ],
    '길 찾기': [
      { ko: '국회의사당은 어디예요?', o: 'Hol van a Parlament?', p: '홀 번 어 퍼를러멘트?' },
      { ko: '걸어서 갈 수 있나요?', o: 'Gyalog el lehet jutni oda?', p: '져로그 엘 레헤트 유트니 오더?' },
      { ko: '여기서 멀어요?', o: 'Messze van innen?', p: '메세 번 인넨?' },
      { ko: '길을 잃었어요.', o: 'Eltévedtem.', p: '엘테베드템' },
      { ko: '지도에서 보여 주실 수 있나요?', o: 'Meg tudja mutatni a térképen?', p: '메그 투쟈 무터트니 어 테르케펜?' },
      { ko: '화장실이 어디예요?', o: 'Hol van a vécé?', p: '홀 번 어 베체?' },
    ],
    '교통': [
      { ko: '이 트램이 서역에 가나요?', o: 'Ez a villamos a Nyugati pályaudvarra megy?', p: '에즈 어 빌러모시 어 뉴거티 파이어우드버러 메지?' },
      { ko: '표 한 장 주세요.', o: 'Egy jegyet kérek.', p: '에지 예계트 케렉' },
      { ko: '다음 정류장이 어디예요?', o: 'Melyik a következő megálló?', p: '메이익 어 쾨베트케죄 메갈로?' },
      { ko: '어디서 내려야 해요?', o: 'Hol kell leszállnom?', p: '홀 켈 레살놈?' },
      { ko: '표는 어디서 살 수 있나요?', o: 'Hol vehetek jegyet?', p: '홀 베헤테크 예계트?' },
      { ko: '지하철 막차는 몇 시예요?', o: 'Mikor megy az utolsó metró?', p: '미코르 메지 어즈 우톨쇼 메트로?' },
    ],
    '숙소': [
      { ko: '짐을 맡길 수 있을까요?', o: 'Itt hagyhatom a csomagomat?', p: '잇 허쟈허톰 어 초머고머트?' },
      { ko: '예약했어요.', o: 'Van foglalásom.', p: '번 포글럴라숌' },
      { ko: '몇 시까지 체크아웃해야 하나요?', o: 'Hánykor kell kijelentkezni?', p: '하니코르 켈 키옐렌트케즈니?' },
      { ko: '와이파이 비밀번호가 뭐예요?', o: 'Mi a wifi jelszó?', p: '미 어 위피 옐소?' },
      { ko: '수건을 더 받을 수 있을까요?', o: 'Kaphatnék még törölközőt?', p: '커퍼트네크 메그 퇴뢸쾨죄트?' },
    ],
    '미술관': [
      { ko: '전시는 어디에서 하나요?', o: 'Hol van a kiállítás?', p: '홀 번 어 키알리타시?' },
      { ko: '표 두 장 주세요.', o: 'Két jegyet kérek.', p: '케트 예계트 케렉' },
      { ko: '학생 할인이 있나요?', o: 'Van diákkedvezmény?', p: '번 디아크케드베즈메니?' },
      { ko: '사진 찍어도 되나요?', o: 'Szabad fényképezni?', p: '서버드 페니케페즈니?' },
      { ko: '물품 보관소는 어디예요?', o: 'Hol van a ruhatár?', p: '홀 번 어 루허타르?' },
    ],
    '가게': [
      { ko: '그냥 둘러보는 중이에요.', o: 'Csak nézelődöm.', p: '착 네젤뢰듬' },
      { ko: '얼마예요?', o: 'Mennyibe kerül?', p: '메니베 케륄?' },
      { ko: '입어 봐도 되나요?', o: 'Felpróbálhatom?', p: '펠프로발허톰?' },
      { ko: '카드 받나요?', o: 'Elfogadnak kártyát?', p: '엘포거드너크 카르챠트?' },
      { ko: '봉투 하나 주세요.', o: 'Kérek egy zacskót.', p: '케렉 에지 저치코트' },
    ],
    '긴급': [
      { ko: '도와주세요!', o: 'Segítség!', p: '셰기트셰그!', tip: '유럽 공통 긴급번호 112 · 헝가리 경찰 107 · 구급 104' },
      { ko: '경찰을 불러 주세요.', o: 'Hívja a rendőrséget, kérem!', p: '히브여 어 렌되르셰게트, 케렘!' },
      { ko: '구급차가 필요해요.', o: 'Mentőt kérek!', p: '멘퇴트 케렉!' },
      { ko: '여권을 잃어버렸어요.', o: 'Elvesztettem az útlevelemet.', p: '엘베스테템 어즈 우틀레벨레메트' },
      { ko: '가장 가까운 약국은 어디예요?', o: 'Hol van a legközelebbi gyógyszertár?', p: '홀 번 어 레그쾨젤렙비 죠지세르타르?' },
    ],
  },

  // ── 영어 ─────────────────────────────────────────────
  en: {
    '카페': [
      { ko: '커피 한 잔 주세요.', o: 'Can I have a coffee, please?', p: '캔 아이 해브 어 커피, 플리즈?' },
      { ko: '계산서 주세요.', o: 'Could I get the bill, please?', p: '쿠드 아이 겟 더 빌, 플리즈?' },
      { ko: '여기 자리 있나요?', o: 'Is this seat taken?', p: '이즈 디스 싯 테이큰?' },
      { ko: '물 한 잔 주세요.', o: 'A glass of water, please.', p: '어 글래스 오브 워터, 플리즈' },
      { ko: '카드 되나요?', o: 'Do you take cards?', p: '두 유 테이크 카즈?' },
    ],
    '길 찾기': [
      { ko: '박물관이 어디예요?', o: 'Excuse me, where is the museum?', p: '익스큐즈 미, 웨어 이즈 더 뮤지엄?' },
      { ko: '걸어서 갈 수 있나요?', o: 'Is it within walking distance?', p: '이즈 잇 위딘 워킹 디스턴스?' },
      { ko: '길을 잃었어요. 도와주실 수 있나요?', o: 'I’m lost. Could you help me?', p: '아임 로스트. 쿠드 유 헬프 미?' },
      { ko: '지도에서 보여 주실 수 있나요?', o: 'Could you show me on the map?', p: '쿠드 유 쇼 미 온 더 맵?' },
      { ko: '가장 가까운 화장실이 어디예요?', o: 'Where is the nearest restroom?', p: '웨어 이즈 더 니어리스트 레스트룸?' },
    ],
    '교통': [
      { ko: '이 기차가 시내 중심으로 가나요?', o: 'Does this train go to the city center?', p: '더즈 디스 트레인 고 투 더 시티 센터?' },
      { ko: '중앙역까지 표 한 장 주세요.', o: 'One ticket to the main station, please.', p: '원 티킷 투 더 메인 스테이션, 플리즈' },
      { ko: '어느 정류장에서 내려야 해요?', o: 'Which stop should I get off at?', p: '위치 스톱 슈드 아이 겟 오프 앳?' },
      { ko: '막차는 몇 시예요?', o: 'What time is the last train?', p: '왓 타임 이즈 더 라스트 트레인?' },
      { ko: '표는 어디서 살 수 있나요?', o: 'Where can I buy a ticket?', p: '웨어 캔 아이 바이 어 티킷?' },
    ],
    '숙소': [
      { ko: '짐을 맡길 수 있을까요?', o: 'Can I leave my luggage here?', p: '캔 아이 리브 마이 러기지 히어?' },
      { ko: '예약했어요.', o: 'I have a reservation.', p: '아이 해브 어 레저베이션' },
      { ko: '체크아웃은 몇 시예요?', o: 'What time is check-out?', p: '왓 타임 이즈 체크아웃?' },
      { ko: '와이파이 비밀번호가 뭐예요?', o: 'What’s the Wi-Fi password?', p: '왓츠 더 와이파이 패스워드?' },
      { ko: '수건을 더 받을 수 있을까요?', o: 'Could I have some extra towels?', p: '쿠드 아이 해브 섬 엑스트라 타월스?' },
    ],
    '미술관': [
      { ko: '표 두 장 주세요.', o: 'Two tickets, please.', p: '투 티킷츠, 플리즈' },
      { ko: '사진 찍어도 되나요?', o: 'Is photography allowed?', p: '이즈 포토그래피 얼라우드?' },
      { ko: '오디오 가이드가 있나요?', o: 'Do you have an audio guide?', p: '두 유 해브 언 오디오 가이드?' },
      { ko: '학생 할인이 있나요?', o: 'Is there a student discount?', p: '이즈 데어 어 스튜던트 디스카운트?' },
      { ko: '물품 보관소는 어디예요?', o: 'Where is the cloakroom?', p: '웨어 이즈 더 클로크룸?' },
    ],
    '가게': [
      { ko: '그냥 둘러보는 중이에요.', o: 'I’m just looking, thank you.', p: '아임 저스트 루킹, 땡큐' },
      { ko: '이건 얼마예요?', o: 'How much is this?', p: '하우 머치 이즈 디스?' },
      { ko: '입어 봐도 되나요?', o: 'Can I try this on?', p: '캔 아이 트라이 디스 온?' },
      { ko: '카드로 계산해도 되나요?', o: 'Can I pay by card?', p: '캔 아이 페이 바이 카드?' },
      { ko: '봉투 하나 주세요.', o: 'Could I have a bag, please?', p: '쿠드 아이 해브 어 백, 플리즈?' },
    ],
    '긴급': [
      { ko: '도와주세요!', o: 'Help!', p: '헬프!', tip: '유럽 공통 긴급번호 112 · 영국 999 · 미국 · 캐나다 911' },
      { ko: '경찰을 불러 주세요.', o: 'Please call the police.', p: '플리즈 콜 더 폴리스' },
      { ko: '구급차가 필요해요.', o: 'I need an ambulance.', p: '아이 니드 언 앰뷸런스' },
      { ko: '여권을 잃어버렸어요.', o: 'I lost my passport.', p: '아이 로스트 마이 패스포트' },
      { ko: '가장 가까운 약국은 어디예요?', o: 'Where is the nearest pharmacy?', p: '웨어 이즈 더 니어리스트 파머시?' },
    ],
  },
};

// 추가 언어의 [뜻, 현지어, 발음] 배열을 { ko, o, p } 로 풀어서 합칩니다
const MORE = {};
Object.keys(MORE_RAW).forEach(l => { MORE[l] = {}; Object.keys(MORE_RAW[l]).forEach(s => { MORE[l][s] = MORE_RAW[l][s].map(([ko, o, pr, tip]) => (tip ? { ko, o, p: pr, tip } : { ko, o, p: pr })); }); });
export const PHRASES = { ...BASE_PHRASES, ...MORE };
