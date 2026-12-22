# Mirro

Real-time collaborative whiteboard. Several people edit one board at once, edits made offline merge on reconnect, and every board keeps a version history.

## Features

- Infinite canvas with sticky notes, rectangles, ellipses, text, connectors and frames
- Live sync, cursors and presence through Yjs and Hocuspocus
- Offline editing with automatic merge
- Accounts, four board roles and share links, enforced on REST and on the socket
- Saved board state with snapshots, compaction, named versions and restore
- Comment threads on objects, mentions and notifications
- REST API for board objects that writes into the live board
- AI facilitator: sticky-note clustering, text-to-diagram and board summary, run as background jobs that any editor can undo

## Structure

| Folder | Contents |
| --- | --- |
| `frontend` | React, TypeScript, MobX, styled-components, React-Konva |
| `backend` | Node.js, Express, Hocuspocus, Prisma, PostgreSQL, Redis |
| `ai` | Python, FastAPI, scikit-learn and the OpenAI SDK |

## Run locally

Start PostgreSQL and Redis:

```bash
docker compose up -d
```

Start the backend. One process runs the REST API on port 4000 and the realtime server on port 1234:

```bash
cd backend
cp .env.example .env
npm install
npm run db:generate
npm run db:migrate
npm run dev
```

Start the AI service in a second terminal. It uses a free mock provider until you set an OpenAI key in `ai/.env`:

```bash
cd ai
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --port 8100 --reload
```

Start the frontend in a third terminal:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open http://localhost:5173. Anyone can start a board without an account; sharing it needs a sign-in. The demo board at http://localhost:5173/board/demo can be watched live by anyone and edited after signing in.

## Checks

Run in `backend` and in `frontend`:

```bash
npm run typecheck
npm test
```

With the backend running, from `backend`:

```bash
npm run test:smoke
npm run test:load
```

`test:smoke` checks roles, REST-to-live sync, restore and mentions end to end. `test:load` fills a temporary board to 2,000 objects, then measures load time and sync delay between 10 editors.

## Deployment

See [DEPLOY.md](DEPLOY.md).
