from functools import lru_cache
import json
from pathlib import Path

from pydantic import Field
from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


BASE_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    app_name: str = "WeatherAI Pro API"
    app_version: str = "1.0.0"
    app_env: str = "development"
    debug: bool = True
    api_prefix: str = "/api"

    mysql_user: str = Field(default="weatherai")
    mysql_password: str = Field(default="weatherai")
    mysql_host: str = Field(default="localhost")
    mysql_port: int = Field(default=3306)
    mysql_db: str = Field(default="weatherai")

    openweather_api_key: str = Field(default="")
    openweather_base_url: str = Field(
        default="https://api.openweathermap.org/data/2.5"
    )
    request_timeout_seconds: int = Field(default=20)

    export_dir: str = Field(default=str(BASE_DIR / "exports"))
    cors_origins: list[str] = Field(
        default_factory=lambda: ["http://localhost:5173", "http://127.0.0.1:5173"]
    )

    @field_validator("cors_origins", mode="before")
    @classmethod
    def parse_cors_origins(cls, value: object) -> list[str]:
        if isinstance(value, list):
            return [str(item).strip() for item in value if str(item).strip()]

        if isinstance(value, str):
            raw_value = value.strip()
            if not raw_value:
                return ["http://localhost:5173", "http://127.0.0.1:5173"]

            if raw_value.startswith("["):
                parsed = json.loads(raw_value)
                if not isinstance(parsed, list):
                    raise ValueError("CORS_ORIGINS must be a JSON array or comma-separated string.")
                return [str(item).strip() for item in parsed if str(item).strip()]

            return [item.strip() for item in raw_value.split(",") if item.strip()]

        return ["http://localhost:5173", "http://127.0.0.1:5173"]
    


    model_config = SettingsConfigDict(
    env_file=BASE_DIR / ".env",
    env_file_encoding="utf-8",
    case_sensitive=False,
    extra="ignore",
)

    @property
    def database_url(self) -> str:
        return (
            f"mysql+aiomysql://{self.mysql_user}:{self.mysql_password}"
            f"@{self.mysql_host}:{self.mysql_port}/{self.mysql_db}"
        )


@lru_cache
def get_settings() -> Settings:
    settings = Settings()
    print(f"OpenWeather key loaded: {bool(settings.openweather_api_key)}")
    print("Loaded CORS origins:", settings.cors_origins)
    return settings
