import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { renderPage } from '../lib/render.js';

export default function Preview({ spec, photos, width = 860 }) {
  const boxRef = useRef(null);
  const innerRef = useRef(null);
  const [fit, setFit] = useState(0.55);
  const [zoom, setZoom] = useState('fit');
  const [height, setHeight] = useState(1200);

  const k = width / 860; // 규격 배율 (1080 규격이면 1.26배)

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return undefined;
    const measure = () => setFit(Math.min(1, Math.max(0.12, (el.clientWidth - 28) / (860 * k))));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [k]);

  useLayoutEffect(() => {
    const measure = () => {
      if (innerRef.current) setHeight(innerRef.current.offsetHeight || 1200);
    };
    measure();
    const id = setTimeout(measure, 120);
    const id2 = setTimeout(measure, 500);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure).catch(() => {});
    return () => {
      clearTimeout(id);
      clearTimeout(id2);
    };
  }, [spec, photos]);

  const scale = (zoom === 'fit' ? fit : 1) * k;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-none items-center gap-2 border-b border-line bg-white/70 px-3 py-1.5 backdrop-blur">
        <span className="text-[11.5px] font-semibold text-[#8a929c]">미리보기</span>
        <span className="rounded-md bg-[#f1f4f7] px-1.5 py-0.5 text-[11px] font-bold text-sub">
          폭 {width}px 규격 · {Math.round(scale * 100)}%
        </span>
        <div className="ml-auto flex items-center gap-1">
          <button type="button" className={`chip !px-2.5 !py-1 ${zoom === 'fit' ? 'chip-on' : ''}`} onClick={() => setZoom('fit')}>
            화면 맞춤
          </button>
          <button type="button" className={`chip !px-2.5 !py-1 ${zoom === 1 ? 'chip-on' : ''}`} onClick={() => setZoom(1)}>
            100%
          </button>
        </div>
      </div>
      <div ref={boxRef} className="min-h-0 flex-1 overflow-auto bg-[#eceef1] p-3.5">
        <div
          className="mx-auto overflow-hidden rounded-xl bg-white shadow-[0_10px_40px_-12px_rgba(16,20,24,.35)]"
          style={{ width: 860 * scale, height: height * scale }}
        >
          <div className="preview-lock dp-scale" style={{ transform: `scale(${scale})`, width: 860 }}>
            <div ref={innerRef} dangerouslySetInnerHTML={{ __html: renderPage(spec, photos) }} />
          </div>
        </div>
        <div className="h-6" />
      </div>
    </div>
  );
}
