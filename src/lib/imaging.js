// 사진 처리(압축·색 추출·누끼)와 내보내기(섹션 캡처 → 이어 붙이기 → 조각내기) 유틸.
import { toJpeg, toPng } from 'html-to-image';
import { renderPage } from './render.js';

const MAX_W = 1600;

export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('사진을 불러오지 못했어요.'));
    img.src = src;
  });
}

export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(fr.result);
    fr.onerror = () => reject(new Error('사진을 읽지 못했어요.'));
    fr.readAsDataURL(file);
  });
}

// 업로드 사진은 1600px 로 줄여 localStorage·IndexedDB·이미지 내보내기 부담을 줄인다
export async function compressPhoto(file) {
  const dataUrl = await fileToDataUrl(file);
  const img = await loadImage(dataUrl);
  const k = Math.min(1, MAX_W / Math.max(img.width, img.height));
  const w = Math.round(img.width * k);
  const h = Math.round(img.height * k);
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, w, h);
  const out = cv.toDataURL('image/jpeg', 0.86);
  return { dataUrl: out, width: w, height: h };
}

// 대표 사진에서 브랜드 색 후보를 뽑는다(아주 밝은 배경·아주 어두운 그림자 제외)
export async function extractColor(dataUrl) {
  const img = await loadImage(dataUrl);
  const S = 96;
  const cv = document.createElement('canvas');
  cv.width = S;
  cv.height = S;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, S, S);
  const { data } = ctx.getImageData(0, 0, S, S);
  const buckets = new Map();
  let rSum = 0;
  let gSum = 0;
  let bSum = 0;
  let n = 0;
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const a = data[i + 3];
    if (a < 200) continue;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const l = (max + min) / 2 / 255;
    const sat = max === min ? 0 : (max - min) / (255 - Math.abs(max + min - 255));
    if (l > 0.94 || l < 0.1) continue; // 흰 배경·검은 그림자 제외
    rSum += r;
    gSum += g;
    bSum += b;
    n += 1;
    if (sat < 0.08) continue; // 무채색은 색 후보에서 제외하고 평균에만 반영
    const key = `${Math.round(r / 24)}-${Math.round(g / 24)}-${Math.round(b / 24)}`;
    const cur = buckets.get(key) || { r: 0, g: 0, b: 0, c: 0 };
    cur.r += r;
    cur.g += g;
    cur.b += b;
    cur.c += 1;
    buckets.set(key, cur);
  }
  const toHex = (r, g, b) => '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
  const best = [...buckets.values()].sort((a, b) => b.c - a.c)[0];
  if (best && best.c >= 20) return { color: toHex(best.r / best.c, best.g / best.c, best.b / best.c), source: '사진 대표색' };
  if (n) return { color: toHex(rSum / n, gSum / n, bSum / n), source: '사진 평균색' };
  return { color: '#3b6e5a', source: '기본색' };
}

// ---------- 누끼: @imgly/background-removal, 실패하면 Canvas 단색 배경 제거 ----------
function borderBackground(ctx, w, h) {
  const pts = [
    [0, 0], [w - 1, 0], [0, h - 1], [w - 1, h - 1],
    [Math.floor(w / 2), 0], [Math.floor(w / 2), h - 1],
    [0, Math.floor(h / 2)], [w - 1, Math.floor(h / 2)],
  ];
  let r = 0;
  let g = 0;
  let b = 0;
  pts.forEach(([x, y]) => {
    const d = ctx.getImageData(x, y, 1, 1).data;
    r += d[0];
    g += d[1];
    b += d[2];
  });
  return [r / pts.length, g / pts.length, b / pts.length];
}

export async function canvasCutout(dataUrl, tolerance = 34) {
  const img = await loadImage(dataUrl);
  const k = Math.min(1, 1200 / Math.max(img.width, img.height));
  const w = Math.round(img.width * k);
  const h = Math.round(img.height * k);
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, w, h);
  const im = ctx.getImageData(0, 0, w, h);
  const d = im.data;
  const [br, bg, bb] = borderBackground(ctx, w, h);
  const visited = new Uint8Array(w * h);
  const stack = [];
  const push = (x, y) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const p = y * w + x;
    if (visited[p]) return;
    stack.push(p);
  };
  for (let x = 0; x < w; x += 1) {
    push(x, 0);
    push(x, h - 1);
  }
  for (let y = 0; y < h; y += 1) {
    push(0, y);
    push(w - 1, y);
  }
  while (stack.length) {
    const p = stack.pop();
    if (visited[p]) continue;
    visited[p] = 1;
    const i = p * 4;
    const dr = d[i] - br;
    const dg = d[i + 1] - bg;
    const db = d[i + 2] - bb;
    const dist = Math.sqrt(dr * dr + dg * dg + db * db);
    if (dist > tolerance) continue;
    d[i + 3] = 0;
    const x = p % w;
    const y = (p - x) / w;
    push(x + 1, y);
    push(x - 1, y);
    push(x, y + 1);
    push(x, y - 1);
  }
  ctx.putImageData(im, 0, 0);
  return cv.toDataURL('image/png');
}

export async function autoCutout(dataUrl, onProgress) {
  try {
    const mod = await import('@imgly/background-removal');
    const blob = await mod.removeBackground(dataUrl, {
      model: 'isnet_quint8',
      output: { format: 'image/png' },
      progress: (key, cur, total) => {
        if (onProgress) onProgress(key, cur, total);
      },
    });
    const url = await new Promise((resolve) => {
      const fr = new FileReader();
      fr.onload = () => resolve(fr.result);
      fr.readAsDataURL(blob);
    });
    return { dataUrl: url, engine: 'AI 누끼(isnet)' };
  } catch (e) {
    onProgress?.('fallback', 0, 1);
    const url = await canvasCutout(dataUrl);
    return { dataUrl: url, engine: '단색 배경 제거(대체)' };
  }
}

// ---------- 내보내기 ----------
const waitImages = async (root) => {
  const imgs = [...root.querySelectorAll('img')];
  await Promise.all(
    imgs.map(
      (im) =>
        new Promise((resolve) => {
          if (im.complete && im.naturalWidth) resolve();
          else {
            im.addEventListener('load', resolve, { once: true });
            im.addEventListener('error', resolve, { once: true });
          }
        })
    )
  );
};

async function mountCaptureNode(spec, photos) {
  const host = document.createElement('div');
  host.setAttribute('data-capture-host', '1');
  host.style.cssText = 'position:fixed;left:-20000px;top:0;width:860px;z-index:-1;pointer-events:none;';
  host.innerHTML = renderPage(spec, photos);
  document.body.appendChild(host);
  await waitImages(host);
  if (document.fonts && document.fonts.ready) await document.fonts.ready;
  await new Promise((r) => setTimeout(r, 60));
  return host;
}

function dataUrlToBlob(dataUrl) {
  const [head, b64] = dataUrl.split(',');
  const mime = /:(.*?);/.exec(head)[1];
  const bin = atob(b64);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) arr[i] = bin.charCodeAt(i);
  return new Blob([arr], { type: mime });
}

/**
 * 상세페이지를 이미지로 만든다.
 * @returns {width, height, full: Blob, slices: {index, blob, height}[]}
 */
export async function capturePage(spec, photos, opts = {}) {
  const width = opts.width || 860;
  const format = opts.format === 'png' ? 'png' : 'jpeg';
  const split = opts.split || 2400;
  const onProgress = opts.onProgress || (() => {});
  const scale = width / 860;
  const host = await mountCaptureNode(spec, photos);
  const page = host.querySelector('.dp-page');
  const sections = [...page.querySelectorAll(':scope > section')];
  const bg = (() => {
    const P = getComputedStyle(page);
    return P.getPropertyValue('--bg').trim() || '#ffffff';
  })();
  const shot = format === 'png' ? toPng : toJpeg;

  const shots = [];
  try {
    for (let i = 0; i < sections.length; i += 1) {
      // 높이가 0 인 섹션(사진 없는 장면 등)은 캡처할 것이 없다 — 건너뛴다
      if (sections[i].getBoundingClientRect().height < 2) continue;
      onProgress(i + 1, sections.length);
      // 섹션이 스스로 가진 배경(마무리=진한 면 등)을 덮어쓰지 않도록, 그 섹션의 실제 배경색을 넘긴다
      const own = getComputedStyle(sections[i]).backgroundColor;
      const sectionBg = !own || own === 'rgba(0, 0, 0, 0)' || own === 'transparent' ? bg : own;
      const options = {
        pixelRatio: scale,
        backgroundColor: sectionBg,
        cacheBust: false,
        ...(format === 'png' ? {} : { quality: 0.92 }),
      };
      // eslint-disable-next-line no-await-in-loop
      const url = await shot(sections[i], options);
      shots.push({ url, height: sections[i].getBoundingClientRect().height * scale });
    }
  } finally {
    host.remove();
  }

  const outW = Math.round(860 * scale);
  const heights = shots.map((s) => Math.round(s.height));
  const totalH = heights.reduce((a, b) => a + b, 0);

  const drawChunk = async (items) => {
    const cv = document.createElement('canvas');
    cv.width = outW;
    cv.height = items.reduce((a, b) => a + b.h, 0);
    const ctx = cv.getContext('2d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, cv.width, cv.height);
    let y = 0;
    for (const it of items) {
      // eslint-disable-next-line no-await-in-loop
      const img = await loadImage(it.url);
      ctx.drawImage(img, 0, y, outW, it.h);
      y += it.h;
    }
    const blob = await new Promise((r) => cv.toBlob(r, format === 'png' ? 'image/png' : 'image/jpeg', 0.9));
    return { blob, height: cv.height };
  };

  const items = shots.map((s, i) => ({ url: s.url, h: heights[i] }));

  // 조각: 섹션을 자르지 않고 split 높이 안에서 묶는다(스마트스토어 업로드용)
  const groups = [];
  let cur = [];
  let curH = 0;
  items.forEach((it) => {
    if (cur.length && curH + it.h > split) {
      groups.push(cur);
      cur = [];
      curH = 0;
    }
    cur.push(it);
    curH += it.h;
  });
  if (cur.length) groups.push(cur);

  const slices = [];
  for (let g = 0; g < groups.length; g += 1) {
    // eslint-disable-next-line no-await-in-loop
    const blob = await drawChunk(groups[g]);
    slices.push({ index: g + 1, ...blob });
  }
  const full = await drawChunk(items);
  return { width: outW, height: totalH, full: full.blob, slices };
}

export function download(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export { dataUrlToBlob };
