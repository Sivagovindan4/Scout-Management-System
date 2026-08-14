BEGIN;

DROP TABLE IF EXISTS activity_logs;
DROP TABLE IF EXISTS scout_ratings;
DROP TABLE IF EXISTS players;
DROP TABLE IF EXISTS scouts;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS matches;
DROP TABLE IF EXISTS teams;

CREATE TABLE users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'scout')),
  scout_id TEXT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE scouts (
  id TEXT PRIMARY KEY,
  scout_id TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  franchise TEXT NOT NULL,
  region TEXT NOT NULL,
  total_players_added INTEGER NOT NULL DEFAULT 0,
  total_ratings_submitted INTEGER NOT NULL DEFAULT 0,
  accuracy_score INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  joined_at TIMESTAMPTZ NOT NULL,
  last_active TIMESTAMPTZ NOT NULL
);

CREATE TABLE players (
  id TEXT PRIMARY KEY,
  player_id TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  age INTEGER NOT NULL,
  nationality TEXT NOT NULL,
  batting_hand TEXT NOT NULL CHECK (batting_hand IN ('Right', 'Left')),
  bowling_type TEXT NOT NULL,
  primary_role TEXT NOT NULL,
  secondary_role TEXT NULL,
  manual_role TEXT NULL,
  t20_batting JSONB NOT NULL,
  t20_bowling JSONB NULL,
  fielding JSONB NOT NULL,
  custom_fields JSONB NOT NULL DEFAULT '{}'::jsonb,
  added_by_scout TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL,
  role_analysis JSONB NOT NULL
);

CREATE TABLE scout_ratings (
  id TEXT PRIMARY KEY,
  scout_id TEXT NOT NULL,
  scout_name TEXT NOT NULL,
  player_id TEXT NOT NULL,
  player_name TEXT NOT NULL,
  batting_rating INTEGER NOT NULL,
  bowling_rating INTEGER NOT NULL,
  fielding_rating INTEGER NOT NULL,
  mental_toughness INTEGER NOT NULL,
  role_fit_rating INTEGER NOT NULL,
  strengths_observed TEXT[] NOT NULL,
  weaknesses_observed TEXT[] NOT NULL,
  technical_comments TEXT NOT NULL,
  fitness_level TEXT NOT NULL,
  recommended_role TEXT NOT NULL,
  recommended_format TEXT NOT NULL,
  overall_recommendation TEXT NOT NULL,
  submitted_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE activity_logs (
  id TEXT PRIMARY KEY,
  scout_id TEXT NOT NULL,
  scout_name TEXT NOT NULL,
  action_type TEXT NOT NULL CHECK (action_type IN ('PLAYER_ADDED', 'RATING_SUBMITTED', 'RATING_UPDATED', 'PLAYER_UPDATED', 'SCOUT_ADDED', 'SCOUT_REMOVED')),
  player_id TEXT NULL,
  player_name TEXT NULL,
  details TEXT NOT NULL,
  timestamp TIMESTAMPTZ NOT NULL
);

CREATE TABLE teams (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  short_name TEXT NOT NULL UNIQUE
);

CREATE TABLE matches (
  id TEXT PRIMARY KEY,
  match_no INTEGER NOT NULL,
  match_date DATE NOT NULL,
  team1 TEXT NOT NULL,
  team2 TEXT NOT NULL,
  venue TEXT NULL,
  stage TEXT NULL
);

COMMIT;
