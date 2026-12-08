import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Preview from './components/Preview.jsx';
import ProductPanel from './components/ProductPanel.jsx';
import PhotoPanel from './components/PhotoPanel.jsx';
import SectionsPanel from './components/SectionsPanel.jsx';
import CopyPanel from './components/CopyPanel.jsx';
import CheckPanel from './components/CheckPanel.jsx';
import ExportPanel from './components/ExportPanel.jsx';
import { Btn, Chip, Spinner } from './components/ui.jsx';
import { STYLES } from './lib/palette.js';
import { SAMPLE_PRODUCT, SAMPLE_SECTIONS, SAMPLE_PHOTOS, buildTemplateSections } from './lib/sections.js';
import { compressPhoto, extractColor, autoCutout } from './lib/imaging.js';
import { checkCopy } from './lib/check.js';
import { loadPhotos, savePhoto, deletePhoto, loadState, saveState } from './lib/store.js';

const WIDTHS = [
  { w: 860, label: '860px', title: '스마트스토어 860px' },
  { w: 780, label: '780px', title: '쿠팡 780px' },
  { w: 1080, label: '1080px', title: '토스 1080px' },
];

const EMPTY_INFO = {
  name: '',
  brand: '',
  category: '',
  price: '',
  options: '',
  features: '',
  howto: '',
  caution: '',
  shipping: '',
  reviews: '',
  reviewSource: '',
  sellers: ['스마트스토어'],
};

const TABS = [
  { k: 'product', label: '상품' },
  { k: 'photo', label: '사진' },
  { k: 'sections', label: '섹션' },
  { k: 'copy', label: '카피' },
  { k: 'check', label: '점검' },
  { k: 'export', label: '내보내기' },
];

const saved = typeof window !== 'undefined' ? loadState() : null;

const baseSpec = {
  product: { name: '', brand: '', category: '' },
  brand_color: '#3b6e5a',
  style: 'clean',
  widths: [860, 780, 1080],
  split: 2400,
  sections: buildTemplateSections(EMPTY_INFO, []),
};

const blobToDataUrl = (blob) =>
  new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(fr.result);
    fr.onerror = () => reject(new Error('사진을 읽지 못했어요.'));
    fr.readAsDataURL(blob);
  });

export default function App() {
  const [spec, setSpec] = useState(saved?.spec || baseSpec);
  const [info, setInfo] = useState(saved?.info || EMPTY_INFO);
  const [settings, setSettings] = useState(saved?.settings || { apiKey: '', model: 'gemini-2.5-flash' });
  const [photos, setPhotos] = useState({});
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState('product');
  const [view, setView] = useState('preview');
  const [width, setWidth] = useState(860);
  const [openIndex, setOpenIndex] = useState(null);
  const [toast, setToast] = useState('');
  const [busy, setBusy] = useState(null);
  const [isSample, setIsSample] = useState(!!saved?.isSample);
  const bootRef = useRef(false);
  const toastTimer = useRef(null);

  const showToast = useCallback((msg) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 2800);
  }, []);

  // 저장된 사진 복원
  useEffect(() => {
    let alive = true;
    loadPhotos()
      .then((p) => {
        if (alive) setPhotos(p || {});
      })
      .catch(() => {})
      .finally(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, []);

  // 작업 내용 자동 저장
  useEffect(() => {
    if (!ready) return undefined;
    const id = setTimeout(() => saveState({ spec, info, settings, isSample }), 400);
    return () => clearTimeout(id);
  }, [spec, info, settings, isSample, ready]);

  // 상품 정보 → 상세페이지 브랜드/이름 반영
  useEffect(() => {
    setSpec((s) =>
      s.product?.name === info.name && s.product?.brand === info.brand && s.product?.category === info.category
        ? s
        : { ...s, product: { name: info.name, brand: info.brand, category: info.category } }
    );
  }, [info.name, info.brand, info.category]);

  const loadSample = useCallback(
    async (auto = false) => {
      setBusy({ label: '샘플 상품 준비 중…' });
      try {
        const next = {};
        for (const sp of SAMPLE_PHOTOS) {
          // eslint-disable-next-line no-await-in-loop
          const res = await fetch(sp.url);
          if (!res.ok) throw new Error('샘플 사진을 불러오지 못했어요.');
          // eslint-disable-next-line no-await-in-loop
          const blob = await res.blob();
          // eslint-disable-next-line no-await-in-loop
          const dataUrl = await blobToDataUrl(blob);
          next[sp.id] = { dataUrl, name: sp.name, width: 1200, height: 1200 };
        }
        const p1 = SAMPLE_PHOTOS.find((x) => x.cutoutUrl);
        if (p1) {
          setBusy({ label: '샘플 누끼 준비 중…' });
          const cutRes = await fetch(p1.cutoutUrl);
          if (cutRes.ok) {
            next[p1.id].cutout = await blobToDataUrl(await cutRes.blob());
            next[p1.id].engine = 'AI 누끼(isnet)';
          }
        }
        for (const id of Object.keys(next)) {
          // eslint-disable-next-line no-await-in-loop
          await savePhoto(id, next[id]);
        }
        setPhotos(next);
        setSpec({
          product: { name: SAMPLE_PRODUCT.name, brand: SAMPLE_PRODUCT.brand, category: SAMPLE_PRODUCT.category },
          brand_color: '#b99a72',
          style: 'clean',
          widths: [860, 780, 1080],
          split: 2400,
          sections: SAMPLE_SECTIONS,
        });
        setInfo(SAMPLE_PRODUCT);
        setIsSample(true);
        setOpenIndex(null);
        if (!auto) showToast('샘플 상품을 불러왔어요. 사진과 문구를 내 것으로 바꿔 보세요.');
      } catch (e) {
        showToast(`샘플을 불러오지 못했어요: ${e.message}`);
      } finally {
        setBusy(null);
      }
    },
    [showToast]
  );

  // 첫 방문이면 샘플로 둘러보게 한다
  useEffect(() => {
    if (bootRef.current || !ready) return;
    bootRef.current = true;
    if (!saved) loadSample(true);
  }, [ready, loadSample]);

  const resetProject = () => {
    if (!window.confirm('지금 작업을 지우고 처음부터 시작할까요? (저장된 사진은 남아 있어요)')) return;
    setSpec({ ...baseSpec, product: { name: '', brand: '', category: '' }, sections: buildTemplateSections(EMPTY_INFO, []) });
    setInfo(EMPTY_INFO);
    setIsSample(false);
    setTab('product');
    setView('edit');
    showToast('새 프로젝트를 시작했어요.');
  };

  const uploadPhotos = async (files) => {
    setBusy({ label: `사진 ${files.length}장 줄이는 중…` });
    const added = {};
    try {
      for (const f of files) {
        // eslint-disable-next-line no-await-in-loop
        const c = await compressPhoto(f);
        const id = `p${Math.random().toString(36).slice(2, 8)}`;
        added[id] = { ...c, name: f.name.replace(/\.[^.]+$/, '').slice(0, 24) || '사진' };
        // eslint-disable-next-line no-await-in-loop
        await savePhoto(id, added[id]);
      }
      const ids = Object.keys(added);
      setPhotos((p) => ({ ...p, ...added }));
      setIsSample(false);
      // 첫 사진이면 브랜드 색을 뽑고, 히어로에 자동으로 넣는다
      setSpec((s) => {
        const next = { ...s, sections: s.sections.map((x) => ({ ...x })) };
        const hero = next.sections.find((x) => x.type === 'hero');
        if (hero && !hero.image) hero.image = ids[0];
        const closing = next.sections.find((x) => x.type === 'closing');
        if (closing && !closing.image) closing.image = ids[0];
        return next;
      });
      if (Object.keys(photos).length === 0) {
        extractColor(added[ids[0]].dataUrl)
          .then(({ color, source }) => {
            setSpec((s) => (s.brand_color === '#3b6e5a' ? { ...s, brand_color: color } : s));
            showToast(`사진에서 브랜드 색을 뽑았어요 (${color} · ${source})`);
          })
          .catch(() => {});
      }
      setTab('photo');
      setView('edit');
      showToast(`사진 ${files.length}장을 올렸어요${files.length > 1 ? ' · 히어로에 첫 사진을 넣었어요' : ''}`);
    } catch (e) {
      showToast(`사진을 올리지 못했어요: ${e.message}`);
    } finally {
      setBusy(null);
    }
  };

  const runCutout = async (id) => {
    const p = photos[id];
    if (!p) return;
    setBusy({ photoId: id, label: '누끼 처리 중… 처음엔 AI 모델(약 40MB)을 내려받아 30초쯤 걸려요' });
    try {
      const { dataUrl, engine } = await autoCutout(p.dataUrl, (key, cur, total) =>
        setBusy({
          photoId: id,
          label: key === 'fetch' ? `AI 모델 내려받는 중… ${cur && total ? `${cur}/${total}` : ''}` : '배경을 지우는 중…',
        })
      );
      const next = { ...p, cutout: dataUrl, engine };
      await savePhoto(id, next);
      setPhotos((prev) => ({ ...prev, [id]: next }));
      setSpec((s) => ({
        ...s,
        sections: s.sections.map((x) => (x.image === id && (x.type === 'hero' || x.type === 'closing') ? { ...x, cutout: true } : x)),
      }));
      showToast(`${engine}로 누끼를 만들었어요.`);
    } catch (e) {
      showToast(`누끼를 만들지 못했어요: ${e.message}`);
    } finally {
      setBusy(null);
    }
  };

  const removePhoto = async (id) => {
    if (!window.confirm('이 사진을 지울까요?')) return;
    await deletePhoto(id);
    setPhotos((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setSpec((s) => ({
      ...s,
      sections: s.sections.map((x) => (x.image === id ? { ...x, image: undefined, cutout: false } : x)),
    }));
  };

  const useAsHero = (id) => {
    setSpec((s) => ({
      ...s,
      sections: s.sections.map((x) => {
        if (x.type !== 'hero') return x;
        return { ...x, image: id, cutout: !!photos[id]?.cutout };
      }),
    }));
    showToast('히어로 사진을 바꿨어요.');
  };

  const extractBrandColor = async () => {
    const first = Object.keys(photos)[0];
    if (!first) return;
    const { color, source } = await extractColor(photos[first].dataUrl);
    setSpec((s) => ({ ...s, brand_color: color }));
    showToast(`브랜드 색을 ${color} 로 맞췄어요 (${source})`);
  };

  const issues = useMemo(() => checkCopy(spec), [spec]);
  const sections = spec.sections || [];

  const panel = (() => {
    switch (tab) {
      case 'product':
        return (
          <ProductPanel
            info={info}
            setInfo={(v) => {
              setInfo(v);
              setIsSample(false);
            }}
            spec={spec}
            setSpec={(v) => {
              setSpec(v);
              setIsSample(false);
            }}
            onExtractColor={extractBrandColor}
            hasPhoto={Object.keys(photos).length > 0}
          />
        );
      case 'photo':
        return (
          <PhotoPanel
            photos={photos}
            onUpload={uploadPhotos}
            onCutout={runCutout}
            onDelete={removePhoto}
            onUseHero={useAsHero}
            busy={busy}
          />
        );
      case 'sections':
        return (
          <SectionsPanel
            spec={spec}
            setSpec={(v) => {
              setSpec(v);
              setIsSample(false);
            }}
            photos={photos}
            openIndex={openIndex}
            setOpenIndex={setOpenIndex}
          />
        );
      case 'copy':
        return (
          <CopyPanel
            settings={settings}
            setSettings={setSettings}
            info={info}
            spec={spec}
            setSpec={(v) => {
              setSpec(v);
              setIsSample(false);
            }}
            photos={photos}
            toast={showToast}
            setOpenIndex={setOpenIndex}
          />
        );
      case 'check':
        return (
          <CheckPanel
            spec={spec}
            onJump={(i) => {
              setTab('sections');
              setOpenIndex(i);
              setView('edit');
            }}
          />
        );
      case 'export':
        return <ExportPanel spec={spec} photos={photos} width={width} setWidth={setWidth} toast={showToast} />;
      default:
        return null;
    }
  })();

  return (
    <div className="flex h-[100dvh] flex-col bg-[#f6f7f9]">
      <header className="flex flex-none items-center gap-2 border-b border-line bg-white px-3 py-2 md:px-4">
        <span className="grid h-8 w-8 flex-none place-items-center rounded-xl bg-brand text-[15px] font-black text-white">상</span>
        <div className="min-w-0">
          <h1 className="truncate text-[14.5px] font-black leading-tight text-ink">상세페이지 스튜디오</h1>
          <p className="hidden truncate text-[11px] text-[#8a929c] sm:block">사진과 정보만 넣으면 판매용 상세페이지가 완성돼요 · 0원 무서버</p>
        </div>
        <div className="ml-auto flex flex-none items-center gap-1.5">
          <Btn size="sm" onClick={() => loadSample(false)} disabled={!!busy}>
            샘플
          </Btn>
          <Btn size="sm" onClick={resetProject}>
            새로 시작
          </Btn>
        </div>
      </header>

      {isSample ? (
        <div data-testid="sample-banner" className="flex flex-none items-center gap-2 border-b border-[#e3eee8] bg-[#f0f7f3] px-3 py-1.5 text-[11.5px] text-[#2f6b57]">
          <span className="font-bold">샘플로 둘러보는 중</span>
          <span className="hidden sm:inline">— 텀블러 예시예요. 사진을 올리고 상품명을 바꾸면 내 상세페이지가 돼요.</span>
          <button type="button" onClick={resetProject} className="ml-auto font-bold underline">
            내 상품으로 시작
          </button>
        </div>
      ) : null}

      <div className="flex min-h-0 flex-1">
        <aside
          data-mobile-hidden={view === 'preview' ? '1' : '0'}
          className="app-aside min-h-0 flex-col border-r border-line bg-[#fbfcfd]"
        >
          <div className="flex flex-none gap-1 overflow-x-auto border-b border-line bg-white px-2 py-1.5">
            {TABS.map((t) => (
              <button
                key={t.k}
                type="button"
                data-testid={`tab-${t.k}`}
                onClick={() => {
                  setTab(t.k);
                  setView('edit');
                }}
                className={`relative whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[12.5px] font-bold transition ${
                  tab === t.k ? 'bg-ink text-white' : 'text-sub hover:bg-[#f1f3f5]'
                }`}
              >
                {t.label}
                {t.k === 'check' && issues.length ? (
                  <span className="ml-1 rounded-full bg-[#fdf0ee] px-1 text-[10px] font-bold text-[#b3392a]">{issues.length}</span>
                ) : null}
              </button>
            ))}
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-3">{panel}</div>
        </aside>

        <main data-mobile-hidden={view === 'preview' ? '0' : '1'} className="app-main min-h-0 flex-1 flex-col">
          <div className="flex flex-none flex-wrap items-center gap-1.5 border-b border-line bg-white px-2.5 py-2">
            {STYLES.map((s) => (
              <Chip
                key={s.key}
                data-testid={`style-${s.key}`}
                on={spec.style === s.key}
                onClick={() => {
                  setSpec({ ...spec, style: s.key });
                  setIsSample(false);
                }}
              >
                {s.label}
              </Chip>
            ))}
            <div className="ml-auto flex items-center gap-1.5">
              <div className="flex gap-1">
                {WIDTHS.map((x) => (
                  <Chip key={x.w} data-testid={`width-${x.w}`} title={x.title} on={width === x.w} onClick={() => setWidth(x.w)}>
                    {x.label}
                  </Chip>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  setTab('check');
                  setView('edit');
                }}
                className={`rounded-full px-2 py-1 text-[11.5px] font-bold ${issues.length ? 'bg-[#fdf0ee] text-[#b3392a]' : 'bg-[#eef6f1] text-[#2f6b57]'}`}
              >
                {issues.length ? `⚠ 점검 ${issues.length}곳` : '✓ 점검 통과'}
              </button>
            </div>
          </div>
          <Preview spec={spec} photos={photos} width={width} />
        </main>
      </div>

      {/* 모바일 하단 탭 */}
      <nav className="flex flex-none items-stretch border-t border-line bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
        {[
          { k: 'edit', label: '편집', icon: '✎' },
          { k: 'preview', label: '미리보기', icon: '👀' },
          { k: 'export', label: '내보내기', icon: '⬇' },
        ].map((n) => (
          <button
            key={n.k}
            type="button"
            data-testid={`nav-${n.k}`}
            onClick={() => {
              if (n.k === 'export') setTab('export');
              setView(n.k);
            }}
            className={`flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-bold ${
              view === n.k ? 'text-brand' : 'text-[#9aa1ab]'
            }`}
          >
            <span className="text-[15px] leading-none">{n.icon}</span>
            {n.label}
          </button>
        ))}
      </nav>

      {busy ? (
        <div className="pointer-events-none fixed inset-x-0 bottom-16 z-40 flex justify-center px-4 md:bottom-6">
          <div className="flex max-w-md items-center gap-2 rounded-full bg-ink/95 px-3.5 py-2 text-[12px] font-semibold text-white shadow-lg">
            <Spinner className="h-3.5 w-3.5" />
            {busy.label}
          </div>
        </div>
      ) : null}

      {toast ? (
        <div className="pointer-events-none fixed inset-x-0 bottom-16 z-50 flex justify-center px-4 md:bottom-6">
          <div className="max-w-md rounded-xl bg-[#1d2329] px-3.5 py-2 text-center text-[12.5px] font-semibold text-white shadow-lg">{toast}</div>
        </div>
      ) : null}

      {sections.length === 0 && ready ? (
        <div className="pointer-events-none fixed inset-0 z-30 grid place-items-center p-6">
          <div className="pointer-events-auto rounded-2xl border border-line bg-white p-5 text-center shadow-xl">
            <p className="text-[14px] font-bold text-ink">아직 섹션이 없어요</p>
            <p className="mt-1 text-[12.5px] text-sub">샘플을 불러오거나 기본 구조를 만들어 보세요.</p>
            <div className="mt-3 flex justify-center gap-1.5">
              <Btn size="sm" variant="primary" onClick={() => loadSample(false)}>
                샘플 보기
              </Btn>
              <Btn
                size="sm"
                onClick={() => {
                  setSpec({ ...spec, sections: buildTemplateSections(info, Object.keys(photos)) });
                }}
              >
                기본 구조 만들기
              </Btn>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
