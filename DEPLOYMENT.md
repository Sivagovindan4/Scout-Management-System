# Deployment

This repo is a single-service deploy in production:
- `vite build` outputs to `backend/public`
- Express serves the SPA + `/api/*`

## Required environment variables

- `DATABASE_URL` (Postgres connection string)
- `JWT_SECRET` (16+ chars)

Optional:
- `PORT` (defaults to `4000`)
- `CORS_ORIGIN` (defaults to `http://localhost:8080`; not needed for same-origin production)

## Render (recommended)

Notes:
- Render “free” plans can change over time; if the free tier isn’t available, use the lowest paid plan.

### 1) Create the services

Use the blueprint:
- Commit this repo to GitHub
- In Render: **New** → **Blueprint** → select your repo

That uses `render.yaml` to create:
- a Postgres database
- a Node web service

### 2) Set `JWT_SECRET`

In the Render web service → Environment:
- set `JWT_SECRET` to a long random string

### 3) Seed the DB (one time)

WARNING: seeding DROPS and recreates tables.

In the Render web service shell, run:

```bash
npm --prefix backend run seed:prod
```

If the seed takes too long (it fetches public Wikipedia data), you can:
- run it locally against the Render DB by temporarily setting `DATABASE_URL` to the Render connection string and running `npm --prefix backend run seed`

### 4) Use the app

- Open the Render URL.
- Admin login: `admin` / `admin123`
- Scout login: one of the seeded scout emails / `scout123`
