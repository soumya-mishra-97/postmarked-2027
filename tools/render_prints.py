"""Optional development tool. Recreate the four original print screenshots."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]

def main():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH") or None)
        page = browser.new_page(viewport={"width": 900, "height": 600})
        for plate in ("build", "voice", "table", "walk"):
            page.goto((ROOT / "tools/prints.html").as_uri() + "?plate=" + plate)
            # Export the exact canvas surface without an extra PNG decode.
            data = page.locator("canvas").evaluate("(c) => c.toDataURL('image/webp', .83).split(',')[1]")
            from base64 import b64decode
            (ROOT / f"web/art/{plate}.webp").write_bytes(b64decode(data))
        browser.close()

if __name__ == "__main__":
    main()
