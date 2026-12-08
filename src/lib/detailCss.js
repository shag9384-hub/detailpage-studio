// open-studio detailpage 의 design system(detail.css)을 앱 안에서도 안전하게 쓰도록
// 모든 선택자에 .dp-page 를 붙여 격리한 버전. 860px 기준 설계, 다른 폭은 배율로 맞춘다.
export const DETAIL_CSS = `
.dp-page { width: 860px; font-family: "DP Pretendard", "Pretendard", system-ui, -apple-system, sans-serif; color: var(--ink); background: var(--bg);
  -webkit-font-smoothing: antialiased; word-break: keep-all; overflow-wrap: anywhere; line-break: strict; text-rendering: optimizeLegibility; }
.dp-page * { box-sizing: border-box; margin: 0; padding: 0; }
.dp-page h1, .dp-page h2, .dp-page h3, .dp-page .t { text-wrap: balance; }
.dp-page em { font-style: normal; color: var(--brand-ink); }
.dp-page img { display: block; max-width: 100%; }
.dp-page section { position: relative; padding: 120px 64px; overflow: hidden; }
.dp-page .eyebrow { display: inline-block; font-weight: 800; font-size: 23px; letter-spacing: .04em; color: var(--brand-ink); text-transform: uppercase; margin-bottom: 22px; }
.dp-page .t { font-weight: 900; font-size: 54px; line-height: 1.22; letter-spacing: -.035em; }
.dp-page .lead { font-weight: 500; font-size: 28px; line-height: 1.7; color: var(--body); margin-top: 26px; }
.dp-page .center { text-align: center; }
.dp-page .center .lead { margin-left: auto; margin-right: auto; max-width: 640px; }
.dp-page .ph { border-radius: var(--r); overflow: hidden; background: var(--tint); }
.dp-page .ph img { width: 100%; height: 100%; object-fit: cover; }
.dp-page .note { font-weight: 500; font-size: 18px; color: var(--mute); margin-top: 18px; }

/* 히어로 */
.dp-page .hero { padding: 96px 64px 110px; background: var(--hero-bg); text-align: center; }
.dp-page .hero .brand { font-weight: 900; font-size: 24px; letter-spacing: .2em; color: var(--brand-ink); margin-bottom: 30px; }
.dp-page .hero h1 { font-weight: 900; font-size: 72px; line-height: 1.16; letter-spacing: -.045em; }
.dp-page .hero .sub { font-weight: 500; font-size: 30px; line-height: 1.6; color: var(--body); margin-top: 26px; }
.dp-page .hero .stage { position: relative; margin: 56px auto 0; width: 600px; height: 640px; display: grid; place-items: end center; }
.dp-page .hero .stage .disc { position: absolute; left: 50%; bottom: 30px; width: 520px; height: 520px; transform: translateX(-50%); border-radius: 50%; background: var(--tint2); }
.dp-page .hero .stage .floor { position: absolute; left: 50%; bottom: 28px; width: 360px; height: 34px; transform: translateX(-50%); border-radius: 50%; background: radial-gradient(rgb(0 0 0 / .22), transparent 70%); filter: blur(4px); }
.dp-page .hero .stage img.cut { position: relative; max-height: 600px; width: auto; margin-bottom: 40px; filter: drop-shadow(0 30px 40px rgb(0 0 0 / .16)); }
.dp-page .hero .stage .ph { position: relative; width: 600px; height: 600px; }
.dp-page .badges { display: flex; justify-content: center; gap: 14px; flex-wrap: wrap; margin-top: 48px; }
.dp-page .badge { color: var(--ink); font-weight: 800; font-size: 24px; padding: 14px 24px; border-radius: 999px; background: var(--card); border: 2px solid var(--rule); }
.dp-page .badge b { color: var(--brand-ink); }

/* 공감 */
.dp-page .problem { background: var(--tint); }
.dp-page .problem .bubbles { display: grid; gap: 20px; margin-top: 50px; }
.dp-page .bubble { position: relative; color: var(--ink); background: var(--card); border-radius: 28px; padding: 30px 36px; font-weight: 700; font-size: 30px; line-height: 1.45; box-shadow: 0 10px 30px rgb(0 0 0 / .06); max-width: 640px; }
.dp-page .bubble:nth-child(even) { margin-left: auto; }
.dp-page .bubble::before { content: "\\201C"; color: var(--brand-ink); font-weight: 900; margin-right: 6px; }

/* 해결 · 포인트 */
.dp-page .solution .ph { height: 560px; margin-top: 56px; }
.dp-page .point .num { font-weight: 900; font-size: 26px; letter-spacing: .12em; color: var(--brand-ink); margin-bottom: 18px; }
.dp-page .point .num b { display: inline-grid; place-items: center; width: 52px; height: 52px; border-radius: 50%; background: var(--brand); color: var(--on-brand); margin-right: 14px; font-size: 24px; letter-spacing: 0; }
.dp-page .point .ph { position: relative; height: 620px; margin-top: 50px; }
.dp-page .point.alt { background: var(--tint); }
.dp-page .callout { position: absolute; transform: translate(-50%, -50%); }
.dp-page .callout i { position: absolute; left: 0; top: 0; width: 22px; height: 22px; margin: -11px; border-radius: 50%; background: var(--brand); box-shadow: 0 0 0 8px color-mix(in srgb, var(--brand) 30%, transparent); }
.dp-page .callout span { position: absolute; left: 30px; top: -24px; white-space: nowrap; background: var(--card); color: var(--ink); font-weight: 800; font-size: 22px; padding: 10px 16px; border-radius: 12px; box-shadow: 0 8px 20px rgb(0 0 0 / .15); }
.dp-page .callout.l span { left: auto; right: 30px; }
.dp-page .facts { display: grid; grid-template-columns: repeat(var(--n, 3), 1fr); gap: 16px; margin-top: 40px; }
.dp-page .fact { color: var(--ink); background: var(--card); border: 2px solid var(--rule); border-radius: var(--r); padding: 26px 18px; text-align: center; }
.dp-page .fact b { display: block; font-weight: 900; font-size: 40px; color: var(--brand-ink); letter-spacing: -.03em; }
.dp-page .fact span { display: block; font-weight: 600; font-size: 20px; color: var(--body); margin-top: 8px; }

/* 비교 · 스펙 표 */
.dp-page table { width: 100%; border-collapse: collapse; margin-top: 50px; font-size: 26px; }
.dp-page th, .dp-page td { padding: 24px 18px; text-align: center; border-bottom: 2px solid var(--rule); }
.dp-page th { font-weight: 800; color: var(--mute); font-size: 22px; }
.dp-page td:first-child, .dp-page th:first-child { text-align: left; font-weight: 700; color: var(--body); }
.dp-page .compare td.us, .dp-page .compare th.us { background: color-mix(in srgb, var(--brand) 9%, transparent); color: var(--ink); font-weight: 900; }
.dp-page .compare th.us { color: var(--brand-ink); }
.dp-page .specs table { font-size: 24px; }
.dp-page .specs td { text-align: left; }
.dp-page .specs td:first-child { width: 34%; color: var(--mute); font-weight: 700; }

/* 사용법 */
.dp-page .steps { display: grid; gap: 34px; margin-top: 56px; }
.dp-page .step { display: grid; grid-template-columns: 280px 1fr; gap: 34px; align-items: center; }
.dp-page .step .ph { height: 220px; }
.dp-page .step .k { font-weight: 900; font-size: 24px; color: var(--brand-ink); letter-spacing: .1em; }
.dp-page .step p { font-weight: 700; font-size: 30px; line-height: 1.45; margin-top: 10px; }
.dp-page .step.noimg { grid-template-columns: 1fr; }

/* 장면 */
.dp-page .scene { padding: 0; }
.dp-page .scene .ph { border-radius: 0; height: 900px; }
.dp-page .scene.empty { min-height: 360px; background: var(--tint); }
.dp-page .scene.empty .cap { color: var(--ink); text-shadow: none; }
.dp-page .scene.empty::after { display: none; }
.dp-page .scene .cap { position: absolute; left: 64px; right: 64px; bottom: 64px; color: #fff; font-weight: 800; font-size: 42px; line-height: 1.35; text-shadow: 0 2px 20px rgb(0 0 0 / .45); z-index: 1; }
.dp-page .scene::after { content: ""; position: absolute; inset: 50% 0 0; background: linear-gradient(transparent, rgb(0 0 0 / .45)); }

/* 후기 · 질문 · 안내 */
.dp-page .reviews { background: var(--tint); }
.dp-page .rv { color: var(--ink); background: var(--card); border-radius: var(--r); padding: 34px 36px; margin-top: 22px; }
.dp-page .rv .stars { color: #f5b301; font-size: 26px; letter-spacing: 3px; }
.dp-page .rv p { font-weight: 600; font-size: 28px; line-height: 1.6; margin-top: 12px; }
.dp-page .rv .who { font-weight: 500; font-size: 20px; color: var(--mute); margin-top: 14px; }
.dp-page .faq .q { margin-top: 30px; border-top: 2px solid var(--rule); padding-top: 30px; }
.dp-page .faq .q h3 { font-weight: 800; font-size: 30px; line-height: 1.45; }
.dp-page .faq .q h3::before { content: "Q. "; color: var(--brand-ink); }
.dp-page .faq .q p { font-weight: 500; font-size: 26px; line-height: 1.7; color: var(--body); margin-top: 12px; }
.dp-page .faq .q p::before { content: "A. "; font-weight: 800; color: var(--mute); }
.dp-page .notice { background: var(--tint); padding-top: 90px; padding-bottom: 90px; }
.dp-page .notice table { font-size: 22px; }
.dp-page .notice td { text-align: left; }
.dp-page .notice td:first-child { width: 28%; color: var(--mute); }

/* 마무리 */
.dp-page .closing { background: var(--deep); color: var(--on-deep); text-align: center; padding: 130px 64px; }
.dp-page .closing .t { font-size: 60px; }
.dp-page .closing em { color: var(--on-deep-accent); }
.dp-page .closing .lead { color: color-mix(in srgb, var(--on-deep) 80%, transparent); }
.dp-page .closing .ph { width: 440px; height: 440px; margin: 56px auto 0; border-radius: 50%; }
.dp-page .closing .cutwrap { margin: 40px auto 0; display: flex; justify-content: center; }
.dp-page .closing .cutwrap img { max-height: 520px; width: auto; filter: drop-shadow(0 30px 40px rgb(0 0 0 / .35)); }

/* 스타일 */
.dp-page.s-clean { --r: 20px; }
.dp-page.s-warm { --r: 28px; }
.dp-page.s-warm .t, .dp-page.s-warm h1 { font-weight: 800; }
.dp-page.s-bold { --r: 0; }
.dp-page.s-bold .t { font-size: 62px; }
.dp-page.s-bold .hero h1 { font-size: 84px; }
.dp-page.s-bold .problem, .dp-page.s-bold .reviews, .dp-page.s-bold .point.alt, .dp-page.s-bold .notice { background: var(--brand); color: var(--on-brand); }
.dp-page.s-bold .problem em, .dp-page.s-bold .point.alt em, .dp-page.s-bold .reviews em { color: var(--on-brand); text-decoration: underline 6px; text-underline-offset: 8px; }
.dp-page.s-bold .point.alt .lead, .dp-page.s-bold .reviews .eyebrow, .dp-page.s-bold .problem .eyebrow, .dp-page.s-bold .point.alt .num, .dp-page.s-bold .notice .eyebrow { color: var(--on-brand); }
.dp-page.s-bold .point.alt .num b { background: var(--on-brand); color: var(--brand); }
.dp-page.s-bold .notice td, .dp-page.s-bold .notice td:first-child { color: var(--on-brand); border-color: color-mix(in srgb, var(--on-brand) 30%, transparent); }
.dp-page.s-bold .reviews .note, .dp-page.s-bold .problem .lead { color: color-mix(in srgb, var(--on-brand) 80%, transparent); }
.dp-page.s-dark { --r: 22px; }
.dp-page.s-soft { --r: 36px; }
.dp-page.s-soft .t, .dp-page.s-soft h1 { font-weight: 800; }
`;

export const FONT_FACES = `
@font-face{font-family:"DP Pretendard";font-weight:500;font-style:normal;font-display:swap;src:url("/fonts/Pretendard-500.woff2") format("woff2")}
@font-face{font-family:"DP Pretendard";font-weight:600;font-style:normal;font-display:swap;src:url("/fonts/Pretendard-700.woff2") format("woff2")}
@font-face{font-family:"DP Pretendard";font-weight:700;font-style:normal;font-display:swap;src:url("/fonts/Pretendard-700.woff2") format("woff2")}
@font-face{font-family:"DP Pretendard";font-weight:800;font-style:normal;font-display:swap;src:url("/fonts/Pretendard-800.woff2") format("woff2")}
@font-face{font-family:"DP Pretendard";font-weight:900;font-style:normal;font-display:swap;src:url("/fonts/Pretendard-900.woff2") format("woff2")}
`;

// 내보낸 HTML 을 다른 곳에서 열어도 Pretendard 로 보이도록 CDN 주소를 함께 넣는다
export const FONT_FACES_CDN = `
@font-face{font-family:"Pretendard";font-weight:500;src:url("https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/public/static/Pretendard-Medium.woff2") format("woff2")}
@font-face{font-family:"Pretendard";font-weight:700;src:url("https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/public/static/Pretendard-Bold.woff2") format("woff2")}
@font-face{font-family:"Pretendard";font-weight:800;src:url("https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/public/static/Pretendard-ExtraBold.woff2") format("woff2")}
@font-face{font-family:"Pretendard";font-weight:900;src:url("https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/public/static/Pretendard-Black.woff2") format("woff2")}
`;
