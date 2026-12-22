from app.providers.base import AiProvider
from app.schemas import BoardItem, SummaryResponse


async def summarize_board(items: list[BoardItem], provider: AiProvider, max_lines: int) -> SummaryResponse:
    lines = [f"[{item.type}] {item.text.strip()}" for item in items if item.text.strip()]

    return await provider.summarize(lines[:max_lines])
