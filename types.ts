
export interface MatchInput {
  query: string;
}

export interface TeamSummary {
  name: string;
  position: string;
  points: string;
  form: string[]; // ["W", "L", "D", ...]
  stakes: string;
  absentees: string;
  strengths: string[]; // Nouvelles forces tactiques
  weaknesses: string[]; // Nouvelles faiblesses tactiques
}

export interface MatchStat {
  date: string;
  opponent: string;
  isHome: boolean;
  result: string; // "2-1"
  win: boolean;
  corners: number;
  shots: number;
  shotsOnTarget: number;
  goalsFor: number;
  goalsAgainst: number;
  xg: number;
  possession: number; // e.g. 55 for 55%
  fouls: number;
  yellowCards: number;
  redCards: number;
}

export interface H2HMatch {
  date: string;
  score: string;
  homeTeam: string; // To determine if Team A was home
  corners: string; // "10-7"
  shots: string; // "15-11"
  shotsOnTarget: string; // "7-5"
  xg: string; // "2.1-1.3"
  possession: string; // "55-45"
  fouls: string; // "12-15"
  cards: string; // "2-3"
}

export interface ComparisonRow {
  label: string;
  teamAValue: string | number;
  teamBValue: string | number;
  advantage: 'A' | 'B' | 'Equal';
  unit?: string;
}

export interface KeyPlayer {
  name: string;
  position: string;
  stats: string;
}

export interface MarketProb {
  label: string;
  probability: number;
}

export interface TeamDetailedProbs {
  corners: MarketProb;
  shots: MarketProb;
  sot: MarketProb;
  goals: MarketProb;
  possession: MarketProb;
  fouls: MarketProb;
  cards: MarketProb;
}

export interface Prediction {
  score: string;
  probabilities: {
    homeWin: number;
    draw: number;
    awayWin: number;
    noDraw: number; // Probability of 12 (either team wins)
  };
  reasoning: string;
}

export interface BettingTip {
  type: string;
  market: string;
  confidence: 1 | 2 | 3 | 4 | 5;
  odds: string;
  reason: string;
}

export interface SafeBet {
  selection: string;
  odds: number;
  probability: number; // e.g. 85
  reason: string;
}

export interface LucarneBetOption {
  match: string;
  option: string;
  probability: number;
  confidence: 'Faible' | 'Moyenne' | 'Forte';
  goalCapacity: string;
  analysis: string;
  recommendation: string;
  odds: string;
}

export interface LucarneData {
  generalConfidence: 'Faible' | 'Moyenne' | 'Forte';
  betOptions: LucarneBetOption[];
  detailedAnalysis: {
    form: string;
    attackDefense: string;
    homeAway: string;
    keyStats: string;
    h2h: string;
    absences: string;
    context: string;
    scenarios: string[];
  };
  methodology: string;
}

export interface PreMatchStats {
  homeWinProb: number;
  drawProb: number;
  awayWinProb: number;
  over25Prob: number;
  bttsProb: number;
  expectedGoalsHome: number;
  expectedGoalsAway: number;
}

export interface HistoricalTrend {
  description: string;
  winRate: number; // e.g. 75 for 75%
  matchesAnalyzed: number;
}

export interface AnalysisData {
  teamASummary: TeamSummary;
  teamBSummary: TeamSummary;
  detailedProbsA: TeamDetailedProbs;
  detailedProbsB: TeamDetailedProbs;
  last5A: MatchStat[];
  last5B: MatchStat[];
  h2h: H2HMatch[];
  h2hSummary: {
    record: string; // "A: 3W-1D-1L"
    avgCorners: string;
    avgShots: string;
    trend: string;
  };
  comparison: ComparisonRow[];
  keyPlayersA: KeyPlayer[];
  keyPlayersB: KeyPlayer[];
  trends: string[];
  prediction: Prediction;
  tips: BettingTip[];
  safeBets: SafeBet[];
  reliabilityScore: number; // Score de fiabilité global 0-100
  matchSummary: string; // Résumé textuel du match
  lucarne: LucarneData; // New Lucarne section
  preMatchStats?: PreMatchStats;
  liveStats?: LiveMatchData;
  historicalTrends?: HistoricalTrend[];
}

// Live Data Types
export interface LiveMatchData {
  status: 'SCHEDULED' | 'LIVE' | 'FINISHED' | 'PAUSED';
  minute: number;
  homeScore: number;
  awayScore: number;
  homeStats?: {
    possession: number;
    shots: number;
    shotsOnTarget: number;
    corners: number;
    fouls: number;
    yellowCards: number;
    redCards: number;
  };
  awayStats?: {
    possession: number;
    shots: number;
    shotsOnTarget: number;
    corners: number;
    fouls: number;
    yellowCards: number;
    redCards: number;
  };
  hasUpdates: boolean;
  lastUpdated?: number;
}

// New Types for Coupon Generator
export interface CouponBet {
  league: string;
  match: string;
  time: string;
  selection: string;
  odds: number;
  probability?: number; // Pourcentage de réussite estimé (0-100)
  analysis: string;
  confidence: string; // "High", "Medium", "Risky"
  marketType?: 'BTTS' | 'Corners' | 'Shots' | 'Goals' | 'NoDraw' | 'ExactScore' | 'Scorer' | 'Handicap' | 'Combo';
}

export interface CouponData {
  title: string;
  totalOdds: number;
  date: string;
  bets: CouponBet[];
  strategy: string;
  potentialPayout: string; // Calculated based on 10€ bet for example
}

// Bet Slip Analysis Types
export interface BetSlipItem {
  match: string;
  selection: string;
  odds?: number;
}

export interface BetSlipItemAnalysis {
  match: string;
  selection: string;
  probability: number; // 0-100
  riskLevel: 'Low' | 'Medium' | 'High';
  reasoning: string;
  recommendation: 'Keep' | 'Remove' | 'Replace';
  alternative?: string; // Suggested alternative if "Replace"
  predictedScore?: string; // e.g. "2-1"
}

export interface BetSlipAnalysis {
  items: BetSlipItemAnalysis[];
  overallProbability: number;
  totalOdds: number;
  verdict: string; // Overall summary/verdict
  rating: number; // 0-10 score for the slip
}

export interface RecentMatch {
  date: string;
  opponent: string;
  score: string;
  result: 'W' | 'D' | 'L';
  possession: string;
  shots: string;
  corners: string;
}

export interface H2HMatch {
  date: string;
  homeTeam: string;
  awayTeam: string;
  score: string;
  possession: string;
  shots: string;
  corners: string;
}

export interface TeamStats {
  teamName: string;
  avgGoals: number;
  avgShots: number;
  avgShotsOnTarget: number;
  avgCorners: number;
  matchesAnalyzed: number;
  league: string;
  recentForm: string[];
  recentHomeMatches: RecentMatch[];
  recentAwayMatches: RecentMatch[];
  h2hMatches?: H2HMatch[];
  description: string;
}

// History Types
export type HistoryItemType = 'analysis' | 'coupon' | 'special' | 'europe' | 'highOdds' | 'betSlip' | 'shotsAndCorners' | 'teamStats' | 'goalsCoupon';

export interface HistoryItem {
  id: string;
  type: HistoryItemType;
  timestamp: number;
  title: string;
  subtitle: string;
  data: AnalysisData | CouponData | BetSlipAnalysis | TeamStats;
}
