"""Loopback-only companion for the TrustLens browser UI."""
import io
import json
import subprocess
from pathlib import Path

from fastapi import FastAPI, HTTPException, Request
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from pypdf import PdfReader
from starlette.middleware.trustedhost import TrustedHostMiddleware
from starlette.responses import JSONResponse

ROOT = Path(__file__).resolve().parents[1]
app = FastAPI(title="TrustLens", version="0.1.0", docs_url=None, redoc_url=None)
app.add_middleware(TrustedHostMiddleware, allowed_hosts=["localhost", "127.0.0.1"])


@app.middleware("http")
async def local_only(request: Request, call_next):
    origin = request.headers.get("origin")
    if origin and origin != f"http://{request.headers['host']}":
        return JSONResponse({"error": "Origin denied"}, status_code=403)
    response = await call_next(request)
    response.headers["Cache-Control"] = "no-store"
    response.headers["X-Frame-Options"] = "DENY"
    return response


@app.get("/health")
def health():
    return {"service": "trustlens"}


class Message(BaseModel):
    text: str = Field(min_length=1, max_length=30000)


@app.post("/review")
def review(message: Message):
    result = subprocess.run(
        ["node", "cli.js", "--summary"], cwd=ROOT, input=message.text,
        encoding="utf8", capture_output=True, timeout=5, check=False,
    )
    if result.returncode:
        raise HTTPException(422, "Invalid message length or blank message")
    return json.loads(result.stdout)


@app.post("/pdf")
async def pdf(request: Request):
    raw = bytearray()
    async for part in request.stream():
        if len(raw) + len(part) > 2_000_000:
            raise HTTPException(413, "File too large")
        raw.extend(part)
    try:
        if not raw.startswith(b"%PDF-"):
            raise ValueError
        doc = PdfReader(io.BytesIO(raw), strict=True)
        if doc.is_encrypted or not 1 <= len(doc.pages) <= 10:
            raise ValueError
        pages = [page.extract_text().strip() for page in doc.pages]
        text = "\n".join(pages)
        if not all(pages) or len(text.encode("utf-16-le")) > 60000:
            raise ValueError
    except Exception:
        raise HTTPException(422, "Unsupported PDF") from None
    return {"text": text}


app.mount("/", StaticFiles(directory=ROOT / "app", html=True), name="web")
