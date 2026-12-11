import { useState } from 'react';
import { fromKey, monthGrid, type DateKey } from './dates';
import { DayChecklist } from './DayChecklist';
import { WEEKDAY_SHORT, dateLabel } from './labels';
import { clampLevel, type Plan } from './plan';
import { isPracticed, type AppState } from './records';

interface Props {
  plan: Plan;
  state: AppState;
  today: DateKey;
  onChange: (next: AppState) => void;
}

export function ParentPage({ plan, state, today, onChange }: Props) {
  const now = fromKey(today);
  const [month, setMonth] = useState({ year: now.getFullYear(), month: now.getMonth() + 1 });
  const [editing, setEditing] = useState<DateKey | null>(null);
  const level = clampLevel(plan, state.level);

  const isCurrentMonth = month.year === now.getFullYear() && month.month === now.getMonth() + 1;
  const shift = (delta: number) => {
    const d = new Date(month.year, month.month - 1 + delta, 1);
    setMonth({ year: d.getFullYear(), month: d.getMonth() + 1 });
    setEditing(null);
  };

  return (
    <main className="page">
      <header className="hero">
        <p className="hero-date">家长</p>
        <h1>设置和记录</h1>
      </header>

      <section className="card">
        <h2 className="card-title">训练级别</h2>
        <div className="levels" role="radiogroup" aria-label="训练级别">
          {plan.levels.map((l) => (
            <button
              key={l.level}
              type="button"
              role="radio"
              aria-checked={l.level === level}
              className={`level${l.level === level ? ' is-on' : ''}`}
              onClick={() => onChange({ ...state, level: l.level })}
            >
              <span className="level-name">
                {l.level} 级 · {l.name}
              </span>
              <span className="level-hint">{l.hint}</span>
            </button>
          ))}
        </div>
        <p className="hint">孩子觉得轻松了再升一级，大约每 4–6 周看一次。</p>
      </section>

      <section className="card">
        <div className="month-head">
          <button type="button" className="month-nav" onClick={() => shift(-1)} aria-label="上个月">
            ‹
          </button>
          <h2 className="card-title">
            {month.year} 年 {month.month} 月
          </h2>
          <button
            type="button"
            className="month-nav"
            onClick={() => shift(1)}
            disabled={isCurrentMonth}
            aria-label="下个月"
          >
            ›
          </button>
        </div>
        <div className="month" role="grid">
          {WEEKDAY_SHORT.map((w) => (
            <span key={w} className="month-weekday" role="columnheader">
              {w}
            </span>
          ))}
          {monthGrid(month.year, month.month).map((key, i) =>
            key === null ? (
              <span key={`blank-${i}`} />
            ) : (
              <button
                key={key}
                type="button"
                className={[
                  'month-day',
                  isPracticed(state, key) ? 'is-on' : '',
                  key === today ? 'is-today' : '',
                  key === editing ? 'is-editing' : '',
                ].join(' ')}
                disabled={key > today}
                aria-label={`${dateLabel(key)}${isPracticed(state, key) ? '，练了' : ''}`}
                aria-pressed={key === editing}
                onClick={() => setEditing(key === editing ? null : key)}
              >
                {fromKey(key).getDate()}
              </button>
            ),
          )}
        </div>
        <p className="hint">点某一天可以查看或修改那天的记录。</p>
      </section>

      {editing && (
        <section className="editor">
          <h2 className="editor-title">{dateLabel(editing)}</h2>
          <DayChecklist plan={plan} state={state} dateKey={editing} onChange={onChange} />
        </section>
      )}

      <p className="hint privacy">记录只保存在这台设备上，不联网、不上传。清除浏览器数据会把记录一起清掉。</p>
    </main>
  );
}
