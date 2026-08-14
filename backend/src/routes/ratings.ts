import { Router, type Request, type Response, type NextFunction } from 'express';
import { z } from 'zod';
import { randomUUID } from 'node:crypto';
import { pool } from '../db/pool.js';
import type { ScoutRating } from '../types.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

export const ratingsRouter = Router();

ratingsRouter.use(requireAuth);

type RatingRow = {
  id: string;
  scout_id: string;
  scout_name: string;
  player_id: string;
  player_name: string;
  batting_rating: number;
  bowling_rating: number;
  fielding_rating: number;
  mental_toughness: number;
  role_fit_rating: number;
  strengths_observed: string[];
  weaknesses_observed: string[];
  technical_comments: string;
  fitness_level: string;
  recommended_role: string;
  recommended_format: string;
  overall_recommendation: string;
  submitted_at: string | Date;
};

const QuerySchema = z.object({
  scoutId: z.string().optional()
});

ratingsRouter.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { scoutId } = QuerySchema.parse(req.query);

    const result = await pool.query(
      `SELECT id, scout_id, scout_name, player_id, player_name,
              batting_rating, bowling_rating, fielding_rating, mental_toughness, role_fit_rating,
              strengths_observed, weaknesses_observed, technical_comments, fitness_level,
              recommended_role, recommended_format, overall_recommendation, submitted_at
         FROM scout_ratings
        WHERE ($1::text IS NULL OR scout_id = $1)
        ORDER BY submitted_at DESC`,
      [scoutId ?? null]
    );

    const rows = result.rows as RatingRow[];

    const ratings: ScoutRating[] = rows.map((r) => ({
      id: r.id,
      scoutId: r.scout_id,
      scoutName: r.scout_name,
      playerId: r.player_id,
      playerName: r.player_name,
      battingRating: r.batting_rating,
      bowlingRating: r.bowling_rating,
      fieldingRating: r.fielding_rating,
      mentalToughness: r.mental_toughness,
      roleFitRating: r.role_fit_rating,
      strengthsObserved: r.strengths_observed,
      weaknessesObserved: r.weaknesses_observed,
      technicalComments: r.technical_comments,
      fitnessLevel: r.fitness_level,
      recommendedRole: r.recommended_role,
      recommendedFormat: r.recommended_format,
      overallRecommendation: r.overall_recommendation,
      submittedAt: new Date(r.submitted_at).toISOString().slice(0, 10)
    }));

    res.json(ratings);
  } catch (err) {
    next(err);
  }
});

const CreateRatingSchema = z.object({
  playerId: z.string().min(1),
  battingRating: z.coerce.number().int().min(1).max(10),
  bowlingRating: z.coerce.number().int().min(1).max(10),
  fieldingRating: z.coerce.number().int().min(1).max(10),
  mentalToughness: z.coerce.number().int().min(1).max(10),
  roleFitRating: z.coerce.number().int().min(1).max(10),
  technicalComments: z.string().min(50),
  overallRecommendation: z.string().min(1),
  recommendedRole: z.string().min(1).optional(),
  recommendedFormat: z.string().min(1).default('T20'),
  strengthsObserved: z.array(z.string().min(1)).default([]),
  weaknessesObserved: z.array(z.string().min(1)).default([]),
  fitnessLevel: z.string().min(1).default('Good')
});

ratingsRouter.post('/', requireRole('scout'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = CreateRatingSchema.parse(req.body);
    const scoutId = req.user?.scoutId;
    if (!scoutId) return res.status(400).json({ message: 'Scout identity missing' });

    const playerResult = await pool.query('SELECT id, name, role_analysis FROM players WHERE id = $1', [body.playerId]);
    const player = playerResult.rows[0] as { id: string; name: string; role_analysis: { bestFitRole: string } } | undefined;
    if (!player) return res.status(404).json({ message: 'Player not found' });

    const scoutResult = await pool.query('SELECT id, name FROM scouts WHERE id = $1', [scoutId]);
    const scout = scoutResult.rows[0] as { id: string; name: string } | undefined;
    if (!scout) return res.status(400).json({ message: 'Scout not found' });

    const ratingId = randomUUID();
    const submittedAt = new Date();
    const recommendedRole = body.recommendedRole ?? player.role_analysis.bestFitRole;

    // If scout explicitly provided a role, treat it as scout-defined ground truth.
    if (body.recommendedRole) {
      await pool.query('UPDATE players SET manual_role = $2 WHERE id = $1', [player.id, body.recommendedRole]);
    }

    await pool.query(
      `INSERT INTO scout_ratings (
        id, scout_id, scout_name, player_id, player_name,
        batting_rating, bowling_rating, fielding_rating, mental_toughness, role_fit_rating,
        strengths_observed, weaknesses_observed, technical_comments, fitness_level,
        recommended_role, recommended_format, overall_recommendation, submitted_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)`,
      [
        ratingId,
        scout.id,
        scout.name,
        player.id,
        player.name,
        body.battingRating,
        body.bowlingRating,
        body.fieldingRating,
        body.mentalToughness,
        body.roleFitRating,
        body.strengthsObserved,
        body.weaknessesObserved,
        body.technicalComments,
        body.fitnessLevel,
        recommendedRole,
        body.recommendedFormat,
        body.overallRecommendation,
        submittedAt
      ]
    );

    await pool.query('UPDATE scouts SET total_ratings_submitted = total_ratings_submitted + 1, last_active = NOW() WHERE id = $1', [scout.id]);

    await pool.query(
      `INSERT INTO activity_logs (id, scout_id, scout_name, action_type, player_id, player_name, details, timestamp)
       VALUES ($1,$2,$3,'RATING_SUBMITTED',$4,$5,$6,$7)`,
      [
        randomUUID(),
        scout.id,
        scout.name,
        player.id,
        player.name,
        `Submitted rating for ${player.name} (${recommendedRole})`,
        submittedAt
      ]
    );

    const created: ScoutRating = {
      id: ratingId,
      scoutId: scout.id,
      scoutName: scout.name,
      playerId: player.id,
      playerName: player.name,
      battingRating: body.battingRating,
      bowlingRating: body.bowlingRating,
      fieldingRating: body.fieldingRating,
      mentalToughness: body.mentalToughness,
      roleFitRating: body.roleFitRating,
      strengthsObserved: body.strengthsObserved,
      weaknessesObserved: body.weaknessesObserved,
      technicalComments: body.technicalComments,
      fitnessLevel: body.fitnessLevel,
      recommendedRole,
      recommendedFormat: body.recommendedFormat,
      overallRecommendation: body.overallRecommendation,
      submittedAt: submittedAt.toISOString().slice(0, 10)
    };

    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

ratingsRouter.delete('/:id', requireRole('scout'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = z.object({ id: z.string().min(1) }).parse(req.params);
    const scoutId = req.user?.scoutId;
    if (!scoutId) return res.status(400).json({ message: 'Scout identity missing' });

    const existing = await pool.query('SELECT id FROM scout_ratings WHERE id = $1 AND scout_id = $2', [id, scoutId]);
    if (!existing.rows.length) return res.status(404).json({ message: 'Submission not found' });

    await pool.query('DELETE FROM scout_ratings WHERE id = $1 AND scout_id = $2', [id, scoutId]);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});
