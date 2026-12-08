import React, { useRef } from 'react';
import { Btn, Note, Spinner } from './ui.jsx';

export default function PhotoPanel({ photos, onUpload, onCutout, onDelete, onUseHero, busy }) {
  const fileRef = useRef(null);
  const ids = Object.keys(photos);

  return (
    <div className="space-y-4">
      <div>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="w-full rounded-2xl border-2 border-dashed border-[#d6dbe1] bg-white px-4 py-7 text-center transition hover:border-brand hover:bg-[#f7fbf8]"
        >
          <span className="block text-[22px]">📷</span>
          <span className="mt-1 block text-[13.5px] font-bold text-ink">상품 사진 올리기</span>
          <span className="mt-0.5 block text-[12px] text-sub">여러 장 한 번에 · 흰 배경 정면 사진이 있으면 히어로가 예뻐요</span>
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            const files = [...(e.target.files || [])];
            if (files.length) onUpload(files);
            e.target.value = '';
          }}
        />
      </div>

      {ids.length === 0 ? <Note>사진 없이도 글·표로 상세페이지를 만들 수 있어요. 사진을 넣으면 훨씬 좋아져요.</Note> : null}

      <div className="space-y-2.5">
        {ids.map((id, idx) => {
          const p = photos[id];
          const working = busy?.photoId === id;
          return (
            <div key={id} data-testid={`photo-${idx}`} className="rounded-2xl border border-line bg-white p-2.5">
              <div className="flex gap-2.5">
                <div
                  className="h-16 w-16 flex-none overflow-hidden rounded-xl ring-1 ring-line"
                  style={{ background: 'repeating-conic-gradient(#f1f3f5 0% 25%, #ffffff 0% 50%) 50%/12px 12px' }}
                >
                  <img src={p.cutout || p.dataUrl} alt="" className="h-full w-full object-contain" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12.5px] font-semibold text-ink">{p.name}</p>
                  <p className="mt-0.5 text-[11.5px] text-[#8a929c]">
                    {p.width}×{p.height}
                    {p.cutout ? ` · 누끼 완료 (${p.engine || 'AI'})` : ''}
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    <Btn size="sm" data-testid={`cutout-${idx}`} onClick={() => onCutout(id)} disabled={!!busy}>
                      {working ? <Spinner className="h-3 w-3" /> : p.cutout ? '누끼 다시' : '자동 누끼'}
                    </Btn>
                    <Btn size="sm" onClick={() => onUseHero(id)}>
                      대표로
                    </Btn>
                    <Btn size="sm" onClick={() => onDelete(id)} className="!text-[#b3392a]">
                      삭제
                    </Btn>
                  </div>
                </div>
              </div>
              {p.cutout ? (
                <div className="mt-2 grid grid-cols-2 gap-1.5">
                  <div className="rounded-lg bg-[#f7f8fa] p-1.5 text-center">
                    <img src={p.dataUrl} alt="" className="mx-auto h-12 w-full object-contain" />
                    <span className="mt-1 block text-[10.5px] font-semibold text-sub">원본</span>
                  </div>
                  <div
                    className="rounded-lg p-1.5 text-center"
                    style={{ background: 'repeating-conic-gradient(#f1f3f5 0% 25%, #ffffff 0% 50%) 50%/10px 10px' }}
                  >
                    <img src={p.cutout} alt="" className="mx-auto h-12 w-full object-contain" />
                    <span className="mt-1 block text-[10.5px] font-semibold text-sub">누끼</span>
                  </div>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      {busy?.label ? <Note tone="green">{busy.label}</Note> : null}

      <div className="rounded-xl bg-[#f7f8fa] p-3 text-[12px] leading-relaxed text-sub">
        <b className="text-ink">누끼 팁</b>
        <br />
        배경과 상품 색이 비슷하면 가장자리가 먹을 수 있어요. 흰 배경 사진이 가장 잘 돼요. AI 누끼가 안 되면 자동으로 단색 배경 제거로 넘어가요 —
        단색 배경 사진이면 결과가 깔끔해요.
      </div>
    </div>
  );
}
