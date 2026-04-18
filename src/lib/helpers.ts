import type { CardCounts, Match, MatchEvent, Player, ScoreAction, Suspension } from '../types';

export const pad2 = (value: number) => String(value).padStart(2, '0');

export const formatSecs = (secs: number) => {
  const minutes = Math.floor(secs / 60);
  const seconds = Math.max(0, secs % 60);
  return `${pad2(minutes)}:${pad2(seconds)}`;
};

export const calcSecs = (match: Match): number => {
  if (match.timerRunning && match.timerStartedAt) {
    return match.timerBase + Math.floor((Date.now() - match.timerStartedAt) / 1000);
  }
  return match.timerBase;
};

export const createId = (length: number) =>
  Math.random().toString(36).substring(2, 2 + length).toUpperCase();

export const createCode = (length: number) =>
  Math.random().toString(36).substring(2, 2 + length).toUpperCase();

export const defaultCardCounts: CardCounts = { White: 0, Yellow: 0, Red: 0 };

export const defaultPlayer = (num = '', name = ''): Player => ({ num, name });

export const rowToMatch = (row: any): Match => ({
  id: row.id,
  watcherCode: row.watcher_code || '',
  editorCode: row.editor_code || '',
  name: row.name || '',
  teamA: row.team_a || 'TEAM A',
  teamB: row.team_b || 'TEAM B',
  halfMins: row.half_mins ?? 40,
  cardMins: row.card_mins ?? 5,
  scoreA: row.score_a ?? 0,
  scoreB: row.score_b ?? 0,
  unconvertedA: row.unconverted_a ?? 0,
  unconvertedB: row.unconverted_b ?? 0,
  cardsA: row.cards_a ?? defaultCardCounts,
  cardsB: row.cards_b ?? defaultCardCounts,
  suspA: (row.susp_a ?? []) as Suspension[],
  suspB: (row.susp_b ?? []) as Suspension[],
  period: row.period ?? 0,
  timerRunning: row.timer_running ?? false,
  timerBase: row.timer_base ?? 0,
  timerStartedAt:
    row.timer_started_at === null || row.timer_started_at === undefined
      ? null
      : Number(row.timer_started_at),
  events: (row.events ?? []) as MatchEvent[],
  playersA: (row.players_a ?? []) as Player[],
  playersB: (row.players_b ?? []) as Player[],
  subsA: (row.subs_a ?? []) as Player[],
  subsB: (row.subs_b ?? []) as Player[],
  formatA: row.format_a ?? 15,
  formatB: row.format_b ?? 15,
  colorA: row.color_a ?? '#4299e1',
  colorB: row.color_b ?? '#ed8936',
  createdAt: row.created_at ?? new Date().toISOString()
});

export const matchToRow = (match: Match) => ({
  id: match.id,
  watcher_code: match.watcherCode,
  editor_code: match.editorCode,
  name: match.name,
  team_a: match.teamA,
  team_b: match.teamB,
  half_mins: match.halfMins,
  card_mins: match.cardMins,
  score_a: match.scoreA,
  score_b: match.scoreB,
  unconverted_a: match.unconvertedA,
  unconverted_b: match.unconvertedB,
  cards_a: match.cardsA,
  cards_b: match.cardsB,
  susp_a: match.suspA,
  susp_b: match.suspB,
  period: match.period,
  timer_running: match.timerRunning,
  timer_base: match.timerBase,
  timer_started_at: match.timerStartedAt,
  events: match.events,
  players_a: match.playersA,
  players_b: match.playersB,
  subs_a: match.subsA,
  subs_b: match.subsB,
  format_a: match.formatA,
  format_b: match.formatB,
  color_a: match.colorA,
  color_b: match.colorB
});

export const buildEmptyMatch = (
  id: string,
  watcherCode: string,
  editorCode: string,
  name: string,
  teamA: string,
  teamB: string,
  halfMins: number,
  colorA: string = '#4299e1',
  colorB: string = '#ed8936'
): Match => ({
  id,
  watcherCode,
  editorCode,
  name,
  teamA,
  teamB,
  colorA,
  colorB,
  halfMins,
  cardMins: 5,
  scoreA: 0,
  scoreB: 0,
  unconvertedA: 0,
  unconvertedB: 0,
  cardsA: { White: 0, Yellow: 0, Red: 0 },
  cardsB: { White: 0, Yellow: 0, Red: 0 },
  suspA: [],
  suspB: [],
  period: 0,
  timerRunning: false,
  timerBase: 0,
  timerStartedAt: null,
  events: [],
  playersA: Array.from({ length: 15 }, (_, index) => defaultPlayer(String(index + 1), '')),
  playersB: Array.from({ length: 15 }, (_, index) => defaultPlayer(String(index + 1), '')),
  subsA: [],
  subsB: [],
  formatA: 15,
  formatB: 15,
  createdAt: new Date().toISOString()
});

export const nextEventId = (events: MatchEvent[]) =>
  events.length > 0 ? Math.max(...events.map((event) => event.id)) + 1 : 1;

export const getSuspensionRemaining = (suspension: Suspension) => {
  if (suspension.cardKey === 'Red') {
    return null;
  }
  if (!suspension.timerStartedAt || suspension.totalSecs === null) {
    return suspension.totalSecs;
  }
  const elapsed = Math.floor((Date.now() - suspension.timerStartedAt) / 1000);
  return Math.max(0, suspension.totalSecs - elapsed);
};
