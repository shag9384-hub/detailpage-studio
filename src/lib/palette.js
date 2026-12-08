// 브랜드 색 하나에서 나머지 색을 만든다 — open-studio detail.py palette() 를 그대로 옮긴 것.
// 규칙: 글자는 배경과 4.5:1 이상 대비가 나올 때까지 어둡게(또는 밝게) 민다.

export function hexToRgb(hex) {
  const h = String(hex || '#3b6e5a').replace('#', '').trim();
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h.padEnd(6, '0').slice(0, 6);
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255);
}

export function rgbToHex(c) {
  return (
    '#' +
    c
      .map((x) => Math.round(Math.max(0, Math.min(1, x)) * 255).toString(16).padStart(2, '0'))
      .join('')
  );
}

export const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);

const f = (x) => (x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4));

export function lum(c) {
  const [r, g, b] = c.map(f);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a, b) {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

export function rgbToHls(r, g, b) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, l, 0];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h;
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
  else if (max === g) h = ((b - r) / d + 2) / 6;
  else h = ((r - g) / d + 4) / 6;
  return [h, l, s];
}

export function hlsToRgb(h, l, s) {
  if (s === 0) return [l, l, l];
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const conv = (t) => {
    let x = t;
    if (x < 0) x += 1;
    if (x > 1) x -= 1;
    if (x < 1 / 6) return p + (q - p) * 6 * x;
    if (x < 1 / 2) return q;
    if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6;
    return p;
  };
  return [conv(h + 1 / 3), conv(h), conv(h - 1 / 3)];
}

function inkOn(bg, color, target = 4.5) {
  const [h, l, s] = rgbToHls(...color);
  const darkBg = lum(bg) < 0.3;
  let ll = l;
  for (let i = 0; i < 40; i += 1) {
    const c = hlsToRgb(h, ll, s);
    if (contrast(c, bg) >= target) return c;
    ll = darkBg ? Math.min(1, ll + 0.03) : Math.max(0, ll - 0.03);
  }
  return hlsToRgb(h, ll, s);
}

export const STYLES = [
  { key: 'clean', label: '클린', desc: '흰 바탕 기본' },
  { key: 'warm', label: '웜', desc: '식품·리빙 크림색' },
  { key: 'bold', label: '볼드', desc: '행사·젊은 층' },
  { key: 'dark', label: '다크', desc: '전자·남성용품' },
  { key: 'soft', label: '소프트', desc: '뷰티·유아' },
];

export function palette(brandHex, style = 'clean') {
  const B = hexToRgb(brandHex);
  const W = [1, 1, 1];
  const K = [0.08, 0.08, 0.09];
  const bases = {
    clean: { bg: W, ink: [0.08, 0.08, 0.08], body: [0.29, 0.29, 0.29], mute: [0.54, 0.54, 0.54], rule: [0.92, 0.92, 0.92], card: W },
    warm: { bg: [0.984, 0.969, 0.945], ink: [0.17, 0.14, 0.125], body: [0.36, 0.31, 0.28], mute: [0.55, 0.5, 0.46], rule: [0.925, 0.89, 0.84], card: W },
    bold: { bg: W, ink: [0.06, 0.06, 0.06], body: [0.25, 0.25, 0.25], mute: [0.5, 0.5, 0.5], rule: [0.9, 0.9, 0.9], card: W },
    dark: { bg: [0.067, 0.071, 0.078], ink: [0.95, 0.95, 0.95], body: [0.78, 0.78, 0.78], mute: [0.55, 0.55, 0.55], rule: [0.165, 0.173, 0.19], card: [0.106, 0.114, 0.13] },
    soft: { bg: [1, 0.985, 0.98], ink: [0.2, 0.17, 0.18], body: [0.38, 0.34, 0.35], mute: [0.58, 0.54, 0.55], rule: [0.94, 0.91, 0.91], card: W },
  };
  const base = bases[style] || bases.clean;
  const P = { ...base };
  P.brand = B;
  P.brand_ink = inkOn(base.bg, B);
  if (style === 'dark') {
    P.tint = [0.09, 0.094, 0.105];
    P.tint2 = mix(base.bg, B, 0.28);
    P.hero_bg = [0.09, 0.094, 0.105];
  } else {
    const k = style === 'soft' ? 0.94 : style === 'warm' ? 0.9 : 0.93;
    P.tint = mix(B, W, k);
    P.tint2 = mix(B, W, k - 0.14);
    P.hero_bg = style === 'bold' ? mix(B, W, 0.8) : mix(B, W, k + 0.03);
  }
  const [h, , s] = rgbToHls(...B);
  P.deep = hlsToRgb(h, 0.16, Math.min(s, 0.5));
  P.on_deep = [0.97, 0.97, 0.96];
  P.on_deep_accent = hlsToRgb(h, 0.72, Math.min(1, s + 0.1));
  P.on_brand = contrast(W, B) >= 3 ? W : K;
  const out = {};
  Object.entries(P).forEach(([k, v]) => {
    out[k] = rgbToHex(v);
  });
  return out;
}

export function cssVars(p) {
  return Object.entries(p)
    .map(([k, v]) => `--${k.replace(/_/g, '-')}:${v}`)
    .join(';');
}

// 브랜드 색이 너무 밝으면(노랑 등) 화면에서 다루기 어려우니 살짝 진하게 보정
export function readableBrand(hex, style = 'clean') {
  const p = palette(hex, style);
  return p['brand-ink'] || hex;
}
