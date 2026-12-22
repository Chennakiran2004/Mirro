import hashlib
import re
from collections import Counter

from app.schemas import DiagramEdge, DiagramNode, DiagramResponse, SummaryResponse

VECTOR_SIZE = 256

STOP_WORDS = {
    "a", "an", "and", "the", "to", "of", "for", "in", "on", "with", "our", "we", "is", "are",
    "be", "it", "this", "that", "add", "make", "create", "new", "more", "improve", "reduce",
}

TOPIC_WORDS = {
    "onboarding": "onboarding", "welcome": "onboarding", "tutorial": "onboarding",
    "signup": "registration", "registration": "registration", "register": "registration",
    "login": "registration", "performance": "performance", "speed": "performance",
    "slow": "performance", "fast": "performance", "latency": "performance",
    "dashboard": "dashboard", "pricing": "pricing", "price": "pricing", "billing": "pricing",
}


def _tokens(text: str) -> list[str]:
    words = re.findall(r"[a-z0-9]+", text.lower())

    return [TOPIC_WORDS.get(word, word) for word in words if word not in STOP_WORDS]


def _bucket(token: str) -> int:
    digest = hashlib.sha256(token.encode()).digest()

    return int.from_bytes(digest[:4], "big") % VECTOR_SIZE


def _title(text: str) -> str:
    return " ".join(word.capitalize() for word in text.split())


class MockProvider:
    async def embed(self, texts: list[str]) -> list[list[float]]:
        vectors: list[list[float]] = []

        for text in texts:
            vector = [0.0] * VECTOR_SIZE

            for token in _tokens(text):
                vector[_bucket(token)] += 1.0

            if not any(vector):
                vector[_bucket(text.lower())] = 1.0

            vectors.append(vector)

        return vectors

    async def label_cluster(self, texts: list[str]) -> str:
        counts = Counter(token for text in texts for token in set(_tokens(text)))
        common = [token for token, _ in counts.most_common(2)]

        return _title(" ".join(common)) if common else "Group"

    async def generate_diagram(self, prompt: str, max_nodes: int) -> DiagramResponse:
        subject_tokens = [token for token in _tokens(prompt) if token not in {"diagram", "system", "architecture"}]
        subject = _title(" ".join(subject_tokens[:2])) or "Core"

        nodes = [
            DiagramNode(key="client", label="Client", shape="ellipse"),
            DiagramNode(key="gateway", label="API gateway"),
            DiagramNode(key="service", label=f"{subject} service"),
            DiagramNode(key="cache", label="Cache", shape="cylinder"),
            DiagramNode(key="database", label="Database", shape="cylinder"),
        ][:max_nodes]

        keys = {node.key for node in nodes}
        pairs = [("client", "gateway"), ("gateway", "service"), ("service", "cache"), ("service", "database")]
        edges = [DiagramEdge(source=a, target=b) for a, b in pairs if a in keys and b in keys]

        return DiagramResponse(nodes=nodes, edges=edges)

    async def summarize(self, lines: list[str]) -> SummaryResponse:
        questions = [line for line in lines if line.strip().endswith("?")]
        statements = [line for line in lines if not line.strip().endswith("?")]

        return SummaryResponse(
            summary=f"The board holds {len(lines)} items. This summary comes from the mock provider.",
            discussion_points=statements[:5],
            decisions=[],
            open_questions=questions[:5],
            action_items=[],
            next_steps=["Set AI_PROVIDER=openai for a real summary."],
        )
