"""Save a full-page screenshot of the supplied HTML snapshot with a clean browser."""
import argparse
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("board", type=Path, nargs="?", default=ROOT / "submission/Postmarked-2027.html")
    parser.add_argument("--output", type=Path, default=ROOT / "submission/Postmarked-2027-preview.png")
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH") or None)
        page = browser.new_page(viewport={"width": 1440, "height": 960}, offline=True)
        page.goto(args.board.resolve().as_uri())
        page.evaluate("document.fonts.ready")
        page.evaluate("Promise.all(Array.from(document.images, img => img.decode()))")
        page.screenshot(path=str(args.output), full_page=True)
        browser.close()


if __name__ == "__main__":
    main()
