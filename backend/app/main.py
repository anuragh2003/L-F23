import logging
import os
import secrets

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware

from app.api.v1.auth import router as auth_router
from app.api.v1.cases import router as cases_router
from app.api.v1.matches import router as matches_router
from app.api.v1.media import router as media_router
from app.api.v1.reports import router as reports_router
from app.core.config import Settings, get_settings
from app.core.errors import install_error_handlers
from app.core.logging import configure_logging, request_context
from app.core.rate_limit import WriteRateLimiter
from app.core.security import TokenManager
from app.repositories.base import Repository
from app.repositories.memory import InMemoryRepository
from app.services.auth import AuthService
from app.services.gemini_client import build_gemini_client
from app.services.qr_tokens import QRTokenManager
from app.services.storage import LocalImageStorage

logger = logging.getLogger("traceback.api")


class RequestMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        try:
            request_id = request.headers.get("x-request-id") or secrets.token_hex(16)
            request.state.request_id = request_id
            if request.method in {"POST", "PUT", "PATCH", "DELETE"}:
                address = request.client.host if request.client else "unknown"
                request.app.state.write_limiter.check(address)
            response = await call_next(request)
            response.headers["X-Request-ID"] = request_id
            response.headers["X-Content-Type-Options"] = "nosniff"
            response.headers["X-Frame-Options"] = "DENY"
            response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
            response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
            logger.info("request_complete request_id=%s method=%s path=%s status=%s",
                        request_id, request.method, request.url.path, response.status_code)
            return response
        except HTTPException as error:
            return JSONResponse(
                status_code=error.status_code,
                content={"error": {
                    "code": "rate_limit" if error.status_code == 429 else "http_error",
                    "message": str(error.detail),
                    "request_id": getattr(request.state, "request_id", None),
                }},
                headers=error.headers,
            )


def create_app(settings: Settings | None = None, repo: Repository | None = None) -> FastAPI:
    configure_logging()
    configuration = settings or get_settings()
    if configuration.firestore_emulator_host:
        os.environ["FIRESTORE_EMULATOR_HOST"] = configuration.firestore_emulator_host
    repository = repo or _repository_for(configuration)
    signing_secret = (
        configuration.jwt_secret.get_secret_value().encode()
        if configuration.jwt_secret
        else secrets.token_bytes(32)
    )
    application = FastAPI(
        title="TraceBack API",
        version="0.1.0",
        docs_url="/docs" if configuration.app_mode == "mock" else None,
        redoc_url=None,
    )
    application.state.settings = configuration
    application.state.repository = repository
    application.state.tokens = TokenManager(signing_secret, configuration.token_ttl_seconds)
    application.state.auth_service = AuthService(configuration, repository, application.state.tokens)
    application.state.gemini = build_gemini_client(configuration)
    application.state.qr_secret = signing_secret
    application.state.qr_tokens = QRTokenManager(signing_secret)
    application.state.storage = LocalImageStorage(configuration.storage_dir, configuration.max_upload_bytes)
    application.state.write_limiter = WriteRateLimiter()
    application.add_middleware(RequestMiddleware)
    application.add_middleware(
        CORSMiddleware,
        allow_origins=[origin.strip() for origin in configuration.cors_origins.split(",") if origin.strip()],
        allow_credentials=True,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["Authorization", "Content-Type", "X-Request-ID"],
        expose_headers=["X-Request-ID"],
    )
    application.middleware("http")(request_context)
    install_error_handlers(application)
    application.include_router(auth_router, prefix="/api/v1")
    application.include_router(reports_router, prefix="/api/v1")
    application.include_router(cases_router, prefix="/api/v1")
    application.include_router(matches_router, prefix="/api/v1")
    application.include_router(media_router, prefix="/api/v1")

    @application.get("/healthz")
    @application.get("/api/v1/healthz")
    def health() -> dict[str, str]:
        return {"status": "ok", "mode": configuration.app_mode}

    return application


def _repository_for(settings: Settings) -> Repository:
    if settings.app_mode == "mock":
        return InMemoryRepository()
    from app.repositories.firestore import FirestoreRepository

    return FirestoreRepository(project=settings.google_cloud_project)


app = create_app()
