import { useEffect, useState } from 'react';
import {
  BALL_R, GROUND, GROUND_TICK, HEAD_R, SIZE, sample, solveFigure,
  type Animation, type LimbShape, type Vec,
} from './engine';

const INK = '#3b2412';
const FAR = '#b9977b';
const SHIRT = '#2f7fe0';
const SKIN = '#ffd9b5';
const BALL = '#f97316';

const path = (l: LimbShape) =>
  `M${l.root[0].toFixed(1)} ${l.root[1].toFixed(1)} L${l.joint[0].toFixed(1)} ${l.joint[1].toFixed(1)} L${l.end[0].toFixed(1)} ${l.end[1].toFixed(1)}`;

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
  return <circle cx={at[0]} cy={at[1]} r={3.2} fill={SKIN} stroke={INK} strokeWidth={1.4} />;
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

interface Props {
  anim: Animation;
  /** true 时循环播放；false 时停在封面那一刻。 */
  playing: boolean;
  className?: string;
}

/** 画一个做动作的小人。 */
export function Figure({ anim, playing, className }: Props) {
  const [t, setT] = useState(anim.poster ?? 0);

  useEffect(() => {
    if (!playing) {
      setT(anim.poster ?? 0);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      setT(((now - start) / anim.duration) % 1);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [anim, playing]);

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
    </svg>
  );
}
