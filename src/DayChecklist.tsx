import type { DateKey } from './dates';
import { amount } from './labels';
import { blocksForDay, gameForDate, type Plan } from './plan';
import { blockDoneCount, getDay, isBlockComplete, toggleDrill, toggleGame, type AppState } from './records';

interface Props {
  plan: Plan;
  state: AppState;
  dateKey: DateKey;
  onChange: (next: AppState) => void;
}

/** 一天的打卡清单：今天页和家长改历史记录共用。 */
export function DayChecklist({ plan, state, dateKey, onChange }: Props) {
  const day = getDay(state, dateKey);
  const blocks = blocksForDay(plan, state.level, day.drills);
  const game = gameForDate(plan, dateKey);

  return (
    <div className="checklist">
      {blocks.map((block) => {
        const done = blockDoneCount(day, block);
        const complete = isBlockComplete(day, block);
        const picking = block.required < block.drills.length;
        return (
          <section key={block.id} className={`block${complete ? ' is-complete' : ''}`}>
            <header className="block-head">
              <span className="block-icon" aria-hidden="true">{block.icon}</span>
              <h2>{block.name}</h2>
              <span className="block-meta">
                {picking ? `任选 ${block.required} 个 · ` : ''}
                {block.minutes} 分钟
              </span>
              <span className="block-count" aria-label={`已完成 ${done} 个`}>
                {complete ? '✓' : `${done}/${block.required}`}
              </span>
            </header>
            <ul className="drills">
              {block.drills.map((drill) => {
                const recorded = day.drills[drill.id];
                const checked = recorded !== undefined;
                return (
                  <li key={drill.id}>
                    <button
                      type="button"
                      className={`drill${checked ? ' is-done' : ''}`}
                      aria-pressed={checked}
                      onClick={() => onChange(toggleDrill(state, dateKey, drill))}
                    >
                      <span className="drill-icon" aria-hidden="true">{drill.icon}</span>
                      <span className="drill-text">
                        <span className="drill-name">
                          {drill.name}
                          <span className="drill-amount">{amount(recorded ?? drill.target, drill.unit)}</span>
                        </span>
                        <span className="drill-how">{drill.how}</span>
                      </span>
                      <span className="check" aria-hidden="true">{checked ? '✓' : ''}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}

      <section className="block block-game">
        <header className="block-head">
          <span className="block-icon" aria-hidden="true">🎲</span>
          <h2>今日游戏</h2>
          <span className="block-meta">想玩就玩</span>
        </header>
        {game ? (
          <ul className="drills">
            <li>
              <button
                type="button"
                className={`drill${day.game === game.id ? ' is-done' : ''}`}
                aria-pressed={day.game === game.id}
                onClick={() => onChange(toggleGame(state, dateKey, game.id))}
              >
                <span className="drill-icon" aria-hidden="true">{game.icon}</span>
                <span className="drill-text">
                  <span className="drill-name">{game.name}</span>
                  <span className="drill-how">{game.how}</span>
                </span>
                <span className="check" aria-hidden="true">{day.game === game.id ? '✓' : ''}</span>
              </button>
            </li>
          </ul>
        ) : (
          <p className="rest">今天没有安排游戏，自由玩或者休息。</p>
        )}
      </section>
    </div>
  );
}
