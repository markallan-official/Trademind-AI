export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  tradingExperience?: 'Beginner' | 'Intermediate' | 'Advanced';
  riskPreference?: number;
  createdAt: any;
  updatedAt?: any;
}

export interface TradeEntry {
  id?: string;
  userId: string;
  symbol: string;
  direction: 'Buy' | 'Sell';
  entryPrice?: number;
  exitPrice?: number;
  lotSize?: number;
  riskPercent?: number;
  profit?: number;
  status: 'Open' | 'Closed' | 'Pending';
  emotionalState?: string;
  notes?: string;
  chartImageUrl?: string;
  disciplineScore?: number;
  aiShortSummary?: string;
  createdAt: any;
  updatedAt?: any;
}

export interface AIInsight {
  id?: string;
  userId: string;
  tradeId?: string;
  type: 'Performance' | 'Psychology' | 'Risk' | 'Pattern' | 'Coach' | 'Daily' | 'Replay';
  title: string;
  content: string;
  grade?: string;
  details?: any;
  severity: 'Low' | 'Medium' | 'High';
  createdAt: any;
}

export interface ReplayEvent {
  time: string;
  phase: 'Pre-Trade' | 'Entry' | 'Management' | 'Exit' | 'Post-Trade';
  action: string;
  commentary: string;
  emotion?: string;
}

export interface TradeReplay {
  id?: string;
  tradeId: string;
  userId: string;
  summary: string;
  timeline: ReplayEvent[];
  lessons: string[];
  mistakes: string[];
  version: number;
  createdAt: any;
}

export interface DailyCoaching {
  id?: string;
  userId: string;
  date: string; // YYYY-MM-DD
  mainInsight: string;
  performanceNote: string;
  disciplineAdvice: string;
  goals: string[];
  habitTrack: { habit: string; status: 'Good' | 'Needs Work' }[];
  streak: number;
  createdAt: any;
}

export interface PsychologyReport {
  id?: string;
  userId: string;
  weekStarting: string;
  personalityType: string;
  personalityDescription: string;
  disciplineScore: number;
  emotionalVolatility: number; // 0-100
  detectedPatterns: {
    pattern: string;
    description: string;
    frequency: 'Low' | 'Medium' | 'High';
    impact: 'Negative' | 'Positive' | 'Neutral';
  }[];
  improvementPlan: {
    area: string;
    actionableStep: string;
    timeframe: string;
  }[];
  emotionalTrends: {
    day: string;
    dominantEmotion: string;
    disciplineLevel: number;
  }[];
  coachSummary: string;
  createdAt: any;
}

export interface MT5Trade {
  ticket: string;
  symbol: string;
  type: 'Buy' | 'Sell';
  volume: number;
  openPrice: number;
  closePrice: number;
  sl?: number;
  tp?: number;
  openTime: any; // Date or Firestore Timestamp
  closeTime: any; // Date or Firestore Timestamp
  durationSeconds: number;
  profit: number;
  commission: number;
  swap: number;
  netProfit: number;
  magicNumber?: number;
}

export interface ImportBatch {
  id?: string;
  userId: string;
  filename: string;
  tradeCount: number;
  totalProfit: number;
  importDate: any;
  platform: 'MT5';
  analysis?: string;
}
