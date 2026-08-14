import type { Player } from './types';

export function calculateOpenerScore(player: Player): number {
  const t20 = player.t20Batting;
  let score = 0;
  const w = { strikeRate: 0.30, average: 0.25, powerplaySR: 0.25, boundaryPercentage: 0.20 };

  if (t20.strikeRate >= 145) score += w.strikeRate * 100;
  else if (t20.strikeRate >= 135) score += w.strikeRate * 80;
  else if (t20.strikeRate >= 125) score += w.strikeRate * 60;
  else score += w.strikeRate * 40;

  if (t20.average >= 35) score += w.average * 100;
  else if (t20.average >= 30) score += w.average * 80;
  else if (t20.average >= 25) score += w.average * 60;
  else score += w.average * 40;

  if (t20.powerplaySR >= 150) score += w.powerplaySR * 100;
  else if (t20.powerplaySR >= 140) score += w.powerplaySR * 80;
  else if (t20.powerplaySR >= 130) score += w.powerplaySR * 60;
  else score += w.powerplaySR * 40;

  if (t20.boundaryPercentage >= 20) score += w.boundaryPercentage * 100;
  else if (t20.boundaryPercentage >= 15) score += w.boundaryPercentage * 80;
  else score += w.boundaryPercentage * 60;

  return Math.round(score);
}

export function calculateNo3Score(player: Player): number {
  const t20 = player.t20Batting;
  let score = 0;
  const w = { strikeRate: 0.30, average: 0.30, dotBallPercentage: 0.25, ballsPerDismissal: 0.15 };

  if (t20.strikeRate >= 135) score += w.strikeRate * 100;
  else if (t20.strikeRate >= 125) score += w.strikeRate * 80;
  else score += w.strikeRate * 60;

  if (t20.average >= 38) score += w.average * 100;
  else if (t20.average >= 33) score += w.average * 80;
  else score += w.average * 60;

  if (t20.dotBallPercentage <= 30) score += w.dotBallPercentage * 100;
  else if (t20.dotBallPercentage <= 35) score += w.dotBallPercentage * 80;
  else if (t20.dotBallPercentage <= 40) score += w.dotBallPercentage * 60;
  else score += w.dotBallPercentage * 40;

  if (t20.ballsPerDismissal >= 25) score += w.ballsPerDismissal * 100;
  else if (t20.ballsPerDismissal >= 20) score += w.ballsPerDismissal * 80;
  else score += w.ballsPerDismissal * 60;

  return Math.round(score);
}

export function calculateNo4Score(player: Player): number {
  const t20 = player.t20Batting;
  let score = 0;
  const w = { overallSR: 0.25, spinSR: 0.35, average: 0.20, middleOversSR: 0.20 };

  if (t20.strikeRate >= 140) score += w.overallSR * 100;
  else if (t20.strikeRate >= 130) score += w.overallSR * 80;
  else score += w.overallSR * 60;

  if (t20.spinSR >= 170) score += w.spinSR * 100;
  else if (t20.spinSR >= 150) score += w.spinSR * 80;
  else if (t20.spinSR >= 130) score += w.spinSR * 60;
  else score += w.spinSR * 40;

  if (t20.average >= 32) score += w.average * 100;
  else if (t20.average >= 28) score += w.average * 80;
  else score += w.average * 60;

  if (t20.middleOversSR >= 140) score += w.middleOversSR * 100;
  else if (t20.middleOversSR >= 130) score += w.middleOversSR * 80;
  else score += w.middleOversSR * 60;

  return Math.round(score);
}

export function calculateNo5Score(player: Player): number {
  const t20 = player.t20Batting;
  let score = 0;
  const w = { deathSR: 0.40, sixesPerMatch: 0.35, boundaryPercentage: 0.25 };

  if (t20.deathOversSR >= 165) score += w.deathSR * 100;
  else if (t20.deathOversSR >= 150) score += w.deathSR * 80;
  else if (t20.deathOversSR >= 140) score += w.deathSR * 60;
  else score += w.deathSR * 40;

  const sixesPerMatch = t20.sixes / (t20.matches || 1);
  if (sixesPerMatch >= 2.5) score += w.sixesPerMatch * 100;
  else if (sixesPerMatch >= 2.0) score += w.sixesPerMatch * 80;
  else if (sixesPerMatch >= 1.5) score += w.sixesPerMatch * 60;
  else score += w.sixesPerMatch * 40;

  if (t20.boundaryPercentage >= 22) score += w.boundaryPercentage * 100;
  else if (t20.boundaryPercentage >= 18) score += w.boundaryPercentage * 80;
  else score += w.boundaryPercentage * 60;

  return Math.round(score);
}

export function calculateNo6Score(player: Player): number {
  const t20Bat = player.t20Batting;
  const t20Bowl = player.t20Bowling;
  if (!t20Bowl || !t20Bowl.overs) return 0;

  let score = 0;
  const w = { deathSR: 0.30, sixesPerMatch: 0.20, bowlingEconomy: 0.30, wicketsPerMatch: 0.20 };

  if (t20Bat.deathOversSR >= 160) score += w.deathSR * 100;
  else if (t20Bat.deathOversSR >= 150) score += w.deathSR * 80;
  else score += w.deathSR * 60;

  const sixesPerMatch = t20Bat.sixes / (t20Bat.matches || 1);
  if (sixesPerMatch >= 2.0) score += w.sixesPerMatch * 100;
  else if (sixesPerMatch >= 1.5) score += w.sixesPerMatch * 80;
  else score += w.sixesPerMatch * 60;

  if (t20Bowl.economy <= 7.5) score += w.bowlingEconomy * 100;
  else if (t20Bowl.economy <= 8.5) score += w.bowlingEconomy * 80;
  else if (t20Bowl.economy <= 9.5) score += w.bowlingEconomy * 60;
  else score += w.bowlingEconomy * 40;

  if (t20Bowl.wicketsPerMatch >= 1.0) score += w.wicketsPerMatch * 100;
  else if (t20Bowl.wicketsPerMatch >= 0.7) score += w.wicketsPerMatch * 80;
  else score += w.wicketsPerMatch * 60;

  return Math.round(score);
}

export function calculateNo7Score(player: Player): number {
  const t20Bat = player.t20Batting;
  const t20Bowl = player.t20Bowling;
  if (!t20Bowl || !t20Bowl.overs) return 0;

  let score = 0;
  const w = { bowlingEconomy: 0.35, wicketsPerMatch: 0.30, battingSR: 0.20, dotBallPercentage: 0.15 };

  if (t20Bowl.economy <= 7.0) score += w.bowlingEconomy * 100;
  else if (t20Bowl.economy <= 7.5) score += w.bowlingEconomy * 90;
  else if (t20Bowl.economy <= 8.0) score += w.bowlingEconomy * 70;
  else score += w.bowlingEconomy * 50;

  if (t20Bowl.wicketsPerMatch >= 1.5) score += w.wicketsPerMatch * 100;
  else if (t20Bowl.wicketsPerMatch >= 1.0) score += w.wicketsPerMatch * 90;
  else if (t20Bowl.wicketsPerMatch >= 0.7) score += w.wicketsPerMatch * 70;
  else score += w.wicketsPerMatch * 50;

  if (t20Bat.strikeRate >= 130) score += w.battingSR * 100;
  else if (t20Bat.strikeRate >= 120) score += w.battingSR * 80;
  else if (t20Bat.strikeRate >= 110) score += w.battingSR * 60;
  else score += w.battingSR * 40;

  if (t20Bowl.dotBallPercentage >= 45) score += w.dotBallPercentage * 100;
  else if (t20Bowl.dotBallPercentage >= 40) score += w.dotBallPercentage * 80;
  else score += w.dotBallPercentage * 60;

  return Math.round(score);
}

export function calculateBowlerScore(player: Player): number {
  const t20Bowl = player.t20Bowling;
  if (!t20Bowl || !t20Bowl.overs) return 0;

  let score = 0;
  const w = { economy: 0.35, wicketsPerMatch: 0.30, dotBallPercentage: 0.20, strikeRate: 0.15 };

  if (t20Bowl.economy <= 6.5) score += w.economy * 100;
  else if (t20Bowl.economy <= 7.0) score += w.economy * 90;
  else if (t20Bowl.economy <= 7.5) score += w.economy * 75;
  else if (t20Bowl.economy <= 8.0) score += w.economy * 60;
  else score += w.economy * 40;

  if (t20Bowl.wicketsPerMatch >= 1.5) score += w.wicketsPerMatch * 100;
  else if (t20Bowl.wicketsPerMatch >= 1.2) score += w.wicketsPerMatch * 90;
  else if (t20Bowl.wicketsPerMatch >= 1.0) score += w.wicketsPerMatch * 75;
  else score += w.wicketsPerMatch * 60;

  if (t20Bowl.dotBallPercentage >= 45) score += w.dotBallPercentage * 100;
  else if (t20Bowl.dotBallPercentage >= 40) score += w.dotBallPercentage * 85;
  else if (t20Bowl.dotBallPercentage >= 35) score += w.dotBallPercentage * 70;
  else score += w.dotBallPercentage * 50;

  if (t20Bowl.strikeRate <= 15) score += w.strikeRate * 100;
  else if (t20Bowl.strikeRate <= 18) score += w.strikeRate * 85;
  else if (t20Bowl.strikeRate <= 21) score += w.strikeRate * 70;
  else score += w.strikeRate * 50;

  return Math.round(score);
}

export function analyzePlayerRoles(player: Player): Player['roleAnalysis'] {
  const roleScores = {
    opener: calculateOpenerScore(player),
    no3: calculateNo3Score(player),
    no4: calculateNo4Score(player),
    no5: calculateNo5Score(player),
    no6: calculateNo6Score(player),
    no7: calculateNo7Score(player),
    bowler: calculateBowlerScore(player),
  };

  const sorted = Object.entries(roleScores).sort((a, b) => b[1] - a[1]);
  const bestFitRole = sorted[0][0];
  const confidenceGap = sorted[0][1] - sorted[1][1];
  const confidence = Math.min(100, 50 + confidenceGap);

  const roleLabels: Record<string, string> = {
    opener: 'Opener', no3: 'No.3 Anchor', no4: 'No.4 Spin Destroyer',
    no5: 'No.5 Finisher', no6: 'No.6 Finishing AR', no7: 'No.7 Bowling AR', bowler: 'Bowler',
  };

  return {
    openerScore: roleScores.opener,
    no3Score: roleScores.no3,
    no4Score: roleScores.no4,
    no5Score: roleScores.no5,
    no6Score: roleScores.no6,
    no7Score: roleScores.no7,
    bowlerScore: roleScores.bowler,
    bestFitRole: roleLabels[bestFitRole] || bestFitRole,
    roleFitConfidence: Math.round(confidence),
  };
}

export function generateBlindSpotInsights(playerA: Player, playerB: Player): string[] {
  const insights: string[] = [];
  const a = playerA.t20Batting;
  const b = playerB.t20Batting;

  if (a.strikeRate > b.strikeRate + 10 && b.spinSR > a.spinSR + 20) {
    insights.push(`⚠️ ${playerA.name} has a higher overall strike rate, but ${playerB.name} has significantly better spin handling (Spin SR: ${b.spinSR} vs ${a.spinSR}). Against spin-heavy attacks, ${playerB.name} may be the superior choice.`);
  }

  if (a.deathOversSR > b.deathOversSR + 15) {
    insights.push(`⚠️ ${playerA.name} excels in death overs (SR: ${a.deathOversSR} vs ${b.deathOversSR}). If you need a finisher, ${playerA.name} is clearly better.`);
  }

  if (Math.abs(a.strikeRate - b.strikeRate) < 5 && Math.abs(a.average - b.average) < 3) {
    insights.push(`⚠️ Both players have very similar stats. Look at scout consensus and match context to differentiate.`);
  }

  if (a.dotBallPercentage > b.dotBallPercentage + 5) {
    insights.push(`⚠️ ${playerA.name} has a higher dot ball percentage (${a.dotBallPercentage}% vs ${b.dotBallPercentage}%), suggesting pressure-building difficulties in the middle overs.`);
  }

  if (playerA.t20Bowling && !playerB.t20Bowling) {
    insights.push(`⚠️ ${playerA.name} offers bowling utility while ${playerB.name} is a pure batter. For team balance, ${playerA.name} provides more flexibility.`);
  }

  if (insights.length === 0) {
    insights.push(`Both players have comparable profiles. Consider team composition needs and format-specific requirements.`);
  }

  return insights;
}
