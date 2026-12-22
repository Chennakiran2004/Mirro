# Backend

Node.js, Express and Prisma services for Mirro.

## Layout

```
prisma/       Database schema and migrations
src/
  api.ts      REST API entry point
  realtime.ts Realtime server entry point
  app.ts      Express app factory
  config/     Environment loading and validation
  realtime/   Hocuspocus server setup
  modules/    One folder per feature: routes, controller, service, repository
  shared/     Database, cache, middleware, errors, logger and schemas
```

Calls go one way: routes, controller, service, repository.
