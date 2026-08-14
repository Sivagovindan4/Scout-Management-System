import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from './env.js';
import { authRouter } from './routes/auth.js';
import { playersRouter } from './routes/players.js';
import { scoutsRouter } from './routes/scouts.js';
import { ratingsRouter } from './routes/ratings.js';
import { activityRouter } from './routes/activity.js';

export function createApp() {
  const app = express();

  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  const staticDir = path.resolve(__dirname, '../public');

  app.use(express.json({ limit: '1mb' }));
  app.use(
    cors({
      origin: env.CORS_ORIGIN,
      credentials: true
    })
  );

  app.get('/api/health', (_req: express.Request, res: express.Response) => res.json({ ok: true }));

  app.use('/api/auth', authRouter);
  app.use('/api/players', playersRouter);
  app.use('/api/scouts', scoutsRouter);
  app.use('/api/ratings', ratingsRouter);
  app.use('/api/activity-logs', activityRouter);

  // Serve the frontend (single deployable app)
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(staticDir));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/')) return res.status(404).json({ message: 'Not found' });
      return res.sendFile(path.join(staticDir, 'index.html'));
    });
  }

  app.use(
    (err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
      console.error(err);
      const friendlyMessage = getFriendlyDatabaseMessage(err);
      const status = friendlyMessage ? 503 : 500;
      res.status(status).json({ message: friendlyMessage ?? 'Internal server error' });
    }
  );

  return app;
}

type ErrorWithCode = Error & { code?: string };

function isErrorWithCode(err: unknown): err is ErrorWithCode {
  return typeof err === 'object' && err !== null && typeof (err as ErrorWithCode).code === 'string';
}

function getFriendlyDatabaseMessage(err: unknown): string | undefined {
  if (!isErrorWithCode(err)) return undefined;

  switch (err.code) {
    case 'ECONNREFUSED':
    case 'ETIMEDOUT':
      return 'Unable to reach the database – make sure Postgres is running and DATABASE_URL is correct.';
    case '3D000':
    case '42P01':
      return 'Database schema is missing. Run `npm run seed` before trying to log in again.';
    default:
      return undefined;
  }
}
