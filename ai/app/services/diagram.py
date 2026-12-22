from app.providers.base import AiProvider
from app.schemas import DiagramResponse


async def build_diagram(prompt: str, provider: AiProvider, max_nodes: int) -> DiagramResponse:
    draft = await provider.generate_diagram(prompt, max_nodes)

    nodes = []
    seen_keys: set[str] = set()

    for node in draft.nodes:
        if node.key not in seen_keys and len(nodes) < max_nodes:
            seen_keys.add(node.key)
            nodes.append(node)

    edges = []
    seen_edges: set[tuple[str, str]] = set()

    for edge in draft.edges:
        pair = (edge.source, edge.target)
        is_valid = edge.source in seen_keys and edge.target in seen_keys and edge.source != edge.target

        if is_valid and pair not in seen_edges:
            seen_edges.add(pair)
            edges.append(edge)

    return DiagramResponse(nodes=nodes, edges=edges)
