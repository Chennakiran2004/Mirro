from typing import Protocol

from app.schemas import DiagramResponse, SummaryResponse


class AiProvider(Protocol):
    async def embed(self, texts: list[str]) -> list[list[float]]: ...

    async def label_cluster(self, texts: list[str]) -> str: ...

    async def generate_diagram(self, prompt: str, max_nodes: int) -> DiagramResponse: ...

    async def summarize(self, lines: list[str]) -> SummaryResponse: ...


class ProviderError(Exception):
    pass
