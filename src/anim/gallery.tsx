// 开发用：把所有动画排在一页上，方便改动画时检查。`npm run dev` 后打开 /gallery.html。
// 默认显示每个动画的关键姿势（带标记和要领文字）；地址加 ?frames 显示 6 个定格画面，加 ?play 显示循环播放。
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import planRaw from '../../data/training-plan.yaml?raw';
import { loadPlan } from '../plan';
import { ANIMATIONS } from './animations';
import type { Animation } from './engine';
import { Figure } from './Figure';
import { useLoop } from './useLoop';

const params = new URLSearchParams(location.search);
const mode = params.has('frames') ? 'frames' : params.has('play') ? 'play' : 'steps';
const STEPS = [0, 1 / 6, 2 / 6, 3 / 6, 4 / 6, 5 / 6];
const cell = { width: 150, background: '#fffaf3', border: '2px solid #f3dfc8', borderRadius: 16, overflow: 'hidden' };
const plan = loadPlan(planRaw);
const captions = new Map(plan.blocks.flatMap((b) => b.drills.map((d) => [d.anim, d.steps] as const)));

function Playing({ anim }: { anim: Animation }) {
  const t = useLoop(anim.duration, true, 0);
  return <Figure anim={anim} t={t} />;
}

function Gallery() {
  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', padding: 16, background: '#fff7ec' }}>
      {Object.entries(ANIMATIONS).map(([name, anim]) => (
        <div key={name} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 10 }}>
          <code style={{ width: 120, flex: 'none' }}>{name}</code>
          {mode === 'frames' &&
            STEPS.map((t) => (
              <div key={t} style={cell}>
                <Figure anim={anim} t={t} />
              </div>
            ))}
          {mode === 'play' && (
            <div style={cell}>
              <Playing anim={anim} />
            </div>
          )}
          {mode === 'steps' &&
            (anim.steps ?? []).map((step, i) => (
              <div key={i} style={{ ...cell, width: 190 }}>
                <Figure anim={anim} t={step.t} marks={step.marks} />
                <p style={{ margin: 0, padding: '0 8px 8px', fontSize: 13, lineHeight: 1.4 }}>
                  {i + 1}. {captions.get(name)?.[i] ?? '（没有对应的要领文字）'}
                </p>
              </div>
            ))}
        </div>
      ))}
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Gallery />
  </StrictMode>,
);
