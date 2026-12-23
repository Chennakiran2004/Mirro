# Deploying Mirro

There are two ways to deploy. Both are free.

| | Option A: Render + Neon + Vercel | Option B: one server with Docker |
| --- | --- | --- |
| Setup | Dashboards only, no server to manage | You manage a Linux server |
| Always on | No. Sleeps after 15 idle minutes, wakes in about a minute | Yes |
| Email invites | Gmail through a small Google script, or Resend | Gmail or Resend |

# Option A: Render + Neon + Vercel

The backend and the AI service run as two free Render web services, Redis is a free Render Key Value instance, Postgres is a free Neon database, and the frontend is on Vercel. `render.yaml` in this repository describes the Render side.

## A1. Create the database (Neon)

1. Sign up at neon.com and create a project named `mirro`.
2. Open **Connect**, turn **Connection pooling off**, and copy the connection string. It starts with `postgresql://` and ends with `sslmode=require`.

## A2. Deploy the frontend first (Vercel)

1. Import the GitHub repository at vercel.com. Set **Root Directory** to `frontend`.
2. Deploy once and note the address, for example `https://mirro-kiran.vercel.app`. It will not work until step A4.

## A3. Create the Render services

1. Sign up at render.com with GitHub.
2. Choose **New > Blueprint**, pick this repository, and Render reads `render.yaml`.
3. Render asks for the values it cannot generate:

   | Name | Value |
   | --- | --- |
   | `DATABASE_URL` | The Neon connection string from A1 |
   | `CORS_ORIGIN` | Your Vercel address, no trailing slash |
   | `APP_URL` | The same Vercel address |
   | `AI_SERVICE_URL` | `https://mirro-ai.onrender.com` (if Render gave the AI service a different address, use that) |
   | `MAIL_SCRIPT_URL`, `MAIL_SCRIPT_KEY` | Leave empty for now. Step A5 fills them in |
   | `RESEND_API_KEY` | Leave empty |
   | `OPENAI_API_KEY`, `OPENAI_CHAT_MODEL` | Leave empty to use the free mock AI |

4. Apply. The first build takes several minutes. When it finishes, open `https://mirro-backend.onrender.com/api/health`; it should answer with `"status":"ok"`.

To use real AI later, set `AI_PROVIDER=openai` and the two OpenAI values on the `mirro-ai` service.

## A4. Point the frontend at the backend

In the Vercel project, open **Settings > Environment Variables**, add these two, then redeploy:

```
VITE_API_BASE_URL=https://mirro-backend.onrender.com/api
VITE_REALTIME_BASE_URL=wss://mirro-backend.onrender.com/collab
```

Open your Vercel address. The demo board is at `/board/demo`.

## A5. Turn on email invites (Gmail through a Google script)

Free Render services cannot reach Gmail's mail servers directly, so a small script in your own Google account sends the email for Mirro.

1. Open script.google.com, signed in with the Gmail account that should send the invites, and choose **New project**. Name it `Mirro mail relay`.
2. Delete the sample code, paste everything from `docs/mail-relay.gs` in this repository, and save.
3. Make up a long random key (for example the output of `openssl rand -hex 32`). In the script editor open **Project Settings > Script Properties**, add a property named `MIRRO_KEY` with that key as its value, and save.
4. Choose **Deploy > New deployment**, type **Web app**, **Execute as: Me**, **Who has access: Anyone**. Deploy, and approve the permission to send email when Google asks.
5. Copy the **Web app URL**. It ends in `/exec`.
6. In Render, open the `mirro-backend` service, then **Environment**, and set `MAIL_SCRIPT_URL` to that URL and `MAIL_SCRIPT_KEY` to the key from step 3. Save; Render restarts the service.

Invite someone from the share dialog to test it. If you change the script later, use **Deploy > Manage deployments > Edit > New version** so the URL stays the same.

Anyone who has both the URL and the key can send email as you, so keep the key out of git and out of chats. Google limits how many emails a script can send per day.

## What to expect on the free plan

- After 15 minutes without visitors the backend sleeps, and the next visit waits about a minute. Open the site a few minutes before a demo.
- The AI service sleeps separately, so the first AI request after a quiet period is slow.
- Boards, accounts and uploaded images are in Neon and survive restarts. Pending email invites and access requests are in Redis and are lost if the free Key Value instance restarts.
- Until step A5 is done, the share dialog shows the invite link to send yourself.

## Updating

Push to GitHub. Render and Vercel redeploy by themselves, and database migrations run when the backend starts.

# Option B: one server with Docker

One server runs everything with Docker Compose: the frontend, the backend, the AI service, Postgres, Redis and uploaded images. Caddy terminates HTTPS and fetches the certificate itself.

These steps use an Oracle Cloud "Always Free" virtual machine and a free DuckDNS name. Any Linux server with a domain works the same way from step 4 onwards.

## Routing

| Path | Goes to |
| --- | --- |
| `/api/*` | REST API on port 4000 |
| `/collab` | Realtime WebSocket server on port 1234 |
| everything else | The built frontend |

## 1. Create the server

1. Sign up at oracle.com/cloud/free and choose a home region close to you. The region cannot be changed later.
2. Open **Compute > Instances > Create instance**.
3. Image: **Ubuntu 24.04**. Shape: **Ampere > VM.Standard.A1.Flex** with 2 OCPUs and 12 GB memory, which is the Always Free allowance. If the console says "Out of capacity", try another availability domain or try again later.
4. Under **Add SSH keys**, download the private key and keep it safe.
5. Create the instance and note its **public IP address**.

## 2. Open ports 80 and 443

Oracle blocks these in two places, and both must be opened.

In the console: open the instance, then **Subnet > Security List > Add Ingress Rules**. Add two rules with source `0.0.0.0/0`, protocol TCP, destination ports `80` and `443`.

On the server:

```bash
ssh -i path/to/private.key ubuntu@YOUR_SERVER_IP
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 80 -j ACCEPT
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 443 -j ACCEPT
sudo netfilter-persistent save
```

## 3. Get a free domain name

HTTPS needs a name, not a bare IP address.

1. Sign in at duckdns.org.
2. Create a subdomain, for example `mirro-kiran`, and set its IP to your server's public IP.
3. Your address is now `mirro-kiran.duckdns.org`.

## 4. Install Docker on the server

```bash
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker ubuntu
exit
```

Connect again with `ssh` so the group change takes effect.

## 5. Get the code and configure it

```bash
git clone https://github.com/YOUR_USER/YOUR_REPO.git mirro
cd mirro
cp production.env.example .env.production
nano .env.production
```

Set these values:

| Name | Value |
| --- | --- |
| `DOMAIN` | Your DuckDNS name, without `https://` |
| `POSTGRES_PASSWORD`, `JWT_SECRET`, `AI_INTERNAL_KEY` | Three different long random strings. Generate each with `openssl rand -hex 32` |
| `AI_PROVIDER` | `mock` for free sample answers, or `openai` with `OPENAI_API_KEY` and `OPENAI_CHAT_MODEL` set |
| `GMAIL_USER`, `GMAIL_APP_PASSWORD` | Optional. Turns on email invites |
| `EXTRA_ORIGINS`, `APP_URL` | Leave empty unless the frontend is also hosted elsewhere (see below) |

`.env.production` is ignored by git. Never commit it.

## 6. Start everything

```bash
docker compose -f docker-compose.prod.yml --env-file .env.production up -d --build
```

The first build takes several minutes. Then open `https://<your domain>`. The demo board is at `https://<your domain>/board/demo`.

Check that all six containers are running:

```bash
docker compose -f docker-compose.prod.yml ps
```

Read the logs if something is wrong:

```bash
docker compose -f docker-compose.prod.yml logs -f backend
docker compose -f docker-compose.prod.yml logs -f caddy
```

## Hosting the frontend on Vercel as well

The server already serves the frontend, so this is optional. To use a Vercel address too:

1. In `.env.production`, set `EXTRA_ORIGINS=,https://your-app.vercel.app` (note the leading comma) and `APP_URL=https://your-app.vercel.app`, then run the start command again.
2. In the Vercel project settings, add these environment variables and redeploy:

   ```
   VITE_API_BASE_URL=https://<your domain>/api
   VITE_REALTIME_BASE_URL=wss://<your domain>/collab
   ```

## Updating

```bash
cd mirro
git pull
docker compose -f docker-compose.prod.yml --env-file .env.production up -d --build
```

Database migrations run automatically when the backend container starts.

## Backups

Boards and accounts live in the `mirro-postgres` volume and uploaded images in `mirro-uploads`. Dump the database with:

```bash
docker compose -f docker-compose.prod.yml exec postgres pg_dump -U mirro mirro > backup.sql
```

## Keeping a free Oracle server

Oracle may reclaim Always Free instances that stay idle for seven days. Visiting the site regularly is usually enough; if Oracle emails a warning, act on it.
