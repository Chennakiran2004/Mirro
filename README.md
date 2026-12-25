# Mirro

A real-time collaborative whiteboard with an AI facilitator. Several people edit one board at once, edits made offline merge on reconnect, and the AI groups sticky notes, draws diagrams from a sentence and summarises the board.

![Animated overview of Mirro](docs/mirro-demo.gif)

A longer walkthrough of the real app is in [`frontend/public/videos/mirro-demo.mp4`](frontend/public/videos/mirro-demo.mp4).

| Landing page | Board |
| --- | --- |
| ![Landing page](docs/landing.jpg) | ![A board built from the retrospective template](docs/board.jpg) |

## Features

**Canvas**
- Infinite canvas with pan and zoom, sticky notes, text, connectors, frames and a library of 12 diagram shapes (diamond, cylinder, hexagon, document and more)
- Multi-select, resize, duplicate, copy and paste, undo and redo
- A styling bar for fill colour, border colour, text size and alignment
- Connectors drawn by dragging from one element to another (or click, then click), straight, elbow or curved, with arrowhead choices and labels
- A searchable library of open-source icons (Lucide)
- Images by upload, drag and drop or paste, plus a freehand pen with highlighter and eraser
- Sticky notes with bold, italic, strikethrough, bullet lists and checklists
- A wireframe kit of twelve pieces, from buttons and inputs to browser and phone frames
- Mind maps built from the keyboard: branches on any side of the main idea, four layouts (right, both sides, top down, left), curved, elbow or straight lines, and collapsible branches
- Voting rounds and a shared countdown timer for workshops
- Sharing by invite: the owner approves each editor, others can request access, and a link can allow view-only access
- Template gallery: 14 ready-made layouts in five categories with search, start a board from a template, add one to free space on an existing board, and save your own
- Works on phones and tablets: one finger draws or drags, two fingers pinch to zoom, tools sit in a bar at the bottom
- Keyboard shortcut list (press ?) and find on board (Ctrl+F)
- Notes show bold, bullets and checkboxes while you type; text colour in the style bar
- Crop images without losing the original; export the board as PNG or PDF
- Email invites through Resend for people who do not have an account yet
- Board templates for a retrospective, a brainstorm and a kanban board
- Export the whole board as a PNG image

**Collaboration**
- Live sync, cursors and presence, built on a CRDT so simultaneous edits never overwrite each other
- Offline editing that merges automatically on reconnect
- Comment threads on objects, mentions and notifications
- Version history with named versions and one-click restore

**AI facilitator**
- Cluster sticky notes into labelled themes
- Turn a sentence into a diagram on the board, using the right shape for each step (diamonds for decisions, cylinders for databases)
- Summarise the board into decisions, open questions and action items
- Each AI change is one shared step that any editor can undo, and results are placed in free space instead of on top of existing content

**Access**
- Start a board with no account; sign in to keep and share it
- Four roles (owner, editor, commenter, viewer), enforced on the REST API and on the WebSocket
- Share links with a role chosen by the owner; anyone with a link can view, editing through a link needs an account
- A public demo board that anyone can watch live

## Architecture

```mermaid
flowchart LR
  Browser["Browser<br/>React, MobX, Konva, Yjs"]

  subgraph Backend["Backend (one Node.js process)"]
    API["REST API<br/>Express"]
    Realtime["Realtime server<br/>Hocuspocus over WebSocket"]
    Worker["AI job worker<br/>BullMQ"]
  end

  AI["AI service<br/>Python, FastAPI"]
  Postgres[("PostgreSQL")]
  Redis[("Redis")]
  OpenAI["OpenAI API"]

  Browser -- "HTTPS" --> API
  Browser -- "WebSocket, Yjs updates" --> Realtime
  API --> Postgres
  Realtime -- "updates, snapshots, versions" --> Postgres
  API -- "enqueue job" --> Redis
  Redis --> Worker
  Worker -- "HTTP" --> AI
  AI --> OpenAI
  Worker -- "apply result to the live board" --> Realtime
```

How the pieces fit:

- **The Yjs document is the single source of truth for the canvas.** Each object is its own shared map, so two people changing different fields of the same object both keep their change. MobX holds only local UI state such as selection and zoom.
- **One server-side writer.** REST calls, version restore and AI results all write through the same module into the live document, so every connected client sees them like any other edit.
- **Persistence is an append-only update log** with periodic snapshots and compaction. A board survives a server restart and loads from the latest snapshot plus the updates after it.
- **AI runs as background jobs.** The API returns immediately, a worker calls the Python service, validates the result, and applies it in one transaction tagged with the job ID so it can be undone as a unit.
- **The AI service has two providers behind one interface:** a free deterministic mock for development and tests, and OpenAI. Clustering embeds the notes, groups them with agglomerative clustering, then asks the model for a label per group.

## Tech stack

| Folder | Contents |
| --- | --- |
| `frontend` | React, TypeScript, MobX, styled-components, React-Konva, Yjs |
| `backend` | Node.js, Express, Hocuspocus, Prisma, PostgreSQL, Redis, BullMQ |
| `ai` | Python, FastAPI, scikit-learn, the OpenAI SDK |

The frontend is organised by feature (`auth`, `boards`, `canvas`, `comments`, `history`, `ai`, `home`, `notifications`), each with its own components, routes, services, store and providers. The backend is organised by module, each layered as routes, controller, service and repository.

## Measured performance

Measured with `npm run test:load` on a 2-core development machine, all services local:

| Scenario | Result |
| --- | --- |
| Load a board with 2,000 objects over WebSocket | 75 ms median, 82 ms worst of 5 |
| Edit delivered to the other editors, 10 editors on one board | 4.6 ms median, 9.6 ms at the 95th percentile |

These are local numbers with no network latency; expect higher figures once deployed.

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

Email invites are optional. To turn them on, set `GMAIL_USER` and `GMAIL_APP_PASSWORD` (a Google app password, not your normal password) in `backend/.env`, or set `RESEND_API_KEY` if you have a verified domain at resend.com. On hosts that block mail ports, use the Google script in `docs/mail-relay.gs` with `MAIL_SCRIPT_URL` and `MAIL_SCRIPT_KEY`; `DEPLOY.md` has the steps. Without a key, the share dialog shows a link to send yourself.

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

Run in `ai`:

```bash
python -m pytest
```

With the backend running, from `backend`:

```bash
npm run test:smoke
npm run test:load
```

`test:smoke` checks roles, REST-to-live sync, restore and mentions end to end. `test:load` fills a temporary board to 2,000 objects, then measures load time and sync delay between 10 editors.

## Deployment

See [DEPLOY.md](DEPLOY.md).
# mirro
