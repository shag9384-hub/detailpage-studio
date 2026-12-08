import React, { useMemo, useRef, useState } from 'react';
import { Btn, Note, Label, Select, Spinner } from './ui.jsx';
import { capturePage, download } from '../lib/imaging.js';
import { standaloneHtml } from '../lib/render.js';

const WIDTHS = [
  { w: 860, label: '스마트스토어', note: '860px' },
  { w: 780, label: '쿠팡', note: '780px' },
  { w: 1080, label: '토스', note: '1080px' },
];

export default function ExportPanel({ spec, photos, width, setWidth, toast }) {
  const [format, setFormat] = useState('jpeg');
  const [split, setSplit] = useState(2400);
  const [progress, setProgress] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const keyRef = useRef('');

  const specKey = useMemo(
    () => JSON.stringify({ s: spec, p: Object.keys(photos).map((k) => [k, photos[k].dataUrl.length, !!photos[k].cutout]), w: width, f: format, split }),
    [spec, photos, width, format, split]
  );

  React.useEffect(() => {
    setResult(null);
    keyRef.current = '';
  }, [specKey]);

  const run = async (label) => {
    setError('');
    if (result && keyRef.current === specKey) return result;
    setProgress({ current: 0, total: 1, label });
    try {
      const res = await capturePage(spec, photos, {
        width,
        format,
        split,
        onProgress: (cur, total) => setProgress({ current: cur, total, label }),
      });
      setResult(res);
      keyRef.current = specKey;
      return res;
    } catch (e) {
      setError(`이미지로 만드는 중 문제가 생겼어요: ${e.message}`);
      throw e;
    } finally {
      setProgress(null);
    }
  };

  const nameBase = `detailpage-${width}`;
  const ext = format === 'png' ? 'png' : 'jpg';

  const doFull = async () => {
    try {
      const res = await run('전체 이미지');
      download(res.full, `${nameBase}-full.${ext}`);
      toast?.('전체 이미지를 내려받았어요');
    } catch {
      /* 오류는 화면에 표시됨 */
    }
  };

  const doZip = async () => {
    try {
      const res = await run('조각 이미지');
      const { default: JSZip } = await import('jszip');
      const zip = new JSZip();
      const folder = zip.folder(`${nameBase}`);
      res.slices.forEach((s) => folder.file(`${String(s.index).padStart(2, '0')}.${ext}`, s.blob));
      folder.file(
        'READ-ME.txt',
        [
          `상세페이지 조각 이미지 (${width}px 폭)`,
          '',
          `전체 크기: ${res.width} × ${res.height}px`,
          `조각: ${res.slices.length}개 (위에서부터 01, 02 … 순서대로 업로드)`,
          '스마트스토어는 조각 이미지를 순서대로 올리면 이어 붙어 보입니다.',
          '쿠팡은 780px 폭 조각을 사용하세요.',
        ].join('\n')
      );
      const blob = await zip.generateAsync({ type: 'blob' });
      download(blob, `${nameBase}-slices.zip`);
      toast?.(`조각 ${res.slices.length}개를 ZIP 으로 받았어요`);
    } catch {
      /* 표시됨 */
    }
  };

  const doAllZip = async () => {
    try {
      const res = await run('전체 + 조각 + HTML');
      const { default: JSZip } = await import('jszip');
      const zip = new JSZip();
      const folder = zip.folder(`${nameBase}`);
      folder.file(`full.${ext}`, res.full);
      res.slices.forEach((s) => folder.file(`${String(s.index).padStart(2, '0')}.${ext}`, s.blob));
      folder.file('page.html', standaloneHtml(spec, photos));
      folder.file(
        'READ-ME.txt',
        [
          `상세페이지 묶음 (${width}px 폭, ${format === 'png' ? 'PNG' : 'JPG'})`,
          '',
          `전체 이미지: full.${ext} (${res.width} × ${res.height}px)`,
          `조각 이미지: ${res.slices.length}개`,
          'page.html: 브라우저에서 열어 글자·색을 직접 고칠 수 있는 원본',
          '',
          '스마트스토어: 조각을 위에서부터 순서대로 업로드',
          '쿠팡: 780px 규격으로 다시 내려받아 사용',
          '토스: 1080px 규격 사용',
        ].join('\n')
      );
      const blob = await zip.generateAsync({ type: 'blob' });
      download(blob, `${nameBase}-all.zip`);
      toast?.('전체 묶음을 ZIP 으로 받았어요');
    } catch {
      /* 표시됨 */
    }
  };

  const doHtml = () => {
    const html = standaloneHtml(spec, photos);
    download(new Blob([html], { type: 'text/html;charset=utf-8' }), `${nameBase}.html`);
    toast?.('HTML 원본을 내려받았어요 (브라우저에서 열어 수정 가능)');
  };

  return (
    <div className="space-y-4">
      <div>
        <Label help="판매처 규격에 맞춰 폭을 고르세요. 세로 길이는 내용에 따라 자동으로 늘어나요">내보낼 규격</Label>
        <div className="grid grid-cols-3 gap-2">
          {WIDTHS.map((x) => (
            <button
              key={x.w}
              type="button"
              data-testid={`export-width-${x.w}`}
              onClick={() => setWidth(x.w)}
              className={`rounded-xl border px-2 py-2.5 text-center transition ${
                width === x.w ? 'border-brand bg-[#eef6f1] text-[#2f6b57]' : 'border-line bg-white text-sub hover:border-[#c9d0d6]'
              }`}
            >
              <span className="block text-[13px] font-bold">{x.label}</span>
              <span className="block text-[11.5px]">{x.note}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <Label>이미지 형식</Label>
          <Select
            data-testid="export-format"
            value={format}
            onChange={(e) => setFormat(e.target.value)}
            options={[
              { value: 'jpeg', label: 'JPG (가벼움)' },
              { value: 'png', label: 'PNG (선명함)' },
            ]}
          />
        </div>
        <div>
          <Label help="조각 하나의 최대 높이">조각 높이</Label>
          <Select
            value={String(split)}
            onChange={(e) => setSplit(Number(e.target.value))}
            options={[
              { value: '1800', label: '1800px' },
              { value: '2400', label: '2400px (기본)' },
              { value: '3000', label: '3000px' },
            ]}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Btn data-testid="export-all" variant="primary" className="w-full" onClick={doAllZip} disabled={!!progress}>
          {progress ? <Spinner /> : '⬇'} 전체 묶음 ZIP (이미지 + HTML)
        </Btn>
        <div className="grid grid-cols-2 gap-2">
          <Btn data-testid="export-full" onClick={doFull} disabled={!!progress}>
            전체 이미지 1장
          </Btn>
          <Btn data-testid="export-slices" onClick={doZip} disabled={!!progress}>
            조각 이미지 ZIP
          </Btn>
        </div>
        <Btn data-testid="export-html" className="w-full" onClick={doHtml}>
          편집 가능한 HTML 원본
        </Btn>
      </div>

      {progress ? (
        <Note tone="green">
          {progress.label} 만드는 중… {progress.current}/{progress.total} 섹션
        </Note>
      ) : null}
      {error ? <Note tone="red">{error}</Note> : null}
      {result ? (
        <Note tone="gray">
          {result.width} × {result.height}px · 조각 {result.slices.length}개 준비됐어요. 버튼을 누르면 바로 내려받아요.
        </Note>
      ) : null}

      <div className="rounded-xl bg-[#f7f8fa] p-3 text-[12px] leading-relaxed text-sub">
        <b className="text-ink">올리는 방법</b>
        <ul className="mt-1 list-disc space-y-0.5 pl-4">
          <li>스마트스토어: 조각 이미지를 01부터 순서대로 업로드하면 이어 붙어 보여요.</li>
          <li>쿠팡: 780px 규격으로 다시 받아 사용해요.</li>
          <li>토스: 1080px 규격. 글자가 가장 선명해요.</li>
        </ul>
      </div>
    </div>
  );
}
