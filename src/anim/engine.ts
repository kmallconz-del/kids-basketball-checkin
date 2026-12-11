// 小人动画的计算部分：关键帧插值 + 两段骨骼的反向运动学（给出手脚的位置，算出肘和膝）。
// 画面坐标：120 × 120，x 向右，y 向下，地面在 y = GROUND。

export type Vec = readonly [number, number];
export type Ease = 'linear' | 'in' | 'out' | 'inOut';
export type View = 'side' | 'front';
export type Limb = 'armL' | 'armR' | 'legL' | 'legR';

export const SIZE = 120;
export const GROUND = 106;
export const TORSO = 26;
export const ARM = 13; // 上臂、前臂各这么长
export const LEG = 18; // 大腿、小腿各这么长
export const HEAD_R = 9;
export const BALL_R = 8;
export const GROUND_TICK = 20;

/** 一个姿势。L / R 指画面上靠左、靠右（正面）或远、近（侧面）的那一侧。 */
export interface Pose {
  hip: Vec;
  /** 身体前倾的角度（度），正数向右倾。 */
  lean?: number;
  handL: Vec;
  handR: Vec;
  footL: Vec;
  footR: Vec;
  ball: Vec;
  /** 球在身体后面（先画球再画人）。按关键帧切换，不做渐变。 */
  ballBehind?: boolean;
  ballAlpha?: number;
  /** 地面向后滚动的距离，用来表现往前移动。 */
  ground?: number;
  /** 肘、膝弯向哪边：+1 / -1，中间值表示正在转过来。不写用视角的默认值。 */
  bend?: Partial<Record<Limb, number>>;
}

export interface Keyframe extends Pose {
  /** 0–1，第一帧必须是 0，最后一帧必须是 1。 */
  t: number;
  /** 从上一帧到这一帧，身体怎么变速。默认 inOut。 */
  ease?: Ease;
  /** 球单独的变速（拍球下落用 in、弹起用 out）。不写跟 ease 一样。 */
  ballEase?: Ease;
}

/** 标记可以贴在身体的这些位置上，跟着身体动。 */
export const ANCHORS = [
  'head', 'eyes', 'hip', 'ball',
  'handL', 'handR', 'elbowL', 'elbowR', 'kneeL', 'kneeR', 'footL', 'footR',
] as const;
export type Anchor = (typeof ANCHORS)[number];

/**
 * 示范里用来指出“看这里”的标记：
 * ring  在身体某个位置画一个圈；
 * level 在某个位置的高度画一条横线，带一个小字标签（比如“腰”）；
 * arrow 在画面上画一个箭头，表示往哪边动；
 * gaze  从眼睛画一条虚线到某个点，表示眼睛看哪里。
 */
export type Mark =
  | { kind: 'ring'; at: Anchor }
  | { kind: 'level'; at: Anchor; label: string }
  | { kind: 'arrow'; from: Vec; to: Vec }
  | { kind: 'gaze'; to: Vec };

/** 一步动作要领对应的关键姿势：停在动画的 t 时刻，画上这些标记。 */
export interface Step {
  t: number;
  marks: Mark[];
}

export interface Animation {
  view: View;
  /** 一个循环多少毫秒。 */
  duration: number;
  scene?: 'wall' | 'hoop';
  /** 不播放时显示哪一刻的画面（0–1）。 */
  poster?: number;
  frames: Keyframe[];
  /** 和训练数据里的 steps 一一对应。 */
  steps?: Step[];
}

/** 插值之后、所有值都填齐的一帧。 */
export interface Frame {
  hip: Vec;
  lean: number;
  handL: Vec;
  handR: Vec;
  footL: Vec;
  footR: Vec;
  ball: Vec;
  ballBehind: boolean;
  ballAlpha: number;
  ground: number;
  bend: Record<Limb, number>;
}

const DEFAULT_BEND: Record<View, Record<Limb, number>> = {
  // 侧面朝右：膝盖朝前，手肘朝后。
  side: { armL: -1, armR: -1, legL: 1, legR: 1 },
  // 正面：膝盖和手肘都朝外。
  front: { armL: -1, armR: 1, legL: -1, legR: 1 },
};

const EASE: Record<Ease, (u: number) => number> = {
  linear: (u) => u,
  in: (u) => u * u,
  out: (u) => 1 - (1 - u) * (1 - u),
  inOut: (u) => u * u * (3 - 2 * u),
};

const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const lerpVec = (a: Vec, b: Vec, u: number): Vec => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

function resolve(pose: Pose, view: View): Frame {
  return {
    hip: pose.hip,
    lean: pose.lean ?? 0,
    handL: pose.handL,
    handR: pose.handR,
    footL: pose.footL,
    footR: pose.footR,
    ball: pose.ball,
    ballBehind: pose.ballBehind ?? false,
    ballAlpha: pose.ballAlpha ?? 1,
    ground: pose.ground ?? 0,
    bend: { ...DEFAULT_BEND[view], ...pose.bend },
  };
}

/** 取动画在 t 时刻的一帧；t 超出 0–1 时按循环处理。 */
export function sample(anim: Animation, t: number): Frame {
  const frames = anim.frames;
  const wrapped = t - Math.floor(t);
  let i = 0;
  while (i < frames.length - 2 && wrapped >= frames[i + 1]!.t) i++;
  const from = frames[i]!;
  const to = frames[i + 1]!;
  const span = to.t - from.t;
  const raw = span > 0 ? Math.min(Math.max((wrapped - from.t) / span, 0), 1) : 1;
  const u = EASE[to.ease ?? 'inOut'](raw);
  const ub = EASE[to.ballEase ?? to.ease ?? 'inOut'](raw);
  const a = resolve(from, anim.view);
  const b = resolve(to, anim.view);
  return {
    hip: lerpVec(a.hip, b.hip, u),
    lean: lerp(a.lean, b.lean, u),
    handL: lerpVec(a.handL, b.handL, u),
    handR: lerpVec(a.handR, b.handR, u),
    footL: lerpVec(a.footL, b.footL, u),
    footR: lerpVec(a.footR, b.footR, u),
    ball: lerpVec(a.ball, b.ball, ub),
    ballBehind: a.ballBehind,
    ballAlpha: lerp(a.ballAlpha, b.ballAlpha, ub),
    ground: lerp(a.ground, b.ground, u),
    bend: {
      armL: lerp(a.bend.armL, b.bend.armL, u),
      armR: lerp(a.bend.armR, b.bend.armR, u),
      legL: lerp(a.bend.legL, b.bend.legL, u),
      legR: lerp(a.bend.legR, b.bend.legR, u),
    },
  };
}

export interface LimbShape {
  root: Vec;
  joint: Vec;
  end: Vec;
}

/**
 * 两段一样长的骨骼：给出根部和想够到的位置，算出中间关节。
 * bend = +1 时，朝下的肢体关节偏向右边；够不着时伸直指向目标。
 */
export function solveLimb(root: Vec, target: Vec, len: number, bend: number): LimbShape {
  const dx = target[0] - root[0];
  const dy = target[1] - root[1];
  const dist = Math.hypot(dx, dy);
  if (dist < 1e-6) {
    return { root, joint: [root[0] + len * bend, root[1]], end: root };
  }
  const d = Math.min(dist, 2 * len);
  const ux = dx / dist;
  const uy = dy / dist;
  const half = d / 2;
  const h = Math.sqrt(Math.max(len * len - half * half, 0)) * bend;
  return {
    root,
    joint: [root[0] + ux * half + uy * h, root[1] + uy * half - ux * h],
    end: [root[0] + ux * d, root[1] + uy * d],
  };
}

export interface FigureShape {
  hip: Vec;
  shoulder: Vec;
  head: Vec;
  armL: LimbShape;
  armR: LimbShape;
  legL: LimbShape;
  legR: LimbShape;
}

/** 肩和髋的半宽：正面看有宽度，侧面看几乎重叠。 */
const HALF_WIDTH: Record<View, { shoulder: number; hip: number }> = {
  side: { shoulder: 1, hip: 1 },
  front: { shoulder: 7, hip: 5 },
};

export function solveFigure(frame: Frame, view: View): FigureShape {
  const rad = (frame.lean * Math.PI) / 180;
  const up: Vec = [Math.sin(rad), -Math.cos(rad)];
  const hip = frame.hip;
  const shoulder: Vec = [hip[0] + up[0] * TORSO, hip[1] + up[1] * TORSO];
  const head: Vec = [shoulder[0] + up[0] * (HEAD_R + 2), shoulder[1] + up[1] * (HEAD_R + 2)];
  const w = HALF_WIDTH[view];
  return {
    hip,
    shoulder,
    head,
    armL: solveLimb([shoulder[0] - w.shoulder, shoulder[1]], frame.handL, ARM, frame.bend.armL),
    armR: solveLimb([shoulder[0] + w.shoulder, shoulder[1]], frame.handR, ARM, frame.bend.armR),
    legL: solveLimb([hip[0] - w.hip, hip[1]], frame.footL, LEG, frame.bend.legL),
    legR: solveLimb([hip[0] + w.hip, hip[1]], frame.footR, LEG, frame.bend.legR),
  };
}

/** 身体上各个标记位置的坐标。 */
export function anchorPoints(fig: FigureShape, frame: Frame, view: View): Record<Anchor, Vec> {
  return {
    head: fig.head,
    eyes: view === 'side' ? [fig.head[0] + 4, fig.head[1] - 1] : [fig.head[0], fig.head[1] - 1],
    hip: fig.hip,
    ball: frame.ball,
    handL: fig.armL.end,
    handR: fig.armR.end,
    elbowL: fig.armL.joint,
    elbowR: fig.armR.joint,
    kneeL: fig.legL.joint,
    kneeR: fig.legR.joint,
    footL: fig.legL.end,
    footR: fig.legR.end,
  };
}

const SWAP: Record<Anchor, Anchor> = {
  head: 'head',
  eyes: 'eyes',
  hip: 'hip',
  ball: 'ball',
  handL: 'handR',
  handR: 'handL',
  elbowL: 'elbowR',
  elbowR: 'elbowL',
  kneeL: 'kneeR',
  kneeR: 'kneeL',
  footL: 'footR',
  footR: 'footL',
};

function mirrorMark(mark: Mark, flip: (v: Vec) => Vec): Mark {
  switch (mark.kind) {
    case 'ring':
      return { kind: 'ring', at: SWAP[mark.at] };
    case 'level':
      return { kind: 'level', at: SWAP[mark.at], label: mark.label };
    case 'arrow':
      return { kind: 'arrow', from: flip(mark.from), to: flip(mark.to) };
    case 'gaze':
      return { kind: 'gaze', to: flip(mark.to) };
  }
}

/** 左右镜像：用来从“右手”的动画得到“左手”的。 */
export function mirror(anim: Animation): Animation {
  const flip = (v: Vec): Vec => [SIZE - v[0], v[1]];
  const def = DEFAULT_BEND[anim.view];
  return {
    ...anim,
    ...(anim.steps ? { steps: anim.steps.map((st) => ({ t: st.t, marks: st.marks.map((m) => mirrorMark(m, flip)) })) } : {}),
    frames: anim.frames.map((f) => {
      const bend = { ...def, ...f.bend };
      return {
        ...f,
        hip: flip(f.hip),
        lean: -(f.lean ?? 0),
        handL: flip(f.handR),
        handR: flip(f.handL),
        footL: flip(f.footR),
        footR: flip(f.footL),
        ball: flip(f.ball),
        bend: { armL: -bend.armR, armR: -bend.armL, legL: -bend.legR, legR: -bend.legL },
      };
    }),
  };
}
