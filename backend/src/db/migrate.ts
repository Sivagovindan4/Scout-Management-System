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
  await ensurePlayersColumns();
  await ensureActivityLogConstraint();
}
