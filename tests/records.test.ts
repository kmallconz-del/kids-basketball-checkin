import { describe, expect, it } from 'vitest';
import type { ActiveBlock, ActiveDrill } from '../src/plan';
import {
  EMPTY_STATE,
  getDay,
  isBlockComplete,
  isDayComplete,
  isPracticed,
  normalizeState,
  stickerCount,
  toggleDrill,
  toggleGame,
  totalPracticedDays,
  weekProgress,
  type AppState,
} from '../src/records';

const drill = (id: string, target: number): ActiveDrill => ({
  id, name: id, icon: '🏀', unit: 'reps', targets: [target], how: 'x', target,
});
const a = drill('a', 10);
const b = drill('b', 20);
const c = drill('c', 30);
const pickTwo: ActiveBlock = { id: 'warm', name: '热身', icon: '🔥', minutes: 2, pick: 2, drills: [a, b, c], required: 2 };
const all: ActiveBlock = { id: 'ball', name: '球感', icon: '✋', minutes: 3, drills: [a, b], required: 2 };

const practiceOn = (state: AppState, keys: string[]) => keys.reduce((s, k) => toggleDrill(s, k, a), state);

describe('打卡', () => {
  it('打卡记下目标数量，再点一次取消', () => {
    const on = toggleDrill(EMPTY_STATE, '2026-12-08', b);
    expect(getDay(on, '2026-12-08').drills).toEqual({ b: 20 });
    const off = toggleDrill(on, '2026-12-08', b);
    expect(off.days).toEqual({});
  });

  it('不修改传入的状态', () => {
    const before = toggleDrill(EMPTY_STATE, '2026-12-08', a);
    const snapshot = JSON.stringify(before);
    toggleDrill(before, '2026-12-08', b);
    toggleGame(before, '2026-12-08', 'g');
    expect(JSON.stringify(before)).toBe(snapshot);
    expect(EMPTY_STATE.days).toEqual({});
  });

  it('游戏单独打卡和取消，不影响动作', () => {
    let s = toggleDrill(EMPTY_STATE, '2026-12-08', a);
    s = toggleGame(s, '2026-12-08', 'g');
    expect(getDay(s, '2026-12-08')).toEqual({ drills: { a: 10 }, game: 'g' });
    s = toggleGame(s, '2026-12-08', 'g');
    expect(getDay(s, '2026-12-08')).toEqual({ drills: { a: 10 } });
  });

  it('只玩了游戏也算这天练了；什么都没做不算', () => {
    const s = toggleGame(EMPTY_STATE, '2026-12-08', 'g');
    expect(isPracticed(s, '2026-12-08')).toBe(true);
    expect(isPracticed(s, '2026-12-09')).toBe(false);
  });
});

describe('环节完成', () => {
  it('任选 2 个的环节，做 2 个就完成', () => {
    let s = toggleDrill(EMPTY_STATE, 'd', a);
    expect(isBlockComplete(getDay(s, 'd'), pickTwo)).toBe(false);
    s = toggleDrill(s, 'd', c);
    expect(isBlockComplete(getDay(s, 'd'), pickTwo)).toBe(true);
  });

  it('全部环节完成才算今天完成', () => {
    let s = toggleDrill(EMPTY_STATE, 'd', a);
    expect(isDayComplete(getDay(s, 'd'), [pickTwo, all])).toBe(false);
    s = toggleDrill(s, 'd', b);
    expect(isDayComplete(getDay(s, 'd'), [pickTwo, all])).toBe(true);
    expect(isDayComplete(getDay(s, 'd'), [])).toBe(false);
  });
});

describe('每周目标和贴纸', () => {
  // 2026-12-07（周一）到 2026-12-13（周日）
  it('统计本周练了几天', () => {
    const s = practiceOn(EMPTY_STATE, ['2026-12-06', '2026-12-07', '2026-12-09', '2026-12-13', '2026-12-14']);
    const w = weekProgress(s, '2026-12-10', 5);
    expect(w.practicedDays).toBe(3);
    expect(w.reached).toBe(false);
    expect(w.days.map((d) => d.practiced)).toEqual([true, false, true, false, false, false, true]);
  });

  it('达到目标天数就拿到贴纸', () => {
    const week = ['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11'];
    const s = practiceOn(EMPTY_STATE, week);
    expect(weekProgress(s, '2026-12-13', 5).reached).toBe(true);
    expect(stickerCount(s, 5)).toBe(1);
    expect(stickerCount(practiceOn(EMPTY_STATE, week.slice(0, 4)), 5)).toBe(0);
  });

  it('贴纸按周分别计算', () => {
    const s = practiceOn(EMPTY_STATE, [
      '2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', // 6 天
      '2026-12-07', '2026-12-08', // 2 天
      '2026-12-14', '2026-12-15', '2026-12-16', '2026-12-19', '2026-12-20', // 5 天
    ]);
    expect(stickerCount(s, 5)).toBe(2);
    expect(totalPracticedDays(s)).toBe(13);
  });
});

describe('读取存储', () => {
  it('合法内容原样保留', () => {
    const s = toggleGame(toggleDrill({ level: 2, days: {} }, '2026-12-08', a), '2026-12-08', 'g');
    expect(normalizeState(JSON.parse(JSON.stringify(s)))).toEqual(s);
  });

  it('看不懂的内容丢掉', () => {
    expect(normalizeState(null)).toEqual(EMPTY_STATE);
    expect(normalizeState('oops')).toEqual(EMPTY_STATE);
    expect(
      normalizeState({
        level: 'two',
        days: {
          'not-a-date': { drills: { a: 1 } },
          '2026-02-31': { drills: { a: 1 } },
          '2026-12-08': { drills: { a: 10, bad: 'x', neg: -1 }, game: 5 },
          '2026-12-09': { drills: {} },
          '2026-12-10': null,
        },
      }),
    ).toEqual({ level: 1, days: { '2026-12-08': { drills: { a: 10 } } } });
  });
});
