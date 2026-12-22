from functools import lru_cache
from typing import Literal

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    ai_provider: Literal["mock", "openai"] = "mock"
    ai_internal_key: str = "dev-internal-key"
    openai_api_key: str = ""
    openai_chat_model: str = ""
    openai_embedding_model: str = "text-embedding-3-small"
    cluster_distance_threshold: float = 0.65
    max_notes: int = 200
    max_diagram_nodes: int = 12
    max_summary_lines: int = 300


@lru_cache
def get_settings() -> Settings:
    return Settings()
