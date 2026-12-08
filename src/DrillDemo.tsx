import { useEffect, useRef, useState } from 'react';
import { ANIMATIONS } from './anim/animations';
import { Figure } from './anim/Figure';

interface Props {
  name: string;
  amount?: string;
  how: string;
  icon: string;
  anim?: string;
  done: boolean;
  onToggle: () => void;
  onClose: () => void;
}

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

/** 点动作的小图后弹出的大图示范。 */
export function DrillDemo({ name, amount, how, icon, anim, done, onToggle, onClose }: Props) {
  const animation = anim ? ANIMATIONS[anim] : undefined;
  // 系统设置了“减少动态效果”时先不自动播放，点画面再播。
  const [playing, setPlaying] = useState(() => !reducedMotion());
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = dialog.current;
    if (el && !el.open) el.showModal();
  }, []);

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
        {animation ? (
          <button
            type="button"
            className="demo-stage"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? '暂停示范' : '播放示范'}
          >
            <Figure anim={animation} playing={playing} className="demo-figure" />
            {!playing && <span className="demo-play" aria-hidden="true">▶</span>}
          </button>
        ) : (
          <div className="demo-stage demo-emoji" aria-hidden="true">{icon}</div>
        )}
        <h2 className="demo-name">
          {name}
          {amount && <span className="drill-amount">{amount}</span>}
        </h2>
        <p className="demo-how">{how}</p>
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
