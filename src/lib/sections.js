// 섹션 12종의 편집 스키마 + 샘플 상품 + API 키 없이 쓰는 기본 구조 생성기.

export const SECTION_META = {
  hero: {
    label: '히어로',
    hint: '첫 화면 — 한 줄 약속 + 상품 사진',
    fields: [
      { k: 'title', label: '제목', type: 'textarea', rows: 2, help: '두 줄 안. [대괄호]는 브랜드 색 강조' },
      { k: 'sub', label: '부제', type: 'textarea', rows: 2 },
      { k: 'image', label: '상품 사진', type: 'photo' },
      { k: 'cutout', label: '누끼로 보여 주기', type: 'bool' },
      { k: 'badges', label: '배지 (한 줄에 하나)', type: 'lines' },
    ],
  },
  problem: {
    label: '공감',
    hint: '고객이 겪는 불편 2~4개',
    fields: [
      { k: 'eyebrow', label: '영문 라벨', type: 'text' },
      { k: 'title', label: '제목', type: 'textarea', rows: 2 },
      { k: 'items', label: '불편 말풍선 (한 줄에 하나)', type: 'lines' },
    ],
  },
  solution: {
    label: '해결',
    hint: '이 상품 한 줄 + 쓰는 사진',
    fields: [
      { k: 'eyebrow', label: '영문 라벨', type: 'text' },
      { k: 'title', label: '제목', type: 'textarea', rows: 2 },
      { k: 'lead', label: '설명', type: 'textarea', rows: 3 },
      { k: 'image', label: '사진', type: 'photo' },
    ],
  },
  point: {
    label: '포인트',
    hint: '사진 한 장 + 근거 숫자',
    fields: [
      { k: 'no', label: '번호', type: 'number' },
      { k: 'eyebrow', label: '영문 라벨', type: 'text' },
      { k: 'title', label: '제목', type: 'textarea', rows: 2 },
      { k: 'lead', label: '설명', type: 'textarea', rows: 3 },
      { k: 'image', label: '사진', type: 'photo' },
      { k: 'height', label: '사진 높이(px)', type: 'number' },
      { k: 'facts', label: '숫자 카드', type: 'facts', help: '값 + 라벨. 숫자에는 조건을 붙여요' },
      { k: 'callouts', label: '사진 위 지시선', type: 'callouts' },
      { k: 'alt_bg', label: '배경색 바꾸기', type: 'bool' },
    ],
  },
  scene: {
    label: '장면',
    hint: '사진 한 장 꽉 차게 + 한 줄',
    fields: [
      { k: 'image', label: '사진', type: 'photo' },
      { k: 'height', label: '사진 높이(px)', type: 'number' },
      { k: 'caption', label: '한 줄 문구', type: 'textarea', rows: 2 },
    ],
  },
  compare: {
    label: '비교 표',
    hint: '마지막 열이 우리 상품',
    fields: [
      { k: 'eyebrow', label: '영문 라벨', type: 'text' },
      { k: 'title', label: '제목', type: 'textarea', rows: 2 },
      { k: 'columns', label: '열 제목 (한 줄에 하나, 마지막이 우리 상품)', type: 'lines' },
      { k: 'rows', label: '행', type: 'table' },
      { k: 'note', label: '각주', type: 'text' },
    ],
  },
  specs: {
    label: '사양',
    hint: '크기·무게·재질·구성',
    fields: [
      { k: 'eyebrow', label: '영문 라벨', type: 'text' },
      { k: 'title', label: '제목', type: 'textarea', rows: 2 },
      { k: 'rows', label: '항목 / 값', type: 'table' },
    ],
  },
  howto: {
    label: '사용법',
    hint: '단계별',
    fields: [
      { k: 'eyebrow', label: '영문 라벨', type: 'text' },
      { k: 'title', label: '제목', type: 'textarea', rows: 2 },
      { k: 'steps', label: '단계', type: 'steps' },
    ],
  },
  reviews: {
    label: '후기',
    hint: '실제 후기만 (출처 필수)',
    fields: [
      { k: 'eyebrow', label: '영문 라벨', type: 'text' },
      { k: 'title', label: '제목', type: 'textarea', rows: 2 },
      { k: 'items', label: '후기', type: 'reviews' },
      { k: 'source', label: '출처', type: 'text', help: '예: 2026년 11월 스마트스토어 구매 후기 3건' },
    ],
  },
  faq: {
    label: '자주 묻는 질문',
    hint: '살 때 망설이는 이유',
    fields: [
      { k: 'eyebrow', label: '영문 라벨', type: 'text' },
      { k: 'title', label: '제목', type: 'textarea', rows: 2 },
      { k: 'items', label: '질문 / 답변', type: 'faq' },
    ],
  },
  notice: {
    label: '배송·교환',
    hint: '배송·교환·주의',
    fields: [
      { k: 'eyebrow', label: '영문 라벨', type: 'text' },
      { k: 'title', label: '제목', type: 'textarea', rows: 2 },
      { k: 'rows', label: '항목 / 내용', type: 'table' },
    ],
  },
  closing: {
    label: '마무리',
    hint: '진한 브랜드 면',
    fields: [
      { k: 'title', label: '제목', type: 'textarea', rows: 2 },
      { k: 'lead', label: '설명', type: 'textarea', rows: 2 },
      { k: 'image', label: '사진', type: 'photo' },
      { k: 'cutout', label: '누끼로 보여 주기', type: 'bool' },
    ],
  },
};

export const SECTION_ORDER = [
  'hero',
  'problem',
  'solution',
  'point',
  'scene',
  'compare',
  'specs',
  'howto',
  'reviews',
  'faq',
  'notice',
  'closing',
];

export function defaultSection(type) {
  const base = { type };
  switch (type) {
    case 'hero':
      return { ...base, title: '한 줄로 약속하는 [제목]', sub: '누구에게 무엇이 좋은지 한 문장', badges: [] };
    case 'problem':
      return { ...base, eyebrow: 'BEFORE', title: '이런 순간, [불편]하지 않으셨나요?', items: ['불편 1', '불편 2'] };
    case 'solution':
      return { ...base, eyebrow: 'AFTER', title: '그래서 만든 [상품]', lead: '이 상품이 해결하는 방식을 한 문장으로' };
    case 'point':
      return {
        ...base,
        no: 1,
        eyebrow: 'POINT',
        title: '[핵심 장점]',
        lead: '근거가 되는 설명 한두 줄',
        height: 620,
        facts: [{ value: '숫자', label: '조건을 붙인 설명' }],
        callouts: [],
      };
    case 'scene':
      return { ...base, height: 900, caption: '쓰는 모습 한 줄' };
    case 'compare':
      return { ...base, eyebrow: 'COMPARE', title: '무엇이 다른지 [한눈에]', columns: ['일반 제품', '우리 제품'], rows: [['항목', '일반', '우리']], note: '' };
    case 'specs':
      return { ...base, eyebrow: 'SPEC', title: '제품 [사양]', rows: [['항목', '값']] };
    case 'howto':
      return { ...base, eyebrow: 'HOW TO USE', title: '이렇게 [쓰세요]', steps: [{ text: '첫 단계' }, { text: '두 번째 단계' }] };
    case 'reviews':
      return { ...base, eyebrow: 'REVIEW', title: '받은 [후기]', items: [{ text: '실제 후기 문구', who: '구매자', stars: 5 }], source: '' };
    case 'faq':
      return { ...base, eyebrow: 'FAQ', title: '많이 [묻는 질문]', items: [{ q: '질문', a: '답변' }] };
    case 'notice':
      return { ...base, eyebrow: 'INFO', title: '배송·교환 [안내]', rows: [['배송', '내용'], ['교환·반품', '내용']] };
    case 'closing':
      return { ...base, title: '마지막 [한마디]', lead: '구매로 이어지는 문장' };
    default:
      return base;
  }
}

// 사진이 모자랄 때를 대비해 섹션에 사진을 순서대로 나눠 붙인다
export function assignPhotos(sections, photoIds) {
  const pool = [...photoIds];
  const take = () => (pool.length ? pool.shift() : undefined);
  let pi = 0;
  return sections.map((s) => {
    const next = { ...s };
    if (['hero', 'solution', 'scene', 'closing'].includes(s.type)) {
      if (!next.image) next.image = take();
    } else if (s.type === 'point') {
      if (!next.image) next.image = take();
      if (next.no == null) next.no = pi + 1;
      pi += 1;
    }
    return next;
  });
}

export const SAMPLE_PRODUCT = {
  name: '웜데이 데일리 텀블러 420ml',
  brand: 'WARMDAY',
  category: '주방용품 · 텀블러',
  sellers: ['스마트스토어', '쿠팡'],
  price: '29,900원',
  features:
    '용량 420ml\n무게 280g\n스테인리스 304 + 무광 세라믹 코팅\n이중 진공 구조, 보온 6시간(실온 20℃ 기준)\n뚜껑 분리 세척, 실리콘 패킹\n구성: 본체 + 뚜껑 + 세척솔',
  options: '크림 / 세이지 / 차콜',
  howto: '음료는 8부까지 채워요\n뚜껑을 시계 방향으로 끝까지 돌려 잠가요\n사용 후 미지근한 물과 세척솔로 안쪽을 닦아요',
  caution: '전자레인지 사용 금지\n탄산음료는 넣지 마세요',
  shipping: '평일 오후 2시 이전 결제 시 당일 출고\n수령 후 7일 이내 미사용 제품 교환·반품 가능',
  reviews: '',
  reviewSource: '',
};

export const SAMPLE_SECTIONS = [
  {
    type: 'hero',
    title: '아침에 [따뜻하게],\n한 모금부터',
    sub: '보온 6시간, 420ml. 손에 쥐는 순간이 좋아지는 텀블러예요.',
    image: 'p1',
    cutout: true,
    badges: ['보온 6시간', '420ml', '280g'],
  },
  {
    type: 'problem',
    eyebrow: 'BEFORE',
    title: '출근길 커피,\n이런 적 있으시죠?',
    items: [
      '사무실에 도착하면 커피가 벌써 미지근해요',
      '텀블러가 무거워서 결국 안 들고 다니게 돼요',
      '뚜껑 틈에 커피 얼룩이 늘 남아 있어요',
    ],
  },
  {
    type: 'solution',
    eyebrow: 'AFTER',
    title: '가볍고 오래 따뜻한\n[매일 쓰는 텀블러]',
    lead: '이중 진공 구조에 280g. 가방에 넣어도 부담 없는 무게예요.',
    image: 'p2',
  },
  {
    type: 'point',
    no: 1,
    eyebrow: 'KEEP WARM',
    title: '여섯 시간이 지나도\n[따뜻하게]',
    lead: '뚜껑을 닫아 두면 실온 20℃ 기준 6시간까지 온기가 남아요.',
    image: 'p3',
    height: 620,
    facts: [
      { value: '6시간', label: '보온 유지(실온 20℃ 기준)' },
      { value: '420ml', label: '한 번에 넉넉한 용량' },
      { value: '280g', label: '가방에 넣어도 가벼운 무게' },
    ],
  },
  {
    type: 'point',
    no: 2,
    eyebrow: 'EASY CLEAN',
    title: '뚜껑 한 번에\n[깔끔하게]',
    lead: '실리콘 패킹이 분리돼서 틈새까지 씻을 수 있어요.',
    image: 'p4',
    height: 620,
    facts: [{ value: '분리 세척', label: '뚜껑·패킹 따로' }],
    callouts: [
      { x: 0.42, y: 0.34, text: '분리되는 실리콘 패킹' },
      { x: 0.66, y: 0.62, text: '넓은 입구' },
    ],
  },
  {
    type: 'point',
    no: 3,
    eyebrow: 'TEXTURE',
    title: '손에 쥐는\n[무광 세라믹 코팅]',
    lead: '미끄러지지 않고 지문이 덜 남아요.',
    image: 'p5',
    height: 620,
    alt_bg: true,
  },
  {
    type: 'scene',
    image: 'p6',
    height: 900,
    caption: '창가에 두고, 한 모금씩 천천히.',
  },
  {
    type: 'compare',
    eyebrow: 'COMPARE',
    title: '무엇이 다른지 [한눈에]',
    columns: ['일반 텀블러', '웜데이 텀블러'],
    rows: [
      ['보온', '2시간 안팎', '6시간(실온 20℃ 기준)'],
      ['무게', '420g', '280g'],
      ['뚜껑 세척', '어려움', '패킹까지 분리'],
    ],
    note: '사용 환경에 따라 보온 시간은 달라질 수 있어요.',
  },
  {
    type: 'specs',
    eyebrow: 'SPEC',
    title: '제품 [사양]',
    rows: [
      ['용량', '420ml'],
      ['재질', '스테인리스 304 + 세라믹 코팅'],
      ['무게', '280g'],
      ['보온', '6시간(실온 20℃ 기준)'],
      ['구성', '본체 + 뚜껑 + 세척솔'],
      ['색상', '크림 / 세이지 / 차콜'],
    ],
  },
  {
    type: 'howto',
    eyebrow: 'HOW TO USE',
    title: '이렇게 [쓰세요]',
    steps: [
      { text: '음료를 8부까지 채워요.' },
      { text: '뚜껑을 시계 방향으로 끝까지 돌려 잠가요.' },
      { text: '사용 후 미지근한 물과 세척솔로 안쪽을 닦아요.' },
    ],
  },
  {
    type: 'faq',
    eyebrow: 'FAQ',
    title: '사기 전에 많이 [묻는 질문]',
    items: [
      { q: '식기세척기에 넣어도 되나요?', a: '본체는 손세척을 권해요. 뚜껑과 패킹은 분리해서 씻어 주세요.' },
      { q: '탄산음료를 넣어도 되나요?', a: '압력 때문에 넘칠 수 있어 권하지 않아요.' },
    ],
  },
  {
    type: 'notice',
    eyebrow: 'INFO',
    title: '배송·교환 [안내]',
    rows: [
      ['배송', '평일 오후 2시 이전 결제 시 당일 출고'],
      ['교환·반품', '수령 후 7일 이내, 미사용 제품'],
      ['주의', '전자레인지 사용 금지'],
    ],
  },
  {
    type: 'closing',
    title: '매일의 한 모금이\n[조금 더 좋아지도록]',
    lead: '웜데이 데일리 텀블러 420ml',
    image: 'p1',
    cutout: true,
  },
];

export const SAMPLE_PHOTOS = [
  { id: 'p1', url: '/samples/tumbler-white.jpg', name: 'tumbler-white.jpg', cutoutUrl: '/samples/tumbler-white-cut.png' },
  { id: 'p2', url: '/samples/tumbler-desk.jpg', name: 'tumbler-desk.jpg' },
  { id: 'p3', url: '/samples/tumbler-hand.jpg', name: 'tumbler-hand.jpg' },
  { id: 'p4', url: '/samples/tumbler-lid.jpg', name: 'tumbler-lid.jpg' },
  { id: 'p5', url: '/samples/tumbler-texture.jpg', name: 'tumbler-texture.jpg' },
  { id: 'p6', url: '/samples/tumbler-cafe.jpg', name: 'tumbler-cafe.jpg' },
];

// API 키 없이도 쓸 수 있는 기본 구조: 입력한 정보만으로 12섹션 뼈대를 만든다
export function buildTemplateSections(info, photoIds = []) {
  const name = info.name || '상품명';
  const brand = info.brand || '';
  const featLines = String(info.features || '')
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
  const factCards = featLines
    .filter((l) => /\d/.test(l))
    .slice(0, 3)
    .map((l) => {
      const m = l.match(/([0-9][0-9.,]*\s?(?:ml|g|kg|cm|mm|시간|분|개|매|W|mAh|L)?)/);
      return { value: m ? m[0] : l.slice(0, 6), label: l.replace(m ? m[0] : '', '').replace(/^[·,\-\s]+/, '').slice(0, 24) || l };
    });
  const howtoSteps = String(info.howto || '')
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((text) => ({ text }));
  const reviews = String(info.reviews || '')
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((text) => ({ text, who: '구매자', stars: 5 }));

  const sections = [
    {
      type: 'hero',
      title: `[${name}]`,
      sub: info.brand ? `${brand} · ${info.category || ''}`.trim() : info.category || '한 줄 소개를 넣어 주세요',
      badges: featLines.slice(0, 3).map((l) => l.replace(/^[·\-\s]+/, '')),
    },
    {
      type: 'problem',
      eyebrow: 'BEFORE',
      title: `${info.category || '이런'} 쓸 때\n이런 점 [불편]하지 않으셨나요?`,
      items: ['불편했던 순간을 적어 주세요', '두 번째 불편', '세 번째 불편'],
    },
    {
      type: 'solution',
      eyebrow: 'AFTER',
      title: `${name}로\n[한 번에 정리]`,
      lead: `${name}가 해결하는 방식을 한두 문장으로 적어 주세요.`,
    },
    {
      type: 'point',
      no: 1,
      eyebrow: 'POINT 01',
      title: '[핵심 장점 1]',
      lead: featLines[0] ? featLines[0] : '근거가 되는 설명을 적어 주세요.',
      height: 620,
      facts: factCards,
    },
    {
      type: 'point',
      no: 2,
      eyebrow: 'POINT 02',
      title: '[핵심 장점 2]',
      lead: featLines[1] ? featLines[1] : '근거가 되는 설명을 적어 주세요.',
      height: 620,
      alt_bg: true,
    },
    {
      type: 'scene',
      height: 900,
      caption: '쓰는 모습을 한 줄로',
    },
    {
      type: 'specs',
      eyebrow: 'SPEC',
      title: '제품 [사양]',
      rows: featLines.length ? featLines.map((l) => [l.split(/[:：]/)[0] || '항목', l.split(/[:：]/).slice(1).join(':').trim() || l]) : [['항목', '값']],
    },
    {
      type: 'howto',
      eyebrow: 'HOW TO USE',
      title: '이렇게 [쓰세요]',
      steps: howtoSteps.length ? howtoSteps : [{ text: '사용법 첫 단계' }, { text: '두 번째 단계' }],
    },
    {
      type: 'faq',
      eyebrow: 'FAQ',
      title: '사기 전에 많이 [묻는 질문]',
      items: [
        { q: '배송은 얼마나 걸리나요?', a: info.shipping || '배송 안내를 적어 주세요.' },
        { q: '교환·반품이 되나요?', a: info.shipping || '교환·반품 안내를 적어 주세요.' },
      ],
    },
    {
      type: 'notice',
      eyebrow: 'INFO',
      title: '배송·교환 [안내]',
      rows: [
        ['배송', (info.shipping || '').split('\n')[0] || '배송 안내를 적어 주세요'],
        ['교환·반품', (info.shipping || '').split('\n')[1] || '교환·반품 안내를 적어 주세요'],
        ['주의', (info.caution || '').split('\n')[0] || '주의 사항을 적어 주세요'],
      ],
    },
    {
      type: 'closing',
      title: `${name}\n[지금 만나보세요]`,
      lead: info.price ? `${info.price}` : brand,
    },
  ];
  if (reviews.length) {
    sections.splice(9, 0, {
      type: 'reviews',
      eyebrow: 'REVIEW',
      title: '받은 [후기]',
      items: reviews,
      source: info.reviewSource || '',
    });
  }
  return assignPhotos(sections, photoIds);
}
