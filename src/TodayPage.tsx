import type { DateKey } from './dates';
import { DayChecklist } from './DayChecklist';
import { dateLabel } from './labels';
import { blocksForDay, type Plan } from './plan';
import { getDay, isBlockComplete, isDayComplete, type AppState } from './records';

interface Props {
  plan: Plan;
  state: AppState;
  today: DateKey;
  onChange: (next: AppState) => void;
}

export function TodayPage({ plan, state, today, onChange }: Props) {
  const day = getDay(state, today);
  const blocks = blocksForDay(plan, state.level, day.drills);
  const doneBlocks = blocks.filter((b) => isBlockComplete(day, b)).length;
  const allDone = isDayComplete(day, blocks);

  return (
    <main className="page">
      <header className="hero">
        <p className="hero-date">{dateLabel(today)}</p>
        <h1>{allDone ? '今天全部完成啦！' : '今天练什么？'}</h1>
        <div
          className="progress"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={blocks.length}
          aria-valuenow={doneBlocks}
          aria-label="今天完成的环节"
        >
          {blocks.map((b) => (
            <span key={b.id} className={`progress-dot${isBlockComplete(day, b) ? ' is-on' : ''}`}>
              {b.icon}
            </span>
          ))}
        </div>
        {allDone && <p className="hero-cheer" aria-hidden="true">🏀 🎉 🏀</p>}
      </header>
      <DayChecklist plan={plan} state={state} dateKey={today} onChange={onChange} />
    </main>
  );
}
