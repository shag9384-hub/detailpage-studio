import React, { useEffect, useState } from 'react';
import { Label, Select, TextArea, TextInput, Toggle, IconBtn, Btn } from './ui.jsx';

function useSyncedText(value, onChange) {
  const joined = Array.isArray(value) ? value.join('\n') : value ?? '';
  const [text, setText] = useState(joined);
  useEffect(() => {
    setText((prev) => (prev === joined ? prev : joined));
  }, [joined]);
  return [
    text,
    (v) => {
      setText(v);
      onChange(v.split('\n'));
    },
  ];
}

function LinesField({ field, value, onChange }) {
  const [text, setText] = useSyncedText(value || [], onChange);
  return (
    <div>
      <Label help={field.help}>{field.label}</Label>
      <TextArea rows={Math.max(2, text.split('\n').length)} value={text} onChange={(e) => setText(e.target.value)} />
    </div>
  );
}

function PhotoField({ field, value, onChange, photos }) {
  const ids = Object.keys(photos || {});
  return (
    <div>
      <Label help={field.help}>{field.label}</Label>
      <div className="flex items-center gap-2">
        {value && photos?.[value] ? (
          <img src={photos[value].dataUrl} alt="" className="h-11 w-11 flex-none rounded-lg object-cover ring-1 ring-line" />
        ) : (
          <div className="grid h-11 w-11 flex-none place-items-center rounded-lg bg-[#f2f4f6] text-[16px] text-[#b3bac2]">＋</div>
        )}
        <Select
          value={value || ''}
          onChange={(e) => onChange(e.target.value || undefined)}
          options={[{ value: '', label: ids.length ? '사진 없음' : '사진을 먼저 올려 주세요' }, ...ids.map((id) => ({ value: id, label: photos[id].name || id }))]}
        />
      </div>
    </div>
  );
}

function FactsField({ value = [], onChange }) {
  const rows = value.length ? value : [{ value: '', label: '' }];
  const set = (i, patch) => onChange(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  return (
    <div>
      <Label help="숫자에는 조건을 붙여요 (예: 실온 20℃ 기준)">숫자 카드</Label>
      <div className="space-y-2">
        {rows.map((r, i) => (
          <div key={i} className="flex items-center gap-1.5">
            <TextInput className="!w-24" placeholder="6시간" value={r.value || ''} onChange={(e) => set(i, { value: e.target.value })} />
            <TextInput placeholder="조건이 붙은 설명" value={r.label || ''} onChange={(e) => set(i, { label: e.target.value })} />
            <IconBtn danger title="삭제" onClick={() => onChange(rows.filter((_, j) => j !== i))}>
              ✕
            </IconBtn>
          </div>
        ))}
      </div>
      <Btn size="sm" className="mt-2" onClick={() => onChange([...rows, { value: '', label: '' }])}>
        + 카드 추가
      </Btn>
    </div>
  );
}

function CalloutsField({ value = [], onChange }) {
  const rows = value || [];
  const set = (i, patch) => onChange(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  return (
    <div>
      <Label help="x·y 는 사진 기준 0~1 비율 (0.5 = 가운데). 글자가 사진 밖으로 나가지 않게 0.1~0.9">사진 위 지시선</Label>
      <div className="space-y-2">
        {rows.map((r, i) => (
          <div key={i} className="flex items-center gap-1.5">
            <TextInput
              className="!w-16"
              type="number"
              step="0.05"
              min="0"
              max="1"
              value={r.x ?? 0.5}
              onChange={(e) => set(i, { x: Number(e.target.value) })}
            />
            <TextInput
              className="!w-16"
              type="number"
              step="0.05"
              min="0"
              max="1"
              value={r.y ?? 0.5}
              onChange={(e) => set(i, { y: Number(e.target.value) })}
            />
            <TextInput placeholder="지시선 문구" value={r.text || ''} onChange={(e) => set(i, { text: e.target.value })} />
            <IconBtn danger title="삭제" onClick={() => onChange(rows.filter((_, j) => j !== i))}>
              ✕
            </IconBtn>
          </div>
        ))}
      </div>
      <Btn size="sm" className="mt-2" onClick={() => onChange([...rows, { x: 0.5, y: 0.4, text: '' }])}>
        + 지시선 추가
      </Btn>
    </div>
  );
}

function TableField({ field, value = [], onChange, colCount = 2, colLabels }) {
  const rows = value.length ? value : [Array(colCount).fill('')];
  const width = Math.max(colCount, ...rows.map((r) => r.length));
  const set = (i, j, v) =>
    onChange(
      rows.map((r, ri) => {
        if (ri !== i) return r;
        const next = [...r];
        while (next.length < width) next.push('');
        next[j] = v;
        return next;
      })
    );
  return (
    <div>
      <Label help={field.help}>{field.label}</Label>
      <div className="space-y-1.5">
        {rows.map((r, i) => (
          <div key={i} className="flex items-start gap-1.5">
            {Array.from({ length: width }).map((_, j) => (
              <TextInput
                key={j}
                placeholder={colLabels?.[j] || (j === 0 ? '항목' : `값 ${j}`)}
                value={r[j] ?? ''}
                onChange={(e) => set(i, j, e.target.value)}
                className="!py-1.5 !text-[13px]"
              />
            ))}
            <IconBtn danger title="행 삭제" onClick={() => onChange(rows.filter((_, ri) => ri !== i))}>
              ✕
            </IconBtn>
          </div>
        ))}
      </div>
      <Btn
        size="sm"
        className="mt-2"
        onClick={() => onChange([...rows, Array(width).fill('')])}
      >
        + 행 추가
      </Btn>
    </div>
  );
}

function StepsField({ value = [], onChange, photos }) {
  const rows = value.length ? value : [{ text: '' }];
  const set = (i, patch) => onChange(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  return (
    <div>
      <Label>단계</Label>
      <div className="space-y-2">
        {rows.map((r, i) => (
          <div key={i} className="rounded-xl border border-line p-2">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-[11px] font-bold text-[#8a929c]">STEP {String(i + 1).padStart(2, '0')}</span>
              <IconBtn danger title="삭제" onClick={() => onChange(rows.filter((_, j) => j !== i))}>
                ✕
              </IconBtn>
            </div>
            <TextArea rows={2} value={r.text || ''} onChange={(e) => set(i, { text: e.target.value })} />
            <Select
              className="mt-1.5 !py-1.5 !text-[12.5px]"
              value={r.image || ''}
              onChange={(e) => set(i, { image: e.target.value || undefined })}
              options={[{ value: '', label: '단계 사진 없음' }, ...Object.keys(photos || {}).map((id) => ({ value: id, label: photos[id].name || id }))]}
            />
          </div>
        ))}
      </div>
      <Btn size="sm" className="mt-2" onClick={() => onChange([...rows, { text: '' }])}>
        + 단계 추가
      </Btn>
    </div>
  );
}

function ReviewsField({ value = [], onChange }) {
  const rows = value.length ? value : [{ text: '', who: '', stars: 5 }];
  const set = (i, patch) => onChange(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  return (
    <div>
      <Label help="실제 받은 후기만. 지어내면 표시광고법·전자상거래법 위반이에요">후기</Label>
      <div className="space-y-2">
        {rows.map((r, i) => (
          <div key={i} className="rounded-xl border border-line p-2">
            <div className="mb-1.5 flex items-center gap-1.5">
              <Select
                className="!w-20 !py-1 !text-[12px]"
                value={String(r.stars ?? 5)}
                onChange={(e) => set(i, { stars: Number(e.target.value) })}
                options={[5, 4, 3, 2, 1].map((n) => ({ value: String(n), label: '★'.repeat(n) }))}
              />
              <TextInput placeholder="작성자 (예: 김** 님)" value={r.who || ''} onChange={(e) => set(i, { who: e.target.value })} className="!py-1 !text-[12.5px]" />
              <IconBtn danger title="삭제" onClick={() => onChange(rows.filter((_, j) => j !== i))}>
                ✕
              </IconBtn>
            </div>
            <TextArea rows={2} placeholder="후기 내용" value={r.text || ''} onChange={(e) => set(i, { text: e.target.value })} />
          </div>
        ))}
      </div>
      <Btn size="sm" className="mt-2" onClick={() => onChange([...rows, { text: '', who: '', stars: 5 }])}>
        + 후기 추가
      </Btn>
    </div>
  );
}

function FaqField({ value = [], onChange }) {
  const rows = value.length ? value : [{ q: '', a: '' }];
  const set = (i, patch) => onChange(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  return (
    <div>
      <Label>질문 / 답변</Label>
      <div className="space-y-2">
        {rows.map((r, i) => (
          <div key={i} className="rounded-xl border border-line p-2">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-[11px] font-bold text-[#8a929c]">Q{i + 1}</span>
              <IconBtn danger title="삭제" onClick={() => onChange(rows.filter((_, j) => j !== i))}>
                ✕
              </IconBtn>
            </div>
            <TextInput placeholder="질문" value={r.q || ''} onChange={(e) => set(i, { q: e.target.value })} className="mb-1.5" />
            <TextArea rows={2} placeholder="답변" value={r.a || ''} onChange={(e) => set(i, { a: e.target.value })} />
          </div>
        ))}
      </div>
      <Btn size="sm" className="mt-2" onClick={() => onChange([...rows, { q: '', a: '' }])}>
        + 질문 추가
      </Btn>
    </div>
  );
}

export default function FieldEditor({ field, value, onChange, photos, colCount, colLabels }) {
  switch (field.type) {
    case 'textarea':
      return (
        <div>
          <Label help={field.help}>{field.label}</Label>
          <TextArea
            rows={field.rows || 2}
            value={value ?? ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder={field.placeholder}
          />
        </div>
      );
    case 'number':
      return (
        <div>
          <Label help={field.help}>{field.label}</Label>
          <TextInput type="number" value={value ?? ''} onChange={(e) => onChange(e.target.value === '' ? undefined : Number(e.target.value))} />
        </div>
      );
    case 'bool':
      return (
        <div className="pt-1">
          <Toggle checked={!!value} onChange={onChange} label={field.label} />
          {field.help ? <p className="help">{field.help}</p> : null}
        </div>
      );
    case 'lines':
      return <LinesField field={field} value={value} onChange={onChange} />;
    case 'photo':
      return <PhotoField field={field} value={value} onChange={onChange} photos={photos} />;
    case 'facts':
      return <FactsField value={value} onChange={onChange} />;
    case 'callouts':
      return <CalloutsField value={value} onChange={onChange} />;
    case 'table':
      return <TableField field={field} value={value} onChange={onChange} colCount={colCount} colLabels={colLabels} />;
    case 'steps':
      return <StepsField value={value} onChange={onChange} photos={photos} />;
    case 'reviews':
      return <ReviewsField value={value} onChange={onChange} />;
    case 'faq':
      return <FaqField value={value} onChange={onChange} />;
    default:
      return (
        <div>
          <Label help={field.help}>{field.label}</Label>
          <TextInput value={value ?? ''} onChange={(e) => onChange(e.target.value)} placeholder={field.placeholder} />
        </div>
      );
  }
}
