import json
import re
import unittest

import httpx

from board.build import ROOT, build_page
from main import app


class BoardTests(unittest.IsolatedAsyncioTestCase):
    def test_portable_seed(self):
        html = build_page().decode()
        match = re.search(
            r'<script type="application/json" id="board-data">(.*?)</script>',
            html,
            re.DOTALL,
        )
        self.assertIsNotNone(match)
        seed = json.loads(match.group(1))
        self.assertEqual(len({card["id"] for card in seed["cards"]}), 5)
        for card in seed["cards"]:
            self.assertTrue(card["image"].startswith("data:image/webp;base64,"))
            self.assertTrue(all(card[k].strip() for k in ("note", "step", "alt", "theme", "title")))
        self.assertNotIn("@@DATA@@", html)
        self.assertLess(len(build_page()), 1_000_000)

    async def test_serves_compiled_board(self):
        async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://test") as client:
            response = await client.get("/")
            self.assertEqual(response.content, build_page())

    async def test_conditional_request(self):
        async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://test") as client:
            tag = (await client.get("/")).headers["etag"]
            response = await client.get("/", headers={"If-None-Match": "W/" + tag})
            self.assertEqual(response.status_code, 304)
            self.assertEqual(response.content, b"")

    def test_export_matches_source(self):
        self.assertEqual((ROOT / "submission/Postmarked-2027.html").read_bytes(), build_page())
