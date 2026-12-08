import React, { useState } from 'react';
import { Btn, Label, Note, Select, TextInput, Spinner } from './ui.jsx';
import { MODELS, generateSections, testKey } from '../lib/gemini.js';
import { buildTemplateSections, assignPhotos } from '../lib/sections.js';

export default function CopyPanel({ settings, setSettings, info, spec, setSpec, photos, toast, setOpenIndex }) {
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [testing, setTesting] = useState(false);
  const [making, setMaking] = useState(false);
  const [show, setShow] = useState(false);

  const hasKey = !!(settings.apiKey || '').trim();
  const photoIds = Object.keys(photos);

  const runTemplate = () => {
    const sections = buildTemplateSections(info, photoIds);
    setSpec({ ...spec, sections });
    setOpenIndex(0);
    toast?.('기본 구조 12섹션을 만들었어요. 문구만 다듬으면 돼요.');
  };

  const runAi = async () => {
    setError('');
    setStatus('');
    const withReviews = !!String(info.reviews || '').trim();
    if ((spec.sections || []).length > 0 && !window.confirm('지금 섹션을 AI 가 새로 쓴 내용으로 바꿀까요? (되돌릴 수 없어요)')) return;
    setMaking(true);
    try {
      const raw = await generateSections({
        apiKey: settings.apiKey.trim(),
        model: settings.model,
        info,
        withReviews,
      });
      const sections = assignPhotos(raw, photoIds);
      setSpec({ ...spec, sections });
      setOpenIndex(0);
      toast?.(`AI 가 ${sections.length}섹션을 썼어요. 톤과 숫자를 꼭 확인해 주세요.`);
    } catch (e) {
      setError(e.message);
    } finally {
      setMaking(false);
    }
  };

  const runTest = async () => {
    setTesting(true);
    setError('');
    setStatus('');
    try {
      await testKey(settings.apiKey.trim(), settings.model);
      setStatus('키가 정상 동작해요.');
    } catch (e) {
      setError(e.message);
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-line bg-white p-3">
        <div className="flex items-center justify-between">
          <span className="text-[13.5px] font-bold text-ink">Gemini API 키</span>
          <a
            className="text-[11.5px] font-semibold text-[#2f6b57] underline"
            href="https://aistudio.google.com/apikey"
            target="_blank"
            rel="noreferrer"
          >
            키 발급 (무료)
          </a>
        </div>
        <div className="mt-1.5 flex gap-1.5">
          <TextInput
            type={show ? 'text' : 'password'}
            value={settings.apiKey}
            onChange={(e) => setSettings({ ...settings, apiKey: e.target.value })}
            placeholder="AIza..."
            autoComplete="off"
            spellCheck={false}
          />
          <Btn size="sm" onClick={() => setShow((v) => !v)}>
            {show ? '가리기' : '보기'}
          </Btn>
        </div>
        <p className="help mt-1">
          키는 이 브라우저(localStorage)에만 저장되고, 요청은 브라우저에서 Google 로 바로 갑니다. 서버에 저장되지 않아요.
        </p>
        <div className="mt-2 flex items-end gap-1.5">
          <div className="flex-1">
            <Label>모델</Label>
            <Select
              value={settings.model}
              onChange={(e) => setSettings({ ...settings, model: e.target.value })}
              options={MODELS.map((m) => ({ value: m.id, label: m.label }))}
            />
          </div>
          <Btn size="sm" onClick={runTest} disabled={!hasKey || testing}>
            {testing ? <Spinner className="h-3.5 w-3.5" /> : null} 키 확인
          </Btn>
        </div>
        {status ? (
          <div className="mt-2">
            <Note tone="green">{status}</Note>
          </div>
        ) : null}
      </div>

      <Btn variant="primary" className="w-full" onClick={runAi} disabled={!hasKey || making}>
        {making ? <Spinner /> : '✨'} {making ? 'AI 가 쓰는 중… (20~60초)' : 'AI 로 카피 만들기'}
      </Btn>
      {!hasKey ? <Note>키가 없어도 아래 &lsquo;기본 구조 만들기&rsquo;로 12섹션 뼈대를 바로 만들 수 있어요.</Note> : null}

      <Btn className="w-full" onClick={runTemplate}>
        기본 구조 만들기 (키 없이)
      </Btn>

      {error ? <Note tone="red">{error}</Note> : null}

      <div className="rounded-xl bg-[#f7f8fa] p-3 text-[12px] leading-relaxed text-sub">
        <b className="text-ink">AI 가 지키는 규칙</b>
        <ul className="mt-1 list-disc space-y-0.5 pl-4">
          <li>해요체로 쓰고, 제목은 두 줄 안에서 [강조] 하나</li>
          <li>입력에 없는 수치·인증은 만들지 않아요</li>
          <li>실제 후기가 없으면 후기 섹션을 넣지 않아요</li>
          <li>최고·1위·100% 같은 과장 표현은 쓰지 않아요</li>
        </ul>
        <p className="mt-1.5">AI 문장은 초안이에요. 숫자와 정책은 판매 전에 꼭 확인하세요.</p>
      </div>
    </div>
  );
}
