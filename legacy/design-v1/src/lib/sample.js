// 샘플 여행 한 권 (빈, 겨울 수첩) — 처음 실행할 때 한 번 넣어 두고, 수첩 목록에서 지울 수 있어요.
// 사진은 앱에 들어 있는 실제 사진만 쓰고, 장소와 맞지 않는 사진은 붙이지 않아요.
import { getKV, setKV } from './store';

const S = (id, day, time, end, name, sub, type, ll, photos, extra = {}) => ({ id, day, time, end, name, sub, type, ll, photos: photos || [], city: extra.city || '빈', ...extra });

function photosOf(stays) {
  const out = [];
  stays.forEach(s => (s.photos || []).forEach((src, i) => {
    const [h, m] = s.time.split(':').map(Number);
    out.push({ id: `${s.id}-p${i}`, src, ts: new Date(`${s.day}T00:00:00`).getTime() + (h * 60 + m + i * 3) * 60000, ll: s.ll, day: s.day, stay: s.id,
      tags: [s.city, s.type !== '?' ? s.type : null, h < 11 ? '아침' : h < 18 ? '오후' : '밤'].filter(Boolean) });
  }));
  return out;
}

// 공연을 본 빈 국립오페라(슈타츠오퍼) 건물 사진
const SHOW_IMG = 'img/staatsoper.jpg';

// 이미 저장돼 있는 샘플 수첩에도 돈 조반니 사진을 붙여 줘요 (샘플은 처음 한 번만 저장되기 때문)
function patchSample() {
  const a = getKV('appr:sample-wien', null);
  if (!a || !Array.isArray(a.shows)) return;
  let changed = false;
  const shows = a.shows.map(s => { if (s.id === 'sh1' && !s.img) { changed = true; return { ...s, img: SHOW_IMG }; } return s; });
  if (changed) setKV('appr:sample-wien', { ...a, shows });
}

export function loadSample() {
  if (getKV('trips', []).some(t => t.sample)) return getKV('trips', []).find(t => t.sample && t.id === 'sample-wien');
  const wien = [
    S('a1', '2026-11-18', '09:40', '10:30', '잘차흐 강 다리', '마카르트 다리', '명소', [47.8010, 13.0480], ['img/salzburg.jpg'], { city: '잘츠부르크', memo: '강은 먼저 깨어 있다.' }),
    S('a2', '2026-11-18', '11:00', '12:10', '모차르트 생가', '게트라이데가세 9번지', '명소', [47.8000, 13.0430], [], { city: '잘츠부르크' }),
    S('a3', '2026-11-18', '14:00', '15:20', '미라벨 정원', '도레미 계단', '명소', [47.8057, 13.0426], ['img/mirabell.jpg'], { city: '잘츠부르크', memo: '모르는 사람에게 사진을 부탁했다.' }),
    S('b1', '2026-11-19', '10:08', '12:30', '레일젯 잘츠부르크 → 빈', '창밖으로 첫눈', '교통', [48.0, 14.6], [], { city: '잘츠부르크' }),
    S('b2', '2026-11-19', '13:20', '14:10', '제체시온', '황금 돔', '미술관', [48.2003, 16.3657], ['img/secession.jpg'], { memo: '첫 번째로 본 황금 돔.' }),
    S('b3', '2026-11-19', '15:00', '16:40', '링슈트라세', '부르크극장 앞 트램 71번', '명소', [48.2104, 16.3612], ['img/ring.jpg']),
    S('c1', '2026-11-20', '09:20', '12:10', '카페 무제움', '창가 자리', '카페', [48.2017, 16.3672], [], { memo: '카페에서 세 시간. 아무것도 안 해도 되는 하루.' }),
    S('c2', '2026-11-20', '13:00', '15:00', '미술사 박물관', '중앙 계단', '미술관', [48.2038, 16.3617], []),
    S('c3', '2026-11-20', '16:00', '17:00', '나슈마르크트', '시장', '시장', [48.1986, 16.3626], ['img/naschmarkt.jpg']),
    S('t1', '2026-11-21', '08:40', '09:15', '숙소', '노이바우 · 7구', '숙소', [48.2010, 16.3500], [], { guess: true }),
    S('t2', '2026-11-21', '09:30', '10:20', '카페 첸트랄', '헤렌가세 14', '카페', [48.2104, 16.3655], ['img/cafe.jpg'], { memo: '멜랑주는 생각보다 연했다. 옆자리 할머니가 신문을 세 번 접었다.' }),
    S('t3', '2026-11-21', '10:55', '13:45', '벨베데레 상궁', '클림트 「키스」 앞에서 22분', '미술관', [48.1915, 16.3809], ['img/belvedere.jpg', 'img/kiss.jpg', 'img/belvedere-in.jpg'], { story: '「키스」의 금박은 진짜 금이다' }),
    S('t4', '2026-11-21', '14:05', '14:50', null, '좌표 48.198, 16.363', '?', [48.1986, 16.3626], ['img/naschmarkt.jpg'], { candidates: [{ n: '나슈마르크트', t: '시장 · 40m', type: '시장' }, { n: '케텐브뤼켄가세 역', t: '교통 · 90m', type: '교통' }, { n: '마요리카 하우스', t: '명소 · 120m', type: '명소' }] }),
    S('t5', '2026-11-21', '15:00', '15:40', '제체시온', '베토벤 프리즈', '미술관', [48.2003, 16.3657], ['img/secession.jpg', 'img/secession-detail.jpg']),
    S('t6', '2026-11-21', '19:00', '22:10', '빈 국립오페라', '모차르트 「돈 조반니」', '공연', [48.2030, 16.3690], [], { show: true }),
  ];
  const trips = [
    { id: 'sample-wien', title: '빈, 겨울 수첩', cities: ['잘츠부르크', '빈'], sub: '잘츠부르크 · 빈', start: '2026-11-18', end: '2026-11-21', cover: 'burgundy', photo: 'img/belvedere.jpg', sample: true, created: 3 },
  ];
  setKV('trips', [...trips, ...getKV('trips', [])]);
  [['sample-wien', wien]].forEach(([id, st]) => {
    setKV('stays:' + id, st); setKV('photos:' + id, photosOf(st));
  });
  const w = 'sample-wien';
  setKV('read:' + w, [{ id: 'museum', day: '2026-11-21' }]);
  setKV('dialog:' + w, {
    pre: '매일 아침 확인하던 메일. 그리고 “잘해야 한다”는 마음.',
    first: '공기가 차갑고 맑다. 생각보다 조용한 도시.',
    mid: '메일은 사흘째 안 봤어. 아무 일도 일어나지 않았어.',
  });
  setKV('questions:' + w, [
    { id: 'q1', q: '제체시온 돔의 월계수 잎은 몇 장일까?', at: '제체시온 · 11.21', s: 0 },
    { id: 'q2', q: '빈 사람들은 왜 트램을 ‘빔(Bim)’이라고 부를까?', at: '링슈트라세 · 11.19', s: 1 },
    { id: 'q3', q: '「키스」의 금박은 진짜 금일까?', at: '벨베데레 · 11.21', s: 2, a: '진짜 금박이에요. 클림트의 아버지는 금 세공사였어요.' },
  ]);
  setKV('courage:' + w, [
    { id: 'c1', t: '혼자 오페라 입석 줄에 섰다', at: '빈 국립오페라 · 11.21 18:10', ts: 4 },
    { id: 'c2', t: '처음으로 독일어로만 주문했다', at: '카페 첸트랄 · 11.21', quote: 'Zahlen, bitte.', ts: 3 },
    { id: 'c3', t: '모르는 사람에게 사진을 부탁했다', at: '미라벨 정원 · 11.18', img: 'img/salzburg.jpg', ts: 1 },
  ]);
  setKV('dictx:' + w, [
    { id: 'd1', o: 'Zahlen, bitte.', ko: '계산할게요.', lang: '독일어', used: '11.21 · 카페 첸트랄', at: '2026-11-21' },
    { id: 'd2', o: 'Einen Melange, bitte.', ko: '멜랑주 한 잔 주세요.', lang: '독일어', used: '11.20 · 카페 무제움', at: '2026-11-20' },
    { id: 'd3', o: 'Stehplatz', ko: '입석', lang: '독일어', used: '11.21 · 국립오페라', at: '2026-11-21' },
  ]);
  setKV('relics:' + w, [
    { id: 'r1', k: '티켓', t: '빈 국립오페라 입석', d: '11.21', render: 'opera' },
    { id: 'r2', k: '티켓', t: '벨베데레 상궁 입장권', d: '11.21', render: 'belv' },
    { id: 'r3', k: '영수증', t: '카페 첸트랄', d: '11.21', render: 'receipt' },
    { id: 'r4', k: '교통', t: '레일젯 잘츠부르크 → 빈', d: '11.19', render: 'rail' },
  ]);
  setKV('songs:' + w, {
    '2026-11-18': { t: 'Eine kleine Nachtmusik', a: '모차르트', at: '게트라이데가세 거리 연주' },
    '2026-11-19': { t: 'An der schönen blauen Donau', a: '요한 슈트라우스 2세', at: '레일젯 안에서' },
    '2026-11-20': { t: 'Symphony No. 5 — Adagietto', a: '말러', at: '카페 무제움' },
    '2026-11-21': { t: 'Là ci darem la mano', a: '모차르트', at: '빈 국립오페라' },
  });
  setKV('dayq:' + w, { '2026-11-21': '키스 앞에서 22분. 금박이 생각보다 거칠어서, 손으로 그린 흔적이 보였다.' });
  setKV('appr:' + w, {
    works: [{ id: 'w1', t: '키스', a: '구스타프 클림트 · 1908', at: '벨베데레 상궁', img: 'img/kiss.jpg', min: 22, note: '금박이 생각보다 거칠었다.', day: '2026-11-21' },
      { id: 'w2', t: '베토벤 프리즈', a: '구스타프 클림트 · 1902', at: '제체시온', img: 'img/secession-detail.jpg', min: 15, day: '2026-11-21' }],
    shows: [{ id: 'sh1', t: '돈 조반니', kind: '오페라', by: '모차르트', at: '빈 국립오페라', img: SHOW_IMG, when: '11.21 19:00', rows: [['자리', '입석 · 파르테르'], ['공연 시간', '약 3시간'], ['가장 좋았던 장면', '2막 묘지 장면']], note: '세 시간 서 있었는데 다리가 아픈 줄 몰랐다.', day: '2026-11-21' }],
  });
  setKV('daynote:' + w, {
    '2026-11-18': '강가 벤치에서 빵을 반쯤 먹고, 나머지는 비둘기 몫.', '2026-11-19': '창밖으로 첫눈. 기차가 조용해졌다.',
    '2026-11-20': '카페에서 세 시간. 아무것도 안 해도 되는 하루.', '2026-11-21': '키스 앞에서 22분. 금박이 생각보다 거칠었다.',
  });
  setKV('future:' + w, [{ id: 'f1', kind: '미래 엽서', to: '1년 뒤의 나에게', open: '2027-11-21', img: 'img/belvedere.jpg', msg: '1년 뒤에도 아침 일찍 일어나 걷고 있기를.' }]);
  setKV('firsts:' + w, [
    { id: 'f1', ic: 'Music', t: '처음 본 오페라', d: '11.21 · 돈 조반니', done: true },
    { id: 'f2', ic: 'Coffee', t: '처음 마신 멜랑주', d: '11.20 · 카페 무제움', done: true },
    { id: 'f3', ic: 'MessageCircle', t: '처음 써 본 독일어', d: '11.18 · Grüß Gott', done: true },
    { id: 'f4', ic: 'Snowflake', t: '올겨울 첫눈', d: '11.19 · 레일젯 창밖', done: true },
    { id: 'f5', ic: 'Frame', t: '처음 본 클림트 원화', d: '11.21 · 키스', done: true },
    { id: 'f6', ic: 'TramFront', t: '처음 탄 트램', d: '11.19 · 링슈트라세 71번', done: true },
    { id: 'f7', ic: 'Croissant', t: '처음 먹은 슈트루델', d: '11.21 · 카페 첸트랄', done: true },
    { id: 'f8', ic: 'TrainFront', t: '처음 탄 야간 열차', d: '', done: false },
    { id: 'f9', ic: 'Mountain', t: '처음 본 알프스', d: '', done: false },
  ]);
  return trips[0];
}

// 처음 실행하면 샘플 여행을 한 번만 넣어 둡니다. (지워도 다시 생기지 않아요)
export function seedSampleOnce() {
  patchSample();
  if (getKV('seeded', false)) return;
  setKV('seeded', true);
  if (getKV('trips', []).length === 0) loadSample();
}

export function removeSamples() {
  const ts = getKV('trips', []);
  const gone = ts.filter(t => t.sample).map(t => t.id);
  setKV('trips', ts.filter(t => !t.sample));
  return gone;
}
