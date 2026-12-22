import json
from typing import TypeVar

from openai import AsyncOpenAI, OpenAIError
from pydantic import BaseModel, ValidationError

from app.config import Settings
from app.providers.base import ProviderError
from app.schemas import DiagramResponse, SummaryResponse

ModelT = TypeVar("ModelT", bound=BaseModel)

MAX_ATTEMPTS = 2

LABEL_SYSTEM = (
    "You name a group of sticky notes from a brainstorming board. "
    'Reply with JSON: {"label": "<two to four words, title case>"}.'
)

DIAGRAM_SYSTEM = (
    "You design simple box-and-arrow diagrams. Reply with JSON only: "
    '{"nodes": [{"key": "<short id>", "label": "<name>", "shape": "<shape>"}], '
    '"edges": [{"source": "<node key>", "target": "<node key>"}]}. '
    "Shape is one of rect, ellipse, rounded, diamond, cylinder, parallelogram, hexagon, document. "
    "Use ellipse for users and external actors, diamond for decisions, cylinder for databases, caches and queues, "
    "parallelogram for inputs and outputs, document for files and reports, rounded for start and end steps, "
    "hexagon for preparation steps and rect for everything else. "
    "Every edge must use keys that exist in nodes. Use at most {max_nodes} nodes."
)

SUMMARY_SYSTEM = (
    "You summarise a collaborative whiteboard. Reply with JSON only: "
    '{"summary": "<two or three sentences>", "discussionPoints": [], "decisions": [], '
    '"openQuestions": [], "actionItems": [], "nextSteps": []}. '
    "Each list holds short plain sentences. Use only what the board says. Leave a list empty when the board gives nothing for it."
)


class LabelResult(BaseModel):
    label: str


class OpenAIProvider:
    def __init__(self, settings: Settings) -> None:
        if not settings.openai_api_key or not settings.openai_chat_model:
            raise ProviderError("OPENAI_API_KEY and OPENAI_CHAT_MODEL must be set when AI_PROVIDER=openai")

        self._client = AsyncOpenAI(api_key=settings.openai_api_key)
        self._chat_model = settings.openai_chat_model
        self._embedding_model = settings.openai_embedding_model

    async def embed(self, texts: list[str]) -> list[list[float]]:
        try:
            response = await self._client.embeddings.create(model=self._embedding_model, input=texts)
        except OpenAIError as error:
            raise ProviderError(str(error)) from error

        return [item.embedding for item in response.data]

    async def label_cluster(self, texts: list[str]) -> str:
        notes = "\n".join(f"- {text}" for text in texts)
        result = await self._complete(LABEL_SYSTEM, notes, LabelResult)

        return result.label.strip()[:60] or "Group"

    async def generate_diagram(self, prompt: str, max_nodes: int) -> DiagramResponse:
        system = DIAGRAM_SYSTEM.replace("{max_nodes}", str(max_nodes))

        return await self._complete(system, prompt, DiagramResponse)

    async def summarize(self, lines: list[str]) -> SummaryResponse:
        board = "\n".join(f"- {line}" for line in lines)

        return await self._complete(SUMMARY_SYSTEM, board, SummaryResponse)

    async def _complete(self, system: str, user: str, schema: type[ModelT]) -> ModelT:
        messages = [
            {"role": "system", "content": system},
            {"role": "user", "content": user},
        ]

        last_error = "The model returned no valid answer"

        for _ in range(MAX_ATTEMPTS):
            try:
                response = await self._client.chat.completions.create(
                    model=self._chat_model,
                    messages=messages,
                    response_format={"type": "json_object"},
                )
            except OpenAIError as error:
                raise ProviderError(str(error)) from error

            content = response.choices[0].message.content or ""

            try:
                return schema.model_validate(json.loads(content))
            except (json.JSONDecodeError, ValidationError) as error:
                last_error = str(error)
                messages = [
                    *messages,
                    {"role": "assistant", "content": content},
                    {"role": "user", "content": f"That JSON was invalid: {last_error}. Reply again with corrected JSON only."},
                ]

        raise ProviderError(last_error)
