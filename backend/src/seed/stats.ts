import type { FieldingStats, Player, T20BattingStats, T20BowlingStats } from '../types.js';

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  return () => {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function round(n: number, digits = 0) {
  const f = Math.pow(10, digits);
  return Math.round(n * f) / f;
}

export function generateFieldingStats(seedKey: string): FieldingStats {
  const rnd = mulberry32(hashString(seedKey + ':field'));
  return {
    catches: Math.floor(rnd() * 40),
    runOuts: Math.floor(rnd() * 15),
    stumpings: Math.floor(rnd() * 10),
    droppedCatches: Math.floor(rnd() * 10)
  };
}

export function generateBattingStats(seedKey: string, profile: 'batter' | 'allrounder' | 'bowler'): T20BattingStats {
  const rnd = mulberry32(hashString(seedKey + ':bat'));

  const matches =
    profile === 'batter' ? 30 + Math.floor(rnd() * 170) :
    profile === 'allrounder' ? 25 + Math.floor(rnd() * 140) :
    10 + Math.floor(rnd() * 120);

  const innings = clamp(matches - Math.floor(rnd() * (profile === 'bowler' ? 40 : 15)), 1, matches);

  const avg =
    profile === 'batter' ? 22 + rnd() * 18 :
    profile === 'allrounder' ? 16 + rnd() * 14 :
    4 + rnd() * 10;

  const sr =
    profile === 'batter' ? 118 + rnd() * 45 :
    profile === 'allrounder' ? 112 + rnd() * 50 :
    70 + rnd() * 45;

  const outs = Math.max(1, Math.floor(innings * (0.85 + rnd() * 0.1)));
  const runs = Math.max(0, Math.floor(avg * outs));
  const ballsFaced = Math.max(1, Math.floor((runs * 100) / sr));

  const boundaryRate =
    profile === 'batter' ? 0.16 + rnd() * 0.08 :
    profile === 'allrounder' ? 0.12 + rnd() * 0.08 :
    0.05 + rnd() * 0.06;

  const boundaries = Math.floor(ballsFaced * boundaryRate);
  const sixShare = profile === 'batter' ? 0.32 + rnd() * 0.18 : 0.2 + rnd() * 0.15;
  const sixes = Math.floor(boundaries * sixShare);
  const fours = Math.max(0, boundaries - sixes);

  const dotPct =
    profile === 'batter' ? 0.26 + rnd() * 0.14 :
    profile === 'allrounder' ? 0.30 + rnd() * 0.18 :
    0.45 + rnd() * 0.25;
  const dotBalls = Math.floor(ballsFaced * dotPct);

  const highestScore = clamp(Math.floor((runs / Math.max(innings, 1)) * (1.6 + rnd() * 1.8)), 0, runs);
  const fifties = profile === 'bowler' ? 0 : Math.floor(rnd() * Math.min(25, Math.max(0, innings / 6)));
  const hundreds = profile === 'bowler' ? 0 : Math.floor(rnd() * Math.min(6, Math.max(0, innings / 25)));

  const powerplaySR = sr + (profile === 'batter' ? 5 : 0) + rnd() * 12;
  const middleOversSR = sr - 6 + rnd() * 10;
  const deathOversSR = sr + (profile === 'bowler' ? 0 : 10) + rnd() * 20;
  const spinSR = sr - 8 + rnd() * 16;
  const paceSR = sr - 6 + rnd() * 18;

  const boundaryPercentage = round(((fours * 4 + sixes * 6) / Math.max(1, runs)) * 100, 1);
  const dotBallPercentage = round((dotBalls / Math.max(1, ballsFaced)) * 100, 1);
  const ballsPerDismissal = round(ballsFaced / Math.max(1, outs), 1);

  return {
    matches,
    innings,
    runs,
    average: round(avg, 1),
    strikeRate: round(sr, 1),
    ballsFaced,
    fours,
    sixes,
    dotBalls,
    highestScore,
    fifties,
    hundreds,
    powerplaySR: round(powerplaySR, 1),
    middleOversSR: round(middleOversSR, 1),
    deathOversSR: round(deathOversSR, 1),
    spinSR: round(spinSR, 1),
    paceSR: round(paceSR, 1),
    dotBallPercentage,
    boundaryPercentage,
    ballsPerDismissal
  };
}

export function generateBowlingStats(seedKey: string, style: 'pace' | 'spin'): T20BowlingStats {
  const rnd = mulberry32(hashString(seedKey + ':bowl'));

  const matches = 20 + Math.floor(rnd() * 160);
  const innings = clamp(matches - Math.floor(rnd() * 20), 1, matches);

  const overs = round(innings * (2.2 + rnd() * 1.6), 1);
  const wicketsPerMatch = 0.7 + rnd() * 0.9;
  const wickets = Math.max(0, Math.floor(matches * wicketsPerMatch));

  const economyBase = style === 'pace' ? 6.6 + rnd() * 2.4 : 6.2 + rnd() * 2.1;
  const economy = round(economyBase, 1);

  const balls = Math.max(1, Math.floor(overs * 6));
  const strikeRate = round(balls / Math.max(1, wickets), 1);

  const runsConceded = overs * economy;
  const bowlingAverage = round(runsConceded / Math.max(1, wickets), 1);

  const dotBallPercentage = style === 'pace' ? 34 + rnd() * 16 : 36 + rnd() * 18;
  const dotBalls = Math.floor((dotBallPercentage / 100) * balls);

  const maidens = Math.floor(rnd() * 6);
  const foursConceded = Math.floor((runsConceded / 20) * (5 + rnd() * 6));
  const sixesConceded = Math.floor((runsConceded / 50) * (2 + rnd() * 3));

  const powerplayEconomy = round(economy - 0.4 + rnd() * 1.0, 1);
  const middleOversEconomy = round(economy - 0.6 + rnd() * 0.9, 1);
  const deathOversEconomy = round(economy + 0.6 + rnd() * 1.6, 1);

  return {
    matches,
    innings,
    overs,
    wickets,
    economy,
    bowlingAverage,
    strikeRate,
    dotBalls,
    dotBallPercentage: round(dotBallPercentage, 1),
    maidens,
    foursConceded,
    sixesConceded,
    paceKmph: style === 'pace' ? Math.floor(130 + rnd() * 20) : undefined,
    spinType: style === 'spin' ? (rnd() > 0.5 ? 'Off-spin' : 'Leg-spin') : undefined,
    wicketsPerMatch: round(wicketsPerMatch, 2),
    powerplayEconomy,
    middleOversEconomy,
    deathOversEconomy
  };
}

export function inferBattingProfile(primaryRole: string): 'batter' | 'allrounder' | 'bowler' {
  const r = primaryRole.toLowerCase();
  if (r.includes('all')) return 'allrounder';
  if (r.includes('bowl')) return 'bowler';
  return 'batter';
}

export function inferBowlingStyle(bowlingType: string): 'pace' | 'spin' {
  const t = bowlingType.toLowerCase();
  if (t.includes('spin') || t.includes('break') || t.includes('orthodox') || t.includes('leg')) return 'spin';
  return 'pace';
}

export type PlayerStatsBase = Pick<Player, 'name' | 'primaryRole' | 'bowlingType'>;

export function withGeneratedStats(base: PlayerStatsBase): Pick<Player, 't20Batting' | 't20Bowling' | 'fielding'> {
  const profile = inferBattingProfile(base.primaryRole);
  const t20Batting = generateBattingStats(base.name, profile);
  const fielding = generateFieldingStats(base.name);

  const shouldHaveBowling = profile !== 'batter' || base.bowlingType.toLowerCase() !== 'none';
  const t20Bowling = shouldHaveBowling ? generateBowlingStats(base.name, inferBowlingStyle(base.bowlingType)) : undefined;

  return { t20Batting, t20Bowling, fielding };
}
