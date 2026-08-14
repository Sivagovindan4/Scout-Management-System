import type { Player } from './types.js';

export function calculateOpenerScore(player: Player): number {
  const t20 = player.t20Batting;
  let score = 0;
  const w = { powerplaySR: 0.35, strikeRate: 0.30, boundaryPercentage: 0.20, dotBallPercentage: 0.15 };

  if (t20.powerplaySR >= 150) score += w.powerplaySR * 100;
  else if (t20.powerplaySR >= 140) score += w.powerplaySR * 85;
  else if (t20.powerplaySR >= 130) score += w.powerplaySR * 70;
  else score += w.powerplaySR * 50;

  if (t20.strikeRate >= 150) score += w.strikeRate * 100;
  else if (t20.strikeRate >= 140) score += w.strikeRate * 85;
  else if (t20.strikeRate >= 130) score += w.strikeRate * 70;
  else score += w.strikeRate * 50;

  if (t20.boundaryPercentage >= 20) score += w.boundaryPercentage * 100;
  else if (t20.boundaryPercentage >= 16) score += w.boundaryPercentage * 80;
  else score += w.boundaryPercentage * 60;

  if (t20.dotBallPercentage <= 28) score += w.dotBallPercentage * 100;
  else if (t20.dotBallPercentage <= 32) score += w.dotBallPercentage * 80;
  else score += w.dotBallPercentage * 60;

  return Math.round(score);
}

export function calculateNo3Score(player: Player): number {
  const t20 = player.t20Batting;
  let score = 0;
  const w = { average: 0.40, strikeRate: 0.25, ballsPerDismissal: 0.20, middleOversSR: 0.15 };

  if (t20.average >= 35) score += w.average * 100;
  else if (t20.average >= 30) score += w.average * 85;
  else if (t20.average >= 25) score += w.average * 70;
  else score += w.average * 50;

  if (t20.strikeRate >= 140) score += w.strikeRate * 100;
  else if (t20.strikeRate >= 130) score += w.strikeRate * 85;
  else if (t20.strikeRate >= 120) score += w.strikeRate * 70;
  else score += w.strikeRate * 50;

  if (t20.ballsPerDismissal >= 25) score += w.ballsPerDismissal * 100;
  else if (t20.ballsPerDismissal >= 20) score += w.ballsPerDismissal * 85;
  else score += w.ballsPerDismissal * 60;

  if (t20.middleOversSR >= 135) score += w.middleOversSR * 100;
  else if (t20.middleOversSR >= 125) score += w.middleOversSR * 80;
  else score += w.middleOversSR * 60;

  return Math.round(score);
}

export function calculateNo4Score(player: Player): number {
  const t20 = player.t20Batting;
  let score = 0;
  const w = { strikeRate: 0.35, spinSR: 0.25, boundaryPercentage: 0.20, deathSR: 0.20 };

  if (t20.strikeRate >= 145) score += w.strikeRate * 100;
  else if (t20.strikeRate >= 135) score += w.strikeRate * 85;
  else if (t20.strikeRate >= 125) score += w.strikeRate * 70;
  else score += w.strikeRate * 50;

  if (t20.spinSR >= 160) score += w.spinSR * 100;
  else if (t20.spinSR >= 145) score += w.spinSR * 85;
  else if (t20.spinSR >= 130) score += w.spinSR * 70;
  else score += w.spinSR * 50;

  if (t20.boundaryPercentage >= 18) score += w.boundaryPercentage * 100;
  else if (t20.boundaryPercentage >= 15) score += w.boundaryPercentage * 80;
  else score += w.boundaryPercentage * 60;

  if (t20.deathOversSR >= 155) score += w.deathSR * 100;
  else if (t20.deathOversSR >= 145) score += w.deathSR * 80;
  else score += w.deathSR * 60;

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
  else if (t20Bowl.dotBallPercentage >= 40) score += w.dotBallPercentage * 85;
  else if (t20Bowl.dotBallPercentage >= 35) score += w.dotBallPercentage * 70;
  else score += w.dotBallPercentage * 50;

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
  const opener = calculateOpenerScore(player);
  const no3 = calculateNo3Score(player);
  const no4 = calculateNo4Score(player);
  const no5 = calculateNo5Score(player);
  const no6 = calculateNo6Score(player);
  const no7 = calculateNo7Score(player);
  const bowler = calculateBowlerScore(player);

  const scores: Array<[string, number]> = [
    ['Opener', opener],
    ['No.3', no3],
    ['No.4', no4],
    ['No.5', no5],
    ['No.6', no6],
    ['No.7', no7],
    ['Bowler', bowler]
  ];

  scores.sort((a, b) => b[1] - a[1]);
  const [bestFitRole, bestScore] = scores[0];
  const secondBest = scores[1]?.[1] ?? 0;

  // Confidence should reflect both absolute fit (bestScore) and separation (bestScore-secondBest).
  // Avoid a hard 40% floor which makes many players appear identical.
  const spread = Math.max(0, bestScore - secondBest);
  const roleFitConfidence = Math.round(
    Math.max(25, Math.min(95, 25 + bestScore * 0.45 + spread * 1.0))
  );

  return {
    openerScore: opener,
    no3Score: no3,
    no4Score: no4,
    no5Score: no5,
    no6Score: no6,
    no7Score: no7,
    bowlerScore: bowler,
    bestFitRole,
    roleFitConfidence
  };
}

export function generateBlindSpotInsights(playerA: Player, playerB: Player): string[] {
  const insights: string[] = [];

  if (Math.abs(playerA.t20Batting.strikeRate - playerB.t20Batting.strikeRate) > 15) {
    insights.push(
      `${playerA.name} (${playerA.t20Batting.strikeRate} SR) offers significantly different tempo compared to ${playerB.name} (${playerB.t20Batting.strikeRate} SR). Consider lineup balance.`
    );
  }

  if (playerA.t20Bowling && playerB.t20Bowling) {
    if (Math.abs(playerA.t20Bowling.economy - playerB.t20Bowling.economy) > 1.0) {
      insights.push(
        `Bowling control differs: ${playerA.name} (${playerA.t20Bowling.economy} econ) vs ${playerB.name} (${playerB.t20Bowling.economy} econ).`
      );
    }
  }

  if (playerA.roleAnalysis.bestFitRole !== playerB.roleAnalysis.bestFitRole) {
    insights.push(
      `Role fit differs: ${playerA.name} projects as ${playerA.roleAnalysis.bestFitRole}, while ${playerB.name} fits best at ${playerB.roleAnalysis.bestFitRole}.`
    );
  }

  if (playerA.t20Batting.dotBallPercentage > 35 && playerB.t20Batting.dotBallPercentage < 30) {
    insights.push(
      `${playerA.name} has a higher dot-ball % (${playerA.t20Batting.dotBallPercentage}%) compared to ${playerB.name} (${playerB.t20Batting.dotBallPercentage}%). May impact powerplay momentum.`
    );
  }

  if (playerA.t20Batting.boundaryPercentage > 20 && playerB.t20Batting.boundaryPercentage < 16) {
    insights.push(
      `${playerA.name} is a more consistent boundary hitter (${playerA.t20Batting.boundaryPercentage}%) than ${playerB.name} (${playerB.t20Batting.boundaryPercentage}%).`
    );
  }

  return insights;
}
