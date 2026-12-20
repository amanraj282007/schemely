import os

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.exc import OperationalError

from app.api.routes import router
from app.api.office_routes import office_router
from app.api.voice_routes import voice_router

DEFAULT_CORS_ORIGINS = "http://127.0.0.1:3000,http://localhost:3000"


def allowed_origins() -> list[str]:
    raw = os.getenv("CORS_ORIGINS", DEFAULT_CORS_ORIGINS)
    return [origin.strip().rstrip("/") for origin in raw.split(",") if origin.strip()]


app = FastAPI(
    title="Schemely",
    version="2.0.0",
    description="Indian government welfare scheme catalog and indicative rule-based eligibility screening.",
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins(),
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)
app.include_router(router)
app.include_router(office_router)
app.include_router(voice_router)


@app.middleware("http")
async def prevent_profile_caching(request: Request, call_next):
    response = await call_next(request)
    if request.url.path in {
        "/api/eligibility/check",
        "/api/voice/converse",
        "/api/voice/transcribe",
        "/api/offices/nearby",
    }:
        response.headers["Cache-Control"] = "no-store"
    return response


@app.exception_handler(RequestValidationError)
async def validation_error(_request: Request, exc: RequestValidationError):
    issues = [{"path": list(error["loc"]), "message": error["msg"]} for error in exc.errors()]
    return JSONResponse({"detail": "Check the submitted fields.", "issues": issues}, status_code=422)


@app.exception_handler(OperationalError)
async def unavailable(_request: Request, _exc: OperationalError):
    return JSONResponse({"detail": "The catalog database is unavailable."}, status_code=503)
