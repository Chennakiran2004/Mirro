# Backend

Node.js, Express, Hocuspocus and Prisma services for Mirro.

## Layout

```
prisma/        Database schema and migrations
scripts/       Smoke test and load test
src/
  server.ts    Entry point: starts the REST API and the realtime server
  app.ts       Express app factory
  config/      Environment loading and validation
  modules/     One folder per feature: routes, controller, service, repository
  realtime/    Hocuspocus server, persistence and the board writer
  shared/      Auth, database, cache, middleware, errors, logger and schemas
```

Calls go one way: routes, controller, service, repository.

Only `realtime/boardWriter.ts` changes a board document on the server. REST object endpoints and version restore both go through it.

## API

| Area | Endpoints |
| --- | --- |
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/me`, `PATCH /api/me` |
| Boards | `GET /api/boards`, `POST /api/boards`, `GET /api/boards/:boardId/access`, `PATCH /api/boards/:boardId`, `DELETE /api/boards/:boardId` |
| Members | `GET`, `POST /api/boards/:boardId/members`, `PATCH`, `DELETE /api/boards/:boardId/members/:userId` |
| Share links | `GET`, `POST /api/boards/:boardId/share-links`, `DELETE /api/boards/:boardId/share-links/:linkId` |
| Objects | `GET`, `POST /api/boards/:boardId/objects`, `PATCH`, `DELETE /api/boards/:boardId/objects/:objectId` |
| Versions | `GET`, `POST /api/boards/:boardId/versions`, `POST /api/boards/:boardId/versions/:versionId/restore` |
| Comments | `GET`, `POST /api/boards/:boardId/threads`, `POST /api/threads/:threadId/comments`, `PATCH /api/threads/:threadId` |
| AI | `POST /api/boards/:boardId/ai/cluster`, `/ai/diagram`, `/ai/summarize`, `GET /api/boards/:boardId/ai/jobs`, `GET /api/ai/jobs/:jobId`, `POST /api/ai/jobs/:jobId/undo` |
| Notifications | `GET /api/notifications`, `POST /api/notifications/:notificationId/read`, `POST /api/notifications/read-all` |

Send `Authorization: Bearer <token>` for an account, or `x-share-token: <token>` for a share link.
