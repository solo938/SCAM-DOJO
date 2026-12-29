"""FastAPI app: API routes first, then the built frontend."""
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

from .api import dojo, health, insights, scenarios, sessions, voice
from .config import ROOT
from .sarvam.client import SarvamError

app = FastAPI(title="Scam Dojo")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


@app.exception_handler(SarvamError)
async def sarvam_error(_: Request, exc: SarvamError) -> JSONResponse:
    return JSONResponse(status_code=exc.status, content={"detail": exc.message})


app.include_router(health.router, prefix="/api")
app.include_router(scenarios.router, prefix="/api")
app.include_router(sessions.router, prefix="/api")
app.include_router(insights.router, prefix="/api")
app.include_router(voice.router, prefix="/api")
app.include_router(dojo.router, prefix="/api")

DIST = ROOT / "web" / "dist"
if DIST.is_dir():
    app.mount("/", StaticFiles(directory=DIST, html=True), name="web")
