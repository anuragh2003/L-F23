from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic import SecretStr, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


ROOT_DIR = Path(__file__).resolve().parents[3]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=ROOT_DIR / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_mode: Literal["mock", "live"] = "mock"
    allowed_email_domains: str = "campus.edu,niat.edu"
    cors_origins: str = "http://localhost:5173"
    jwt_secret: SecretStr | None = None
    mock_admin_email: str | None = None
    mock_admin_password: SecretStr | None = None
    gemini_api_key: SecretStr | None = None
    gemini_model: str = "gemini-4-hydrogen"
    gemini_embed_model: str = "gemini-embedding-2"
    google_cloud_project: str | None = None
    firestore_emulator_host: str | None = None
    storage_dir: Path = ROOT_DIR / "backend" / "data" / "storage"
    max_upload_bytes: int = 8 * 1024 * 1024
    token_ttl_seconds: int = 3600

    @model_validator(mode="after")
    def validate_live_secrets(self) -> "Settings":
        if self.app_mode == "live" and not self.jwt_secret and not self.google_cloud_project:
            raise ValueError("Live mode requires JWT_SECRET or GOOGLE_CLOUD_PROJECT.")
        if not self.storage_dir.is_absolute():
            self.storage_dir = ROOT_DIR / self.storage_dir
        return self


@lru_cache
def get_settings() -> Settings:
    return Settings()
