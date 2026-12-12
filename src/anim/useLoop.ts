import { useEffect, useState } from 'react';

/**
 * 动画时钟：playing 为 true 时从 start 开始循环走 0–1，speed < 1 表示放慢；
 * playing 为 false 时停在 start。
 */
export function useLoop(duration: number, playing: boolean, start: number, speed = 1): number {
  const [t, setT] = useState(start);

  useEffect(() => {
    if (!playing) {
      setT(start);
      return;
    }
    let raf = 0;
    const begin = performance.now();
    const tick = (now: number) => {
      setT((start + ((now - begin) / duration) * speed) % 1);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [duration, playing, start, speed]);

  return playing ? t : start;
}
