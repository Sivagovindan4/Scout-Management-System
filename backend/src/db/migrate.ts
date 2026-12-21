import fs from 'node:fs/promises';
import path from 'node:path';
import bcrypt from 'bcryptjs';

import { pool } from './pool.js';

const ACTION_TYPES = [
  'PLAYER_ADDED',
  'RATING_SUBMITTED',
  'RATING_UPDATED',
  'PLAYER_UPDATED',
  'SCOUT_ADDED',
  'SCOUT_REMOVED'
] as const;

async function ensurePlayersColumns() {
  await pool.query(`ALTER TABLE players ADD COLUMN IF NOT EXISTS manual_role TEXT NULL`);

  // Keep default consistent with schema.sql
  await pool.query(
    `ALTER TABLE players ADD COLUMN IF NOT EXISTS custom_fields JSONB NOT NULL DEFAULT '{}'::jsonb`
  );
}

async function syncAdminPassword() {
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) return;

  const passwordHash = await bcrypt.hash(adminPassword, 10);
  await pool.query(
    `INSERT INTO users (id, username, password_hash, role)
     VALUES ('user-admin', 'admin', $1, 'admin')
     ON CONFLICT (username) DO UPDATE
       SET password_hash = EXCLUDED.password_hash
       WHERE users.role = 'admin'`,
    [passwordHash]
  );
}

async function ensureBaseSchema() {
  const result = await pool.query(`
    SELECT
      to_regclass('public.users') AS users,
      to_regclass('public.scouts') AS scouts,
      to_regclass('public.players') AS players,
      to_regclass('public.scout_ratings') AS scout_ratings,
      to_regclass('public.activity_logs') AS activity_logs,
      to_regclass('public.teams') AS teams,
      to_regclass('public.matches') AS matches
  `);

  const row = result.rows[0] as {
    users: string | null;
    scouts: string | null;
    players: string | null;
    scout_ratings: string | null;
    activity_logs: string | null;
    teams: string | null;
    matches: string | null;
  } | undefined;

  if (!row) return;

  const hasAllTables = Object.values(row).every(Boolean);
  if (hasAllTables) return;

  const schemaPath = path.resolve(process.cwd(), 'sql/schema.sql');
  const schemaSql = await fs.readFile(schemaPath, 'utf8');
  await pool.query(schemaSql);
}

async function ensureActivityLogConstraint() {
  // Find an existing CHECK constraint that references action_type.
  const res = await pool.query(
    `SELECT conname, pg_get_constraintdef(c.oid) AS def
       FROM pg_constraint c
       JOIN pg_class t ON t.oid = c.conrelid
       JOIN pg_namespace n ON n.oid = t.relnamespace
      WHERE t.relname = 'activity_logs'
        AND n.nspname = 'public'
        AND c.contype = 'c'`
  );

  const rows = res.rows as Array<{ conname: string; def: string }>;
  const existing = rows.find((r) => r.def.toLowerCase().includes('action_type'));

  const desiredList = ACTION_TYPES.map((t) => `'${t}'`).join(', ');
  const quoteIdent = (ident: string) => `"${ident.replace(/"/g, '""')}"`;

  if (existing) {
    const normalized = existing.def.replace(/\s+/g, ' ').trim();
    if (normalized.includes('SCOUT_ADDED') && normalized.includes('SCOUT_REMOVED')) return;

    await pool.query(`ALTER TABLE activity_logs DROP CONSTRAINT IF EXISTS ${quoteIdent(existing.conname)}`);
  }

  await pool.query('ALTER TABLE activity_logs DROP CONSTRAINT IF EXISTS activity_logs_action_type_check');

  await pool.query(
    `ALTER TABLE activity_logs
       ADD CONSTRAINT activity_logs_action_type_check
       CHECK (action_type IN (${desiredList}))`
  );
}

export async function runMigrations() {
  // Each statement here should be safe to run multiple times.
  await ensureBaseSchema();
  await ensurePlayersColumns();
  await ensureActivityLogConstraint();
  await syncAdminPassword();
}
