"""Run from PyCharm or with python main.py."""
import hashlib
import os

import uvicorn
from fastapi import FastAPI, Request
from fastapi.responses import Response

from board.build import build_page

app = FastAPI(title="Postmarked 2027", docs_url=None, redoc_url=None, openapi_url=None)
PAGE = build_page()
ETAG = '"' + hashlib.sha256(PAGE).hexdigest() + '"'


@app.get("/")
def board(request: Request) -> Response:
    headers = {"ETag": ETAG, "Cache-Control": "private, no-cache"}
    validators = request.headers.get("if-none-match", "").split(",")
    if any(value.strip().removeprefix("W/") in (ETAG, "*") for value in validators):
        return Response(status_code=304, headers=headers)
    return Response(PAGE, media_type="text/html", headers=headers)


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "8000"))
    print(f"Open http://127.0.0.1:{port}", flush=True)
    uvicorn.run(app, host="127.0.0.1", port=port)
