# Deployment

This is a single Node service: Vite builds the frontend into `backend/public`, and Express serves it alongside `/api/*`.

## Deploy with Render

1. Push this repository to GitHub.
2. In Render, choose **New > Blueprint** and connect the GitHub repository. Render reads the root `render.yaml` and creates a web service plus a PostgreSQL database.
3. When prompted, provide `JWT_SECRET` (a long random value, at least 16 characters) and a private `ADMIN_PASSWORD` for the seeded admin account.
4. Deploy the Blueprint. Its initial deploy hook seeds the new database once.
5. Open the service URL. The admin username is `admin`; use the password you provided. Seeded scout accounts use their email and `scout123`.

The seed command drops and recreates tables. The Blueprint runs it only after the first deploy; do not run it manually against a database with data you need to keep.

Render Free web services spin down while idle, and Free Postgres databases expire 30 days after creation. Upgrade the database before expiry if you need to retain deployed data.

## Local Docker

```bash
docker compose up --build -d db app
```

Open `http://localhost:4000`. The local seed account is `admin` / `admin123` unless `ADMIN_PASSWORD` is set before seeding.
