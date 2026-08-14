import type { Player, Scout, ScoutRating, ActivityLog } from './types';
import { analyzePlayerRoles } from './role-algorithms';

function makePlayer(overrides: Partial<Player> & { name: string; id: string }): Player {
  const base: Player = {
    id: overrides.id,
    playerId: `PLY-${overrides.id}`,
    name: overrides.name,
    age: 26,
    nationality: 'India',
    battingHand: 'Right',
    bowlingType: 'None',
    primaryRole: 'Batter',
    t20Batting: {
      matches: 50, innings: 48, runs: 1500, average: 32, strikeRate: 138,
      ballsFaced: 1087, fours: 140, sixes: 75, dotBalls: 380,
      highestScore: 98, fifties: 12, hundreds: 0,
      powerplaySR: 142, middleOversSR: 130, deathOversSR: 155,
      spinSR: 145, paceSR: 135, dotBallPercentage: 35,
      boundaryPercentage: 18, ballsPerDismissal: 22,
    },
    fielding: { catches: 25, runOuts: 8, stumpings: 0, droppedCatches: 5 },
    addedByScout: 'scout-1',
    createdAt: '2024-06-15',
    roleAnalysis: { openerScore: 0, no3Score: 0, no4Score: 0, no5Score: 0, no6Score: 0, no7Score: 0, bowlerScore: 0, bestFitRole: '', roleFitConfidence: 0 },
    ...overrides,
  };
  base.roleAnalysis = analyzePlayerRoles(base);
  return base;
}

export const mockPlayers: Player[] = [
  makePlayer({
    id: '1', name: 'Vikram Rathore', age: 24, battingHand: 'Right', primaryRole: 'Opener',
    t20Batting: {
      matches: 62, innings: 60, runs: 2100, average: 36.2, strikeRate: 148,
      ballsFaced: 1419, fours: 210, sixes: 95, dotBalls: 400,
      highestScore: 112, fifties: 15, hundreds: 2,
      powerplaySR: 155, middleOversSR: 135, deathOversSR: 160,
      spinSR: 140, paceSR: 152, dotBallPercentage: 28,
      boundaryPercentage: 22, ballsPerDismissal: 26,
    },
  }),
  makePlayer({
    id: '2', name: 'Arjun Mehta', age: 28, battingHand: 'Left', primaryRole: 'No.3 Anchor',
    t20Batting: {
      matches: 75, innings: 72, runs: 2800, average: 40.5, strikeRate: 136,
      ballsFaced: 2059, fours: 260, sixes: 80, dotBalls: 620,
      highestScore: 105, fifties: 22, hundreds: 3,
      powerplaySR: 130, middleOversSR: 140, deathOversSR: 145,
      spinSR: 155, paceSR: 130, dotBallPercentage: 30,
      boundaryPercentage: 17, ballsPerDismissal: 28,
    },
  }),
  makePlayer({
    id: '3', name: 'Karan Singh', age: 25, battingHand: 'Right', primaryRole: 'Middle Order',
    t20Batting: {
      matches: 55, innings: 50, runs: 1600, average: 34, strikeRate: 142,
      ballsFaced: 1127, fours: 130, sixes: 85, dotBalls: 370,
      highestScore: 95, fifties: 10, hundreds: 0,
      powerplaySR: 128, middleOversSR: 145, deathOversSR: 158,
      spinSR: 175, paceSR: 128, dotBallPercentage: 33,
      boundaryPercentage: 19, ballsPerDismissal: 23,
    },
  }),
  makePlayer({
    id: '4', name: 'Rajesh Kumar', age: 27, battingHand: 'Right', primaryRole: 'Finisher',
    t20Batting: {
      matches: 48, innings: 40, runs: 1100, average: 30, strikeRate: 155,
      ballsFaced: 710, fours: 80, sixes: 70, dotBalls: 210,
      highestScore: 88, fifties: 6, hundreds: 0,
      powerplaySR: 125, middleOversSR: 140, deathOversSR: 175,
      spinSR: 150, paceSR: 158, dotBallPercentage: 30,
      boundaryPercentage: 24, ballsPerDismissal: 18,
    },
  }),
  makePlayer({
    id: '5', name: 'Deepak Chahar', age: 30, battingHand: 'Right', primaryRole: 'All-Rounder',
    bowlingType: 'Fast-Medium',
    t20Batting: {
      matches: 60, innings: 45, runs: 800, average: 22, strikeRate: 135,
      ballsFaced: 593, fours: 65, sixes: 40, dotBalls: 200,
      highestScore: 65, fifties: 3, hundreds: 0,
      powerplaySR: 120, middleOversSR: 130, deathOversSR: 162,
      spinSR: 128, paceSR: 140, dotBallPercentage: 34,
      boundaryPercentage: 16, ballsPerDismissal: 15,
    },
    t20Bowling: {
      matches: 60, innings: 58, overs: 210, wickets: 72, economy: 7.8,
      bowlingAverage: 22.8, strikeRate: 17.5, dotBalls: 520,
      dotBallPercentage: 41, maidens: 2, foursConceded: 120, sixesConceded: 55,
      paceKmph: 138, wicketsPerMatch: 1.2,
      powerplayEconomy: 7.2, middleOversEconomy: 7.5, deathOversEconomy: 9.2,
    },
  }),
  makePlayer({
    id: '6', name: 'Sunil Narine', age: 35, battingHand: 'Left', primaryRole: 'Bowling AR',
    bowlingType: 'Spin-Off',
    t20Batting: {
      matches: 80, innings: 55, runs: 900, average: 18, strikeRate: 165,
      ballsFaced: 545, fours: 70, sixes: 65, dotBalls: 180,
      highestScore: 75, fifties: 4, hundreds: 0,
      powerplaySR: 175, middleOversSR: 145, deathOversSR: 155,
      spinSR: 160, paceSR: 170, dotBallPercentage: 33,
      boundaryPercentage: 25, ballsPerDismissal: 10,
    },
    t20Bowling: {
      matches: 80, innings: 78, overs: 300, wickets: 95, economy: 6.5,
      bowlingAverage: 20.5, strikeRate: 19, dotBalls: 780,
      dotBallPercentage: 43, maidens: 5, foursConceded: 150, sixesConceded: 60,
      spinType: 'Off-spin', wicketsPerMatch: 1.19,
      powerplayEconomy: 5.8, middleOversEconomy: 6.2, deathOversEconomy: 8.0,
    },
  }),
  makePlayer({
    id: '7', name: 'Jasprit Bumrah', age: 29, battingHand: 'Right', primaryRole: 'Bowler',
    bowlingType: 'Fast',
    t20Batting: {
      matches: 70, innings: 15, runs: 50, average: 5, strikeRate: 80,
      ballsFaced: 63, fours: 4, sixes: 1, dotBalls: 45,
      highestScore: 12, fifties: 0, hundreds: 0,
      powerplaySR: 70, middleOversSR: 85, deathOversSR: 90,
      spinSR: 75, paceSR: 85, dotBallPercentage: 71,
      boundaryPercentage: 8, ballsPerDismissal: 6,
    },
    t20Bowling: {
      matches: 70, innings: 68, overs: 260, wickets: 98, economy: 6.2,
      bowlingAverage: 16.4, strikeRate: 15.9, dotBalls: 680,
      dotBallPercentage: 44, maidens: 4, foursConceded: 110, sixesConceded: 45,
      paceKmph: 148, wicketsPerMatch: 1.4,
      powerplayEconomy: 6.0, middleOversEconomy: 5.8, deathOversEconomy: 7.1,
    },
  }),
  makePlayer({
    id: '8', name: 'Rohit Sharma', age: 36, battingHand: 'Right', primaryRole: 'Opener',
    t20Batting: {
      matches: 150, innings: 148, runs: 4200, average: 32, strikeRate: 140,
      ballsFaced: 3000, fours: 380, sixes: 200, dotBalls: 850,
      highestScore: 118, fifties: 28, hundreds: 4,
      powerplaySR: 148, middleOversSR: 132, deathOversSR: 150,
      spinSR: 138, paceSR: 142, dotBallPercentage: 28,
      boundaryPercentage: 20, ballsPerDismissal: 20,
    },
  }),
  makePlayer({
    id: '9', name: 'Prithvi Shaw', age: 24, battingHand: 'Right', primaryRole: 'Opener',
    t20Batting: {
      matches: 35, innings: 34, runs: 1050, average: 31, strikeRate: 152,
      ballsFaced: 691, fours: 120, sixes: 45, dotBalls: 200,
      highestScore: 99, fifties: 8, hundreds: 0,
      powerplaySR: 162, middleOversSR: 138, deathOversSR: 148,
      spinSR: 135, paceSR: 160, dotBallPercentage: 29,
      boundaryPercentage: 24, ballsPerDismissal: 20,
    },
  }),
  makePlayer({
    id: '10', name: 'Ravindra Jadeja', age: 34, battingHand: 'Left', primaryRole: 'All-Rounder',
    bowlingType: 'Left-arm-orthodox',
    t20Batting: {
      matches: 65, innings: 50, runs: 1000, average: 25, strikeRate: 132,
      ballsFaced: 758, fours: 75, sixes: 45, dotBalls: 260,
      highestScore: 62, fifties: 4, hundreds: 0,
      powerplaySR: 115, middleOversSR: 128, deathOversSR: 158,
      spinSR: 140, paceSR: 125, dotBallPercentage: 34,
      boundaryPercentage: 16, ballsPerDismissal: 15,
    },
    t20Bowling: {
      matches: 65, innings: 62, overs: 230, wickets: 55, economy: 7.2,
      bowlingAverage: 30, strikeRate: 25, dotBalls: 510,
      dotBallPercentage: 37, maidens: 3, foursConceded: 95, sixesConceded: 40,
      spinType: 'Left-arm orthodox', wicketsPerMatch: 0.85,
      powerplayEconomy: 6.8, middleOversEconomy: 7.0, deathOversEconomy: 8.5,
    },
  }),
];

export const mockScouts: Scout[] = [
  { id: 'scout-1', scoutId: 'SCT-001', name: 'Ramesh Powar', email: 'ramesh@scout.com', franchise: 'Mumbai Indians', region: 'Western India', totalPlayersAdded: 15, totalRatingsSubmitted: 42, accuracyScore: 87, isActive: true, joinedAt: '2023-01-15', lastActive: '2024-12-10' },
  { id: 'scout-2', scoutId: 'SCT-002', name: 'Venkat Prasad', email: 'venkat@scout.com', franchise: 'Chennai Super Kings', region: 'Southern India', totalPlayersAdded: 22, totalRatingsSubmitted: 58, accuracyScore: 92, isActive: true, joinedAt: '2023-03-20', lastActive: '2024-12-12' },
  { id: 'scout-3', scoutId: 'SCT-003', name: 'Amit Mishra', email: 'amit@scout.com', franchise: 'Delhi Capitals', region: 'Northern India', totalPlayersAdded: 8, totalRatingsSubmitted: 25, accuracyScore: 74, isActive: true, joinedAt: '2023-06-10', lastActive: '2024-12-08' },
  { id: 'scout-4', scoutId: 'SCT-004', name: 'Sanjay Bangar', email: 'sanjay@scout.com', franchise: 'Royal Challengers', region: 'Central India', totalPlayersAdded: 18, totalRatingsSubmitted: 35, accuracyScore: 81, isActive: false, joinedAt: '2023-02-01', lastActive: '2024-10-15' },
  { id: 'scout-5', scoutId: 'SCT-005', name: 'Lalchand Rajput', email: 'lalchand@scout.com', franchise: 'Rajasthan Royals', region: 'Western India', totalPlayersAdded: 12, totalRatingsSubmitted: 30, accuracyScore: 88, isActive: true, joinedAt: '2023-04-15', lastActive: '2024-12-11' },
];

export const mockRatings: ScoutRating[] = [
  { id: 'r1', scoutId: 'scout-1', scoutName: 'Ramesh Powar', playerId: '1', playerName: 'Vikram Rathore', battingRating: 9, bowlingRating: 3, fieldingRating: 7, mentalToughness: 8, roleFitRating: 9, strengthsObserved: ['Aggressive opener', 'Powerplay dominance', 'Clean striker'], weaknessesObserved: ['Short ball vulnerability', 'Spin in middle overs'], technicalComments: 'Exceptional talent with room to improve against quality spin.', fitnessLevel: 'Excellent', recommendedRole: 'Opener', recommendedFormat: 'T20', overallRecommendation: 'Highly Recommend', submittedAt: '2024-12-01' },
  { id: 'r2', scoutId: 'scout-2', scoutName: 'Venkat Prasad', playerId: '1', playerName: 'Vikram Rathore', battingRating: 8, bowlingRating: 2, fieldingRating: 8, mentalToughness: 7, roleFitRating: 8, strengthsObserved: ['Fast scoring', 'Athletic fielder'], weaknessesObserved: ['Inconsistent against left-arm pace'], technicalComments: 'Strong opener prospect for T20 franchises.', fitnessLevel: 'Excellent', recommendedRole: 'Opener', recommendedFormat: 'T20', overallRecommendation: 'Highly Recommend', submittedAt: '2024-12-03' },
  { id: 'r3', scoutId: 'scout-1', scoutName: 'Ramesh Powar', playerId: '3', playerName: 'Karan Singh', battingRating: 7, bowlingRating: 4, fieldingRating: 6, mentalToughness: 7, roleFitRating: 8, strengthsObserved: ['Spin destroyer', 'Middle overs stability'], weaknessesObserved: ['Slow starter', 'Below par against yorkers'], technicalComments: 'Ideal No.4 for spin-heavy surfaces.', fitnessLevel: 'Good', recommendedRole: 'No.4', recommendedFormat: 'T20', overallRecommendation: 'Recommend', submittedAt: '2024-12-05' },
  { id: 'r4', scoutId: 'scout-3', scoutName: 'Amit Mishra', playerId: '4', playerName: 'Rajesh Kumar', battingRating: 8, bowlingRating: 2, fieldingRating: 5, mentalToughness: 6, roleFitRating: 7, strengthsObserved: ['Explosive finisher', 'Six-hitting ability'], weaknessesObserved: ['Inconsistent', 'Poor runner between wickets'], technicalComments: 'High ceiling but needs to improve consistency.', fitnessLevel: 'Good', recommendedRole: 'Finisher', recommendedFormat: 'T20', overallRecommendation: 'Conditional', submittedAt: '2024-12-07' },
  { id: 'r5', scoutId: 'scout-2', scoutName: 'Venkat Prasad', playerId: '7', playerName: 'Jasprit Bumrah', battingRating: 2, bowlingRating: 10, fieldingRating: 7, mentalToughness: 10, roleFitRating: 10, strengthsObserved: ['Yorker specialist', 'Death bowling mastery', 'Unorthodox action'], weaknessesObserved: ['Injury prone'], technicalComments: 'Best T20 bowler in the world. No weaknesses in bowling.', fitnessLevel: 'Good', recommendedRole: 'Bowler', recommendedFormat: 'All', overallRecommendation: 'Highly Recommend', submittedAt: '2024-12-08' },
];

export const mockActivityLogs: ActivityLog[] = [
  { id: 'a1', scoutId: 'scout-1', scoutName: 'Ramesh Powar', actionType: 'PLAYER_ADDED', playerId: '1', playerName: 'Vikram Rathore', details: 'Added new opener prospect from Ranji Trophy', timestamp: '2024-12-10T14:30:00Z' },
  { id: 'a2', scoutId: 'scout-2', scoutName: 'Venkat Prasad', actionType: 'RATING_SUBMITTED', playerId: '1', playerName: 'Vikram Rathore', details: 'Submitted rating after IPL match vs CSK', timestamp: '2024-12-10T12:15:00Z' },
  { id: 'a3', scoutId: 'scout-3', scoutName: 'Amit Mishra', actionType: 'PLAYER_ADDED', playerId: '4', playerName: 'Rajesh Kumar', details: 'Added finisher from domestic T20 league', timestamp: '2024-12-09T18:45:00Z' },
  { id: 'a4', scoutId: 'scout-1', scoutName: 'Ramesh Powar', actionType: 'RATING_SUBMITTED', playerId: '3', playerName: 'Karan Singh', details: 'Post-match assessment from practice game', timestamp: '2024-12-09T10:00:00Z' },
  { id: 'a5', scoutId: 'scout-5', scoutName: 'Lalchand Rajput', actionType: 'PLAYER_ADDED', playerId: '9', playerName: 'Prithvi Shaw', details: 'Added aggressive opener from Mumbai', timestamp: '2024-12-08T16:20:00Z' },
  { id: 'a6', scoutId: 'scout-2', scoutName: 'Venkat Prasad', actionType: 'RATING_SUBMITTED', playerId: '7', playerName: 'Jasprit Bumrah', details: 'Updated rating after international performance', timestamp: '2024-12-08T09:30:00Z' },
  { id: 'a7', scoutId: 'scout-4', scoutName: 'Sanjay Bangar', actionType: 'PLAYER_UPDATED', playerId: '5', playerName: 'Deepak Chahar', details: 'Updated bowling stats post-series', timestamp: '2024-12-07T11:00:00Z' },
  { id: 'a8', scoutId: 'scout-3', scoutName: 'Amit Mishra', actionType: 'RATING_SUBMITTED', playerId: '4', playerName: 'Rajesh Kumar', details: 'Rating after domestic finals', timestamp: '2024-12-07T15:30:00Z' },
];
