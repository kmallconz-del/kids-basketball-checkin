import { describe, expect, it } from 'vitest';
import { addDays, fromKey, mondayOf, monthGrid, toKey, weekKeys, weekdayId, weekdayIndex } from '../src/dates';

describe('dates', () => {
  it('用本地时间生成日期键', () => {
    expect(toKey(new Date(2026, 11, 8, 23, 59))).toBe('2026-12-08');
    expect(toKey(new Date(2026, 0, 1, 0, 0))).toBe('2026-01-01');
    expect(toKey(fromKey('2026-12-08'))).toBe('2026-12-08');
  });

  it('跨月跨年加减天数', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
  });

  it('周一是一周的第一天', () => {
    // 2026-12-07 是周一，2026-12-13 是周日
    expect(weekdayIndex('2026-12-07')).toBe(0);
    expect(weekdayId('2026-12-08')).toBe('tue');
    expect(weekdayIndex('2026-12-13')).toBe(6);
    expect(mondayOf('2026-12-13')).toBe('2026-12-07');
    expect(mondayOf('2026-12-07')).toBe('2026-12-07');
  });

  it('一周 7 天从周一到周日', () => {
    expect(weekKeys('2026-12-10')).toEqual([
      '2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13',
    ]);
  });

  it('月历按周一开头补齐', () => {
    // 2026-12-01 是周二：前面空 1 格，31 天，补到 35 格
    const grid = monthGrid(2026, 12);
    expect(grid.length).toBe(35);
    expect(grid[0]).toBeNull();
    expect(grid[1]).toBe('2026-12-01');
    expect(grid.filter((c) => c !== null).length).toBe(31);
    expect(grid[31]).toBe('2026-12-31');
  });
});
