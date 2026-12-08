// 日期一律用本地时间的 YYYY-MM-DD 字符串做键，避免时区把“今天”算成别的日子。

export type DateKey = string;

export const WEEKDAY_IDS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;
export type WeekdayId = (typeof WEEKDAY_IDS)[number];

const pad = (n: number) => String(n).padStart(2, '0');

export function toKey(d: Date): DateKey {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function fromKey(key: DateKey): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

export function addDays(key: DateKey, n: number): DateKey {
  const d = fromKey(key);
  d.setDate(d.getDate() + n);
  return toKey(d);
}

/** 周一为一周的第一天：周一 = 0 … 周日 = 6。 */
export function weekdayIndex(key: DateKey): number {
  return (fromKey(key).getDay() + 6) % 7;
}

export function weekdayId(key: DateKey): WeekdayId {
  return WEEKDAY_IDS[weekdayIndex(key)]!;
}

export function mondayOf(key: DateKey): DateKey {
  return addDays(key, -weekdayIndex(key));
}

/** 这一天所在那一周的 7 天，周一到周日。 */
export function weekKeys(key: DateKey): DateKey[] {
  const monday = mondayOf(key);
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

/** 月历格子：按周一开头补齐，月份以外的位置是 null。 */
export function monthGrid(year: number, month: number): (DateKey | null)[] {
  const first = toKey(new Date(year, month - 1, 1));
  const daysInMonth = new Date(year, month, 0).getDate();
  const cells: (DateKey | null)[] = Array.from({ length: weekdayIndex(first) }, () => null);
  for (let i = 0; i < daysInMonth; i++) cells.push(addDays(first, i));
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}
