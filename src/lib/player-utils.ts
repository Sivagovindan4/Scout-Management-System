import type { Player } from '@/lib/types';

export type PlayerCategory = 'batter' | 'bowler' | 'allrounder';

export type ComparisonMetric = {
  key: string;
  label: string;
  higherBetter: boolean;
  digits?: number;
  getValue: (player: Player) => number;
};

export type TeamSnapshot = {
  battingPower: number;
  bowlingControl: number;
  finishing: number;
  balance: number;
  fielding: number;
  strengthBullets: string[];
  weaknessBullets: string[];
  bowlingOptions: number;
  allRounders: number;
};

const ROLE_OPTIONS = [
  { value: 'Batter', category: 'batter' as const },
  { value: 'Top Order Batter', category: 'batter' as const },
  { value: 'Middle Order Batter', category: 'batter' as const },
  { value: 'Finisher', category: 'batter' as const },
  { value: 'Wicket-Keeper', category: 'batter' as const },
  { value: 'Bowler', category: 'bowler' as const },
  { value: 'All-Rounder', category: 'allrounder' as const },
];

export const PLAYER_ROLE_OPTIONS = ROLE_OPTIONS.map((role) => role.value);

export function normalizePlayerName(name: string) {
  return name.trim().replace(/\s+/g, ' ').toLowerCase();
}

export function filterUniquePlayers(players: Player[]) {
  const seen = new Set<string>();
  return players.filter((player) => {
    const key = normalizePlayerName(player.name);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function getPlayerRoleLabel(player: Player) {
  return player.manualRole || player.primaryRole || player.roleAnalysis.bestFitRole || 'Batter';
}

export function hasBowlingData(player: Player) {
  return Boolean(player.t20Bowling && player.t20Bowling.overs > 0);
}

export function getRoleCategoryFromLabel(roleLabel: string): PlayerCategory {
  const label = roleLabel.toLowerCase();
  if (label.includes('all')) return 'allrounder';
  if (label.includes('bowler')) return 'bowler';
  if (label.includes('no.6') || label.includes('no.7')) return 'allrounder';
  return 'batter';
}

export function getPlayerCategory(player: Player): PlayerCategory {
  const roleCategory = getRoleCategoryFromLabel(getPlayerRoleLabel(player));
  if (roleCategory !== 'batter') return roleCategory;
  if (hasBowlingData(player) && player.t20Batting.runs >= 250) return 'allrounder';
  return roleCategory;
}

export function playerNeedsBattingLens(player: Player) {
  return getPlayerCategory(player) !== 'bowler';
}

export function playerNeedsBowlingLens(player: Player) {
  return getPlayerCategory(player) !== 'batter' && hasBowlingData(player);
}

export const battingComparisonMetrics: ComparisonMetric[] = [
  { key: 'runs', label: 'Runs', higherBetter: true, getValue: (player) => player.t20Batting.runs },
  { key: 'average', label: 'Average', higherBetter: true, digits: 1, getValue: (player) => player.t20Batting.average },
  { key: 'strikeRate', label: 'Strike Rate', higherBetter: true, digits: 1, getValue: (player) => player.t20Batting.strikeRate },
  { key: 'powerplaySR', label: 'Powerplay SR', higherBetter: true, digits: 1, getValue: (player) => player.t20Batting.powerplaySR },
  { key: 'deathOversSR', label: 'Death SR', higherBetter: true, digits: 1, getValue: (player) => player.t20Batting.deathOversSR },
  { key: 'boundaryPercentage', label: 'Boundary %', higherBetter: true, digits: 1, getValue: (player) => player.t20Batting.boundaryPercentage },
  { key: 'dotBallPercentage', label: 'Dot Ball %', higherBetter: false, digits: 1, getValue: (player) => player.t20Batting.dotBallPercentage },
];

export const bowlingComparisonMetrics: ComparisonMetric[] = [
  { key: 'wickets', label: 'Wickets', higherBetter: true, getValue: (player) => player.t20Bowling?.wickets ?? 0 },
  { key: 'economy', label: 'Economy', higherBetter: false, digits: 1, getValue: (player) => player.t20Bowling?.economy ?? 0 },
  { key: 'bowlingAverage', label: 'Bowling Avg', higherBetter: false, digits: 1, getValue: (player) => player.t20Bowling?.bowlingAverage ?? 0 },
  { key: 'strikeRate', label: 'Bowling SR', higherBetter: false, digits: 1, getValue: (player) => player.t20Bowling?.strikeRate ?? 0 },
  { key: 'dotBallPercentage', label: 'Dot Ball %', higherBetter: true, digits: 1, getValue: (player) => player.t20Bowling?.dotBallPercentage ?? 0 },
  { key: 'wicketsPerMatch', label: 'Wickets/Match', higherBetter: true, digits: 2, getValue: (player) => player.t20Bowling?.wicketsPerMatch ?? 0 },
];

export function getComparisonGroups(playerA: Player, playerB: Player) {
  const groups: Array<{ key: 'batting' | 'bowling'; label: string; metrics: ComparisonMetric[] }> = [];

  if (playerNeedsBattingLens(playerA) || playerNeedsBattingLens(playerB)) {
    groups.push({ key: 'batting', label: 'Batting Lens', metrics: battingComparisonMetrics });
  }

  if (playerNeedsBowlingLens(playerA) || playerNeedsBowlingLens(playerB)) {
    groups.push({ key: 'bowling', label: 'Bowling Lens', metrics: bowlingComparisonMetrics });
  }

  if (!groups.length) {
    groups.push({ key: 'batting', label: 'Role Fit Lens', metrics: battingComparisonMetrics.slice(0, 4) });
  }

  return groups;
}

function average(values: number[]) {
  if (!values.length) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function clamp(value: number, min = 0, max = 100) {
  return Math.max(min, Math.min(max, value));
}

export function formatMetricValue(value: number, digits = 0) {
  if (!Number.isFinite(value)) return '0';
  return digits > 0 ? value.toFixed(digits) : Math.round(value).toString();
}

export function buildTeamSnapshot(players: Player[]): TeamSnapshot {
  const battingCore = [...players]
    .sort((a, b) => b.t20Batting.runs - a.t20Batting.runs)
    .slice(0, 6);
  const bowlingGroup = players.filter(playerNeedsBowlingLens);
  const finishers = players.filter((player) => {
    const label = getPlayerRoleLabel(player).toLowerCase();
    return label.includes('finish') || label.includes('all');
  });
  const allRounders = players.filter((player) => getPlayerCategory(player) === 'allrounder').length;
  const bowlingOptions = bowlingGroup.length;
  const battingPower = clamp(
    ((average(battingCore.map((player) => player.t20Batting.strikeRate)) - 100) * 0.8) +
      average(battingCore.map((player) => player.t20Batting.average)) +
      average(battingCore.map((player) => player.t20Batting.boundaryPercentage))
  );
  const bowlingControl = clamp(
    ((9.5 - average(bowlingGroup.map((player) => player.t20Bowling?.economy ?? 10))) * 10) +
      (average(bowlingGroup.map((player) => player.t20Bowling?.wicketsPerMatch ?? 0)) * 28) +
      (average(bowlingGroup.map((player) => player.t20Bowling?.dotBallPercentage ?? 0)) * 0.45)
  );
  const finishingPool = finishers.length ? finishers : battingCore;
  const finishing = clamp(
    ((average(finishingPool.map((player) => player.t20Batting.deathOversSR)) - 100) * 0.8) +
      finishers.length * 8
  );
  const balance = clamp(allRounders * 18 + bowlingOptions * 7 + Math.min(3, finishers.length) * 9);
  const fielding = clamp(
    average(players.map((player) => player.fielding.catches)) * 1.7 +
      average(players.map((player) => player.fielding.runOuts)) * 4 -
      average(players.map((player) => player.fielding.droppedCatches)) * 2.5
  );

  const strengthBullets: string[] = [];
  const weaknessBullets: string[] = [];

  if (battingPower >= 75) strengthBullets.push('Strong batting engine with reliable run volume and healthy strike rotation.');
  if (bowlingControl >= 72) strengthBullets.push('Bowling unit controls the game well through economy and wicket-taking output.');
  if (finishing >= 70) strengthBullets.push('Closing overs profile is strong, with enough death-over acceleration in the lower order.');
  if (balance >= 65) strengthBullets.push('Squad balance looks healthy with multiple all-round and matchup options.');
  if (fielding >= 55) strengthBullets.push('Fielding group adds pressure with safe catching and active run-out support.');

  if (battingPower < 62) weaknessBullets.push('Top-order batting needs more dependable production and strike-rate pressure.');
  if (bowlingOptions < 5) weaknessBullets.push(`Only ${bowlingOptions} credible bowling options are available, so workload balance is risky.`);
  if (bowlingControl < 60) weaknessBullets.push('Bowling control is thin, especially if the opposition stretches the innings deep.');
  if (finishing < 58) weaknessBullets.push('Death-over finishing looks light and may struggle to close out innings strongly.');
  if (allRounders < 2) weaknessBullets.push('The XI could use more all-round coverage for tactical flexibility.');
  if (fielding < 45) weaknessBullets.push('Fielding impact is below par and could cost pressure moments.');

  if (!strengthBullets.length) strengthBullets.push('The XI is competitive overall, but its edge comes more from balance than one dominant phase.');
  if (!weaknessBullets.length) weaknessBullets.push('No major structural weakness stands out, though matchup tuning will still matter.');

  return {
    battingPower,
    bowlingControl,
    finishing,
    balance,
    fielding,
    strengthBullets,
    weaknessBullets,
    bowlingOptions,
    allRounders,
  };
}
