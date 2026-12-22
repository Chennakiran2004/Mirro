# AI service

Python and FastAPI service behind Mirro's AI facilitator. Only the backend worker calls it.

## Endpoints

| Endpoint | Input | Output |
| --- | --- | --- |
| `POST /ai/cluster` | Sticky notes with IDs and text | Groups of note IDs, each with a label |
| `POST /ai/diagram` | A text description | Nodes and connections |
| `POST /ai/summarize` | Board items with their text | Summary, discussion points, decisions, open questions, action items, next steps |
| `GET /health` | | Status and the active provider |

Every `/ai` request must send `x-internal-key`, matching `AI_INTERNAL_KEY`.

## Providers

| `AI_PROVIDER` | Behaviour |
| --- | --- |
| `mock` | Deterministic results with no network calls. Free, and the default. |
| `openai` | Embeddings and chat completions from OpenAI. Needs `OPENAI_API_KEY` and `OPENAI_CHAT_MODEL`. |

Clustering embeds each note, groups the embeddings with agglomerative clustering, then asks the provider for a label per group. A model reply that fails validation is sent back once for correction.

## Layout

```
app/
  main.py        FastAPI app
  config.py      Settings from the environment
  schemas.py     Request and response models
  security.py    Internal key check
  routers/       HTTP endpoints
  services/      Clustering, diagram and summary logic
  providers/     Mock and OpenAI implementations of one interface
tests/
```

## Run locally

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --port 8100 --reload
```

## Tests

```bash
python -m pytest
```
