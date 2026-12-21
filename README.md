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

### Render with Neon

1. Create a new Neon project in Singapore and copy its pooled connection string. Use an empty project because the first-deploy seed recreates the tables.
2. In Render, choose **New > Blueprint** and connect this GitHub repository on `main`.
3. Provide `DATABASE_URL` (the Neon connection string), a random `JWT_SECRET` of at least 16 characters, and your chosen `ADMIN_PASSWORD`.
4. Deploy the Blueprint. Its first-deploy hook seeds the database.
5. Open the Render URL and sign in with username `admin` and your chosen admin password.

The seed drops and recreates the tables, so do not run it against a database containing data you need to keep. Neon's Free plan currently has no expiration date, but includes 100 CU-hours, 1 GB of Postgres storage, and 5 GB of outbound transfer per project each month. See [DEPLOYMENT.md](DEPLOYMENT.md) for details.
### Railway

- Use the same env vars and commands as Render.
- Seed once with `npm --prefix backend run seed:prod`.

### Fly.io (Dockerfile)

- This repo includes a `Dockerfile` that builds the SPA into `backend/public` and runs the backend.
- Youâ€™ll still need a managed Postgres and to set `DATABASE_URL` + `JWT_SECRET`.

## Notes

- `npm run lint` currently emits dev-only Fast Refresh warnings from some shadcn UI files; there are no lint errors.
- `npm install` reports npm audit vulnerabilities in dependencies. You can run `npm audit` and decide whether to apply `npm audit fix` (it may upgrade transitive deps).

