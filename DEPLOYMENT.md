# Deployment

This is a single Node service: Vite builds the frontend into `backend/public`, and Express serves it alongside `/api/*`.

## Deploy with Neon and Render

1. In Neon, create a new project for this app in Singapore. Copy its **pooled connection string** from the Connect dialog. Keep this project empty; the first-deploy seed resets and populates its tables.
2. Push this repository to GitHub.
3. In Render, choose **New > Blueprint** and connect the GitHub repository. Render reads the root `render.yaml` and creates the web service.
4. When prompted, provide `DATABASE_URL` (the Neon pooled connection string), `JWT_SECRET` (a long random value, at least 16 characters), and a private `ADMIN_PASSWORD` for the seeded admin account.
5. Deploy the Blueprint. The app safely adds demo data when it finds an empty players table; it does not drop existing tables.
6. Open the service URL. The admin username is `admin`; use the password you provided. The app syncs the admin password from `ADMIN_PASSWORD` at startup, so changing that Render environment variable and redeploying resets the admin login. Seeded scout accounts use their email and `scout123`.

The full manual seed command drops and recreates tables. Render uses the separate safe bootstrap command, which skips seeding when players already exist.

Neon's Free plan currently has no expiration date, but it has usage limits: 100 CU-hours and 5 GB of outbound transfer per project per month, plus 1 GB of database storage. Compute pauses after five minutes idle and resumes on the next request. Render's Free web service also spins down when idle, so the first request after inactivity can take longer.

## Local Docker

```bash
docker compose up --build -d db app
```

Open `http://localhost:4000`. The local seed account is `admin` / `admin123` unless `ADMIN_PASSWORD` is set before seeding.
