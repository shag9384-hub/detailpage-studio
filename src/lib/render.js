// detail.py 의 Build 클래스를 브라우저로 옮긴 렌더러.
// 같은 함수가 미리보기·내보내기 HTML·이미지 캡처에 모두 쓰여서 결과가 어긋나지 않는다.
import { palette, cssVars } from './palette.js';
import { DETAIL_CSS, FONT_FACES, FONT_FACES_CDN } from './detailCss.js';

export const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

// [강조] → <em>, 줄바꿈 → <br>
export const rich = (t) =>
  esc(t).replace(/\[([^\]]+)\]/g, '<em>$1</em>').replace(/\n/g, '<br>');

const photoUrl = (photos, id) => {
  if (!id) return null;
  if (typeof id === 'string' && id.startsWith('data:')) return id;
  const p = photos && photos[id];
  return p ? p.dataUrl : null;
};

const cutUrl = (photos, id) => {
  if (!id) return null;
  const p = photos && photos[id];
  return p ? p.cutout || null : null;
};

function head(s) {
  const eb = s.eyebrow ? `<div class="eyebrow">${esc(s.eyebrow)}</div>` : '';
  const lead = s.lead ? `<p class="lead">${rich(s.lead)}</p>` : '';
  return `${eb}<h2 class="t">${rich(s.title)}</h2>${lead}`;
}

function ph(url, h, cls = 'ph') {
  if (!url) return '';
  const style = h ? ` style="height:${h}px"` : '';
  return `<div class="${cls}"${style}><img src="${url}" alt=""></div>`;
}

function sectionHtml(s, k, spec, photos) {
  const brand = esc(spec.product?.brand || '');
  switch (s.type) {
    case 'hero': {
      const cut = s.cutout ? cutUrl(photos, s.image) : null;
      let stage;
      if (cut) {
        stage = `<div class="stage"><div class="disc"></div><div class="floor"></div><img class="cut" src="${cut}" alt=""></div>`;
      } else {
        stage = `<div class="stage">${ph(photoUrl(photos, s.image), 600)}</div>`;
      }
      const badges = (s.badges || []).length
        ? `<div class="badges">${s.badges.map((b) => `<span class="badge">${rich(b)}</span>`).join('')}</div>`
        : '';
      return `<section class="hero" data-section="${k}" data-type="hero"><div class="brand">${brand}</div><h1>${rich(
        s.title
      )}</h1><p class="sub">${rich(s.sub)}</p>${stage}${badges}</section>`;
    }
    case 'problem': {
      const bubbles = (s.items || []).map((x) => `<div class="bubble">${rich(x)}</div>`).join('');
      return `<section class="problem center" data-section="${k}" data-type="problem">${head(
        s
      )}<div class="bubbles">${bubbles}</div></section>`;
    }
    case 'solution':
      return `<section class="solution center" data-section="${k}" data-type="solution">${head(s)}${ph(
        photoUrl(photos, s.image),
        560
      )}</section>`;
    case 'point': {
      const calls = (s.callouts || [])
        .map((c) => {
          const side = (c.x ?? 0.5) > 0.6 ? ' l' : '';
          return `<div class="callout${side}" style="left:${(c.x * 100).toFixed(1)}%;top:${(c.y * 100).toFixed(
            1
          )}%"><i></i><span>${esc(c.text)}</span></div>`;
        })
        .join('');
      const url = photoUrl(photos, s.image);
      const img = url
        ? `<div class="ph" style="height:${s.height || 620}px"><img src="${url}" alt="">${calls}</div>`
        : '';
      const facts = (s.facts || []).length
        ? `<div class="facts" style="--n:${s.facts.length}">${s.facts
            .map((f) => `<div class="fact"><b>${esc(f.value)}</b><span>${esc(f.label)}</span></div>`)
            .join('')}</div>`
        : '';
      const num = s.no ? `<div class="num"><b>${s.no}</b>POINT</div>` : '';
      const alt = s.alt_bg ? ' alt' : '';
      return `<section class="point${alt}" data-section="${k}" data-type="point">${num}${head(s)}${img}${facts}</section>`;
    }
    case 'compare': {
      const cols = s.columns || [];
      const th = cols
        .map((c, j) => `<th class="${j === cols.length - 1 ? 'us' : ''}">${esc(c)}</th>`)
        .join('');
      const rows = (s.rows || [])
        .map(
          (r) =>
            '<tr>' +
            r
              .map((x, j) => `<td class="${j === r.length - 1 ? 'us' : ''}">${rich(String(x ?? ''))}</td>`)
              .join('') +
            '</tr>'
        )
        .join('');
      const note = s.note ? `<p class="note">${esc(s.note)}</p>` : '';
      return `<section class="compare" data-section="${k}" data-type="compare">${head(
        s
      )}<table><tr>${th}</tr>${rows}</table>${note}</section>`;
    }
    case 'specs':
    case 'notice': {
      const rows = (s.rows || [])
        .map(([a, b]) => `<tr><td>${esc(a)}</td><td>${rich(String(b ?? ''))}</td></tr>`)
        .join('');
      return `<section class="${s.type}" data-section="${k}" data-type="${s.type}">${head(
        s
      )}<table>${rows}</table></section>`;
    }
    case 'howto': {
      const steps = (s.steps || [])
        .map((st, j) => {
          const img = ph(photoUrl(photos, st.image), 220);
          return `<div class="step${img ? '' : ' noimg'}">${img}<div><div class="k">STEP ${String(j + 1).padStart(
            2,
            '0'
          )}</div><p>${rich(st.text)}</p></div></div>`;
        })
        .join('');
      return `<section class="howto" data-section="${k}" data-type="howto">${head(
        s
      )}<div class="steps">${steps}</div></section>`;
    }
    case 'scene': {
      const url = photoUrl(photos, s.image);
      return `<section class="scene${url ? '' : ' empty'}" data-section="${k}" data-type="scene">${
        url ? `<div class="ph" style="height:${s.height || 900}px"><img src="${url}" alt=""></div>` : ''
      }<div class="cap">${rich(s.caption || '')}</div></section>`;
    }
    case 'reviews': {
      const items = (s.items || [])
        .map(
          (r) =>
            `<div class="rv"><div class="stars">${'★'.repeat(Math.max(0, Math.min(5, Number(r.stars) || 5)))}</div><p>${rich(
              r.text
            )}</p><div class="who">${esc(r.who || '')}</div></div>`
        )
        .join('');
      const src = s.source ? `<p class="note">${esc(s.source)}</p>` : '';
      return `<section class="reviews" data-section="${k}" data-type="reviews">${head(s)}${items}${src}</section>`;
    }
    case 'faq': {
      const qs = (s.items || [])
        .map((q) => `<div class="q"><h3>${esc(q.q)}</h3><p>${rich(q.a)}</p></div>`)
        .join('');
      return `<section class="faq" data-section="${k}" data-type="faq">${head(s)}${qs}</section>`;
    }
    case 'closing': {
      const cut = s.cutout ? cutUrl(photos, s.image) : null;
      const vis = cut
        ? `<div class="cutwrap"><img src="${cut}" alt=""></div>`
        : ph(photoUrl(photos, s.image));
      return `<section class="closing" data-section="${k}" data-type="closing">${head(s)}${vis}</section>`;
    }
    default:
      return '';
  }
}

export function paletteFor(spec) {
  return palette(spec.brand_color || '#3b6e5a', spec.style || 'clean');
}

export function renderPage(spec, photos) {
  const P = paletteFor(spec);
  const vars = cssVars(P);
  const body = (spec.sections || []).map((s, k) => sectionHtml(s, k + 1, spec, photos)).join('');
  return `<div class="dp-page s-${esc(spec.style || 'clean')}" style="${vars}">${body}</div>`;
}

export function standaloneHtml(spec, photos) {
  const page = renderPage(spec, photos);
  const title = esc(spec.product?.name || '상세페이지');
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>${FONT_FACES_CDN}
html,body{margin:0;padding:0;background:#ffffff}
body{display:flex;justify-content:center}
.dp-page{max-width:100%}
</style>
<style>${DETAIL_CSS}</style>
</head>
<body>
${page}
<script>
  // 폰에서 열면 화면 폭에 맞춰 줄여 준다(크롬·사파리 최신). 지원하지 않으면 가로 스크롤.
  (function () {
    var el = document.querySelector('.dp-page');
    function fit() {
      var w = window.innerWidth;
      el.style.zoom = w < 860 ? (w / 860).toFixed(3) : '';
    }
    fit();
    window.addEventListener('resize', fit);
  })();
</script>
</body>
</html>`;
}

export function embeddedFontCss() {
  return FONT_FACES;
}

export function appCss() {
  return `${FONT_FACES}\n${DETAIL_CSS}`;
}
