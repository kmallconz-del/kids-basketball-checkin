import type { DateKey } from './dates';
import { WEEKDAY_SHORT } from './labels';
import type { Plan } from './plan';
import { stickerCount, totalPracticedDays, weekProgress, type AppState } from './records';

interface Props {
  plan: Plan;
  state: AppState;
  today: DateKey;
}

export function WeekPage({ plan, state, today }: Props) {
  const week = weekProgress(state, today, plan.weeklyGoalDays);
  const left = week.goal - week.practicedDays;
  const stickers = stickerCount(state, plan.weeklyGoalDays);
  const total = totalPracticedDays(state);

  return (
    <main className="page">
      <header className="hero">
        <p className="hero-date">这一周</p>
        <h1>{week.reached ? '这周的贴纸到手啦！' : `再练 ${left} 天拿贴纸`}</h1>
      </header>

      <section className="card">
        <ol className="week">
          {week.days.map((d, i) => (
            <li
              key={d.key}
              className={`week-day${d.practiced ? ' is-on' : ''}${d.key === today ? ' is-today' : ''}`}
              aria-label={`星期${WEEKDAY_SHORT[i]}${d.practiced ? '，练了' : '，没练'}`}
            >
              <span className="week-ball" aria-hidden="true">{d.practiced ? '🏀' : ''}</span>
              <span className="week-name">{WEEKDAY_SHORT[i]}</span>
            </li>
          ))}
        </ol>
        <p className="week-note">
          这周练了 <strong>{week.practicedDays}</strong> 天，目标 {week.goal} 天。
        </p>
        <div className={`sticker${week.reached ? ' is-on' : ''}`} aria-hidden="true">⭐</div>
      </section>

      <section className="card">
        <h2 className="card-title">我的贴纸本</h2>
        {stickers > 0 ? (
          <p className="stickers" aria-label={`一共 ${stickers} 张贴纸`}>
            {Array.from({ length: Math.min(stickers, 24) }, (_, i) => (
              <span key={i} aria-hidden="true">⭐</span>
            ))}
            {stickers > 24 && <span className="stickers-more">共 {stickers} 张</span>}
          </p>
        ) : (
          <p className="rest">还没有贴纸。一周练满 {plan.weeklyGoalDays} 天就能拿到一张。</p>
        )}
        <p className="week-note">
          一共练了 <strong>{total}</strong> 天。
        </p>
      </section>
    </main>
  );
}
