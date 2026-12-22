# Frontend

React, TypeScript, MobX and styled-components app for the Mirro whiteboard.

## Layout

```
src/
  app/        Root providers and router
  features/   One folder per feature: components, routes, services, store, providers
  shared/     Components, theme, API client and types used by every feature
```

A feature is imported only through its `index.ts`.
