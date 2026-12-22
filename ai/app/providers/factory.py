from functools import lru_cache

from app.config import get_settings
from app.providers.base import AiProvider
from app.providers.mock_provider import MockProvider
from app.providers.openai_provider import OpenAIProvider


@lru_cache
def get_provider() -> AiProvider:
    settings = get_settings()

    if settings.ai_provider == "openai":
        return OpenAIProvider(settings)

    return MockProvider()
