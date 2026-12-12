import {
  BALL_R, GROUND, GROUND_TICK, HEAD_R, SIZE, anchorPoints, sample, solveFigure,
  type Anchor, type Animation, type LimbShape, type Mark, type Vec,
} from './engine';

const INK = '#3b2412';
const FAR = '#b9977b';
const SHIRT = '#2f7fe0';
const SKIN = '#ffd9b5';
const BALL = '#f97316';
/** 标记的颜色：和球、衣服都分得开。 */
export const MARK = '#e11d48';

const RING_R: Record<Anchor, number> = {
  head: HEAD_R + 4,
  eyes: 6,
  hip: 8,
  ball: BALL_R + 4,
  handL: 6.5,
  handR: 6.5,
  elbowL: 6,
  elbowR: 6,
  kneeL: 6.5,
  kneeR: 6.5,
  footL: 7,
  footR: 7,
};

const f1 = (n: number) => n.toFixed(1);

const path = (l: LimbShape) =>
  `M${f1(l.root[0])} ${f1(l.root[1])} L${f1(l.joint[0])} ${f1(l.joint[1])} L${f1(l.end[0])} ${f1(l.end[1])}`;

function Limb({ shape, color }: { shape: LimbShape; color: string }) {
  return <path d={path(shape)} fill="none" stroke={color} strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" />;
}

function Shoe({ at, color, side }: { at: Vec; color: string; side: boolean }) {
  return side ? (
    <path d={`M${at[0] - 1} ${at[1] + 1} h7`} stroke={color} strokeWidth={6} strokeLinecap="round" />
  ) : (
    <ellipse cx={at[0]} cy={at[1] + 1} rx={4.5} ry={3.2} fill={color} />
  );
}

function Hand({ at }: { at: Vec }) {
  return <circle cx={at[0]} cy={at[1]} r={3.6} fill={SKIN} stroke={INK} strokeWidth={1.4} />;
}

function Ball({ at, alpha }: { at: Vec; alpha: number }) {
  if (alpha <= 0.01) return null;
  const [x, y] = at;
  return (
    <g opacity={alpha}>
      <circle cx={x} cy={y} r={BALL_R} fill={BALL} stroke={INK} strokeWidth={1.8} />
      <path
        d={`M${x - BALL_R} ${y} h${BALL_R * 2} M${x} ${y - BALL_R} v${BALL_R * 2} M${x - 5.2} ${y - 6} q4 6 0 12 M${x + 5.2} ${y - 6} q-4 6 0 12`}
        fill="none"
        stroke={INK}
        strokeWidth={1.1}
      />
    </g>
  );
}

function Scene({ kind }: { kind: Animation['scene'] }) {
  if (kind === 'wall') {
    return (
      <g>
        <rect x={110} y={18} width={8} height={GROUND + 4 - 18} fill="#ecd9c3" stroke="#d2b596" strokeWidth={1.5} />
        <path d="M110 40h8 M110 62h8 M110 84h8" stroke="#d2b596" strokeWidth={1.5} />
        <circle cx={110} cy={50} r={3} fill="#ef4444" />
      </g>
    );
  }
  if (kind === 'hoop') {
    return (
      <g>
        <path d={`M114 36 V${GROUND + 4}`} stroke="#b9977b" strokeWidth={4} strokeLinecap="round" />
        <rect x={109} y={8} width={5} height={30} rx={1.5} fill="#fff" stroke="#b9977b" strokeWidth={1.5} />
        <path d="M92 30 L96 46 M100 30 V47 M108 30 L104 46 M94 38 H106" stroke="#d6c2ad" strokeWidth={1.3} fill="none" />
        <path d="M90 30 H110" stroke="#ef4444" strokeWidth={3.5} strokeLinecap="round" />
      </g>
    );
  }
  return null;
}

/** 箭头的头：在 to 处画一个张开的“>”。 */
function arrowHead(from: Vec, to: Vec, size = 5): string {
  const a = Math.atan2(to[1] - from[1], to[0] - from[0]);
  const p = (d: number): string => `${f1(to[0] - size * Math.cos(a + d))} ${f1(to[1] - size * Math.sin(a + d))}`;
  return `M${p(0.5)} L${f1(to[0])} ${f1(to[1])} L${p(-0.5)}`;
}

function Marks({ marks, points }: { marks: Mark[]; points: Record<Anchor, Vec> }) {
  return (
    <g className="marks" fill="none" stroke={MARK} strokeLinecap="round" strokeLinejoin="round">
      {marks.map((m, i) => {
        switch (m.kind) {
          case 'ring': {
            const [x, y] = points[m.at];
            return <circle key={i} className="mark-ring" cx={f1(x)} cy={f1(y)} r={RING_R[m.at]} strokeWidth={2.2} strokeDasharray="3.2 2.2" />;
          }
          case 'level': {
            const y = points[m.at][1];
            return (
              <g key={i}>
                <path d={`M4 ${f1(y)} H116`} strokeWidth={1.6} strokeDasharray="4 3" />
                <rect x={4} y={y - 9.5} width={11} height={8} rx={2} fill={MARK} stroke="none" />
                <text x={9.5} y={y - 3.2} fill="#fff" stroke="none" fontSize={6} fontWeight={700} textAnchor="middle">
                  {m.label}
                </text>
              </g>
            );
          }
          case 'arrow':
            return (
              <g key={i} strokeWidth={2.2}>
                <path d={`M${f1(m.from[0])} ${f1(m.from[1])} L${f1(m.to[0])} ${f1(m.to[1])}`} />
                <path d={arrowHead(m.from, m.to)} />
              </g>
            );
          case 'gaze': {
            const from = points.eyes;
            return (
              <g key={i} strokeWidth={1.8}>
                <path d={`M${f1(from[0])} ${f1(from[1])} L${f1(m.to[0])} ${f1(m.to[1])}`} strokeDasharray="1.5 3.2" />
                <path d={arrowHead(from, m.to, 4)} />
              </g>
            );
          }
        }
      })}
    </g>
  );
}

interface Props {
  anim: Animation;
  /** 画动画在哪一刻（0–1）。 */
  t: number;
  /** 要画的标记，跟着身体位置走。 */
  marks?: Mark[];
  className?: string;
}

/** 画一个做动作的小人。 */
export function Figure({ anim, t, marks = [], className }: Props) {
  const frame = sample(anim, t);
  const fig = solveFigure(frame, anim.view);
  const side = anim.view === 'side';
  const farColor = side ? FAR : INK;
  const scrolls = anim.frames.some((f) => (f.ground ?? 0) !== 0);
  const offset = frame.ground % GROUND_TICK;
  const ball = <Ball at={frame.ball} alpha={frame.ballAlpha} />;
  const eyeY = fig.head[1] - 1;

  return (
    <svg className={className} viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-hidden="true">
      <path d={`M4 ${GROUND + 4.5} H116`} stroke="#e5cdb2" strokeWidth={3} strokeLinecap="round" />
      {scrolls &&
        Array.from({ length: 7 }, (_, i) => {
          const x = i * GROUND_TICK - offset + 6;
          return x > 6 && x < 112 ? (
            <path key={i} d={`M${x} ${GROUND + 10} h8`} stroke="#e5cdb2" strokeWidth={2.5} strokeLinecap="round" />
          ) : null;
        })}
      <Scene kind={anim.scene} />

      {frame.ballBehind && ball}
      {side && <Limb shape={fig.armL} color={farColor} />}
      <Limb shape={fig.legL} color={farColor} />
      <Shoe at={fig.legL.end} color={farColor} side={side} />
      {!side && <Limb shape={fig.legR} color={INK} />}
      {!side && <Shoe at={fig.legR.end} color={INK} side={false} />}

      <path
        d={`M${fig.hip[0]} ${fig.hip[1]} L${fig.shoulder[0]} ${fig.shoulder[1]}`}
        stroke={SHIRT}
        strokeWidth={side ? 11 : 15}
        strokeLinecap="round"
      />
      <circle cx={fig.head[0]} cy={fig.head[1]} r={HEAD_R} fill={SKIN} stroke={INK} strokeWidth={2.2} />
      {side ? (
        <>
          <circle cx={fig.head[0] + 4} cy={eyeY} r={1.2} fill={INK} />
          <path d={`M${fig.head[0] + 3} ${eyeY + 4.5} q2.5 1.5 4.5 -0.5`} stroke={INK} strokeWidth={1.2} fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx={fig.head[0] - 3.2} cy={eyeY} r={1.2} fill={INK} />
          <circle cx={fig.head[0] + 3.2} cy={eyeY} r={1.2} fill={INK} />
          <path d={`M${fig.head[0] - 3} ${eyeY + 4} q3 3 6 0`} stroke={INK} strokeWidth={1.2} fill="none" strokeLinecap="round" />
        </>
      )}

      {side && <Limb shape={fig.legR} color={INK} />}
      {side && <Shoe at={fig.legR.end} color={INK} side />}
      {!side && <Limb shape={fig.armL} color={INK} />}
      {!frame.ballBehind && side && ball}
      <Limb shape={fig.armR} color={INK} />
      {!frame.ballBehind && !side && ball}
      <Hand at={fig.armL.end} />
      <Hand at={fig.armR.end} />

      {marks.length > 0 && <Marks marks={marks} points={anchorPoints(fig, frame, anim.view)} />}
    </svg>
  );
}
