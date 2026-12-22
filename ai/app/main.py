from fastapi import FastAPI

from app.config import get_settings
from app.routers.ai import router as ai_router

app = FastAPI(title="Mirro AI service")

app.include_router(ai_router)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "provider": get_settings().ai_provider}
