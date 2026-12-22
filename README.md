# Mirro

Real-time collaborative whiteboard with an AI facilitator.

## Structure

| Folder | Contents |
| --- | --- |
| `frontend` | React, TypeScript, MobX, styled-components |
| `backend` | Node.js, Express, Prisma, PostgreSQL, Redis |
| `ai` | Python and FastAPI service, added after the frontend and backend |

## Run locally

Start PostgreSQL and Redis:

```bash
docker compose up -d
```

Start the backend. `npm run dev` runs the REST API on port 4000 and the realtime server on port 1234:

```bash
cd backend
cp .env.example .env
npm install
npm run db:generate
npm run db:migrate -- --name init
npm run dev
```

Start the frontend in a second terminal:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open http://localhost:5173. The home page shows the API, PostgreSQL and Redis status.

Open http://localhost:5173/board/demo in two tabs to see edits sync between them.

## Checks

Run in `backend` and in `frontend`:

```bash
npm run typecheck
npm test
```
