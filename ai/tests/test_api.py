from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)

HEADERS = {"x-internal-key": "dev-internal-key"}

NOTES = [
    {"id": "1", "text": "Improve onboarding"},
    {"id": "2", "text": "Simplify registration"},
    {"id": "3", "text": "Add a welcome tutorial"},
    {"id": "4", "text": "Reduce signup steps"},
    {"id": "5", "text": "Improve dashboard performance"},
]


def test_health_reports_provider():
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok", "provider": "mock"}


def test_requests_without_the_internal_key_are_refused():
    response = client.post("/ai/cluster", json={"notes": NOTES})

    assert response.status_code == 401


def test_cluster_assigns_every_note_exactly_once():
    response = client.post("/ai/cluster", json={"notes": NOTES}, headers=HEADERS)

    assert response.status_code == 200

    clusters = response.json()["clusters"]
    assigned = sorted(note_id for cluster in clusters for note_id in cluster["noteIds"])

    assert assigned == ["1", "2", "3", "4", "5"]
    assert 1 < len(clusters) <= 3
    assert all(cluster["label"] for cluster in clusters)


def test_cluster_groups_related_notes_together():
    response = client.post("/ai/cluster", json={"notes": NOTES}, headers=HEADERS)
    clusters = response.json()["clusters"]
    group_of = {note_id: index for index, cluster in enumerate(clusters) for note_id in cluster["noteIds"]}

    assert group_of["1"] == group_of["3"]
    assert group_of["2"] == group_of["4"]


def test_diagram_edges_only_reference_existing_nodes():
    response = client.post("/ai/diagram", json={"prompt": "System architecture for a URL shortener"}, headers=HEADERS)

    assert response.status_code == 200

    body = response.json()
    keys = {node["key"] for node in body["nodes"]}

    assert len(body["nodes"]) >= 3
    assert all(edge["source"] in keys and edge["target"] in keys for edge in body["edges"])


def test_summary_returns_all_six_sections():
    items = [
        {"type": "sticky", "text": "Ship the beta in March"},
        {"type": "sticky", "text": "Who owns billing?"},
    ]
    response = client.post("/ai/summarize", json={"items": items}, headers=HEADERS)

    assert response.status_code == 200
    assert set(response.json()) == {
        "summary",
        "discussionPoints",
        "decisions",
        "openQuestions",
        "actionItems",
        "nextSteps",
    }
    assert response.json()["openQuestions"] == ["[sticky] Who owns billing?"]


def test_invalid_input_is_rejected():
    response = client.post("/ai/cluster", json={"notes": [NOTES[0]]}, headers=HEADERS)

    assert response.status_code == 422
