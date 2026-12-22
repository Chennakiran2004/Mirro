import math

import numpy as np
from sklearn.cluster import AgglomerativeClustering

from app.providers.base import AiProvider
from app.schemas import Cluster, Note


def _group_indices(vectors: list[list[float]], distance_threshold: float) -> list[list[int]]:
    matrix = np.asarray(vectors, dtype=float)
    norms = np.linalg.norm(matrix, axis=1, keepdims=True)
    normalized = matrix / np.where(norms == 0, 1.0, norms)
    count = len(vectors)

    if count < 3:
        return [list(range(count))]

    model = AgglomerativeClustering(
        n_clusters=None,
        distance_threshold=distance_threshold,
        metric="cosine",
        linkage="average",
    )
    labels = model.fit_predict(normalized)
    max_groups = max(1, math.ceil(count / 2))

    if len(set(labels)) > max_groups:
        capped = AgglomerativeClustering(n_clusters=max_groups, metric="cosine", linkage="average")
        labels = capped.fit_predict(normalized)

    groups: dict[int, list[int]] = {}

    for index, label in enumerate(labels):
        groups.setdefault(int(label), []).append(index)

    return sorted(groups.values(), key=lambda group: group[0])


async def cluster_notes(notes: list[Note], provider: AiProvider, distance_threshold: float) -> list[Cluster]:
    vectors = await provider.embed([note.text for note in notes])
    groups = _group_indices(vectors, distance_threshold)
    clusters: list[Cluster] = []

    for group in groups:
        members = [notes[index] for index in group]
        label = await provider.label_cluster([note.text for note in members])

        clusters.append(Cluster(label=label, note_ids=[note.id for note in members]))

    return clusters
