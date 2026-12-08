// detail.py 의 check_copy() 를 옮기되, 앱에서는 '어느 섹션의 어느 칸'인지와
// 대체 문구까지 보여 준다. 1차 거르기용이며 업종 규정은 사용자가 최종 확인한다.

export const RISKY = [
  {
    id: 'superlative',
    re: /업계\s?1위|최고|최상의|최초|유일|1위|넘버\s?원|No\.?\s?1/gi,
    why: '최상급·순위 표현: 객관적 근거(조사 기관·기간)를 같이 적어야 해요 (표시광고법)',
    fix: {
      최고: '가장 만족스러운',
      최상의: '든든한',
      최초: '새로 선보이는',
      유일: '단 하나뿐인',
      '1위': '많이 찾는',
      'No.1': '인기 있는',
      'No. 1': '인기 있는',
      넘버원: '인기 있는',
      '업계 1위': '업계에서 많이 쓰는',
    },
  },
  {
    id: 'absolute',
    re: /100\s?%|완벽|무조건|절대|평생|영구/gi,
    why: '단정 표현: 사실로 입증하지 못하면 부당 광고가 될 수 있어요',
    fix: {
      '100%': '대부분',
      완벽: '깔끔하게',
      무조건: '어떤 경우에도',
      절대: '쉽게',
      평생: '오래',
      영구: '오래',
    },
  },
  {
    id: 'medical',
    re: /치료|완치|예방|특효|질병|염증|통증\s?완화|혈압|혈당|면역력\s?(강화|증진)|항암|디톡스/g,
    why: '의약품 오인 표현: 일반 식품·화장품·생활용품에는 쓸 수 없어요',
    fix: { 치료: '관리', 완치: '개선', 예방: '예방을 돕는', 면역력: '건강 관리', 디톡스: '클렌징' },
  },
  {
    id: 'safe',
    re: /부작용\s?없(?:음|습니다)?|부작용\s?0|무해|안전\s?100/g,
    why: '안전 단정: 시험 근거 없이 쓰면 안 돼요',
    fix: { 무해: '자극이 적은', '부작용 없음': '불편함이 적은' },
  },
  {
    id: 'endorse',
    re: /의사\s?추천|약사\s?추천|전문가\s?추천|식약처\s?(인증|인정|허가)/g,
    why: '추천·인증 표현: 실제 인증서·근거가 있을 때만 쓸 수 있어요',
    fix: { '전문가 추천': '전문가가 고른', '식약처 인증': '식약처 신고 제품' },
  },
  {
    id: 'diet',
    re: /다이어트|살\s?빠|체지방/g,
    why: '체중 감량 표현: 건강기능식품 인정 내용 외에는 쓸 수 없어요',
    fix: { 다이어트: '가벼운 식단', 체지방: '체중 관리' },
  },
  {
    id: 'functional',
    re: /주름\s?(개선|제거)|미백|탈모\s?(치료|방지)/g,
    why: '기능성 표현: 화장품은 기능성 심사를 받은 경우만 쓸 수 있어요',
    fix: { 미백: '맑은 톤', '주름 개선': '탄력 관리' },
  },
];

const FIELD_LABEL = {
  title: '제목',
  sub: '부제',
  lead: '설명',
  caption: '캡션',
  note: '각주',
  source: '출처',
  eyebrow: '영문 라벨',
  badges: '배지',
  items: '항목',
  rows: '표',
  facts: '숫자 카드',
  steps: '사용법',
  callouts: '지시선',
  q: '질문',
  a: '답변',
  text: '문구',
  value: '값',
  label: '라벨',
  who: '작성자',
};

export const TYPE_LABEL = {
  hero: '히어로',
  problem: '공감',
  solution: '해결',
  point: '포인트',
  scene: '장면',
  compare: '비교',
  specs: '사양',
  howto: '사용법',
  reviews: '후기',
  faq: '자주 묻는 질문',
  notice: '안내',
  closing: '마무리',
};

function* walk(obj, path = []) {
  if (typeof obj === 'string') {
    yield [obj, path];
    return;
  }
  if (Array.isArray(obj)) {
    for (let i = 0; i < obj.length; i += 1) yield* walk(obj[i], [...path, i]);
    return;
  }
  if (obj && typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) yield* walk(v, [...path, k]);
  }
}

function pathLabel(path) {
  const parts = [];
  path.forEach((p) => {
    if (typeof p === 'number') parts.push(` ${p + 1}`);
    else parts.push(FIELD_LABEL[p] || p);
  });
  return parts.join('').trim();
}

export function checkCopy(spec) {
  const issues = [];
  (spec.sections || []).forEach((s, idx) => {
    const where = `${idx + 1}. ${TYPE_LABEL[s.type] || s.type}`;
    for (const [text, path] of walk(s)) {
      RISKY.forEach((rule) => {
        rule.re.lastIndex = 0;
        const found = [...String(text).matchAll(rule.re)].map((m) => m[0]);
        if (!found.length) return;
        found.forEach((hit) => {
          const key = Object.keys(rule.fix).find((k) => k.toLowerCase() === hit.toLowerCase().trim());
          issues.push({
            sectionIndex: idx,
            sectionType: s.type,
            where,
            field: pathLabel(path),
            text: String(text).slice(0, 120),
            hit,
            why: rule.why,
            suggestion: key ? rule.fix[key] : '표현을 빼거나 근거를 함께 적어 주세요',
          });
        });
      });
    }
    if (s.type === 'reviews' && !String(s.source || '').trim()) {
      issues.push({
        sectionIndex: idx,
        sectionType: s.type,
        where,
        field: '출처',
        text: '후기 섹션에 출처가 비어 있어요',
        hit: '출처 없음',
        why: '지어낸 후기는 표시광고법·전자상거래법 위반이에요. 실제 받은 후기만, 어디서 받았는지 함께 적으세요',
        suggestion: '예: "2026년 11월 스마트스토어 구매 후기 중 3건"',
      });
    }
  });
  return issues;
}

// 카피에 남은 수치·인증을 사용자가 직접 확인할 수 있게 모아 준다
export function auditSummary(spec) {
  const issues = checkCopy(spec);
  return {
    issues,
    count: issues.length,
    sections: (spec.sections || []).length,
  };
}
