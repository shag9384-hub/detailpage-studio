import React from 'react';
import { Label, TextInput, TextArea, Chip, Btn, Note } from './ui.jsx';
import { STYLES, palette } from '../lib/palette.js';

const SELLERS = ['스마트스토어', '쿠팡', '토스', '자사몰'];

export default function ProductPanel({ info, setInfo, spec, setSpec, onExtractColor, hasPhoto }) {
  const set = (k, v) => setInfo({ ...info, [k]: v });
  const sellers = info.sellers || [];
  const toggleSeller = (s) =>
    set('sellers', sellers.includes(s) ? sellers.filter((x) => x !== s) : [...sellers, s]);

  const P = palette(spec.brand_color, spec.style);

  return (
    <div className="space-y-4">
      <div>
        <Label>상품명 *</Label>
        <TextInput value={info.name} onChange={(e) => set('name', e.target.value)} placeholder="예: 웜데이 데일리 텀블러 420ml" />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <Label>브랜드</Label>
          <TextInput value={info.brand} onChange={(e) => set('brand', e.target.value)} placeholder="예: WARMDAY" />
        </div>
        <div>
          <Label>카테고리</Label>
          <TextInput value={info.category} onChange={(e) => set('category', e.target.value)} placeholder="예: 주방용품" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <Label>가격 (선택)</Label>
          <TextInput value={info.price} onChange={(e) => set('price', e.target.value)} placeholder="예: 29,900원" />
        </div>
        <div>
          <Label>옵션 (선택)</Label>
          <TextInput value={info.options} onChange={(e) => set('options', e.target.value)} placeholder="예: 크림 / 세이지" />
        </div>
      </div>

      <div>
        <Label help="AI 카피가 이 내용을 근거로 써요. 없는 수치는 넣지 마세요">특징 · 사양 (한 줄에 하나)</Label>
        <TextArea rows={5} value={info.features} onChange={(e) => set('features', e.target.value)} placeholder={'용량 420ml\n무게 280g\n재질 스테인리스 304'} />
      </div>
      <div>
        <Label>사용법 (한 줄에 하나)</Label>
        <TextArea rows={3} value={info.howto} onChange={(e) => set('howto', e.target.value)} placeholder={'음료는 8부까지 채워요\n뚜껑을 끝까지 잠가요'} />
      </div>
      <div>
        <Label>주의사항</Label>
        <TextArea rows={2} value={info.caution} onChange={(e) => set('caution', e.target.value)} placeholder="예: 전자레인지 사용 금지" />
      </div>
      <div>
        <Label>배송 · 교환</Label>
        <TextArea rows={2} value={info.shipping} onChange={(e) => set('shipping', e.target.value)} placeholder={'평일 오후 2시 이전 결제 시 당일 출고\n수령 후 7일 이내 교환·반품'} />
      </div>
      <div>
        <Label help="실제 받은 후기가 있을 때만. 없으면 비워 두세요 — 지어낸 후기는 넣지 않아요">실제 후기 (한 줄에 하나)</Label>
        <TextArea rows={2} value={info.reviews} onChange={(e) => set('reviews', e.target.value)} placeholder="예: 보온이 정말 오래가요" />
      </div>
      {info.reviews ? (
        <div>
          <Label help="표시광고법·전자상거래법상 출처가 필요해요">후기 출처</Label>
          <TextInput value={info.reviewSource} onChange={(e) => set('reviewSource', e.target.value)} placeholder="예: 2026년 11월 스마트스토어 구매 후기 3건" />
        </div>
      ) : null}

      <div>
        <Label>판매처</Label>
        <div className="flex flex-wrap gap-1.5">
          {SELLERS.map((s) => (
            <Chip key={s} on={sellers.includes(s)} onClick={() => toggleSeller(s)}>
              {s}
            </Chip>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-line p-3">
        <Label help="브랜드 색 하나만 정하면 옅은 바탕·글자색·마무리 색은 대비를 맞춰 자동으로 만들어요">브랜드 색</Label>
        <div className="flex items-center gap-2">
          <input
            type="color"
            value={spec.brand_color}
            onChange={(e) => setSpec({ ...spec, brand_color: e.target.value })}
            className="h-9 w-9 cursor-pointer rounded-lg border border-line bg-white p-0.5"
            aria-label="브랜드 색 고르기"
          />
          <TextInput
            value={spec.brand_color}
            onChange={(e) => setSpec({ ...spec, brand_color: e.target.value })}
            className="!w-28 font-mono !text-[12.5px]"
          />
          <Btn size="sm" onClick={onExtractColor} disabled={!hasPhoto}>
            사진에서 추출
          </Btn>
        </div>
        <div className="mt-2 flex gap-1 overflow-hidden rounded-lg">
          {['brand', 'tint', 'tint2', 'deep', 'brand_ink'].map((k) => (
            <span key={k} title={k} className="h-5 flex-1" style={{ background: P[k] }} />
          ))}
        </div>
      </div>

      <div>
        <Label help="색과 분위기가 함께 바뀌어요">스타일</Label>
        <div className="grid grid-cols-5 gap-1.5">
          {STYLES.map((s) => (
            <button
              key={s.key}
              type="button"
              onClick={() => setSpec({ ...spec, style: s.key })}
              className={`rounded-xl border p-1.5 text-center transition ${
                spec.style === s.key ? 'border-brand bg-[#eef6f1]' : 'border-line bg-white hover:border-[#c9d0d6]'
              }`}
              title={s.desc}
            >
              <span className="block h-6 w-full rounded-md" style={{ background: s.key === 'dark' ? '#14171c' : s.key === 'warm' ? '#f3ece1' : s.key === 'soft' ? '#fdf3f1' : '#ffffff', border: '1px solid #e6e8ec' }} />
              <span className="mt-1 block text-[11px] font-bold text-sub">{s.label}</span>
            </button>
          ))}
        </div>
      </div>

      {!info.features ? <Note>특징·사양을 채우면 AI 카피와 사양 표가 훨씬 정확해져요.</Note> : null}
    </div>
  );
}
