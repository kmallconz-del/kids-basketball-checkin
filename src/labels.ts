import { fromKey, weekdayIndex, type DateKey } from './dates';
import type { Unit } from './plan';

export const WEEKDAY_SHORT = ['一', '二', '三', '四', '五', '六', '日'] as const;

const UNIT_LABEL: Record<Unit, string> = {
  reps: '次',
  seconds: '秒',
  laps: '个来回',
  shots: '球',
};

export function amount(n: number, unit: Unit): string {
  return `${n} ${UNIT_LABEL[unit]}`;
}

export function dateLabel(key: DateKey): string {
  const d = fromKey(key);
  return `${d.getMonth() + 1}月${d.getDate()}日 星期${WEEKDAY_SHORT[weekdayIndex(key)]}`;
}
