
export interface MatchAnalysis {
  matchSummary: string;
  probabilities: {
    homeWin: number;
    draw: number;
    awayWin: number;
  };
  expectedGoals: {
    home: number;
    away: number;
  };
  tacticalInsights: string[];
  bettingTips: {
    type: string;
    description: string;
    confidence: number;
  }[];
  keyStatistics: {
    label: string;
    homeValue: number;
    awayValue: number;
  }[];
  historicalH2H: string;
}

export enum AppStatus {
  IDLE = 'IDLE',
  EXTRACTING = 'EXTRACTING',
  ANALYZING = 'ANALYZING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}
