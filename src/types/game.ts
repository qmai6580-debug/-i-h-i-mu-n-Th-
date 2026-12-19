export type OptionKey = 'A' | 'B' | 'C' | 'D';

export type GameMode = 'SPEED' | 'TEAM';

export type ScreenType = 'SETUP' | 'PLAYING' | 'RESULTS';

export type RoundPhase = 'ACTIVE' | 'PAUSED' | 'REVEAL';

export interface AnimalPreset {
  id: string;
  name: string;
  emoji: string;
  bgColor: string;
  borderColor: string;
  accentColor: string;
  textColor: string;
}

export interface Team {
  id: string;
  name: string;
  animalId: string;
  customAnimalName?: string;
  customImageUrl?: string;
  colorIndex: number;
}

export type DiagramId =
  | 'midpoint_def'
  | 'midpoint_cond'
  | 'midpoint_find_ma'
  | 'midpoint_find_mb'
  | 'midpoint_problem';

export interface Question {
  id: string;
  content: string;
  options: Record<OptionKey, string>;
  correctAnswer: OptionKey;
  explanation?: string;
  imageUrl?: string;
  diagramId?: DiagramId;
}

export interface GameConfig {
  mode: GameMode;
  timePerQuestion: number; // seconds
  pointsCorrect: number;
  pointsWrong: number;
  speedBonus: number;
  autoAdvanceSeconds: number;
  secretReward: string;
  soundEnabled: boolean;
}

export interface AnswerRecord {
  id: string;
  questionId: string;
  questionIndex: number;
  teamId: string;
  selectedOption: OptionKey;
  isCorrect: boolean;
  /** Elapsed monotonic milliseconds from question start (excluding paused time) */
  responseTimeMs: number;
  /** 1-based submission order within this question */
  orderInQuestion: number;
  /** Base points awarded (pointsCorrect or pointsWrong, never negative) */
  basePoints: number;
  /** Speed bonus awarded ONLY if this is the fastest correct submission in the question */
  bonusPoints: number;
  totalPoints: number;
  timestampIso: string;
}

export interface TeamStanding {
  team: Team;
  rank: number;
  isTied: boolean;
  totalScore: number;
  correctCount: number;
  answeredCount: number;
  totalTimeMs: number;
  averageTimeMs: number;
}

export interface PersistedAppData {
  teams: Team[];
  questions: Question[];
  config: GameConfig;
}
