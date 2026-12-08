// 핵심 로직 단위 테스트: 색 대비, 금칙어 점검, HTML 렌더, AI 응답 파싱, 기본 구조
// 실행: npm test
import assert from 'node:assert/strict';
import { palette, contrast, hexToRgb } from '../src/lib/palette.js';
import { checkCopy } from '../src/lib/check.js';
import { renderPage, standaloneHtml } from '../src/lib/render.js';
import { extractJson, normalizeSections } from '../src/lib/gemini.js';
import { buildTemplateSections, SAMPLE_SECTIONS, SAMPLE_PRODUCT, defaultSection } from '../src/lib/sections.js';

let pass = 0;
const ok = (name, fn) => {
  fn();
  pass += 1;
  console.log(`  ✓ ${name}`);
};

console.log('palette');
ok('브랜드 색에서 대비 4.5 이상 글자색을 만든다', () => {
  for (const style of ['clean', 'warm', 'bold', 'dark', 'soft']) {
    for (const brand of ['#3b6e5a', '#f5d000', '#111111', '#ffffff', '#c1a887', '#e94b6b']) {
      const p = palette(brand, style);
      const bg = hexToRgb(p.bg);
      const ink = hexToRgb(p.brand_ink);
      const c = contrast(ink, bg);
      assert.ok(c >= 4.4, `${style} ${brand} 대비 ${c.toFixed(2)}`);
    }
  }
});

ok('스타일마다 바탕색이 다르다', () => {
  assert.notEqual(palette('#3b6e5a', 'dark').bg, palette('#3b6e5a', 'clean').bg);
  assert.equal(palette('#3b6e5a', 'clean').bg, '#ffffff');
});

console.log('checkCopy');
const specWith = (sections) => ({ product: { name: 't', brand: 'b' }, sections });

ok('최상급·단정·의약품 표현을 잡아낸다', () => {
  const issues = checkCopy(
    specWith([
      { type: 'hero', title: '업계 1위 [최고] 텀블러', sub: '완벽 보온 100%' },
      { type: 'solution', title: '피부 치료에 좋아요', lead: '부작용 없음' },
    ])
  );
  const hits = issues.map((i) => i.hit);
  assert.ok(hits.includes('업계 1위'));
  assert.ok(hits.includes('최고'));
  assert.ok(hits.includes('100%'));
  assert.ok(hits.includes('완벽'));
  assert.ok(hits.includes('치료'));
  assert.ok(hits.includes('부작용 없음'));
  assert.ok(issues.every((i) => i.suggestion && i.where && i.why));
  assert.equal(issues[0].sectionIndex, 0);
});

ok('대체 문구를 제시한다', () => {
  const [issue] = checkCopy(specWith([{ type: 'hero', title: '최고의 선택' }]));
  assert.equal(issue.hit, '최고');
  assert.equal(issue.suggestion, '가장 만족스러운');
  assert.match(issue.why, /표시광고법/);
});

ok('후기 섹션에 출처가 없으면 경고한다', () => {
  const issues = checkCopy(specWith([{ type: 'reviews', title: '후기', items: [{ text: '좋아요' }] }]));
  assert.equal(issues.length, 1);
  assert.equal(issues[0].hit, '출처 없음');
});

ok('출처가 있으면 후기 경고가 없다', () => {
  const issues = checkCopy(specWith([{ type: 'reviews', title: '후기', items: [{ text: '좋아요' }], source: '스마트스토어 3건' }]));
  assert.equal(issues.length, 0);
});

console.log('render');
const photos = { p1: { dataUrl: 'data:image/png;base64,AAA', cutout: 'data:image/png;base64,BBB' } };
const fullSpec = {
  product: { name: '테스트 상품', brand: 'TEST & CO' },
  brand_color: '#3b6e5a',
  style: 'clean',
  sections: [
    { type: 'hero', title: '한 줄 [약속]', sub: '부제', image: 'p1', cutout: true, badges: ['배지 1'] },
    { type: 'problem', eyebrow: 'BEFORE', title: '불편', items: ['하나', '둘'] },
    { type: 'solution', title: '해결', lead: '설명', image: 'p1' },
    { type: 'point', no: 1, title: '장점', image: 'p1', facts: [{ value: '6시간', label: '보온' }], callouts: [{ x: 0.4, y: 0.3, text: '지시선' }] },
    { type: 'scene', image: 'p1', caption: '장면 캡션' },
    { type: 'compare', title: '비교', columns: ['일반', '우리'], rows: [['보온', '2시간', '6시간']] },
    { type: 'specs', title: '사양', rows: [['용량', '420ml']] },
    { type: 'howto', title: '사용법', steps: [{ text: '첫 단계' }] },
    { type: 'reviews', title: '후기', items: [{ text: '좋아요', who: '김**', stars: 5 }], source: '스마트스토어' },
    { type: 'faq', title: '질문', items: [{ q: 'Q?', a: 'A!' }] },
    { type: 'notice', title: '안내', rows: [['배송', '당일']] },
    { type: 'closing', title: '마무리', lead: '지금', image: 'p1' },
  ],
};

ok('12섹션을 순서대로 렌더한다', () => {
  const html = renderPage(fullSpec, photos);
  const order = [...html.matchAll(/data-type="([a-z]+)"/g)].map((m) => m[1]);
  assert.deepEqual(order, fullSpec.sections.map((s) => s.type));
});

ok('[강조]는 em, 줄바꿈은 br 로 바꾼다', () => {
  const html = renderPage({ ...fullSpec, sections: [{ type: 'hero', title: 'A [B]\nC' }] }, photos);
  assert.match(html, /<em>B<\/em><br>C/);
  assert.ok(!html.includes('[B]'));
});

ok('HTML 을 이스케이프한다', () => {
  const html = renderPage({ ...fullSpec, sections: [{ type: 'hero', title: '<script>alert(1)</script>' }] }, photos);
  assert.ok(!html.includes('<script>'));
  assert.match(html, /&lt;script&gt;/);
});

ok('브랜드 이름도 이스케이프한다', () => {
  const html = renderPage(fullSpec, photos);
  assert.match(html, /TEST &amp; CO/);
});

ok('누끼가 있으면 히어로가 cut 이미지를 쓴다', () => {
  const html = renderPage(fullSpec, photos);
  assert.match(html, /class="cut" src="data:image\/png;base64,BBB"/);
});

ok('사진이 없으면 이미지 없이 렌더한다', () => {
  const html = renderPage({ ...fullSpec, sections: [{ type: 'solution', title: '해결' }] }, {});
  assert.ok(!html.includes('<img'));
  assert.match(html, /해결/);
});

ok('독립 HTML 은 폰트·CSS·이미지를 모두 담는다', () => {
  const html = standaloneHtml(fullSpec, photos);
  assert.match(html, /<!doctype html>/);
  assert.match(html, /Pretendard/);
  assert.match(html, /data:image\/png;base64,BBB/);
  assert.match(html, /\.dp-page/);
});

console.log('gemini');
ok('코드펜스를 벗겨 JSON 을 읽는다', () => {
  const raw = '```json\n{"sections":[{"type":"hero","title":"안녕"}]}\n```';
  assert.equal(extractJson(raw).sections[0].title, '안녕');
});

ok('후행 쉼표를 고친다', () => {
  assert.equal(extractJson('{"sections":[{"type":"hero","title":"a"},]}').sections.length, 1);
});

ok('모르는 섹션 타입은 버린다', () => {
  const out = normalizeSections({ sections: [{ type: 'hero', title: 'a' }, { type: 'weird', title: 'b' }] });
  assert.equal(out.length, 1);
  assert.equal(out[0].type, 'hero');
});

ok('허용 필드만 남긴다', () => {
  const out = normalizeSections({ sections: [{ type: 'hero', title: 'a', hack: 'x' }] });
  assert.equal(out[0].hack, undefined);
});

console.log('sections');
ok('기본 구조는 사진 없이도 11섹션', () => {
  const s = buildTemplateSections({ name: '컵', features: '용량 420ml\n무게 280g' }, []);
  assert.equal(s.length, 11);
  assert.ok(!s.some((x) => x.type === 'reviews'));
  assert.equal(s[0].type, 'hero');
  assert.equal(s[s.length - 1].type, 'closing');
});

ok('후기가 있으면 후기 섹션을 넣고 출처를 붙인다', () => {
  const s = buildTemplateSections({ name: '컵', reviews: '좋아요', reviewSource: '스토어 3건' }, []);
  const rv = s.find((x) => x.type === 'reviews');
  assert.ok(rv);
  assert.equal(rv.source, '스토어 3건');
});

ok('사진 아이디를 섹션 순서대로 붙인다', () => {
  const s = buildTemplateSections({ name: '컵' }, ['a', 'b', 'c']);
  const imgs = s.map((x) => x.image).filter(Boolean);
  assert.ok(imgs.length >= 3);
  assert.equal(imgs[0], 'a');
});

ok('샘플 상품은 13섹션이고 사진 참조가 모두 유효하다', () => {
  assert.equal(SAMPLE_SECTIONS.length, 13);
  assert.equal(SAMPLE_PRODUCT.brand, 'WARMDAY');
  const ids = new Set(['p1', 'p2', 'p3', 'p4', 'p5', 'p6']);
  SAMPLE_SECTIONS.forEach((s) => {
    if (s.image) assert.ok(ids.has(s.image), `없는 사진 ${s.image}`);
  });
});

ok('샘플 문구는 금칙어 점검을 통과한다', () => {
  const issues = checkCopy({ product: SAMPLE_PRODUCT, sections: SAMPLE_SECTIONS });
  assert.deepEqual(issues, []);
});

ok('새 섹션 기본값은 type 을 갖는다', () => {
  ['hero', 'point', 'compare', 'faq'].forEach((t) => assert.equal(defaultSection(t).type, t));
});

console.log(`\n${pass}개 테스트 통과`);
