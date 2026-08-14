# Cricket Vision Backend

Express + TypeScript + Postgres API for the Cricket Vision frontend.

## Setup

1) Create a Postgres database (example):

- DB name: `cricket_vision`
- User/pass: `postgres` / `postgres`

2) Create `.env` from `.env.example` and set `DATABASE_URL`.

3) Install deps:

```bash
cd backend
npm install
```

4) Seed the DB:

```bash
npm run seed
```

5) Run the API:

```bash
npm run dev
```

## Default credentials

- Admin: `admin` / `admin123`
- Scouts: `<scout email>` / `scout123` (e.g. `ramesh@scout.com`)

## Endpoints

- `GET /api/health`
- `POST /api/auth/login`
- `GET /api/players`
- `GET /api/scouts`
- `GET /api/ratings?scoutId=scout-1`
- `GET /api/activity-logs`
