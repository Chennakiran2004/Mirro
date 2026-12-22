# Deploying Mirro

One server runs everything with Docker Compose. Caddy terminates HTTPS and fetches the certificate itself.

## What you need

- A Linux server with Docker and the Compose plugin, reachable on ports 80 and 443
- A domain name with an A record pointing at the server

## Steps

1. Copy the repository to the server.
2. Create the environment file:

   ```bash
   cp production.env.example .env.production
   ```

3. Edit `.env.production`: set `DOMAIN`, and replace both secrets with long random values.
4. Build and start:

   ```bash
   docker compose -f docker-compose.prod.yml --env-file .env.production up -d --build
   ```

5. Open `https://<your domain>`. The demo board is at `https://<your domain>/board/demo`.

## Routing

| Path | Goes to |
| --- | --- |
| `/api/*` | REST API on port 4000 |
| `/collab` | Realtime WebSocket server on port 1234 |
| everything else | The built frontend |

## Updating

```bash
git pull
docker compose -f docker-compose.prod.yml --env-file .env.production up -d --build
```

Database migrations run automatically when the backend container starts.

## Backups

The database lives in the `mirro-postgres` volume. Dump it with:

```bash
docker compose -f docker-compose.prod.yml exec postgres pg_dump -U mirro mirro > backup.sql
```
