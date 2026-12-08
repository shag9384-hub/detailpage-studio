# 상세페이지 스튜디오 (detailpage-studio)

사진과 상품 정보만 넣으면 **스마트스토어(860px) · 쿠팡(780px) · 토스(1080px)** 규격의 상품 상세페이지를 만들어 주는 0원 무서버 웹앱입니다.
open-studio 의 `detailpage` 스킬(섹션 구조 · 5가지 스타일 · 브랜드 색 대비 계산 · 과장광고 점검)을 브라우저에서 그대로 쓸 수 있게 옮겼습니다.

- 라이브: https://detailpage-studio.vercel.app
- 구성: Vite + React + Tailwind (정적 빌드, 서버·DB 없음) — Vercel 무료 플랜 0원

## 되는 일

| 기능 | 설명 |
|---|---|
| 사진 업로드 | 여러 장 한 번에, 1600px 로 자동 축소 |
| 자동 누끼 | `@imgly/background-removal`(isnet) 로 브라우저에서 배경 제거, 실패하면 Canvas 단색 배경 제거로 자동 대체. 원본/누끼 토글 |
| 브랜드 색 | 대표 사진에서 대표색 추출 + 컬러 피커. 브랜드 색 하나로 옅은 바탕·글자색·마무리 색을 대비 4.5:1 에 맞춰 자동 생성 |
| AI 카피 | Gemini API 직통 호출(브라우저 → Google, 서버 미경유). `gemini-2.5-flash` 기본, 모델 선택 가능. 키는 localStorage 에만 |
| 샘플 상품 | API 키 없이 바로 눌러 보는 텀블러 예시(13섹션) |
| 12섹션 편집 | 히어로·공감·해결·포인트·장면·비교·사양·사용법·후기·질문·안내·마무리 — 순서 변경·추가·삭제·모든 칸 직접 수정 |
| 5가지 스타일 | clean · warm · bold · dark · soft (detail.css 디자인 시스템, Pretendard) |
| 실시간 미리보기 | 860/780/1080 규격 전환, 화면 맞춤/100% |
| 과장광고 점검 | detail.py `--check` 규칙을 JS 로 이식 — 위반 표현·위치(섹션·칸)·사유·대체 문구 표시 |
| 내보내기 | 전체 이미지 1장(JPG/PNG) · 섹션 경계로 나눈 조각 ZIP(스마트스토어 업로드용) · 편집 가능한 HTML 원본 · 전체 묶음 ZIP |
| 모바일 | 390px 화면에서 편집 / 미리보기 / 내보내기 탭 전환, 하단 탭바 |

## 개발

```bash
npm install
npm run dev      # 개발 서버
npm run build    # dist 로 빌드
npm test         # 핵심 로직 단위 테스트 23개
python3 tests/e2e.py  # 로컬 E2E (dist 를 127.0.0.1:4173 에 서비스한 상태에서)
```

## 구조

```
src/lib/palette.js   브랜드 색 → 팔레트 (detail.py palette 이식, 대비 보정)
src/lib/detailCss.js detail.css 를 .dp-page 로 격리한 디자인 시스템
src/lib/render.js    섹션 → HTML 렌더러 (미리보기·내보내기·캡처 공용)
src/lib/check.js     금칙어·과장 표현 점검 (섹션/칸 위치 + 대체 문구)
src/lib/gemini.js    Gemini 직통 호출, JSON 파싱·보정
src/lib/imaging.js   사진 압축·색 추출·누끼·섹션 캡처→이어붙이기→조각내기
src/lib/sections.js  섹션 12종 편집 스키마, 샘플 상품, 키 없이 쓰는 기본 구조
```

## 참고

- 사진·작업 내용은 브라우저(IndexedDB·localStorage)에만 저장됩니다. 서버로 보내지 않습니다.
- AI 문장은 초안입니다. 수치·인증·정책은 판매 전에 직접 확인하세요. 후기는 실제 받은 것만 넣고 출처를 적어야 합니다.
- 업종 규정(식품표시광고법·화장품법·의료기기법)은 판매처 심사 기준을 따르세요.
