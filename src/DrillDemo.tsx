import { useEffect, useRef, useState } from 'react';
import { ANIMATIONS } from './anim/animations';
import { Figure } from './anim/Figure';
import { useLoop } from './anim/useLoop';
import { canSpeak, speak, stopSpeaking } from './speech';

interface Props {
  name: string;
  amount?: string;
  how: string;
  icon: string;
  anim?: string;
  /** 动作要领，一步一条。 */
  steps: string[];
  done: boolean;
  onToggle: () => void;
  onClose: () => void;
}

/** 连起来看的时候放慢一点，看得清。 */
const SLOW = 0.6;
const NUMBERS = ['①', '②', '③', '④', '⑤', '⑥'];

/**
 * 点动作的小图后弹出的示范：一步一个关键姿势，红圈指出要注意的地方；
 * “连起来看”把整个动作慢放，红圈跟着身体走。
 */
export function DrillDemo({ name, amount, how, icon, anim, steps, done, onToggle, onClose }: Props) {
  const animation = anim ? ANIMATIONS[anim] : undefined;
  const captions = steps.length > 0 ? steps : [how];
  const keys = animation?.steps ?? [];
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const speakable = canSpeak();

  const key = keys[index];
  const t = useLoop(animation?.duration ?? 1000, playing && animation !== undefined, key?.t ?? animation?.poster ?? 0, SLOW);
  const last = captions.length - 1;

  useEffect(() => {
    const el = dialog.current;
    if (el && !el.open) el.showModal();
    return stopSpeaking;
  }, []);

  const go = (i: number) => {
    setIndex(Math.min(Math.max(i, 0), last));
    stopSpeaking();
  };

  return (
    <dialog
      ref={dialog}
      className="demo"
      aria-label={`${name}怎么做`}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialog.current) onClose();
      }}
    >
      <div className="demo-body">
        <h2 className="demo-name">
          {name}
          {amount && <span className="drill-amount">{amount}</span>}
        </h2>

        {animation ? (
          <button
            type="button"
            className="demo-stage"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? '停下' : '连起来看'}
          >
            <Figure anim={animation} t={t} marks={key?.marks ?? []} className="demo-figure" />
          </button>
        ) : (
          <div className="demo-stage demo-emoji" aria-hidden="true">{icon}</div>
        )}

        <div className="demo-step" aria-live="polite">
          {captions.length > 1 && (
            <p className="demo-step-count">
              第 {index + 1} 步 / 共 {captions.length} 步
            </p>
          )}
          <p className="demo-step-text">
            {captions.length > 1 && <span className="demo-step-no">{NUMBERS[index] ?? `${index + 1}.`}</span>}
            {captions[index]}
          </p>
          {speakable && (
            <button type="button" className="demo-speak" onClick={() => speak(captions[index] ?? '')} aria-label="读给我听">
              🔊
            </button>
          )}
        </div>

        {(captions.length > 1 || animation) && (
          <div className="demo-nav">
            <button type="button" onClick={() => go(index - 1)} disabled={index === 0}>
              ‹ 上一步
            </button>
            {animation && (
              <button type="button" className={playing ? 'is-on' : ''} onClick={() => setPlaying((p) => !p)}>
                {playing ? '⏸ 停下' : '▶ 连起来看'}
              </button>
            )}
            <button type="button" onClick={() => go(index + 1)} disabled={index === last}>
              下一步 ›
            </button>
          </div>
        )}

        <div className="demo-actions">
          <button
            type="button"
            className={`demo-done${done ? ' is-done' : ''}`}
            onClick={() => {
              onToggle();
              onClose();
            }}
          >
            {done ? '还没做，取消打卡' : '做完了 ✓'}
          </button>
          <button type="button" className="demo-close" onClick={onClose}>
            关闭
          </button>
        </div>
      </div>
    </dialog>
  );
}
