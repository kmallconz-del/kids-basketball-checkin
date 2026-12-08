import { addDays, mondayOf, weekKeys, type DateKey } from './dates';
import type { ActiveBlock, ActiveDrill } from './plan';

/** 一天的记录：做了哪些动作（值是当时的目标数量）、玩了哪个游戏。 */
export interface DayRecord {
  drills: Record<string, number>;
  game?: string;
}

export interface AppState {
  level: number;
  days: Record<DateKey, DayRecord>;
}

export const EMPTY_STATE: AppState = { level: 1, days: {} };

function isEmpty(day: DayRecord): boolean {
  return Object.keys(day.drills).length === 0 && day.game === undefined;
}

function withDay(state: AppState, key: DateKey, day: DayRecord): AppState {
  const days = { ...state.days };
  if (isEmpty(day)) delete days[key];
  else days[key] = day;
  return { ...state, days };
}

export function getDay(state: AppState, key: DateKey): DayRecord {
  return state.days[key] ?? { drills: {} };
}

/** 打卡或取消一个动作；打卡时记下当时的目标数量。 */
export function toggleDrill(state: AppState, key: DateKey, drill: ActiveDrill): AppState {
  const day = getDay(state, key);
  const drills = { ...day.drills };
  if (drill.id in drills) delete drills[drill.id];
  else drills[drill.id] = drill.target;
  return withDay(state, key, { ...day, drills });
}

export function toggleGame(state: AppState, key: DateKey, gameId: string): AppState {
  const day = getDay(state, key);
  const { game: current, ...rest } = day;
  return withDay(state, key, current === gameId ? rest : { ...rest, game: gameId });
}

/** 一天里打卡了任意一个动作或游戏，就算这天练了。 */
export function isPracticed(state: AppState, key: DateKey): boolean {
  const day = state.days[key];
  return day !== undefined && !isEmpty(day);
}

export function blockDoneCount(day: DayRecord, block: ActiveBlock): number {
  return block.drills.filter((d) => d.id in day.drills).length;
}

export function isBlockComplete(day: DayRecord, block: ActiveBlock): boolean {
  return blockDoneCount(day, block) >= block.required;
}

export function isDayComplete(day: DayRecord, blocks: ActiveBlock[]): boolean {
  return blocks.length > 0 && blocks.every((b) => isBlockComplete(day, b));
}

export interface WeekProgress {
  days: { key: DateKey; practiced: boolean }[];
  practicedDays: number;
  goal: number;
  reached: boolean;
}

export function weekProgress(state: AppState, key: DateKey, goal: number): WeekProgress {
  const days = weekKeys(key).map((k) => ({ key: k, practiced: isPracticed(state, k) }));
  const practicedDays = days.filter((d) => d.practiced).length;
  return { days, practicedDays, goal, reached: practicedDays >= goal };
}

/** 贴纸数 = 达到每周目标的周数。 */
export function stickerCount(state: AppState, goal: number): number {
  const perWeek = new Map<DateKey, number>();
  for (const key of Object.keys(state.days)) {
    if (!isPracticed(state, key)) continue;
    const monday = mondayOf(key);
    perWeek.set(monday, (perWeek.get(monday) ?? 0) + 1);
  }
  return [...perWeek.values()].filter((n) => n >= goal).length;
}

export function totalPracticedDays(state: AppState): number {
  return Object.keys(state.days).filter((k) => isPracticed(state, k)).length;
}

/** 把存储里读出来的内容整理成合法的状态；看不懂的部分丢掉，不让坏数据把页面弄崩。 */
export function normalizeState(input: unknown): AppState {
  if (!input || typeof input !== 'object') return EMPTY_STATE;
  const src = input as { level?: unknown; days?: unknown };
  const level = typeof src.level === 'number' && Number.isInteger(src.level) && src.level >= 1 ? src.level : 1;
  const days: Record<DateKey, DayRecord> = {};
  if (src.days && typeof src.days === 'object') {
    for (const [key, value] of Object.entries(src.days as Record<string, unknown>)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(key) || addDays(key, 0) !== key) continue;
      if (!value || typeof value !== 'object') continue;
      const v = value as { drills?: unknown; game?: unknown };
      const drills: Record<string, number> = {};
      if (v.drills && typeof v.drills === 'object') {
        for (const [id, n] of Object.entries(v.drills as Record<string, unknown>)) {
          if (typeof n === 'number' && Number.isFinite(n) && n > 0) drills[id] = n;
        }
      }
      const day: DayRecord = typeof v.game === 'string' ? { drills, game: v.game } : { drills };
      if (!isEmpty(day)) days[key] = day;
    }
  }
  return { level, days };
}
