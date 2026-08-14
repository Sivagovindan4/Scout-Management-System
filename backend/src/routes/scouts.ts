import { Router, type Request, type Response, type NextFunction } from 'express';
import { z } from 'zod';
import { randomUUID } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { pool } from '../db/pool.js';
import type { Scout } from '../types.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

export const scoutsRouter = Router();

scoutsRouter.use(requireAuth);

type ScoutRow = {
  id: string;
  scout_id: string;
  name: string;
  email: string;
  franchise: string;
  region: string;
  total_players_added: number;
  total_ratings_submitted: number;
  accuracy_score: number;
  is_active: boolean;
  joined_at: string | Date;
  last_active: string | Date;
};

scoutsRouter.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await pool.query(
      `SELECT id, scout_id, name, email, franchise, region,
              total_players_added, total_ratings_submitted, accuracy_score,
              is_active, joined_at, last_active
         FROM scouts
         ORDER BY name ASC`
    );

    const rows = result.rows as ScoutRow[];

    const scouts: Scout[] = rows.map((r) => ({
      id: r.id,
      scoutId: r.scout_id,
      name: r.name,
      email: r.email,
      franchise: r.franchise,
      region: r.region,
      totalPlayersAdded: r.total_players_added,
      totalRatingsSubmitted: r.total_ratings_submitted,
      accuracyScore: r.accuracy_score,
      isActive: r.is_active,
      joinedAt: new Date(r.joined_at).toISOString(),
      lastActive: new Date(r.last_active).toISOString()
    }));

    res.json(scouts);
  } catch (err) {
    next(err);
  }
});

const CreateScoutSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  isActive: z.boolean().optional().default(true)
});

scoutsRouter.post('/', requireRole('admin'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = CreateScoutSchema.parse(req.body);

    const id = randomUUID();
    const scoutId = `SCT-${id.slice(0, 8).toUpperCase()}`;

    // Franchise/region are kept in the DB schema for now, but the UI no longer displays them.
    const franchise = 'Franchise';
    const region = 'Region';

    const joinedAt = new Date();
    const lastActive = joinedAt;

    await pool.query(
      `INSERT INTO scouts (id, scout_id, name, email, franchise, region, total_players_added, total_ratings_submitted, accuracy_score, is_active, joined_at, last_active)
       VALUES ($1,$2,$3,$4,$5,$6,0,0,0,$7,$8,$9)`,
      [id, scoutId, body.name, body.email, franchise, region, body.isActive, joinedAt, lastActive]
    );

    // Create a login for the scout (default password).
    const hash = await bcrypt.hash('scout123', 10);
    await pool.query(
      `INSERT INTO users (id, username, password_hash, role, scout_id)
       VALUES ($1,$2,$3,'scout',$4)`,
      [`user-${id}`, body.email, hash, id]
    );

    await pool.query(
      `INSERT INTO activity_logs (id, scout_id, scout_name, action_type, player_id, player_name, details, timestamp)
       VALUES ($1,$2,$3,'SCOUT_ADDED',NULL,NULL,$4,NOW())`,
      [randomUUID(), 'admin', req.user?.username ?? 'Admin', `Added scout ${body.name} (${body.email})`]
    );

    const created: Scout = {
      id,
      scoutId,
      name: body.name,
      email: body.email,
      franchise,
      region,
      totalPlayersAdded: 0,
      totalRatingsSubmitted: 0,
      accuracyScore: 0,
      isActive: body.isActive,
      joinedAt: joinedAt.toISOString(),
      lastActive: lastActive.toISOString()
    };

    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

scoutsRouter.delete('/:id', requireRole('admin'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = z.object({ id: z.string().min(1) }).parse(req.params);

    const existing = await pool.query('SELECT id, name, email FROM scouts WHERE id = $1', [id]);
    const scout = existing.rows[0] as { id: string; name: string; email: string } | undefined;
    if (!scout) return res.status(404).json({ message: 'Scout not found' });

    await pool.query('BEGIN');
    await pool.query('DELETE FROM scout_ratings WHERE scout_id = $1', [id]);
    await pool.query('DELETE FROM activity_logs WHERE scout_id = $1', [id]);
    await pool.query('DELETE FROM users WHERE scout_id = $1', [id]);
    await pool.query('DELETE FROM scouts WHERE id = $1', [id]);
    await pool.query('COMMIT');

    await pool.query(
      `INSERT INTO activity_logs (id, scout_id, scout_name, action_type, player_id, player_name, details, timestamp)
       VALUES ($1,$2,$3,'SCOUT_REMOVED',NULL,NULL,$4,NOW())`,
      [randomUUID(), 'admin', req.user?.username ?? 'Admin', `Removed scout ${scout.name} (${scout.email})`]
    );

    res.status(204).end();
  } catch (err) {
    try {
      await pool.query('ROLLBACK');
    } catch {
      // ignore
    }
    next(err);
  }
});
