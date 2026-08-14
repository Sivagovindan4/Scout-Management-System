import { Router, type Request, type Response, type NextFunction } from 'express';
import { pool } from '../db/pool.js';
import type { ActivityLog } from '../types.js';
import { requireAuth } from '../middleware/auth.js';

export const activityRouter = Router();

activityRouter.use(requireAuth);

type ActivityRow = {
  id: string;
  scout_id: string;
  scout_name: string;
  action_type: ActivityLog['actionType'];
  player_id: string | null;
  player_name: string | null;
  details: string;
  timestamp: string | Date;
};

activityRouter.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await pool.query(
      `SELECT id, scout_id, scout_name, action_type, player_id, player_name, details, timestamp
         FROM activity_logs
         ORDER BY timestamp DESC`
    );

    const rows = result.rows as ActivityRow[];

    const logs: ActivityLog[] = rows.map((r) => ({
      id: r.id,
      scoutId: r.scout_id,
      scoutName: r.scout_name,
      actionType: r.action_type,
      playerId: r.player_id ?? undefined,
      playerName: r.player_name ?? undefined,
      details: r.details,
      timestamp: new Date(r.timestamp).toISOString()
    }));

    res.json(logs);
  } catch (err) {
    next(err);
  }
});
