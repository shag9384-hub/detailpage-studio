import React, { useState } from 'react';
import { Btn, IconBtn, Note } from './ui.jsx';
import FieldEditor from './Fields.jsx';
import { SECTION_META, SECTION_ORDER, defaultSection } from '../lib/sections.js';

export default function SectionsPanel({ spec, setSpec, photos, openIndex, setOpenIndex }) {
  const [adding, setAdding] = useState(false);
  const sections = spec.sections || [];

  const update = (i, patch) => {
    const next = sections.map((s, j) => (j === i ? { ...s, ...patch } : s));
    setSpec({ ...spec, sections: next });
  };
  const move = (i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= sections.length) return;
    const next = [...sections];
    [next[i], next[j]] = [next[j], next[i]];
    setSpec({ ...spec, sections: next });
    setOpenIndex(j);
  };
  const remove = (i) => {
    setSpec({ ...spec, sections: sections.filter((_, j) => j !== i) });
    setOpenIndex(null);
  };
  const add = (type) => {
    const next = [...sections];
    next.splice(openIndex != null ? openIndex + 1 : sections.length, 0, defaultSection(type));
    setSpec({ ...spec, sections: next });
    setAdding(false);
    setOpenIndex((openIndex != null ? openIndex + 1 : sections.length));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-[12.5px] font-semibold text-sub">섹션 {sections.length}개 · 위에서 아래 순서로 보여요</p>
        <Btn size="sm" onClick={() => setAdding((v) => !v)}>
          + 섹션 추가
        </Btn>
      </div>

      {adding ? (
        <div className="rounded-2xl border border-line bg-white p-2">
          <div className="grid grid-cols-3 gap-1">
            {SECTION_ORDER.map((t) => (
              <button
                key={t}
                type="button"
                data-testid={`add-type-${t}`}
                onClick={() => add(t)}
                className="rounded-lg border border-line px-1 py-2 text-[11.5px] font-semibold text-sub hover:border-brand hover:bg-[#f7fbf8] hover:text-[#2f6b57]"
              >
                {SECTION_META[t].label}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div className="space-y-2">
        {sections.map((s, i) => {
          const meta = SECTION_META[s.type];
          const open = openIndex === i;
          const colCount = s.type === 'compare' ? Math.max(2, (s.columns || []).length) : 2;
          const colLabels = s.type === 'compare' ? s.columns : ['항목', '값'];
          return (
            <div key={`${s.type}-${i}`} className={`overflow-hidden rounded-2xl border bg-white ${open ? 'border-brand' : 'border-line'}`}>
              <div className="flex items-center gap-1.5 px-2.5 py-2">
                <button type="button" data-testid={`section-head-${i}`} onClick={() => setOpenIndex(open ? null : i)} className="min-w-0 flex-1 text-left">
                  <span className="flex items-center gap-1.5">
                    <span className="grid h-5 w-5 flex-none place-items-center rounded-md bg-[#f1f4f7] text-[10.5px] font-bold text-sub">{i + 1}</span>
                    <span className="text-[13px] font-bold text-ink">{meta?.label || s.type}</span>
                  </span>
                  <span className="mt-0.5 block truncate pl-6 text-[11.5px] text-[#8a929c]">
                    {(s.title || s.caption || meta?.hint || '').replace(/\n/g, ' ')}
                  </span>
                </button>
                <IconBtn title="위로" onClick={() => move(i, -1)} disabled={i === 0}>
                  ↑
                </IconBtn>
                <IconBtn title="아래로" onClick={() => move(i, 1)} disabled={i === sections.length - 1}>
                  ↓
                </IconBtn>
                <IconBtn danger title="삭제" onClick={() => remove(i)}>
                  ✕
                </IconBtn>
              </div>
              {open ? (
                <div className="space-y-3 border-t border-line bg-[#fcfcfd] p-3">
                  {(meta?.fields || []).map((f) => (
                    <FieldEditor
                      key={f.k}
                      field={f}
                      value={s[f.k]}
                      onChange={(v) => update(i, { [f.k]: v })}
                      photos={photos}
                      colCount={colCount}
                      colLabels={colLabels}
                    />
                  ))}
                  {s.type === 'compare' && (s.columns || []).length !== (s.rows?.[0]?.length || 0) ? (
                    <Note tone="amber">열 제목 개수와 표의 열 개수가 달라요. 표의 마지막 열이 우리 상품으로 강조돼요.</Note>
                  ) : null}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      {sections.length === 0 ? <Note>섹션이 없어요. 아래 &lsquo;기본 구조 만들기&rsquo;로 뼈대를 만들 수 있어요.</Note> : null}
    </div>
  );
}
