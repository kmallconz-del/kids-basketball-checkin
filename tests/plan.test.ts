import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { blocksForDay, blocksForLevel, clampLevel, gameForDate, loadPlan } from '../src/plan';

const raw = readFileSync(new URL('../data/training-plan.yaml', import.meta.url), 'utf8');
const plan = loadPlan(raw);

describe('仓库里的 training-plan.yaml', () => {
  it('能通过校验，结构符合设计', () => {
    expect(plan.levels.map((l) => l.level)).toEqual([1, 2, 3]);
    expect(plan.blocks.map((b) => b.id)).toEqual(['ball_feel', 'dribble', 'pass', 'shoot']);
    expect(plan.blocks.reduce((sum, b) => sum + b.minutes, 0)).toBe(13);
    expect(plan.weeklyGoalDays).toBe(5);
  });

  it('1 级没有左右手交替运球，2 级才出现', () => {
    const ids = (level: number) => blocksForLevel(plan, level).flatMap((b) => b.drills.map((d) => d.id));
    expect(ids(1)).not.toContain('dribble.crossover');
    expect(ids(2)).toContain('dribble.crossover');
    expect(ids(1).length).toBe(9);
    expect(ids(2).length).toBe(10);
  });

  it('目标数量随级别取值', () => {
    const dribble = (level: number) =>
      blocksForLevel(plan, level).find((b) => b.id === 'dribble')!.drills.find((d) => d.id === 'dribble.right_still')!;
    expect(dribble(1).target).toBe(20);
    expect(dribble(2).target).toBe(30);
  });

  it('没有热身；每个环节的动作都要做完', () => {
    expect(plan.blocks.some((b) => b.id === 'warmup')).toBe(false);
    for (const block of blocksForLevel(plan, 1)) expect(block.required).toBe(block.drills.length);
  });

  it('每个动作都有动作要领', () => {
    for (const block of plan.blocks) {
      for (const drill of block.drills) expect(drill.steps.length, drill.id).toBeGreaterThan(0);
    }
    const shoot = plan.blocks.find((b) => b.id === 'shoot')!.drills[0]!;
    expect(shoot.steps[1]).toBe('投篮的手托在球下面，另一只手扶在球旁边。');
  });

  it('按星期轮换游戏，周末没有', () => {
    expect(gameForDate(plan, '2026-12-07')?.id).toBe('game.red_green'); // 周一
    expect(gameForDate(plan, '2026-12-08')?.id).toBe('game.statue'); // 周二
    expect(gameForDate(plan, '2026-12-12')).toBeNull(); // 周六
  });

  it('级别超出范围时收回到合法值', () => {
    expect(clampLevel(plan, 0)).toBe(1);
    expect(clampLevel(plan, 9)).toBe(3);
    expect(clampLevel(plan, 1.5)).toBe(1);
  });
});

describe('loadPlan 的校验', () => {
  const edit = (from: string, to: string) => {
    expect(raw).toContain(from);
    return raw.replace(from, to);
  };

  it('id 重复时报错', () => {
    expect(() => loadPlan(edit('id: dribble.left_still', 'id: dribble.right_still'))).toThrow(/id 重复/);
  });

  it('targets 个数和 levels 不一致时报错', () => {
    expect(() => loadPlan(edit('targets: [2, 3, 4]', 'targets: [2, 3]'))).toThrow(/targets/);
  });

  it('轮换表指向不存在的游戏时报错', () => {
    expect(() => loadPlan(edit('tue: game.statue', 'tue: game.missing'))).toThrow(/不存在的游戏/);
  });

  it('unit 不认识时报错', () => {
    expect(() => loadPlan(edit('unit: laps', 'unit: miles'))).toThrow(/unit/);
  });

  it('动作要领有空的一条时报错', () => {
    expect(() => loadPlan(edit('          - 往前迈一步。', "          - ''"))).toThrow(/steps/);
  });

  it('空文件报错', () => {
    expect(() => loadPlan('')).toThrow();
  });
});

describe('blocksForDay', () => {
  const ids = (blocks: ReturnType<typeof blocksForDay>) => blocks.flatMap((b) => b.drills.map((d) => d.id));

  it('没有额外记录时和当前级别一致', () => {
    expect(blocksForDay(plan, 1, {})).toEqual(blocksForLevel(plan, 1));
  });

  it('以前记录过、当前级别没有的动作仍然显示，位置和数量保持', () => {
    const blocks = blocksForDay(plan, 1, { 'dribble.crossover': 10 });
    const dribble = blocks.find((b) => b.id === 'dribble')!;
    expect(dribble.drills.map((d) => d.id)).toEqual([
      'dribble.right_still', 'dribble.left_still', 'dribble.moving', 'dribble.crossover',
    ]);
    expect(dribble.drills.at(-1)!.target).toBe(10);
    expect(dribble.required).toBe(3);
    expect(ids(blocks).length).toBe(10);
  });
});
