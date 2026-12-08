// 开发用：把所有动画排在一页上，方便改动画时检查。`npm run dev` 后打开 /gallery.html。
// 地址加 ?frames 显示每个动画的 6 个定格画面。
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ANIMATIONS } from './animations';
import { Figure } from './Figure';

const still = new URLSearchParams(location.search).has('frames');
const STEPS = [0, 1 / 6, 2 / 6, 3 / 6, 4 / 6, 5 / 6];
const cell = { width: 150, height: 150, background: '#fffaf3', border: '2px solid #f3dfc8', borderRadius: 16 };

function Gallery() {
  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', padding: 16, background: '#fff7ec' }}>
      {Object.entries(ANIMATIONS).map(([name, anim]) => (
        <div key={name} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <code style={{ width: 130 }}>{name}</code>
          {still ? (
            STEPS.map((t) => (
              <div key={t} style={cell}>
                <Figure anim={{ ...anim, poster: t }} playing={false} />
              </div>
            ))
          ) : (
            <div style={cell}>
              <Figure anim={anim} playing />
            </div>
          )}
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
