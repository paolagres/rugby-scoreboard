export type CardKey = 'White' | 'Yellow' | 'Red';
export type Lang = 'fr';
export type ThemeKey = 'pink' | 'blue' | 'yellow' | 'red';

export interface Player {
  num: string;
  name: string;
}

export interface Suspension {
  id: number;
  cardKey: CardKey;
  totalSecs: number | null;
  remainingSecs: number | null;
  timerStartedAt: number | null;
}

export interface MatchEvent {
  id: number;
  time: string;
  period: string;
  team: string;
  action: string;
  points: number | null;
  side: 'A' | 'B';
  type: 'score' | 'card';
  cardKey: CardKey | null;
  playerNo: string | null;
}

export interface CardCounts {
  White: number;
  Yellow: number;
  Red: number;
}

export interface ScoreAction {
  key: string;
  label: string;
  pts: number;
  icon: string;
}

export interface Match {
  id: string;
  watcherCode: string;
  editorCode: string;
  name: string;
  teamA: string;
  teamB: string;
  colorA: string;
  colorB: string;
  halfMins: number;
  cardMins: number;
  scoreA: number;
  scoreB: number;
  unconvertedA: number;
  unconvertedB: number;
  cardsA: CardCounts;
  cardsB: CardCounts;
  suspA: Suspension[];
  suspB: Suspension[];
  period: number;
  timerRunning: boolean;
  timerBase: number;
  timerStartedAt: number | null;
  events: MatchEvent[];
  playersA: Player[];
  playersB: Player[];
  subsA: Player[];
  subsB: Player[];
  formatA: number;
  formatB: number;
  createdAt: string;
}

export interface MatchIndex {
  id: string;
  teamA: string;
  teamB: string;
  name: string;
  createdAt: string;
}
