// Gemini API 직통 호출 — 서버를 거치지 않으므로 Vercel 무료 플랜에서도 시간 제한이 없다.
// 키는 브라우저 localStorage 에만 저장되고, 요청은 사용자 브라우저 → Google 로 바로 간다.

export const MODELS = [
  { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash (권장)' },
  { id: 'gemini-2.5-flash-lite', label: 'Gemini 2.5 Flash Lite (가장 빠름)' },
  { id: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro (문장 정교)' },
  { id: 'gemini-2.0-flash', label: 'Gemini 2.0 Flash' },
];

const SCHEMA_DOC = `
출력은 아래 형식의 JSON 하나만. 설명·머리말·코드블록 없이 JSON 만.
{"sections":[{"type":"hero", ...}, ...]}

섹션 type 과 필드:
- hero: title(2줄 안), sub, badges[문자열 2~3개]
- problem: eyebrow(영문 대문자), title, items[고객 말투 불편 2~4개]
- solution: eyebrow, title, lead
- point: no(1부터), eyebrow, title, lead, facts[{value,label}] 1~3개, callouts[{x,y,text}] (0~1 비율, 선택)
- scene: caption
- compare: eyebrow, title, columns[열 제목, 마지막이 우리 제품], rows[[...]], note
- specs: eyebrow, title, rows[[항목, 값]]
- howto: eyebrow, title, steps[{text}]
- reviews: eyebrow, title, items[{text, who, stars}], source  ← 실제 후기를 받은 경우에만
- faq: eyebrow, title, items[{q,a}] 2~4개
- notice: eyebrow, title, rows[[항목, 내용]]
- closing: title, lead
`;

function promptFor(info, withReviews) {
  return `너는 한국 이커머스 상세페이지 카피라이터다. 아래 상품 정보로 상세페이지 섹션 JSON 을 써라.

상품명: ${info.name || '(없음)'}
브랜드: ${info.brand || '(없음)'}
카테고리: ${info.category || '(없음)'}
가격: ${info.price || '(없음)'}
특징·사양:
${info.features || '(없음)'}
옵션: ${info.options || '(없음)'}
사용법: ${info.howto || '(없음)'}
주의사항: ${info.caution || '(없음)'}
배송·교환: ${info.shipping || '(없음)'}
실제 후기: ${withReviews ? info.reviews : '(없음)'}
후기 출처: ${withReviews ? info.reviewSource || '(없음)' : '(없음)'}

${SCHEMA_DOC}

지켜야 할 규칙:
1. 말투는 해요체. 딱딱한 존댓말(~입니다/~합니다) 대신 ~해요/~예요/~하세요.
2. 제목은 두 줄 안. 가장 중요한 말 하나를 [대괄호]로 감싼다. 섹션마다 1~2곳만.
3. 위 정보에 없는 수치·인증·수상·성분·효과는 절대 만들지 않는다. 숫자는 줄 때 조건을 붙인다(예: 실온 20℃ 기준).
4. 최고·최초·1위·100%·완벽·무조건·치료·예방·면역력·다이어트·미백 같은 과장·의약품 오인 표현을 쓰지 않는다.
5. 후기 섹션은 실제 후기를 받은 경우에만 넣고 source 를 반드시 채운다. 없으면 reviews 섹션을 통째로 뺀다.
6. 섹션 순서: hero, problem, solution, point 2~3개, scene, compare, specs, howto, faq, notice, closing (reviews 는 실제 후기가 있으면 howto 뒤).
7. 총 11~13섹션. 각 문장은 짧고 구체적으로. 고객이 겪는 장면을 떠올릴 수 있게 쓴다.
8. compare 의 columns 마지막, rows 각 행의 마지막 값은 우리 제품 기준. 비교 대상은 일반적인 대안으로만 쓴다.
9. 모든 문자열은 한국어. eyebrow 만 영문 대문자.`;
}

const ALLOWED = {
  hero: ['title', 'sub', 'badges'],
  problem: ['eyebrow', 'title', 'items'],
  solution: ['eyebrow', 'title', 'lead'],
  point: ['no', 'eyebrow', 'title', 'lead', 'facts', 'callouts', 'height', 'alt_bg'],
  scene: ['caption', 'height'],
  compare: ['eyebrow', 'title', 'columns', 'rows', 'note'],
  specs: ['eyebrow', 'title', 'rows'],
  howto: ['eyebrow', 'title', 'steps'],
  reviews: ['eyebrow', 'title', 'items', 'source'],
  faq: ['eyebrow', 'title', 'items'],
  notice: ['eyebrow', 'title', 'rows'],
  closing: ['title', 'lead'],
};

export function extractJson(text) {
  let t = String(text || '').trim();
  t = t.replace(/^```(?:json)?/i, '').replace(/```$/i, '').trim();
  const start = t.indexOf('{');
  const end = t.lastIndexOf('}');
  if (start === -1 || end === -1) throw new Error('AI 응답에서 JSON 을 찾지 못했어요.');
  const body = t.slice(start, end + 1);
  try {
    return JSON.parse(body);
  } catch (e) {
    // 흔한 깨짐(후행 쉼표)만 고쳐 본다
    try {
      return JSON.parse(body.replace(/,\s*([}\]])/g, '$1'));
    } catch {
      throw new Error('AI 응답 JSON 이 깨졌어요. 다시 시도해 주세요.');
    }
  }
}

export function normalizeSections(raw) {
  const list = Array.isArray(raw) ? raw : raw?.sections;
  if (!Array.isArray(list)) throw new Error('AI 응답에 sections 배열이 없어요.');
  return list
    .filter((s) => s && ALLOWED[s.type])
    .map((s) => {
      const out = { type: s.type };
      ALLOWED[s.type].forEach((k) => {
        if (s[k] === undefined || s[k] === null) return;
        out[k] = s[k];
      });
      // 배열 항목이 문자열이어야 하는 곳 보정
      if (out.badges && !Array.isArray(out.badges)) out.badges = [];
      if (out.items && !Array.isArray(out.items)) out.items = [];
      return out;
    })
    .filter((s) => s.title || s.type === 'scene');
}

function buildBody(model, prompt) {
  const body = {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.9,
      topP: 0.95,
      maxOutputTokens: 8192,
      responseMimeType: 'application/json',
    },
    safetySettings: [],
  };
  if (model.includes('2.5-flash')) {
    body.generationConfig.thinkingConfig = { thinkingBudget: 0 };
  } else if (model.includes('2.5-pro')) {
    body.generationConfig.thinkingConfig = { thinkingBudget: 128 };
  }
  return body;
}

function msgFor(status, errText) {
  if (status === 400) return 'API 키가 올바르지 않거나 요청 형식이 거부됐어요. 키를 다시 확인해 주세요.';
  if (status === 401 || status === 403) return '이 API 키로는 호출할 수 없어요. 키 사용 설정과 결제 상태를 확인해 주세요.';
  if (status === 404) return '선택한 모델을 이 키로 쓸 수 없어요. 다른 모델을 골라 주세요.';
  if (status === 429) return '무료 사용량(분당·일일 한도)을 넘었어요. 잠시 뒤에 다시 시도해 주세요.';
  if (status >= 500) return 'Gemini 서버가 잠시 응답하지 않아요. 조금 뒤 다시 시도해 주세요.';
  return `요청이 실패했어요 (${status}). ${String(errText || '').slice(0, 120)}`;
}

export async function generateSections({ apiKey, model, info, withReviews, signal }) {
  if (!apiKey) throw new Error('Gemini API 키를 먼저 넣어 주세요.');
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(buildBody(model, promptFor(info, withReviews))),
    signal,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(msgFor(res.status, text));
  }
  const data = await res.json();
  const text = (data.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('');
  if (!text) {
    const reason = data.candidates?.[0]?.finishReason || data.promptFeedback?.blockReason;
    throw new Error(`AI 가 문장을 만들지 못했어요${reason ? ` (${reason})` : ''}. 다시 시도해 주세요.`);
  }
  return normalizeSections(extractJson(text));
}

export async function testKey(apiKey, model = 'gemini-2.5-flash') {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: '네' }] }],
      generationConfig: { maxOutputTokens: 8, thinkingConfig: { thinkingBudget: 0 } },
    }),
  });
  if (!res.ok) {
    const t = await res.text().catch(() => '');
    throw new Error(msgFor(res.status, t));
  }
  return true;
}
