"""상세페이지 스튜디오 로컬 E2E — 실제 브라우저에서 조작하고 결과물을 검사한다.
실행: python3 tests/e2e.py  (dist 를 127.0.0.1:4173 에서 서비스 중이어야 함)
"""
import io
import json
import os
import re
import time
import zipfile

from PIL import Image
from playwright.sync_api import sync_playwright

BASE = "http://127.0.0.1:4173"
OUT = "/workspace/downloads"
DL = "/workspace/downloads/dps-files"
os.makedirs(OUT, exist_ok=True)
os.makedirs(DL, exist_ok=True)

R = {}
ERRS = []


def log(k, v):
    R[k] = v
    print(f"{k}: {v}", flush=True)


def wait_sample(pg, timeout=90000):
    pg.wait_for_selector('[data-testid="sample-banner"]', timeout=timeout)
    pg.wait_for_function("document.querySelectorAll('.dp-page section').length >= 10", timeout=timeout)
    pg.wait_for_function(
        "[...document.querySelectorAll('.dp-page img')].every(i => i.complete && i.naturalWidth>0)", timeout=30000
    )


def save_download(dl, name):
    path = os.path.join(DL, name)
    dl.save_as(path)
    return path


with sync_playwright() as p:
    browser = p.chromium.launch()
    ctx = browser.new_context(viewport={"width": 1360, "height": 920}, accept_downloads=True)
    pg = ctx.new_page()
    pg.on("pageerror", lambda e: ERRS.append(f"pageerror: {e}"))
    pg.on("console", lambda m: ERRS.append(f"console: {m.text}") if m.type == "error" else None)

    # 1. 첫 방문 → 샘플 자동 로드
    t0 = time.time()
    pg.goto(BASE, wait_until="load")
    wait_sample(pg)
    log("first_load_seconds", round(time.time() - t0, 1))
    log("sections", pg.eval_on_selector_all(".dp-page > section", "els => els.length"))
    log("title", pg.title())
    log("brand_in_hero", pg.inner_text(".dp-page .hero .brand"))
    log("hero_cutout_img", pg.locator(".dp-page .hero img.cut").count())
    log("sample_banner", pg.locator('[data-testid="sample-banner"]').count() > 0)
    log("font_applied", pg.evaluate("getComputedStyle(document.querySelector('.dp-page h1')).fontFamily"))
    pg.screenshot(path=f"{OUT}/dps-desktop-clean.png")

    # 2. 스타일 5종 전환
    styles = {}
    for key, cls in [("bold", "s-bold"), ("dark", "s-dark"), ("soft", "s-soft"), ("warm", "s-warm"), ("clean", "s-clean")]:
        pg.get_by_test_id(f"style-{key}").click()
        pg.wait_for_function(f"document.querySelector('.dp-page.{cls}') !== null", timeout=8000)
        styles[key] = pg.locator(f".dp-page.{cls}").count()
    log("styles_switch_ok", all(styles.values()))
    pg.get_by_test_id("style-bold").click()
    pg.wait_for_timeout(400)
    pg.screenshot(path=f"{OUT}/dps-desktop-bold.png")
    pg.get_by_test_id("style-clean").click()
    pg.wait_for_timeout(200)

    # 3. 규격 전환 (미리보기 배율·표시)
    widths = {}
    for w in [1080, 780, 860]:
        pg.get_by_test_id(f"width-{w}").click()
        pg.wait_for_timeout(400)
        widths[w] = pg.locator(f"text=폭 {w}px 규격").count() > 0
    log("width_switch", widths)
    pg.get_by_test_id("width-1080").click()
    pg.wait_for_timeout(300)
    pg.screenshot(path=f"{OUT}/dps-desktop-1080.png")
    pg.get_by_test_id("width-860").click()

    # 4. 점검 — 샘플은 통과
    pg.get_by_test_id("tab-check").click()
    pg.wait_for_timeout(500)
    log("check_clean_state", pg.locator("text=걸린 표현이 없어요").count() > 0)
    pg.screenshot(path=f"{OUT}/dps-check-clean.png")

    # 5. 섹션 편집 → 금칙어 문구
    pg.get_by_test_id("tab-sections").click()
    pg.wait_for_timeout(300)
    pg.get_by_test_id("section-head-0").click()
    pg.wait_for_timeout(400)
    ta = pg.locator("aside textarea").first
    orig = ta.input_value()
    log("editor_opened_title", orig[:20])
    ta.fill("업계 1위 [최고의] 텀블러\n완벽 보온 100%")
    pg.wait_for_timeout(600)
    log("preview_reflects_edit", "업계 1위" in pg.inner_text(".dp-page .hero h1"))
    pg.get_by_test_id("tab-check").click()
    pg.wait_for_timeout(600)
    body = pg.inner_text("aside")
    log("check_flags", [w for w in ["업계 1위", "최고", "100%", "완벽"] if w in body])
    log("check_suggestion", "가장 만족스러운" in body)
    log("check_jump_button", pg.locator("text=열어서 고치기").count() > 0)
    pg.screenshot(path=f"{OUT}/dps-check-issues.png")

    # 되돌리기
    pg.get_by_test_id("tab-sections").click()
    pg.wait_for_timeout(300)
    if pg.locator("aside textarea").count() == 0:
        pg.get_by_test_id("section-head-0").click()
        pg.wait_for_timeout(300)
    pg.locator("aside textarea").first.fill(orig)
    pg.wait_for_timeout(500)
    log("restored_title", "아침에" in pg.inner_text(".dp-page .hero h1"))

    # 6. 내보내기
    pg.get_by_test_id("tab-export").click()
    pg.wait_for_timeout(400)
    pg.screenshot(path=f"{OUT}/dps-export-panel.png")

    t1 = time.time()
    with pg.expect_download(timeout=300000) as d:
        pg.get_by_test_id("export-full").click()
    full860 = save_download(d.value, "full860.jpg")
    log("capture_860_seconds", round(time.time() - t1, 1))
    im = Image.open(full860)
    log("full_860_size", im.size)
    log("full_860_kb", round(os.path.getsize(full860) / 1024))

    with pg.expect_download(timeout=300000) as d:
        pg.get_by_test_id("export-slices").click()
    zip860 = save_download(d.value, "slices860.zip")
    with zipfile.ZipFile(zip860) as z:
        names = z.namelist()
        jpgs = sorted([n for n in names if n.endswith(".jpg")])
        log("zip_slices_count", len(jpgs))
        log("zip_has_readme", any(n.endswith("READ-ME.txt") for n in names))
        i2 = Image.open(io.BytesIO(z.read(jpgs[0])))
        log("slice_first_size", i2.size)
        log("slice_heights", [Image.open(io.BytesIO(z.read(n))).size[1] for n in jpgs][:6])

    with pg.expect_download(timeout=120000) as d:
        pg.get_by_test_id("export-html").click()
    html_path = save_download(d.value, "page860.html")
    html = open(html_path, encoding="utf-8").read()
    log("html_kb", round(len(html.encode()) / 1024))
    log("html_sections", len(re.findall(r"<section", html)))
    log("html_has_data_url", "data:image/jpeg;base64" in html)
    log("html_has_pretendard", "Pretendard" in html)

    # 7. 1080 PNG
    pg.get_by_test_id("export-width-1080").click()
    pg.get_by_test_id("export-format").select_option("png")
    pg.wait_for_timeout(300)
    with pg.expect_download(timeout=300000) as d:
        pg.get_by_test_id("export-full").click()
    full1080 = save_download(d.value, "full1080.png")
    im2 = Image.open(full1080)
    log("full_1080_size", im2.size)
    log("full_1080_mode", im2.mode)

    # 8. 사진 업로드 → 히어로 자동 연결
    pg.get_by_test_id("tab-photo").click()
    pg.wait_for_timeout(300)
    n_before = pg.locator('[data-testid^="photo-"]').count()
    pg.locator("input[type=file]").set_input_files("/workspace/detailpage-studio/public/samples/tumbler-desk.jpg")
    pg.wait_for_timeout(2500)
    n_after = pg.locator('[data-testid^="photo-"]').count()
    log("photo_upload_count", [n_before, n_after])
    pg.screenshot(path=f"{OUT}/dps-photo-panel.png")

    # 9. 새로고침 후 저장 유지
    pg.wait_for_timeout(1200)
    pg.reload(wait_until="load")
    pg.wait_for_function("document.querySelectorAll('.dp-page section').length >= 10", timeout=60000)
    pg.wait_for_timeout(1200)
    log("persist_sections_after_reload", pg.eval_on_selector_all(".dp-page > section", "els => els.length"))
    pg.get_by_test_id("tab-photo").click()
    pg.wait_for_timeout(600)
    log("persist_photos_after_reload", pg.locator('[data-testid^="photo-"]').count())
    ctx.close()

    # 10. 모바일 390px
    m = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    mp = m.new_page()
    mp.on("pageerror", lambda e: ERRS.append(f"mobile pageerror: {e}"))
    mp.goto(BASE, wait_until="load")
    wait_sample(mp)
    log("mobile_bottom_nav", mp.locator('[data-testid="nav-preview"]').count() > 0)
    mp.screenshot(path=f"{OUT}/dps-mobile-preview.png")
    mp.get_by_test_id("nav-edit").click()
    mp.wait_for_timeout(400)
    log("mobile_edit_visible", mp.locator("aside").is_visible())
    mp.screenshot(path=f"{OUT}/dps-mobile-edit.png")
    mp.get_by_test_id("tab-photo").click()
    mp.wait_for_timeout(300)
    mp.screenshot(path=f"{OUT}/dps-mobile-photo.png")
    mp.get_by_test_id("nav-export").click()
    mp.wait_for_timeout(400)
    log("mobile_export_visible", mp.locator("text=내보낼 규격").count() > 0)
    mp.screenshot(path=f"{OUT}/dps-mobile-export.png")
    m.close()

    browser.close()

log("console_errors", ERRS[:10])
print(json.dumps(R, ensure_ascii=False, indent=2, default=str))
