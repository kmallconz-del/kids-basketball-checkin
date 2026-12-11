import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ANIMATIONS } from '../src/anim/animations';
import { ANCHORS, ARM, GROUND_TICK, LEG, SIZE, anchorPoints, mirror, sample, solveFigure, solveLimb, type Animation, type Vec } from '../src/anim/engine';
import { loadPlan } from '../src/plan';

const dist = (a: Vec, b: Vec) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const plan = loadPlan(readFileSync(new URL('../data/training-plan.yaml', import.meta.url), 'utf8'));

describe('solveLimb', () => {
  it('够得着时两段骨骼长度不变，末端正好在目标上', () => {
    const limb = solveLimb([50, 50], [58, 74], LEG, 1);
    expect(dist(limb.root, limb.joint)).toBeCloseTo(LEG, 6);
    expect(dist(limb.joint, limb.end)).toBeCloseTo(LEG, 6);
    expect(limb.end[0]).toBeCloseTo(58, 6);
    expect(limb.end[1]).toBeCloseTo(74, 6);
  });

  it('朝下的肢体：bend 为正时关节偏右，为负时偏左', () => {
    expect(solveLimb([50, 50], [50, 70], LEG, 1).joint[0]).toBeGreaterThan(50);
    expect(solveLimb([50, 50], [50, 70], LEG, -1).joint[0]).toBeLessThan(50);
  });

  it('够不着时伸直指向目标，不会被拉长', () => {
    const limb = solveLimb([0, 0], [100, 0], ARM, 1);
    expect(limb.end[0]).toBeCloseTo(2 * ARM, 6);
    expect(limb.end[1]).toBeCloseTo(0, 6);
    expect(limb.joint[0]).toBeCloseTo(ARM, 6);
    expect(limb.joint[1]).toBeCloseTo(0, 6);
  });

  it('目标和根部重合时也给出有限的结果', () => {
    const limb = solveLimb([10, 10], [10, 10], ARM, 1);
    expect(limb.joint.every(Number.isFinite)).toBe(true);
  });
});

describe('sample', () => {
  const anim: Animation = {
    view: 'front',
    duration: 1000,
    frames: [
      { t: 0, hip: [60, 70], handL: [40, 60], handR: [80, 60], footL: [50, 106], footR: [70, 106], ball: [60, 20], ground: 0 },
      { t: 0.5, ease: 'linear', hip: [60, 80], handL: [40, 60], handR: [80, 60], footL: [50, 106], footR: [70, 106], ball: [60, 100], ballEase: 'in', ground: 10 },
      { t: 1, ease: 'linear', hip: [60, 70], handL: [40, 60], handR: [80, 60], footL: [50, 106], footR: [70, 106], ball: [60, 20], ground: 20 },
    ],
  };

  it('在关键帧的时刻正好等于关键帧', () => {
    expect(sample(anim, 0).hip).toEqual([60, 70]);
    expect(sample(anim, 0.5).hip).toEqual([60, 80]);
    expect(sample(anim, 0.5).ball).toEqual([60, 100]);
  });

  it('两帧之间按变速方式插值，球可以单独变速', () => {
    const f = sample(anim, 0.25);
    expect(f.hip[1]).toBeCloseTo(75, 6); // 线性：走了一半
    expect(f.ball[1]).toBeCloseTo(40, 6); // in：0.5² = 四分之一的路程
    expect(f.ground).toBeCloseTo(5, 6);
  });

  it('超出 0–1 的时间按循环处理', () => {
    expect(sample(anim, 1.25)).toEqual(sample(anim, 0.25));
    expect(sample(anim, -0.75)).toEqual(sample(anim, 0.25));
  });

  it('没写的值用默认值：正面视角手肘膝盖朝外', () => {
    const f = sample(anim, 0);
    expect(f.bend).toEqual({ armL: -1, armR: 1, legL: -1, legR: 1 });
    expect(f.ballAlpha).toBe(1);
    expect(f.ballBehind).toBe(false);
  });
});

describe('mirror', () => {
  it('左右对调：画出来的小人是原来的镜像', () => {
    const right = ANIMATIONS.dribble_right!;
    const left = mirror(right);
    for (const t of [0, 0.2, 0.5, 0.8]) {
      const a = solveFigure(sample(right, t), right.view);
      const b = solveFigure(sample(left, t), left.view);
      expect(b.armL.joint[0]).toBeCloseTo(SIZE - a.armR.joint[0], 6);
      expect(b.armL.joint[1]).toBeCloseTo(a.armR.joint[1], 6);
      expect(b.legR.joint[0]).toBeCloseTo(SIZE - a.legL.joint[0], 6);
      expect(sample(left, t).ball[0]).toBeCloseTo(SIZE - sample(right, t).ball[0], 6);
    }
  });

  it('关键姿势的标记也跟着左右对调', () => {
    const right = ANIMATIONS.dribble_right!;
    const left = ANIMATIONS.dribble_left!;
    expect(right.steps![1]!.marks).toEqual([{ kind: 'ring', at: 'handR' }]);
    expect(left.steps![1]!.marks).toEqual([{ kind: 'ring', at: 'handL' }]);
    expect(left.steps![3]!.marks).toEqual([{ kind: 'ring', at: 'head' }, { kind: 'ring', at: 'handR' }]);
    const arrow = mirror({ ...right, steps: [{ t: 0, marks: [{ kind: 'arrow', from: [10, 20], to: [30, 40] }] }] });
    expect(arrow.steps![0]!.marks[0]).toEqual({ kind: 'arrow', from: [110, 20], to: [90, 40] });
  });

  it('右手运球的球在画面右边，左手的在左边', () => {
    expect(sample(ANIMATIONS.dribble_right!, 0).ball[0]).toBeGreaterThan(SIZE / 2);
    expect(sample(ANIMATIONS.dribble_left!, 0).ball[0]).toBeLessThan(SIZE / 2);
  });
});

describe('动画数据', () => {
  it('每个动作的要领条数和动画的关键姿势一样多', () => {
    for (const block of plan.blocks) {
      for (const drill of block.drills) {
        const anim = ANIMATIONS[drill.anim!]!;
        expect(anim.steps?.length, drill.id).toBe(drill.steps.length);
      }
    }
  });

  it('每个动画都被某个动作用到', () => {
    const used = new Set(plan.blocks.flatMap((b) => b.drills.map((d) => d.anim)));
    for (const name of Object.keys(ANIMATIONS)) expect(used.has(name), name).toBe(true);
  });

  it('训练数据里每个动作都指定了动画，而且动画存在', () => {
    for (const block of plan.blocks) {
      for (const drill of block.drills) {
        expect(drill.anim, `${drill.id} 没有写 anim`).toBeDefined();
        expect(ANIMATIONS[drill.anim!], `${drill.id} 的动画 ${drill.anim} 不存在`).toBeDefined();
      }
    }
  });

  for (const [name, anim] of Object.entries(ANIMATIONS)) {
    describe(name, () => {
      it('关键帧时间从 0 到 1 递增', () => {
        const times = anim.frames.map((f) => f.t);
        expect(times[0]).toBe(0);
        expect(times.at(-1)).toBe(1);
        for (let i = 1; i < times.length; i++) expect(times[i]!).toBeGreaterThan(times[i - 1]!);
      });

      it('首尾衔接：最后一帧和第一帧是同一个画面', () => {
        const first = sample(anim, 0);
        const last = sample(anim, 0.999999);
        for (const key of ['hip', 'handL', 'handR', 'footL', 'footR'] as const) {
          expect(dist(first[key], last[key]), key).toBeLessThan(0.01);
        }
        if (first.ballAlpha > 0) expect(dist(first.ball, last.ball)).toBeLessThan(0.01);
        expect(last.ballAlpha).toBeCloseTo(first.ballAlpha, 3);
        expect(last.lean).toBeCloseTo(first.lean, 3);
        // 地面滚动的距离必须是刻度间隔的整数倍，循环时才不会跳。
        const scrolled = (anim.frames.at(-1)!.ground ?? 0) - (anim.frames[0]!.ground ?? 0);
        expect(scrolled % GROUND_TICK).toBe(0);
      });

      it('关键姿势：时间在 0–1 之间，至少一个标记，标记都在画面里', () => {
        expect(anim.steps?.length ?? 0).toBeGreaterThan(0);
        for (const [i, step] of (anim.steps ?? []).entries()) {
          expect(step.t, `step ${i}`).toBeGreaterThanOrEqual(0);
          expect(step.t, `step ${i}`).toBeLessThan(1);
          expect(step.marks.length, `step ${i}`).toBeGreaterThan(0);
          const frame = sample(anim, step.t);
          const points = anchorPoints(solveFigure(frame, anim.view), frame, anim.view);
          const inside = (p: Vec) => p[0] >= 0 && p[0] <= SIZE && p[1] >= 0 && p[1] <= SIZE;
          for (const mark of step.marks) {
            if (mark.kind === 'arrow') {
              expect(inside(mark.from) && inside(mark.to), `step ${i} arrow`).toBe(true);
            } else if (mark.kind === 'gaze') {
              expect(inside(mark.to), `step ${i} gaze`).toBe(true);
            } else {
              expect(ANCHORS).toContain(mark.at);
              expect(inside(points[mark.at]), `step ${i} ${mark.at}`).toBe(true);
            }
            if (mark.kind === 'ring' && mark.at === 'ball') expect(frame.ballAlpha, `step ${i}`).toBeGreaterThan(0.5);
          }
        }
      });

      it('手脚的目标基本够得着，画出来的东西不出画面', () => {
        for (let i = 0; i < 50; i++) {
          const frame = sample(anim, i / 50);
          const fig = solveFigure(frame, anim.view);
          for (const [limb, target] of [
            [fig.armL, frame.handL], [fig.armR, frame.handR], [fig.legL, frame.footL], [fig.legR, frame.footR],
          ] as const) {
            expect(dist(limb.end, target), `t=${i / 50}`).toBeLessThan(2.5);
          }
          const points: Vec[] = [fig.head, fig.armL.joint, fig.armR.joint, fig.armL.end, fig.armR.end, fig.legL.end, fig.legR.end];
          if (frame.ballAlpha > 0.01) points.push(frame.ball);
          for (const p of points) {
            expect(p[0], `t=${i / 50}`).toBeGreaterThanOrEqual(0);
            expect(p[0], `t=${i / 50}`).toBeLessThanOrEqual(SIZE);
            expect(p[1], `t=${i / 50}`).toBeGreaterThanOrEqual(0);
            expect(p[1], `t=${i / 50}`).toBeLessThanOrEqual(SIZE);
          }
        }
      });
    });
  }
});
