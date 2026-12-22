"""Compile local source assets into a portable HTML document. Standard library only."""
import base64
import json
from functools import lru_cache
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
WEB = ROOT / "web"


def data_url(path: Path, mime: str) -> str:
    return f"data:{mime};base64," + base64.b64encode(path.read_bytes()).decode("ascii")


@lru_cache(maxsize=1)
def build_page() -> bytes:
    cards = json.loads((ROOT / "board/cards.json").read_text(encoding="utf-8"))
    for card in cards:
        card["image"] = data_url(WEB / "art" / (card["id"] + ".webp"), "image/webp")
    style = (WEB / "style.css").read_text(encoding="utf-8")
    for name in ("display", "hand"):
        style = style.replace("@@" + name.upper() + "@@", data_url(WEB / f"fonts/{name}.woff2", "font/woff2"))
    seed = {"edition": "studio-1", "selected": cards[0]["id"], "cards": cards}
    page = (WEB / "index.html").read_text(encoding="utf-8")
    # Keep the font redistribution notices in standalone exports too.
    licenses = [p.read_text(encoding="utf-8") for p in sorted((WEB / "fonts").glob("*LICENSE.txt"))]
    style += "\n/*\n" + "\n".join(licenses).replace("*/", "* /") + "\n*/"
    page = page.replace("@@CSS@@", style).replace("@@JS@@", (WEB / "board.js").read_text(encoding="utf-8"))
    return page.replace("@@DATA@@", json.dumps(seed, ensure_ascii=False).replace("<", "\\u003c")).encode("utf-8")


if __name__ == "__main__":
    destination = ROOT / "submission/Postmarked-2027.html"
    destination.parent.mkdir(exist_ok=True)
    destination.write_bytes(build_page())
    print(f"Wrote {destination.name} ({destination.stat().st_size:,} bytes)")
