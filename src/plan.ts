import { parse } from 'yaml';
import { WEEKDAY_IDS, weekdayId, type DateKey, type WeekdayId } from './dates';

export type Unit = 'reps' | 'seconds' | 'laps' | 'shots';
const UNITS: readonly Unit[] = ['reps', 'seconds', 'laps', 'shots'];

export interface Level {
  level: number;
  name: string;
  hint: string;
}

export interface Drill {
  id: string;
  name: string;
  icon: string;
  unit: Unit;
  /** 与 levels 一一对应；null 表示这一级没有这个动作。 */
  targets: (number | null)[];
  how: string;
  /** 示范动画的名字（见 src/anim/animations.ts）；不写就只显示图标。 */
  anim?: string;
  /** 动作要领，示范里一步一步显示。 */
  steps: string[];
}

export interface Block {
  id: string;
  name: string;
  icon: string;
  minutes: number;
  /** 任选几个就算完成；不写表示全部都要做。 */
  pick?: number;
  drills: Drill[];
}

export interface Game {
  id: string;
  name: string;
  icon: string;
  how: string;
}

export interface Plan {
  version: number;
  weeklyGoalDays: number;
  levels: Level[];
  blocks: Block[];
  games: Game[];
  gameRotation: Record<WeekdayId, string | null>;
}

/** 某一级下要做的一个动作，目标数量已经取好。 */
export interface ActiveDrill extends Drill {
  target: number;
}

export interface ActiveBlock extends Omit<Block, 'drills'> {
  drills: ActiveDrill[];
  /** 这一级下完成本环节需要打卡的动作数。 */
  required: number;
}

function fail(msg: string): never {
  throw new Error(`training-plan.yaml: ${msg}`);
}

function str(v: unknown, where: string): string {
  if (typeof v !== 'string' || v.trim() === '') fail(`${where} 必须是非空字符串`);
  return v;
}

function posInt(v: unknown, where: string): number {
  if (typeof v !== 'number' || !Number.isInteger(v) || v <= 0) fail(`${where} 必须是正整数`);
  return v;
}

function list(v: unknown, where: string): Record<string, unknown>[] {
  if (!Array.isArray(v) || v.length === 0) fail(`${where} 必须是非空列表`);
  return v as Record<string, unknown>[];
}

/** 解析并校验训练数据；数据有问题就直接报错，不带着坏数据运行。 */
export function loadPlan(raw: string): Plan {
  const doc = parse(raw) as Record<string, unknown> | null;
  if (!doc || typeof doc !== 'object') fail('文件内容为空');

  const levels: Level[] = list(doc.levels, 'levels').map((l, i) => ({
    level: posInt(l.level, `levels[${i}].level`),
    name: str(l.name, `levels[${i}].name`),
    hint: str(l.hint, `levels[${i}].hint`),
  }));
  levels.forEach((l, i) => {
    if (l.level !== i + 1) fail(`levels 必须从 1 开始连续编号，第 ${i + 1} 项是 ${l.level}`);
  });

  const seen = new Set<string>();
  const unique = (id: string) => {
    if (seen.has(id)) fail(`id 重复：${id}`);
    seen.add(id);
    return id;
  };

  const blocks: Block[] = list(doc.blocks, 'blocks').map((b, bi) => {
    const blockId = unique(str(b.id, `blocks[${bi}].id`));
    const drills: Drill[] = list(b.drills, `${blockId}.drills`).map((d, di) => {
      const id = unique(str(d.id, `${blockId}.drills[${di}].id`));
      if (!UNITS.includes(d.unit as Unit)) fail(`${id}.unit 只能是 ${UNITS.join(' / ')}`);
      if (!Array.isArray(d.targets) || d.targets.length !== levels.length) {
        fail(`${id}.targets 的个数必须等于 levels 的个数（${levels.length}）`);
      }
      const targets = (d.targets as unknown[]).map((t, ti) =>
        t === null ? null : posInt(t, `${id}.targets[${ti}]`),
      );
      return {
        id,
        name: str(d.name, `${id}.name`),
        icon: str(d.icon, `${id}.icon`),
        unit: d.unit as Unit,
        targets,
        how: str(d.how, `${id}.how`),
        ...(d.anim === undefined ? {} : { anim: str(d.anim, `${id}.anim`) }),
        steps:
          d.steps === undefined
            ? []
            : list(d.steps as unknown, `${id}.steps`).map((x, si) => str(x, `${id}.steps[${si}]`)),
      };
    });
    const pick = b.pick === undefined ? undefined : posInt(b.pick, `${blockId}.pick`);
    return {
      id: blockId,
      name: str(b.name, `${blockId}.name`),
      icon: str(b.icon, `${blockId}.icon`),
      minutes: posInt(b.minutes, `${blockId}.minutes`),
      ...(pick === undefined ? {} : { pick }),
      drills,
    };
  });

  const games: Game[] = list(doc.games, 'games').map((g, gi) => {
    const id = unique(str(g.id, `games[${gi}].id`));
    return {
      id,
      name: str(g.name, `${id}.name`),
      icon: str(g.icon, `${id}.icon`),
      how: str(g.how, `${id}.how`),
    };
  });

  const rotationDoc = (doc.game_rotation ?? {}) as Record<string, unknown>;
  const gameRotation = {} as Record<WeekdayId, string | null>;
  for (const day of WEEKDAY_IDS) {
    const v = rotationDoc[day] ?? null;
    if (v !== null && !games.some((g) => g.id === v)) {
      fail(`game_rotation.${day} 指向了不存在的游戏：${String(v)}`);
    }
    gameRotation[day] = v as string | null;
  }

  const weeklyGoalDays = posInt(doc.weekly_goal_days, 'weekly_goal_days');
  if (weeklyGoalDays > 7) fail('weekly_goal_days 不能超过 7');

  return {
    version: posInt(doc.version, 'version'),
    weeklyGoalDays,
    levels,
    blocks,
    games,
    gameRotation,
  };
}

/** 把级别限制在数据里存在的范围内。 */
export function clampLevel(plan: Plan, level: number): number {
  if (!Number.isInteger(level)) return 1;
  return Math.min(Math.max(level, 1), plan.levels.length);
}

/** 某一级下的环节和动作；这一级没有的动作会被去掉，没有动作的环节也去掉。 */
export function blocksForLevel(plan: Plan, level: number): ActiveBlock[] {
  const idx = clampLevel(plan, level) - 1;
  return plan.blocks
    .map((b) => {
      const drills = b.drills.flatMap((d) => {
        const target = d.targets[idx];
        return target == null ? [] : [{ ...d, target }];
      });
      return { ...b, drills, required: Math.min(b.pick ?? drills.length, drills.length) };
    })
    .filter((b) => b.drills.length > 0);
}

export function gameForDate(plan: Plan, key: DateKey): Game | null {
  const id = plan.gameRotation[weekdayId(key)];
  return plan.games.find((g) => g.id === id) ?? null;
}

/**
 * 某一天要显示的环节：当前级别的动作，加上这天已经记录、但当前级别没有的动作
 * （比如降级之后回看以前的记录），这样已有的记录总能看到、能取消。
 */
export function blocksForDay(plan: Plan, level: number, recorded: Record<string, number>): ActiveBlock[] {
  const active = new Map(blocksForLevel(plan, level).map((b) => [b.id, b]));
  return plan.blocks.flatMap((b) => {
    const base = active.get(b.id);
    const shown = new Set(base?.drills.map((d) => d.id));
    const extra = b.drills.flatMap((d) => {
      const count = recorded[d.id];
      return shown.has(d.id) || count === undefined ? [] : [{ ...d, target: count }];
    });
    if (!base && extra.length === 0) return [];
    const drills = b.drills.flatMap((d) => {
      const hit = base?.drills.find((x) => x.id === d.id) ?? extra.find((x) => x.id === d.id);
      return hit ? [hit] : [];
    });
    return [{ ...b, drills, required: base?.required ?? 0 }];
  });
}
