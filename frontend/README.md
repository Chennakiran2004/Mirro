# Frontend

React, TypeScript, MobX and styled-components app for the Mirro whiteboard.

## Layout

```
src/
  app/        Root providers and router
  features/   One folder per feature: components, routes, services, store, providers
  shared/     Components, theme, API client and types used by every feature
```

| Feature | Covers |
| --- | --- |
| `home` | Landing page and system status |
| `auth` | Sign in, registration, the signed-in user |
| `boards` | Board list, creation, sharing |
| `canvas` | The board itself: stage, objects, tools, session, presence |
| `history` | Version list, save and restore |
| `comments` | Threads, replies, mentions |
| `notifications` | The notification bell |
| `ai` | The AI facilitator panel, job progress and summary |

A feature is imported only through its `index.ts`.
