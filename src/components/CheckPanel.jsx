import React, { useMemo, useState } from 'react';
import { Btn, Note } from './ui.jsx';
import { auditSummary } from '../lib/check.js';

export default function CheckPanel({ spec, onJump }) {
  const [tick, setTick] = useState(0);
  const { issues, count, sections } = useMemo(() => auditSummary(spec), [spec, tick]);
  const [only, setOnly] = useState('all');

  const shown = only === 'all' ? issues : issues.filter((i) => i.sectionType === only);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Btn variant={count ? 'dark' : 'primary'} size="sm" onClick={() => setTick((v) => v + 1)}>
          🔍 다시 점검
        </Btn>
        <span className="text-[12.5px] font-semibold" style={{ color: count ? '#b3392a' : '#2f6b57' }}>
          {count ? `확인이 필요해요 ${count}곳` : '걸린 표현이 없어요'}
        </span>
      </div>

      <div className="text-[12px] text-sub">
        섹션 {sections}개를 표시광고법·식품표시광고법·화장품법에서 자주 걸리는 표현으로 훑었어요.
      </div>

      {count === 0 ? (
        <Note tone="green">지금 문구에서는 과장·의약품 오인·근거 없는 후기 문제가 보이지 않아요. 그래도 수치와 인증은 직접 확인해 주세요.</Note>
      ) : (
        <div className="space-y-2">
          {shown.map((it, i) => (
            <div key={`${it.sectionIndex}-${it.field}-${it.hit}-${i}`} className="rounded-2xl border border-[#f0d9d4] bg-white p-3">
              <div className="flex items-start gap-2">
                <span className="mt-0.5 rounded-md bg-[#fdf0ee] px-1.5 py-0.5 text-[10.5px] font-bold text-[#b3392a]">걸림</span>
                <div className="min-w-0 flex-1">
                  <p className="text-[12.5px] font-bold text-ink">
                    &lsquo;{it.hit}&rsquo; <span className="font-medium text-sub">— {it.field || '문구'}</span>
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-[11.5px] text-[#8a929c]">{it.text}</p>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-[#8a4a3f]">{it.why}</p>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-[#2f6b57]">
                    <b>권장:</b> {it.suggestion}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onJump(it.sectionIndex)}
                className="mt-2 text-[11.5px] font-semibold text-[#2f6b57] underline"
              >
                {it.where} 열어서 고치기 →
              </button>
            </div>
          ))}
          {shown.length === 0 ? <Note>이 섹션에는 걸린 표현이 없어요.</Note> : null}
        </div>
      )}

      <div className="rounded-xl bg-[#f7f8fa] p-3 text-[12px] leading-relaxed text-sub">
        <b className="text-ink">알아 두세요</b>
        <ul className="mt-1 list-disc space-y-0.5 pl-4">
          <li>이 점검은 1차 거르기예요. 최종 판단은 판매처 심사와 업종 규정을 따르세요.</li>
          <li>식품·건강기능식품·화장품·의료기기는 규정이 더 엄격해요.</li>
          <li>후기는 실제 받은 것만, 출처를 함께 적어야 해요.</li>
        </ul>
      </div>
    </div>
  );
}
