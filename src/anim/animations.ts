// 每个动作的示范动画。坐标含义见 engine.ts；正面的小人站在 x = 60。
// 左右手的动画按“照镜子”来画：右手的球在画面右边，孩子跟着镜子里的小人做就对了。
// steps 是关键姿势，和 data/training-plan.yaml 里同一个动作的 steps 一一对应。
import { mirror, type Animation, type Pose } from './engine';

/** 正面站立：双手自然下垂。 */
const FRONT: Pose = {
  hip: [60, 70],
  handL: [47, 68],
  handR: [73, 68],
  footL: [52, 106],
  footR: [68, 106],
  ball: [60, 58],
};

/** 手举过头时，手肘朝外。 */
const ELBOWS_OUT_UP = { armL: 1, armR: -1 };

const slaps: Animation = {
  view: 'front',
  duration: 900,
  frames: [
    { t: 0, ...FRONT, handL: [51, 58], handR: [69, 58], ball: [60, 58] },
    { t: 0.25, ...FRONT, handL: [51, 58], handR: [82, 54], ball: [59, 58], ease: 'out' },
    { t: 0.5, ...FRONT, handL: [51, 58], handR: [69, 58], ball: [61, 58], ease: 'in' },
    { t: 0.75, ...FRONT, handL: [38, 54], handR: [69, 58], ball: [61, 58], ease: 'out' },
    { t: 1, ...FRONT, handL: [51, 58], handR: [69, 58], ball: [60, 58], ease: 'in' },
  ],
  steps: [
    { t: 0, marks: [{ kind: 'ring', at: 'handL' }, { kind: 'ring', at: 'handR' }] },
    { t: 0.25, marks: [{ kind: 'ring', at: 'handR' }, { kind: 'arrow', from: [92, 70], to: [72, 63] }] },
  ],
};

const wraps: Animation = {
  view: 'front',
  duration: 1800,
  poster: 0.25,
  frames: [
    { t: 0, ...FRONT, handL: [54, 69], handR: [66, 69], ball: [60, 69], ease: 'linear' },
    { t: 0.25, ...FRONT, handL: [63, 69], handR: [75, 68], ball: [78, 68], ballBehind: true, ease: 'linear' },
    { t: 0.5, ...FRONT, handL: [50, 68], handR: [70, 68], ball: [60, 67], ballBehind: true, ease: 'linear' },
    { t: 0.75, ...FRONT, handL: [45, 68], handR: [57, 69], ball: [42, 68], ease: 'linear' },
    { t: 1, ...FRONT, handL: [54, 69], handR: [66, 69], ball: [60, 69], ease: 'linear' },
  ],
  steps: [
    { t: 0.75, marks: [{ kind: 'ring', at: 'ball' }, { kind: 'arrow', from: [40, 84], to: [56, 86] }] },
    { t: 0.25, marks: [{ kind: 'ring', at: 'ball' }, { kind: 'arrow', from: [92, 82], to: [72, 82] }] },
    { t: 0.25, marks: [{ kind: 'ring', at: 'head' }] },
  ],
};

const tossClap: Animation = {
  view: 'front',
  duration: 1900,
  poster: 0.45,
  frames: [
    { t: 0, ...FRONT, handL: [52, 58], handR: [68, 58], ball: [60, 56] },
    { t: 0.2, ...FRONT, handL: [52, 24], handR: [68, 24], ball: [60, 18], bend: ELBOWS_OUT_UP, ease: 'in' },
    { t: 0.45, ...FRONT, handL: [59, 45], handR: [61, 45], ball: [60, 9], ballEase: 'out' },
    { t: 0.55, ...FRONT, handL: [49, 46], handR: [71, 46], ball: [60, 10], ballEase: 'linear' },
    { t: 0.65, ...FRONT, handL: [59, 45], handR: [61, 45], ball: [60, 20], ballEase: 'in' },
    { t: 0.85, ...FRONT, handL: [52, 50], handR: [68, 50], ball: [60, 48], ballEase: 'linear' },
    { t: 1, ...FRONT, handL: [52, 58], handR: [68, 58], ball: [60, 56] },
  ],
  steps: [
    { t: 0.2, marks: [{ kind: 'ring', at: 'ball' }, { kind: 'arrow', from: [82, 44], to: [82, 16] }] },
    { t: 0.45, marks: [{ kind: 'ring', at: 'handR' }] },
    { t: 0.85, marks: [{ kind: 'ring', at: 'handL' }, { kind: 'ring', at: 'handR' }] },
  ],
};

/** 运球的站姿：两脚分开，屁股往下坐，不运球的手抬起来护球。 */
const dribbleStance: Pose = { ...FRONT, hip: [60, 80], footL: [46, 106], footR: [74, 106], handL: [38, 64] };
const dribbleRight: Animation = {
  view: 'front',
  duration: 700,
  frames: [
    { t: 0, ...dribbleStance, handR: [80, 76], ball: [80, 85] },
    { t: 0.5, ...dribbleStance, handR: [78, 78], ball: [80, 98], ballEase: 'in' },
    { t: 1, ...dribbleStance, handR: [80, 76], ball: [80, 85], ballEase: 'out' },
  ],
  steps: [
    { t: 0, marks: [{ kind: 'ring', at: 'kneeL' }, { kind: 'ring', at: 'kneeR' }] },
    { t: 0, marks: [{ kind: 'ring', at: 'handR' }] },
    { t: 0, marks: [{ kind: 'level', at: 'hip', label: '腰' }] },
    { t: 0, marks: [{ kind: 'ring', at: 'head' }, { kind: 'ring', at: 'handL' }] },
  ],
};

const walkA: Pose = { hip: [54, 71], lean: 5, footR: [62, 106], footL: [46, 106], handR: [70, 62], handL: [47, 66], ball: [71, 71] };
const walkB: Pose = { hip: [54, 71], lean: 5, footL: [62, 106], footR: [46, 106], handR: [70, 62], handL: [60, 64], ball: [71, 71] };
const dribbleMoving: Animation = {
  view: 'side',
  duration: 900,
  frames: [
    { t: 0, ...walkA, ground: 0 },
    { t: 0.25, ...walkA, hip: [54, 70], footL: [54, 98], footR: [55, 106], handR: [68, 68], handL: [53, 68], ball: [72, 98], ground: 10, ease: 'linear', ballEase: 'in' },
    { t: 0.5, ...walkB, ground: 20, ease: 'linear', ballEase: 'out' },
    { t: 0.75, ...walkB, hip: [54, 70], footR: [54, 98], footL: [55, 106], handR: [68, 68], handL: [53, 68], ball: [72, 98], ground: 30, ease: 'linear', ballEase: 'in' },
    { t: 1, ...walkA, ground: 40, ease: 'linear', ballEase: 'out' },
  ],
  steps: [
    { t: 0, marks: [{ kind: 'ring', at: 'ball' }] },
    { t: 0.1, marks: [{ kind: 'ring', at: 'handR' }, { kind: 'arrow', from: [80, 66], to: [88, 86] }] },
    { t: 0, marks: [{ kind: 'gaze', to: [116, 33] }] },
  ],
};

const crossStance: Pose = { ...FRONT, hip: [60, 80], footL: [46, 106], footR: [74, 106] };
const crossover: Animation = {
  view: 'front',
  duration: 1100,
  frames: [
    { t: 0, ...crossStance, handR: [80, 76], handL: [40, 72], ball: [80, 85] },
    { t: 0.25, ...crossStance, handR: [78, 78], handL: [40, 74], ball: [60, 98], ballEase: 'in' },
    { t: 0.5, ...crossStance, handR: [80, 72], handL: [40, 76], ball: [40, 85], ballEase: 'out' },
    { t: 0.75, ...crossStance, handR: [80, 74], handL: [42, 78], ball: [60, 98], ballEase: 'in' },
    { t: 1, ...crossStance, handR: [80, 76], handL: [40, 72], ball: [80, 85], ballEase: 'out' },
  ],
  steps: [
    { t: 0, marks: [{ kind: 'ring', at: 'kneeL' }, { kind: 'ring', at: 'kneeR' }, { kind: 'level', at: 'hip', label: '腰' }] },
    {
      t: 0.25,
      marks: [
        { kind: 'ring', at: 'ball' },
        { kind: 'arrow', from: [82, 84], to: [68, 100] },
        { kind: 'arrow', from: [52, 100], to: [38, 84] },
      ],
    },
    { t: 0.5, marks: [{ kind: 'ring', at: 'handL' }] },
  ],
};

const passHold: Pose = { hip: [34, 70], footL: [30, 106], footR: [38, 106], handL: [44, 52], handR: [44, 52], ball: [50, 52] };
const passStep: Pose = { hip: [38, 72], lean: 8, footL: [30, 106], footR: [50, 106], handL: [62, 50], handR: [62, 50], ball: [68, 50] };
const chestPass: Animation = {
  view: 'side',
  duration: 1700,
  scene: 'wall',
  poster: 0.3,
  frames: [
    { t: 0, ...passHold },
    { t: 0.15, ...passStep, ease: 'in' },
    { t: 0.45, ...passStep, ball: [101, 50], ballEase: 'linear' },
    { t: 0.8, ...passHold, hip: [36, 71], handL: [50, 52], handR: [50, 52], ball: [56, 52], ballEase: 'linear' },
    { t: 1, ...passHold },
  ],
  steps: [
    { t: 0, marks: [{ kind: 'ring', at: 'ball' }] },
    { t: 0.15, marks: [{ kind: 'ring', at: 'footR' }, { kind: 'arrow', from: [36, 114], to: [52, 114] }] },
    { t: 0.3, marks: [{ kind: 'ring', at: 'handR' }, { kind: 'arrow', from: [72, 40], to: [104, 40] }] },
  ],
};

const bounceHold: Pose = { ...passHold, handL: [44, 56], handR: [44, 56], ball: [50, 56] };
const bounceStep: Pose = { ...passStep, handL: [58, 62], handR: [58, 62], ball: [64, 66] };
const bouncePass: Animation = {
  view: 'side',
  duration: 1900,
  scene: 'wall',
  poster: 0.3,
  frames: [
    { t: 0, ...bounceHold },
    { t: 0.15, ...bounceStep, ease: 'in' },
    { t: 0.38, ...bounceStep, ball: [87, 98], ballEase: 'linear' },
    { t: 0.52, ...bounceStep, ball: [101, 74], ballEase: 'linear' },
    { t: 0.72, ...bounceStep, hip: [37, 71], ball: [80, 98], ballEase: 'linear' },
    { t: 0.9, ...bounceHold, handL: [50, 58], handR: [50, 58], ball: [56, 60], ballEase: 'linear' },
    { t: 1, ...bounceHold },
  ],
  steps: [
    { t: 0, marks: [{ kind: 'ring', at: 'ball' }] },
    {
      t: 0.15,
      marks: [
        { kind: 'ring', at: 'footR' },
        { kind: 'arrow', from: [36, 114], to: [52, 114] },
        { kind: 'arrow', from: [70, 70], to: [84, 92] },
      ],
    },
    { t: 0.38, marks: [{ kind: 'ring', at: 'ball' }] },
  ],
};

/** 准备投篮：膝盖弯，投篮的手（离我们近的那只）托在球下面，另一只手扶在球旁边。 */
const shootLoad: Pose = { hip: [32, 77], lean: 4, footL: [28, 106], footR: [37, 106], handL: [47, 51], handR: [44, 60], ball: [46, 52] };
/** 出手：腿蹬直，手往上伸。 */
const shootUp: Pose = { hip: [32, 68], lean: 2, footL: [28, 104], footR: [37, 104], handL: [42, 22], handR: [45, 19], ball: [48, 12] };
/** 跟随：手停在上面，手腕往下压。 */
const shootFollow: Pose = { ...shootUp, handR: [47, 20] };
const shoot: Animation = {
  view: 'side',
  duration: 2200,
  scene: 'hoop',
  poster: 0.06,
  frames: [
    { t: 0, ...shootLoad },
    { t: 0.12, ...shootLoad },
    { t: 0.3, ...shootUp, ease: 'out' },
    { t: 0.4, ...shootFollow, ball: [62, 9], ballEase: 'linear' },
    { t: 0.5, ...shootFollow, ball: [78, 10], ballEase: 'linear' },
    { t: 0.58, ...shootFollow, footL: [28, 106], footR: [37, 106], hip: [32, 70], ball: [91, 17], ballEase: 'linear' },
    { t: 0.64, ...shootFollow, footL: [28, 106], footR: [37, 106], hip: [32, 70], ball: [100, 30], ballEase: 'linear' },
    { t: 0.8, ...shootLoad, hip: [32, 72], ball: [100, 98], ballEase: 'in' },
    { t: 0.88, ...shootLoad, ball: [100, 98], ballAlpha: 0 },
    { t: 0.89, ...shootLoad, ballAlpha: 0, ballEase: 'linear' },
    { t: 1, ...shootLoad },
  ],
  steps: [
    { t: 0.06, marks: [{ kind: 'ring', at: 'kneeR' }, { kind: 'ring', at: 'kneeL' }] },
    { t: 0.06, marks: [{ kind: 'ring', at: 'handR' }, { kind: 'ring', at: 'handL' }] },
    { t: 0.3, marks: [{ kind: 'gaze', to: [99, 30] }, { kind: 'arrow', from: [58, 22], to: [84, 8] }] },
    { t: 0.5, marks: [{ kind: 'ring', at: 'handR' }] },
  ],
};

/** 动画名 → 动画。动作在 data/training-plan.yaml 里用 anim 字段指定用哪个。 */
export const ANIMATIONS: Record<string, Animation> = {
  slaps,
  wraps,
  toss_clap: tossClap,
  dribble_right: dribbleRight,
  dribble_left: mirror(dribbleRight),
  dribble_moving: dribbleMoving,
  crossover,
  chest_pass: chestPass,
  bounce_pass: bouncePass,
  shoot,
};
