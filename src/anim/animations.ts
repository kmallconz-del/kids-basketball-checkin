// 每个动作的示范动画。坐标含义见 engine.ts；正面的小人站在 x = 60。
// 左右手的动画按“照镜子”来画：右手的球在画面右边，孩子跟着镜子里的小人做就对了。
import { mirror, type Animation, type Pose } from './engine';

/** 正面站立：双手自然下垂，球先放在画面外。 */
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
/** 手臂向两边平伸时，手肘朝下。 */
const ARMS_OUT = { armL: 1, armR: -1 };

const highKnees: Animation = {
  view: 'side',
  duration: 800,
  frames: [
    { t: 0, hip: [56, 69], lean: 4, footR: [73, 85], footL: [55, 106], handL: [72, 53], handR: [43, 60], ball: [0, 0], ballAlpha: 0 },
    { t: 0.5, hip: [56, 69], lean: 4, footL: [73, 85], footR: [55, 106], handR: [72, 53], handL: [43, 60], ball: [0, 0], ballAlpha: 0 },
    { t: 1, hip: [56, 69], lean: 4, footR: [73, 85], footL: [55, 106], handL: [72, 53], handR: [43, 60], ball: [0, 0], ballAlpha: 0 },
  ],
};

const sideSlide: Animation = {
  view: 'front',
  duration: 1600,
  frames: [
    { t: 0, hip: [52, 80], footL: [40, 106], footR: [62, 106], handL: [30, 66], handR: [74, 66], ball: [0, 0], ballAlpha: 0 },
    { t: 0.25, hip: [58, 80], footL: [40, 106], footR: [76, 106], handL: [36, 66], handR: [80, 66], ball: [0, 0], ballAlpha: 0 },
    { t: 0.5, hip: [68, 80], footL: [56, 106], footR: [78, 106], handL: [46, 66], handR: [90, 66], ball: [0, 0], ballAlpha: 0 },
    { t: 0.75, hip: [60, 80], footL: [40, 106], footR: [78, 106], handL: [38, 66], handR: [82, 66], ball: [0, 0], ballAlpha: 0 },
    { t: 1, hip: [52, 80], footL: [40, 106], footR: [62, 106], handL: [30, 66], handR: [74, 66], ball: [0, 0], ballAlpha: 0 },
  ],
};

const frogCrouch: Pose = {
  hip: [50, 90], lean: 30, footL: [46, 106], footR: [52, 106], handL: [61, 93], handR: [65, 93], ball: [0, 0], ballAlpha: 0,
};
const frogJump: Animation = {
  view: 'side',
  duration: 1500,
  frames: [
    { t: 0, ...frogCrouch, ground: 0 },
    { t: 0.2, ...frogCrouch, ground: 0 },
    {
      t: 0.5, ease: 'out', hip: [52, 56], lean: 8, footL: [42, 84], footR: [48, 88],
      handL: [70, 15], handR: [73, 17], ball: [0, 0], ballAlpha: 0, ground: 22, bend: { armL: -1, armR: -1 },
    },
    { t: 0.8, ease: 'in', ...frogCrouch, ground: 40 },
    { t: 1, ...frogCrouch, ground: 40 },
  ],
};

const oneLegBase: Pose = { ...FRONT, footL: [59, 106], footR: [73, 86], ball: [0, 0], ballAlpha: 0, bend: ARMS_OUT };
const oneLeg: Animation = {
  view: 'front',
  duration: 2400,
  frames: [
    { t: 0, ...oneLegBase, lean: -3, handL: [27, 42], handR: [89, 52] },
    { t: 0.5, ...oneLegBase, lean: 3, handL: [31, 52], handR: [93, 42] },
    { t: 1, ...oneLegBase, lean: -3, handL: [27, 42], handR: [89, 52] },
  ],
};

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
};

const dribbleStance: Pose = { ...FRONT, hip: [60, 74], footL: [50, 106], footR: [70, 106], handL: [40, 64] };
const dribbleRight: Animation = {
  view: 'front',
  duration: 700,
  frames: [
    { t: 0, ...dribbleStance, handR: [80, 62], ball: [80, 71] },
    { t: 0.5, ...dribbleStance, handR: [79, 71], ball: [80, 98], ballEase: 'in' },
    { t: 1, ...dribbleStance, handR: [80, 62], ball: [80, 71], ballEase: 'out' },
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
};

const crossStance: Pose = { ...FRONT, hip: [60, 74], footL: [48, 106], footR: [72, 106] };
const crossover: Animation = {
  view: 'front',
  duration: 1100,
  frames: [
    { t: 0, ...crossStance, handR: [80, 62], handL: [40, 66], ball: [80, 71] },
    { t: 0.25, ...crossStance, handR: [78, 68], handL: [40, 64], ball: [60, 98], ballEase: 'in' },
    { t: 0.5, ...crossStance, handR: [80, 66], handL: [40, 62], ball: [40, 71], ballEase: 'out' },
    { t: 0.75, ...crossStance, handR: [80, 64], handL: [42, 68], ball: [60, 98], ballEase: 'in' },
    { t: 1, ...crossStance, handR: [80, 62], handL: [40, 66], ball: [80, 71], ballEase: 'out' },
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
    { t: 0.38, ...bounceStep, ball: [84, 98], ballEase: 'linear' },
    { t: 0.55, ...bounceStep, ball: [101, 76], ballEase: 'linear' },
    { t: 0.72, ...bounceStep, hip: [37, 71], ball: [84, 98], ballEase: 'linear' },
    { t: 0.9, ...bounceHold, handL: [50, 58], handR: [50, 58], ball: [56, 60], ballEase: 'linear' },
    { t: 1, ...bounceHold },
  ],
};

const shootLoad: Pose = { hip: [32, 77], lean: 4, footL: [28, 106], footR: [36, 106], handL: [41, 57], handR: [43, 59], ball: [47, 55] };
const shootUp: Pose = { hip: [32, 68], lean: 2, footL: [28, 104], footR: [36, 104], handL: [42, 22], handR: [45, 19], ball: [48, 12] };
const shoot: Animation = {
  view: 'side',
  duration: 2200,
  scene: 'hoop',
  poster: 0.4,
  frames: [
    { t: 0, ...shootLoad },
    { t: 0.12, ...shootLoad },
    { t: 0.3, ...shootUp, ease: 'out' },
    { t: 0.4, ...shootUp, ball: [62, 9], ballEase: 'linear' },
    { t: 0.5, ...shootUp, ball: [78, 10], ballEase: 'linear' },
    { t: 0.58, ...shootUp, footL: [28, 106], footR: [36, 106], hip: [32, 70], ball: [91, 17], ballEase: 'linear' },
    { t: 0.64, ...shootUp, footL: [28, 106], footR: [36, 106], hip: [32, 70], ball: [100, 30], ballEase: 'linear' },
    { t: 0.8, ...shootLoad, hip: [32, 72], ball: [100, 98], ballEase: 'in' },
    { t: 0.88, ...shootLoad, ball: [100, 98], ballAlpha: 0 },
    { t: 0.89, ...shootLoad, ballAlpha: 0, ballEase: 'linear' },
    { t: 1, ...shootLoad },
  ],
};

/** 动画名 → 动画。动作在 data/training-plan.yaml 里用 anim 字段指定用哪个。 */
export const ANIMATIONS: Record<string, Animation> = {
  high_knees: highKnees,
  side_slide: sideSlide,
  frog_jump: frogJump,
  one_leg: oneLeg,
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
