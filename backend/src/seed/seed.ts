import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import bcrypt from 'bcryptjs';

import { pool } from '../db/pool.js';
import { runMigrations } from '../db/migrate.js';
import type { Player, Scout } from '../types.js';
import { analyzePlayerRoles } from '../role-algorithms.js';
import { withGeneratedStats } from './stats.js';
import { fetchCategoryMembers, fetchTeamSquadPlayers } from './sources/wikipedia.js';
import { fetchIpl2024Matches } from './sources/matches.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function toId(prefix: string, n: number) {
  return `${prefix}${n}`;
}

function normalizePlayerName(name: string) {
  return name.trim().replace(/\s+/g, ' ').toLowerCase();
}

function normalizeBowlingType(raw: string): string {
  const t = raw.replace(/–/g, '-').trim();
  if (!t || t === '-' || t.toLowerCase() === '—') return 'None';
  if (t.toLowerCase() === '–') return 'None';

  const l = t.toLowerCase();
  if (l.includes('fast-medium') || l.includes('fast medium')) return 'Fast-Medium';
  if (l.includes('medium-fast') || l.includes('medium fast')) return 'Fast-Medium';
  if (l.includes('fast')) return 'Fast';
  if (l.includes('off break') || l.includes('off-spin') || l.includes('off spin')) return 'Spin-Off';
  if (l.includes('leg break') || l.includes('leg-spin') || l.includes('leg spin')) return 'Spin-Leg';
  if (l.includes('orthodox')) return 'Left-arm-orthodox';
  if (l.includes('spin')) return 'Spin';
  if (l.includes('medium')) return 'Medium';
  return t;
}

function parseAge(birthDateRaw: string): number {
  const ageMatch = birthDateRaw.match(/\(aged\s+(\d{1,2})\)/i);
  if (ageMatch) return Number(ageMatch[1]);
  const yearMatch = birthDateRaw.match(/(\d{4})/);
  if (!yearMatch) return 26;
  const birthYear = Number(yearMatch[1]);
  // Approx age as of IPL 2024 opening week.
  return Math.max(16, Math.min(45, 2024 - birthYear));
}

function battingHandFromStyle(battingStyleRaw: string): 'Right' | 'Left' {
  const l = battingStyleRaw.toLowerCase();
  if (l.includes('left')) return 'Left';
  return 'Right';
}

function primaryRoleFromGroup(group: string, bowlingType: string): string {
  const g = group.toLowerCase();
  if (g.includes('wicket')) return 'Wicket-Keeper';
  if (g.includes('all-round')) return 'All-Rounder';
  if (g.includes('pace') || g.includes('spin')) return 'Bowler';
  if (g.includes('batter')) return 'Batter';
  if (g.includes('captain')) {
    return bowlingType.toLowerCase() !== 'none' ? 'All-Rounder' : 'Batter';
  }
  return 'Batter';
}

function secondaryRoleFromGroup(group: string, bowlingType: string): string | undefined {
  const g = group.toLowerCase();
  if (g.includes('pace')) return 'Pace';
  if (g.includes('spin')) return 'Spin';
  const t = bowlingType.toLowerCase();
  if (t.includes('spin') || t.includes('break') || t.includes('orthodox')) return 'Spin';
  if (t.includes('fast') || t.includes('medium')) return 'Pace';
  return undefined;
}

async function runSchema() {
  const schemaPath = path.resolve(__dirname, '../../sql/schema.sql');
  const sql = await fs.readFile(schemaPath, 'utf8');
  await pool.query(sql);
}

async function seedUsersAndScouts() {
  const scouts: Scout[] = [
    { id: 'scout-1', scoutId: 'SCT-001', name: 'Ramesh Powar', email: 'ramesh@scout.com', franchise: 'Mumbai Indians', region: 'Western India', totalPlayersAdded: 15, totalRatingsSubmitted: 42, accuracyScore: 87, isActive: true, joinedAt: '2023-01-15', lastActive: '2024-12-10' },
    { id: 'scout-2', scoutId: 'SCT-002', name: 'Venkat Prasad', email: 'venkat@scout.com', franchise: 'Chennai Super Kings', region: 'Southern India', totalPlayersAdded: 22, totalRatingsSubmitted: 58, accuracyScore: 92, isActive: true, joinedAt: '2023-03-20', lastActive: '2024-12-12' },
    { id: 'scout-3', scoutId: 'SCT-003', name: 'Amit Mishra', email: 'amit@scout.com', franchise: 'Delhi Capitals', region: 'Northern India', totalPlayersAdded: 8, totalRatingsSubmitted: 25, accuracyScore: 74, isActive: true, joinedAt: '2023-06-10', lastActive: '2024-12-08' },
    { id: 'scout-4', scoutId: 'SCT-004', name: 'Sanjay Bangar', email: 'sanjay@scout.com', franchise: 'Royal Challengers Bengaluru', region: 'Central India', totalPlayersAdded: 18, totalRatingsSubmitted: 35, accuracyScore: 81, isActive: false, joinedAt: '2023-02-01', lastActive: '2024-10-15' },
    { id: 'scout-5', scoutId: 'SCT-005', name: 'Lalchand Rajput', email: 'lalchand@scout.com', franchise: 'Rajasthan Royals', region: 'Western India', totalPlayersAdded: 12, totalRatingsSubmitted: 30, accuracyScore: 88, isActive: true, joinedAt: '2023-04-15', lastActive: '2024-12-11' }
  ];

  for (const s of scouts) {
    await pool.query(
      `INSERT INTO scouts (id, scout_id, name, email, franchise, region, total_players_added, total_ratings_submitted, accuracy_score, is_active, joined_at, last_active)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
       ON CONFLICT DO NOTHING`,
      [
        s.id,
        s.scoutId,
        s.name,
        s.email,
        s.franchise,
        s.region,
        s.totalPlayersAdded,
        s.totalRatingsSubmitted,
        s.accuracyScore,
        s.isActive,
        new Date(s.joinedAt),
        new Date(s.lastActive)
      ]
    );
  }

  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
  const adminHash = await bcrypt.hash(adminPassword, 10);
  await pool.query(
    `INSERT INTO users (id, username, password_hash, role)
     VALUES ($1,$2,$3,'admin')
     ON CONFLICT (username) DO UPDATE SET password_hash = EXCLUDED.password_hash`,
    ['user-admin', 'admin', adminHash]
  );

  for (const s of scouts) {
    const username = s.email;
    const hash = await bcrypt.hash('scout123', 10);
    await pool.query(
      `INSERT INTO users (id, username, password_hash, role, scout_id)
       VALUES ($1,$2,$3,'scout',$4)
       ON CONFLICT (username) DO UPDATE
         SET password_hash = EXCLUDED.password_hash, role = EXCLUDED.role, scout_id = EXCLUDED.scout_id`,
      [`user-${s.id}`, username, hash, s.id]
    );
  }
}

async function seedTeams() {
  const teams = [
    { id: 'team-csk', name: 'Chennai Super Kings', short: 'CSK' },
    { id: 'team-dc', name: 'Delhi Capitals', short: 'DC' },
    { id: 'team-gt', name: 'Gujarat Titans', short: 'GT' },
    { id: 'team-kkr', name: 'Kolkata Knight Riders', short: 'KKR' },
    { id: 'team-lsg', name: 'Lucknow Super Giants', short: 'LSG' },
    { id: 'team-mi', name: 'Mumbai Indians', short: 'MI' },
    { id: 'team-pbks', name: 'Punjab Kings', short: 'PBKS' },
    { id: 'team-rr', name: 'Rajasthan Royals', short: 'RR' },
    { id: 'team-rcb', name: 'Royal Challengers Bengaluru', short: 'RCB' },
    { id: 'team-srh', name: 'Sunrisers Hyderabad', short: 'SRH' }
  ];

  for (const t of teams) {
    await pool.query('INSERT INTO teams (id, name, short_name) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING', [t.id, t.name, t.short]);
  }
}

async function seedPlayers() {
  const teamSeasonPages = [
    '2024_Chennai_Super_Kings_season',
    '2024_Delhi_Capitals_season',
    '2024_Gujarat_Titans_season',
    '2024_Kolkata_Knight_Riders_season',
    '2024_Lucknow_Super_Giants_season',
    '2024_Mumbai_Indians_season',
    '2024_Punjab_Kings_season',
    '2024_Rajasthan_Royals_season',
    '2024_Royal_Challengers_Bengaluru_season',
    '2024_Sunrisers_Hyderabad_season'
  ];

  const basePlayers: Array<Omit<Player, 't20Batting' | 't20Bowling' | 'fielding' | 'roleAnalysis'>> = [];

  for (const page of teamSeasonPages) {
    const squad = await fetchTeamSquadPlayers(page);
    for (const p of squad) {
      const bowlingType = normalizeBowlingType(p.bowlingStyleRaw);
      const primaryRole = primaryRoleFromGroup(p.group, bowlingType);

      basePlayers.push({
        id: '',
        playerId: '',
        name: p.name,
        age: parseAge(p.birthDateRaw),
        nationality: p.nationality || 'Unknown',
        battingHand: battingHandFromStyle(p.battingStyleRaw),
        bowlingType,
        primaryRole,
        secondaryRole: secondaryRoleFromGroup(p.group, bowlingType),
        addedByScout: 'scout-1',
        createdAt: '2024-06-15'
      });
    }
  }

  // Deduplicate by name
  const byName = new Map<string, Omit<Player, 't20Batting' | 't20Bowling' | 'fielding' | 'roleAnalysis'>>();
  for (const p of basePlayers) {
      const k = normalizePlayerName(p.name);
      if (!byName.has(k)) byName.set(k, p);
  }

  // Add extra real players from Wikipedia category to reach ~550.
  const targetCount = 550;
  const neededExtra = Math.max(0, targetCount - byName.size);
  if (neededExtra > 0) {
    const titles = await fetchCategoryMembers('Category:Indian_Premier_League_cricketers', neededExtra + 50);
    for (const title of titles) {
      const name = title;
      const k = normalizePlayerName(name);
      if (byName.has(k)) continue;

      byName.set(k, {
        id: '',
        playerId: '',
        name,
        age: 26,
        nationality: 'Unknown',
        battingHand: 'Right',
        bowlingType: 'None',
        primaryRole: 'Batter',
        addedByScout: 'scout-2',
        createdAt: '2024-06-15'
      });

      if (byName.size >= targetCount) break;
    }
  }

  let i = 1;
  for (const p of byName.values()) {
    const id = String(i);
    const playerId = `PLY-${id}`;

    const { t20Batting, t20Bowling, fielding } = withGeneratedStats({
      name: p.name,
      primaryRole: p.primaryRole,
      bowlingType: p.bowlingType
    });

    const full: Player = {
      ...p,
      id,
      playerId,
      t20Batting,
      t20Bowling,
      fielding,
      roleAnalysis: { openerScore: 0, no3Score: 0, no4Score: 0, no5Score: 0, no6Score: 0, no7Score: 0, bowlerScore: 0, bestFitRole: '', roleFitConfidence: 0 }
    };
    full.roleAnalysis = analyzePlayerRoles(full);

    await pool.query(
      `INSERT INTO players (
         id, player_id, name, age, nationality, batting_hand, bowling_type, primary_role, secondary_role,
         manual_role, t20_batting, t20_bowling, fielding, custom_fields, added_by_scout, created_at, role_analysis
       ) VALUES (
         $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17
       )`,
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
        null,
        full.t20Batting,
        full.t20Bowling ?? null,
        full.fielding,
        {},
        full.addedByScout,
        new Date(full.createdAt),
        full.roleAnalysis
      ]
    );

    i++;
  }

  console.log(`Seeded players: ${i - 1}`);
}

async function seedRatingsAndActivity() {
  const scoutRows = await pool.query('SELECT id, name FROM scouts ORDER BY id');
  const scouts = scoutRows.rows as Array<{ id: string; name: string }>;
  if (!scouts.length) return;

  const playerRows = await pool.query(
    `SELECT id, name, role_analysis, t20_bowling
       FROM players
      ORDER BY id::int
      LIMIT 40`
  );
  const players = playerRows.rows as Array<{ id: string; name: string; role_analysis: { bestFitRole: string }; t20_bowling: unknown | null }>;
  if (!players.length) return;

  const recs = ['Highly Recommend', 'Recommend', 'Conditional', 'Not Recommended'] as const;
  const roles = ['Opener', 'Middle order', 'Finisher', 'All-Rounder', 'Bowler'] as const;

  const now = Date.now();
  const ratingCount = Math.min(80, players.length * 2);

  for (let i = 0; i < ratingCount; i++) {
    const scout = scouts[i % scouts.length];
    const player = players[i % players.length];
    const submittedAt = new Date(now - i * 60 * 60 * 1000);

    const batting = 4 + (i % 7);
    const isPureBatter = !player.t20_bowling;
    const bowling = isPureBatter ? 1 : (3 + ((i + 2) % 7));
    const fielding = 3 + ((i + 4) % 7);
    const mental = 4 + ((i + 1) % 7);
    const roleFit = 4 + ((i + 3) % 7);
    const recommendedRole = roles[(i + 1) % roles.length] ?? player.role_analysis.bestFitRole;

    const comment = `Initial seeded scouting note for ${player.name}. Shows strengths in key phases, with a few areas to refine. Recommended role: ${recommendedRole}.`;

    await pool.query(
      `INSERT INTO scout_ratings (
        id, scout_id, scout_name, player_id, player_name,
        batting_rating, bowling_rating, fielding_rating, mental_toughness, role_fit_rating,
        strengths_observed, weaknesses_observed, technical_comments, fitness_level,
        recommended_role, recommended_format, overall_recommendation, submitted_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,'T20',$16,$17)`,
      [
        randomUUID(),
        scout.id,
        scout.name,
        player.id,
        player.name,
        batting,
        bowling,
        fielding,
        mental,
        roleFit,
        ['Powerplay intent', 'Boundary option'],
        ['Finishing consistency'],
        comment,
        'Good',
        recommendedRole,
        recs[i % recs.length],
        submittedAt
      ]
    );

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
  }

  // Keep scout counters consistent with seeded data.
  await pool.query(
    `UPDATE scouts s
        SET total_ratings_submitted = r.cnt
       FROM (SELECT scout_id, COUNT(*)::int AS cnt FROM scout_ratings GROUP BY scout_id) r
      WHERE s.id = r.scout_id`
  );
}

async function seedMatches() {
  const matches = await fetchIpl2024Matches();

  let i = 1;
  for (const m of matches) {
    await pool.query(
      `INSERT INTO matches (id, match_no, match_date, team1, team2, venue, stage)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [
        `match-${i}`,
        m.matchNo,
        m.date,
        m.team1,
        m.team2,
        m.venue ?? null,
        m.stage ?? null
      ]
    );
    i++;
  }

  console.log(`Seeded matches: ${matches.length}`);
}

async function main() {
  if (process.argv.includes('--players-only')) {
    const existing = await pool.query('SELECT COUNT(*)::int AS count FROM players');
    const count = Number((existing.rows[0] as { count: number }).count);
    if (count > 0) {
      console.log(`Skipped player seed: database already contains ${count} players.`);
      await pool.end();
      return;
    }

    const scout = await pool.query('SELECT id FROM scouts ORDER BY id LIMIT 1');
    if (scout.rows.length === 0) {
      throw new Error('Cannot seed players because the scouts table is empty.');
    }

    await seedPlayers();
    await pool.end();
    return;
  }

  await runSchema();
  await seedTeams();
  await seedUsersAndScouts();
  await seedPlayers();
  await seedRatingsAndActivity();
  await seedMatches();

  await pool.end();
}

async function bootstrapIfEmpty() {
  await runMigrations();
  const result = await pool.query(`
    SELECT
      (SELECT COUNT(*)::int FROM players) AS players,
      (SELECT COUNT(*)::int FROM scout_ratings) AS ratings,
      (SELECT COUNT(*)::int FROM activity_logs) AS activity,
      (SELECT COUNT(*)::int FROM matches) AS matches
  `);
  const counts = result.rows[0] as { players: number; ratings: number; activity: number; matches: number };

  if (counts.players > 0) {
    console.log(`Bootstrap skipped: database already contains ${counts.players} players.`);
    await pool.end();
    return;
  }

  console.log('No players found; adding the demo dataset without resetting existing tables.');
  await seedTeams();
  await seedUsersAndScouts();
  await seedPlayers();
  if (counts.ratings === 0 && counts.activity === 0) await seedRatingsAndActivity();
  if (counts.matches === 0) await seedMatches();

  await pool.end();
}

const run = process.argv.includes('--bootstrap') ? bootstrapIfEmpty : main;

run().catch(async (err) => {
  console.error(err);
  await pool.end();
  process.exitCode = 1;
});
