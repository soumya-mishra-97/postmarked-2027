"""Exercise the actual portable file in a fresh offline browser context."""
import os
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
BOARD = ROOT / "submission/Postmarked-2027.html"


def main():
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH") or None)
        context = browser.new_context(offline=True, viewport={"width": 1366, "height": 900})
        page = context.new_page()
        errors = []
        requests = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("request", lambda r: requests.append(r.url.split(":", 1)[0]))
        page.goto(BOARD.as_uri())
        assert page.locator(".tile").count() == 5
        page.locator("#next").click()
        assert page.locator("#headline").inner_text() == "The first real user"
        page.locator("#flip").click()
        assert "January" in page.locator("#note").inner_text()
        page.locator("#prev").click()
        page.locator('[data-id="walk"]').drag_to(page.locator('[data-id="rail"]'))
        assert page.locator(".tile").first.get_attribute("data-id") == "walk"
        page.locator("#edit").click()
        page.locator("#choice").select_option("voice")
        page.locator("#f-title").fill("My talk & Q+A")
        page.locator("#position").select_option("0")
        page.locator("#photo").set_input_files(str(ROOT / "web/art/table.webp"))
        page.get_by_text("Image ready.", exact=False).wait_for()
        page.locator("#f-alt").fill("Two cups of tea")
        page.locator("#apply").click()
        assert page.locator("#headline").inner_text() == "My talk & Q+A"
        page.reload()
        assert page.locator(".tile").first.get_attribute("data-id") == "voice"
        page.locator(".tile").first.click()
        assert page.locator("#hero-img").get_attribute("alt") == "Two cups of tea"
        image = page.locator("#hero-img").get_attribute("src")
        page.locator("#edit").click()
        page.locator("#f-title").fill("Discard this")
        page.locator("#discard").click()
        assert page.locator("#headline").inner_text() == "My talk & Q+A"
        with page.expect_download() as download:
            page.locator("#export").click()
        out = Path(work) / "snapshot.html"
        download.value.save_as(out)
        context.close()
        clean = browser.new_context(offline=True, viewport={"width": 390, "height": 844})
        page = clean.new_page()
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("request", lambda r: requests.append(r.url.split(":", 1)[0]))
        page.goto(out.as_uri())
        assert page.locator("#headline").inner_text() == "My talk & Q+A"
        assert page.locator("#hero-img").get_attribute("src") == image
        assert page.locator(".tile").first.get_attribute("data-id") == "voice"
        for width in (320, 390, 768, 1366):
            page.set_viewport_size({"width": width, "height": 844})
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        for tile in page.locator(".tile").all():
            tile.click()
            assert page.locator("#hero-img").evaluate("img => img.decode().then(() => img.naturalWidth > 0)")
        assert not errors, errors
        assert not {"http", "https"}.intersection(requests), set(requests)
        browser.close()
    print("Offline browser checks passed: navigation, first steps, drag order, edit, image replacement, persistence, cancel, export and responsive layout.")


if __name__ == "__main__":
    main()
