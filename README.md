# Cricket Vision (Full-Stack)

Full-stack app:
- Frontend: React + Vite + TypeScript + shadcn-ui
- Backend: Node.js + Express + TypeScript
- DB: PostgreSQL

The backend serves the built frontend from `backend/public` in production, so you can deploy it as a single Node service.

## Accounts (seeded)

After running the seed:
- Admin
	- Username: `admin`
	- Password: `admin123`
- Scouts
	- Username: the scout email (example: `venkat@scout.com`)
	- Password: `scout123`

Seeded scout emails:
- `ramesh@scout.com`
- `venkat@scout.com`
- `amit@scout.com`
- `sanjay@scout.com`
- `lalchand@scout.com`

## Local setup (recommended)

### 1) Start Postgres (Docker)

```bash
docker compose up -d db
```

### 2) Configure backend env

Create `backend/.env` (copy from `backend/.env.example`) and set:
- `DATABASE_URL=postgres://postgres:postgres@localhost:5432/cricket_vision`
- `JWT_SECRET=...` (must be 16+ chars)

### 3) Install dependencies

```bash
npm install
npm --prefix backend install
```

### 4) Seed the database (WARNING: drops/recreates tables)

```bash
npm --prefix backend run seed
```

### 5) Run in dev mode (two servers)

Option A (one command):

```bash
npm run dev:full
```

Option B (two terminals):

```bash
# terminal 1
npm --prefix backend run dev

# terminal 2
npm run dev
```

Frontend: `http://localhost:8080` (proxies `/api` to `http://localhost:4000`).

## Production run (single service)

Build both frontend + backend:

```bash
npm run build:full
```

Start backend in production mode (serves SPA + `/api/*`):

```bash
npm run start:prod
```

Open: `http://localhost:4000`

## Docker (single command demo)

Build + start DB + app:

```bash
docker compose up --build -d db app
```

Seed (optional one-off job, WARNING: drops/recreates tables):

```bash
docker compose run --rm seed
```

App: `http://localhost:4000`

## Deploy online (Render / Railway / Fly.io)

I can’t push a live deployment without your hosting choice + credentials, but the repo is ready for these patterns:

### Render (Web Service + Render Postgres)

1) Create a Postgres instance and copy its connection string into `DATABASE_URL`.
2) Create a Web Service from this repo.
3) Set environment variables:
	 - `DATABASE_URL`
	 - `JWT_SECRET` (16+ chars)
	 - `CORS_ORIGIN` (set to your Render URL, e.g. `https://your-app.onrender.com`)
	 - `PORT` (Render sets this automatically; keep it)
4) Build command:

```bash
npm install && npm --prefix backend install && npm run build:full
```

5) Start command:

```bash
npm --prefix backend run start:prod
```

6) Run seed once (Render Shell or a one-off job):

```bash
npm --prefix backend run seed:prod
```

### Railway

- Use the same env vars and commands as Render.
- Seed once with `npm --prefix backend run seed:prod`.

### Fly.io (Dockerfile)

- This repo includes a `Dockerfile` that builds the SPA into `backend/public` and runs the backend.
- You’ll still need a managed Postgres and to set `DATABASE_URL` + `JWT_SECRET`.

## Notes

- `npm run lint` currently emits dev-only Fast Refresh warnings from some shadcn UI files; there are no lint errors.
- `npm install` reports npm audit vulnerabilities in dependencies. You can run `npm audit` and decide whether to apply `npm audit fix` (it may upgrade transitive deps).
