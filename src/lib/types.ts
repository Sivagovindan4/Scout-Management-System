export interface T20BattingStats {
  matches: number;
  innings: number;
  runs: number;
  average: number;
  strikeRate: number;
  ballsFaced: number;
  fours: number;
  sixes: number;
  dotBalls: number;
  highestScore: number;
  fifties: number;
  hundreds: number;
  powerplaySR: number;
  middleOversSR: number;
  deathOversSR: number;
  spinSR: number;
  paceSR: number;
  dotBallPercentage: number;
  boundaryPercentage: number;
  ballsPerDismissal: number;
}

export interface T20BowlingStats {
  matches: number;
  innings: number;
  overs: number;
  wickets: number;
  economy: number;
  bowlingAverage: number;
  strikeRate: number;
  dotBalls: number;
  dotBallPercentage: number;
  maidens: number;
  foursConceded: number;
  sixesConceded: number;
  paceKmph?: number;
  spinType?: string;
  wicketsPerMatch: number;
  powerplayEconomy: number;
  middleOversEconomy: number;
  deathOversEconomy: number;
}

export interface FieldingStats {
  catches: number;
  runOuts: number;
  stumpings: number;
  droppedCatches: number;
}

export interface RoleAnalysis {
  openerScore: number;
  no3Score: number;
  no4Score: number;
  no5Score: number;
  no6Score: number;
  no7Score: number;
  bowlerScore: number;
  bestFitRole: string;
  roleFitConfidence: number;
}

export interface Player {
  id: string;
  playerId: string;
  name: string;
  age: number;
  nationality: string;
  battingHand: 'Right' | 'Left';
  bowlingType: string;
  primaryRole: string;
  secondaryRole?: string;
  manualRole?: string;
  t20Batting: T20BattingStats;
  t20Bowling?: T20BowlingStats;
  fielding: FieldingStats;
  customFields?: Record<string, unknown>;
  addedByScout: string;
  createdAt: string;
  roleAnalysis: RoleAnalysis;
}

export interface Scout {
  id: string;
  scoutId: string;
  name: string;
  email: string;
  franchise: string;
  region: string;
  totalPlayersAdded: number;
  totalRatingsSubmitted: number;
  accuracyScore: number;
  isActive: boolean;
  joinedAt: string;
  lastActive: string;
}

export interface ScoutRating {
  id: string;
  scoutId: string;
  scoutName: string;
  playerId: string;
  playerName: string;
  battingRating: number;
  bowlingRating: number;
  fieldingRating: number;
  mentalToughness: number;
  roleFitRating: number;
  strengthsObserved: string[];
  weaknessesObserved: string[];
  technicalComments: string;
  fitnessLevel: string;
  recommendedRole: string;
  recommendedFormat: string;
  overallRecommendation: string;
  submittedAt: string;
}

export interface ActivityLog {
  id: string;
  scoutId: string;
  scoutName: string;
  actionType: 'PLAYER_ADDED' | 'RATING_SUBMITTED' | 'RATING_UPDATED' | 'PLAYER_UPDATED' | 'SCOUT_ADDED' | 'SCOUT_REMOVED';
  playerId?: string;
  playerName?: string;
  details: string;
  timestamp: string;
}

export type UserRole = 'admin' | 'scout';
