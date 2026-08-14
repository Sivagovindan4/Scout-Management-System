import { Router, type Request, type Response, type NextFunction } from 'express';
import { z } from 'zod';
import { randomUUID } from 'node:crypto';
import { pool } from '../db/pool.js';
import type { Player } from '../types.js';
import { requireAnyRole, requireAuth, requireRole } from '../middleware/auth.js';
import { withGeneratedStats } from '../seed/stats.js';
import { analyzePlayerRoles } from '../role-algorithms.js';

export const playersRouter = Router();

playersRouter.use(requireAuth);

function normalizePlayerName(name: string) {
  return name.trim().replace(/\s+/g, ' ').toLowerCase();
}

function round(value: number, digits = 1) {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

type PlayerRow = {
  id: string;
  player_id: string;
  name: string;
  age: number;
  nationality: string;
  batting_hand: 'Right' | 'Left';
  bowling_type: string;
  primary_role: string;
  secondary_role: string | null;
  manual_role: string | null;
  t20_batting: Player['t20Batting'];
  t20_bowling: Player['t20Bowling'] | null;
  fielding: Player['fielding'];
  custom_fields: Record<string, unknown>;
  added_by_scout: string;
  created_at: string | Date;
  role_analysis: Player['roleAnalysis'];
};

playersRouter.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await pool.query(
      `SELECT id, player_id, name, age, nationality, batting_hand, bowling_type, primary_role, secondary_role, manual_role,
              t20_batting, t20_bowling, fielding, custom_fields, added_by_scout, created_at, role_analysis
         FROM players
         ORDER BY name ASC`
    );

    const rows = result.rows as PlayerRow[];

    const mappedPlayers: Player[] = rows.map((r) => ({
      id: r.id,
      playerId: r.player_id,
      name: r.name,
      age: r.age,
      nationality: r.nationality,
      battingHand: r.batting_hand,
      bowlingType: r.bowling_type,
      primaryRole: r.primary_role,
      secondaryRole: r.secondary_role ?? undefined,
      manualRole: r.manual_role ?? undefined,
      t20Batting: r.t20_batting,
      t20Bowling: r.t20_bowling ?? undefined,
      fielding: r.fielding,
      customFields: r.custom_fields ?? undefined,
      addedByScout: r.added_by_scout,
      createdAt: new Date(r.created_at).toISOString(),
      roleAnalysis: r.role_analysis
    }));
    const seen = new Set<string>();
    const players = mappedPlayers.filter((player) => {
      const key = normalizePlayerName(player.name);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    res.json(players);
  } catch (err) {
    next(err);
  }
});

const BattingStatsInputSchema = z.object({
  matches: z.coerce.number().int().min(0).optional(),
  innings: z.coerce.number().int().min(0).optional(),
  runs: z.coerce.number().int().min(0).optional(),
  strikeRate: z.coerce.number().min(0).optional(),
  average: z.coerce.number().min(0).optional(),
  highestScore: z.coerce.number().int().min(0).optional(),
  fifties: z.coerce.number().int().min(0).optional(),
  hundreds: z.coerce.number().int().min(0).optional()
});

const BowlingStatsInputSchema = z.object({
  matches: z.coerce.number().int().min(0).optional(),
  innings: z.coerce.number().int().min(0).optional(),
  overs: z.coerce.number().min(0).optional(),
  wickets: z.coerce.number().int().min(0).optional(),
  economy: z.coerce.number().min(0).optional(),
  bowlingAverage: z.coerce.number().min(0).optional(),
  strikeRate: z.coerce.number().min(0).optional(),
  dotBallPercentage: z.coerce.number().min(0).max(100).optional()
});

const CreatePlayerSchema = z.object({
  name: z.string().min(1),
  age: z.coerce.number().int().min(14).max(55),
  nationality: z.string().min(1).default('India'),
  battingHand: z.enum(['Right', 'Left']).default('Right'),
  bowlingType: z.string().min(1).default('None'),
  primaryRole: z.string().min(1),
  secondaryRole: z.string().min(1).optional(),
  t20Batting: BattingStatsInputSchema.optional(),
  t20Bowling: BowlingStatsInputSchema.optional()
});

function applyBattingOverrides(
  base: Player['t20Batting'],
  overrides: z.infer<typeof BattingStatsInputSchema> | undefined
): Player['t20Batting'] {
  if (!overrides) return base;
  const updated: Player['t20Batting'] = { ...base };

  if (typeof overrides.matches === 'number') updated.matches = overrides.matches;
  if (typeof overrides.innings === 'number') updated.innings = overrides.innings;
  if (typeof overrides.runs === 'number') updated.runs = overrides.runs;
  if (typeof overrides.strikeRate === 'number') updated.strikeRate = overrides.strikeRate;
  if (typeof overrides.average === 'number') updated.average = overrides.average;
  if (typeof overrides.highestScore === 'number') updated.highestScore = overrides.highestScore;
  if (typeof overrides.fifties === 'number') updated.fifties = overrides.fifties;
  if (typeof overrides.hundreds === 'number') updated.hundreds = overrides.hundreds;

  if (updated.innings > updated.matches) updated.matches = updated.innings;

  if (updated.runs > 0 && updated.strikeRate > 0) {
    updated.ballsFaced = Math.max(1, Math.round((updated.runs * 100) / updated.strikeRate));
  }

  if (updated.runs > 0 && updated.average > 0 && updated.ballsFaced > 0) {
    updated.ballsPerDismissal = round((updated.average * 100) / Math.max(1, updated.strikeRate), 1);
  }

  return updated;
}

function applyBowlingOverrides(
  base: Player['t20Bowling'] | undefined,
  overrides: z.infer<typeof BowlingStatsInputSchema> | undefined | null
): Player['t20Bowling'] | undefined {
  if (overrides === undefined) return base;
  if (overrides === null) return undefined;

  const current: Player['t20Bowling'] = base ?? {
    matches: 0,
    innings: 0,
    overs: 0,
    wickets: 0,
    economy: 0,
    bowlingAverage: 0,
    strikeRate: 0,
    dotBalls: 0,
    dotBallPercentage: 0,
    maidens: 0,
    foursConceded: 0,
    sixesConceded: 0,
    wicketsPerMatch: 0,
    powerplayEconomy: 0,
    middleOversEconomy: 0,
    deathOversEconomy: 0
  };

  const updated: Player['t20Bowling'] = { ...current };

  if (typeof overrides.matches === 'number') updated.matches = overrides.matches;
  if (typeof overrides.innings === 'number') updated.innings = overrides.innings;
  if (typeof overrides.overs === 'number') updated.overs = round(overrides.overs, 1);
  if (typeof overrides.wickets === 'number') updated.wickets = overrides.wickets;
  if (typeof overrides.economy === 'number') updated.economy = round(overrides.economy, 1);
  if (typeof overrides.bowlingAverage === 'number') updated.bowlingAverage = round(overrides.bowlingAverage, 1);
  if (typeof overrides.strikeRate === 'number') updated.strikeRate = round(overrides.strikeRate, 1);
  if (typeof overrides.dotBallPercentage === 'number') updated.dotBallPercentage = round(overrides.dotBallPercentage, 1);

  if (updated.innings > updated.matches) updated.matches = updated.innings;

  const balls = Math.max(0, Math.round(updated.overs * 6));
  updated.dotBalls = Math.round((updated.dotBallPercentage / 100) * balls);
  updated.wicketsPerMatch = updated.matches > 0 ? round(updated.wickets / updated.matches, 2) : 0;

  if (updated.wickets > 0 && updated.overs > 0 && typeof overrides.bowlingAverage !== 'number') {
    updated.bowlingAverage = round((updated.overs * updated.economy) / updated.wickets, 1);
  }

  if (updated.wickets > 0 && balls > 0 && typeof overrides.strikeRate !== 'number') {
    updated.strikeRate = round(balls / updated.wickets, 1);
  }

  if (!updated.matches && !updated.overs && !updated.wickets) return undefined;

  return updated;
}

playersRouter.post('/', requireAnyRole(['scout', 'admin']), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = CreatePlayerSchema.parse(req.body);
    body.name = body.name.trim().replace(/\s+/g, ' ');
    const actor = req.user;
    if (!actor) return res.status(401).json({ message: 'Not authenticated' });

    const isScout = actor.role === 'scout';
    const scoutId = isScout ? actor.scoutId : undefined;
    if (isScout && !scoutId) return res.status(400).json({ message: 'Scout identity missing' });

    const duplicateCheck = await pool.query(
      `SELECT id
         FROM players
        WHERE lower(regexp_replace(name, '\\s+', ' ', 'g')) = $1
        LIMIT 1`,
      [normalizePlayerName(body.name)]
    );
    if (duplicateCheck.rowCount) {
      return res.status(409).json({ message: 'A player with this name already exists' });
    }

    const id = randomUUID();
    const playerId = `PLY-${id.slice(0, 8).toUpperCase()}`;

    const generated = withGeneratedStats({
      name: body.name,
      primaryRole: body.primaryRole,
      bowlingType: body.bowlingType
    });

    const t20Batting = applyBattingOverrides(generated.t20Batting, body.t20Batting);
    const t20Bowling = applyBowlingOverrides(generated.t20Bowling, body.t20Bowling);
    const fielding = generated.fielding;

    const placeholderRoleAnalysis: Player['roleAnalysis'] = {
      openerScore: 0,
      no3Score: 0,
      no4Score: 0,
      no5Score: 0,
      no6Score: 0,
      no7Score: 0,
      bowlerScore: 0,
      bestFitRole: body.primaryRole,
      roleFitConfidence: 0
    };

    const playerForAnalysis: Player = {
      id,
      playerId,
      name: body.name,
      age: body.age,
      nationality: body.nationality,
      battingHand: body.battingHand,
      bowlingType: body.bowlingType,
      primaryRole: body.primaryRole,
      secondaryRole: body.secondaryRole,
      manualRole: undefined,
      t20Batting,
      t20Bowling,
      fielding,
      customFields: {},
      addedByScout: scoutId ?? 'admin',
      createdAt: new Date().toISOString(),
      roleAnalysis: placeholderRoleAnalysis
    };

    const full: Player = { ...playerForAnalysis, roleAnalysis: analyzePlayerRoles(playerForAnalysis) };

    await pool.query(
      `INSERT INTO players (
        id, player_id, name, age, nationality, batting_hand, bowling_type,
        primary_role, secondary_role, manual_role, t20_batting, t20_bowling, fielding,
        custom_fields, added_by_scout, created_at, role_analysis
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,NOW(),$15)`,
      [
        full.id,
        full.playerId,
        full.name,
        full.age,
        full.nationality,
        full.battingHand,
        full.bowlingType,
        full.primaryRole,
        full.secondaryRole ?? null,
        full.manualRole ?? null,
        full.t20Batting,
        full.t20Bowling ?? null,
        full.fielding,
        full.customFields ?? {},
        full.addedByScout,
        full.roleAnalysis
      ]
    );

    if (isScout && scoutId) {
      await pool.query('UPDATE scouts SET total_players_added = total_players_added + 1 WHERE id = $1', [scoutId]);

      await pool.query(
        `INSERT INTO activity_logs (id, scout_id, scout_name, action_type, player_id, player_name, details, timestamp)
         SELECT $1, s.id, s.name, 'PLAYER_ADDED', $2, $3, $4, NOW()
           FROM scouts s
          WHERE s.id = $5`,
        [
          randomUUID(),
          full.id,
          full.name,
          `Added player ${full.name} (${full.primaryRole})`,
          scoutId
        ]
      );
    } else {
      await pool.query(
        `INSERT INTO activity_logs (id, scout_id, scout_name, action_type, player_id, player_name, details, timestamp)
         VALUES ($1, $2, $3, 'PLAYER_ADDED', $4, $5, $6, NOW())`,
        [
          randomUUID(),
          'admin',
          actor.username,
          full.id,
          full.name,
          `Added player ${full.name} (${full.primaryRole})`
        ]
      );
    }

    res.status(201).json(full);
  } catch (err) {
    next(err);
  }
});

const UpdatePlayerSchema = z.object({
  primaryRole: z.string().min(1).optional(),
  bowlingType: z.string().min(1).optional(),
  secondaryRole: z.string().min(1).nullable().optional(),
  manualRole: z.string().min(1).nullable().optional(),
  t20Batting: BattingStatsInputSchema.optional(),
  t20Bowling: BowlingStatsInputSchema.nullable().optional(),
  customFields: z.record(z.union([z.string(), z.number(), z.boolean(), z.null()])).optional()
});

playersRouter.patch('/:id', requireRole('admin'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = z.object({ id: z.string().min(1) }).parse(req.params);
    const patch = UpdatePlayerSchema.parse(req.body);

    const currentResult = await pool.query(
      `SELECT id, player_id, name, age, nationality, batting_hand, bowling_type, primary_role, secondary_role, manual_role,
              t20_batting, t20_bowling, fielding, custom_fields, added_by_scout, created_at, role_analysis
         FROM players
        WHERE id = $1`,
      [id]
    );

    const current = currentResult.rows[0] as PlayerRow | undefined;
    if (!current) return res.status(404).json({ message: 'Player not found' });

    const nextPrimaryRole = patch.primaryRole ?? current.primary_role;
    const nextBowlingType = patch.bowlingType ?? current.bowling_type;
    const generatedDefaults = withGeneratedStats({
      name: current.name,
      primaryRole: nextPrimaryRole,
      bowlingType: nextBowlingType
    });
    const updatedT20Batting = applyBattingOverrides(current.t20_batting, patch.t20Batting);
    const updatedT20Bowling = applyBowlingOverrides(current.t20_bowling ?? generatedDefaults.t20Bowling, patch.t20Bowling);
    const mergedCustom = patch.customFields ? { ...(current.custom_fields ?? {}), ...patch.customFields } : (current.custom_fields ?? {});

    const playerForAnalysis: Player = {
      id: current.id,
      playerId: current.player_id,
      name: current.name,
      age: current.age,
      nationality: current.nationality,
      battingHand: current.batting_hand,
      bowlingType: nextBowlingType,
      primaryRole: nextPrimaryRole,
      secondaryRole: patch.secondaryRole === undefined ? (current.secondary_role ?? undefined) : (patch.secondaryRole ?? undefined),
      manualRole: patch.manualRole === undefined ? (current.manual_role ?? undefined) : (patch.manualRole ?? undefined),
      t20Batting: updatedT20Batting,
      t20Bowling: updatedT20Bowling,
      fielding: current.fielding,
      customFields: mergedCustom,
      addedByScout: current.added_by_scout,
      createdAt: new Date(current.created_at).toISOString(),
      roleAnalysis: current.role_analysis
    };

    const newRoleAnalysis = analyzePlayerRoles(playerForAnalysis);

    await pool.query(
      `UPDATE players
          SET primary_role = $2,
              bowling_type = $3,
              secondary_role = $4,
              manual_role = $5,
              t20_batting = $6,
              t20_bowling = $7,
              custom_fields = $8,
              role_analysis = $9
        WHERE id = $1`,
      [
        id,
        playerForAnalysis.primaryRole,
        playerForAnalysis.bowlingType,
        playerForAnalysis.secondaryRole ?? null,
        playerForAnalysis.manualRole ?? null,
        updatedT20Batting,
        updatedT20Bowling ?? null,
        mergedCustom,
        newRoleAnalysis
      ]
    );

    res.json({ ...playerForAnalysis, roleAnalysis: newRoleAnalysis });
  } catch (err) {
    next(err);
  }
});

const UpdateManualRoleSchema = z.object({
  manualRole: z.string().min(1)
});

playersRouter.patch('/:id/role', requireRole('scout'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = z.object({ id: z.string().min(1) }).parse(req.params);
    const body = UpdateManualRoleSchema.parse(req.body);
    const scoutId = req.user?.scoutId;
    const scoutName = req.user?.username ?? 'Scout';
    if (!scoutId) return res.status(400).json({ message: 'Scout identity missing' });

    const playerResult = await pool.query('SELECT id, name FROM players WHERE id = $1', [id]);
    const player = playerResult.rows[0] as { id: string; name: string } | undefined;
    if (!player) return res.status(404).json({ message: 'Player not found' });

    await pool.query('UPDATE players SET manual_role = $2 WHERE id = $1', [id, body.manualRole]);

    await pool.query(
      `INSERT INTO activity_logs (id, scout_id, scout_name, action_type, player_id, player_name, details, timestamp)
       VALUES ($1,$2,$3,'PLAYER_UPDATED',$4,$5,$6,NOW())`,
      [
        randomUUID(),
        scoutId,
        scoutName,
        player.id,
        player.name,
        `Updated manual role for ${player.name} to ${body.manualRole}`
      ]
    );

    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

playersRouter.delete('/:id', requireRole('admin'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = z.object({ id: z.string().min(1) }).parse(req.params);

    const playerResult = await pool.query('SELECT id, name FROM players WHERE id = $1', [id]);
    const player = playerResult.rows[0] as { id: string; name: string } | undefined;
    if (!player) return res.status(404).json({ message: 'Player not found' });

    await pool.query('BEGIN');
    await pool.query('DELETE FROM scout_ratings WHERE player_id = $1', [id]);
    await pool.query('DELETE FROM activity_logs WHERE player_id = $1', [id]);
    await pool.query('DELETE FROM players WHERE id = $1', [id]);
    await pool.query('COMMIT');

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
