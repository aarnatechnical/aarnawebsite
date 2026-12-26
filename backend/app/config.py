from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List, Union, Optional
import os


class Settings(BaseSettings):
    PORT: int = 8000
    HOST: str = "0.0.0.0"
    DATABASE_URL: Optional[str] = None
    SQLALCHEMY_DATABASE_URI: Optional[str] = None
    ADMIN_PASSWORD: str = "admin123"
    SECRET_KEY: str = "aarna_recruitment_jwt_secret_key_2026"
    DEFAULT_SUPERADMIN_ROLL: str = "ADMIN001"
    DEFAULT_SUPERADMIN_PASS: str = "adminpassword123"
    WHATSAPP_GROUP_LINK: str = ""
    CORS_ORIGINS: Union[str, List[str]] = ["*"]

    # Event Registration Defaults (legacy Ishanya compatibility)
    ISHANYA_MEMBER_COUNT: int = 3
    ISHANYA_REGISTRATION_FEE: int = 150
    ISHANYA_WHATSAPP_GROUP_LINK: str = "https://chat.whatsapp.com/DOvsMxujwYT8sN6Eyc5FKe"

    # Email Delivery (Resend preferred, SMTP fallback)
    RESEND_API_KEY: str = ""
    RESEND_FROM_EMAIL: str = "onboarding@resend.dev"
    ISHANYA_SMTP_HOST: str = "smtp.gmail.com"
    ISHANYA_SMTP_PORT: int = 587
    ISHANYA_SMTP_USER: str = ""
    ISHANYA_SMTP_PASS: str = ""
    ISHANYA_EMAIL_FROM: str = "noreply@aarna.live"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def cors_origins_list(self) -> List[str]:
        if isinstance(self.CORS_ORIGINS, str):
            return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]
        return self.CORS_ORIGINS

    @property
    def resolved_database_url(self) -> str:
        raw_url = (
            self.DATABASE_URL
            or self.SQLALCHEMY_DATABASE_URI
            or os.getenv("DATABASE_URL")
            or os.getenv("SQLALCHEMY_DATABASE_URI")
        )
        if not raw_url:
            raise RuntimeError(
                "DATABASE_URL is required (PostgreSQL via SQLAlchemy ORM). "
                "SQLite fallback has been removed."
            )
        if raw_url.startswith("postgres://"):
            return raw_url.replace("postgres://", "postgresql+psycopg2://", 1)
        if raw_url.startswith("postgresql://"):
            return raw_url.replace("postgresql://", "postgresql+psycopg2://", 1)
        return raw_url


settings = Settings()
