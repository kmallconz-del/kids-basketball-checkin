import { useState } from 'react';
import { ANIMATIONS } from './anim/animations';
import { Figure } from './anim/Figure';
import type { DateKey } from './dates';
import { DrillDemo } from './DrillDemo';
import { amount } from './labels';
import { blocksForDay, gameForDate, type Plan } from './plan';
import { blockDoneCount, getDay, isBlockComplete, toggleDrill, toggleGame, type AppState } from './records';

interface Props {
  plan: Plan;
  state: AppState;
  dateKey: DateKey;
  onChange: (next: AppState) => void;
}

interface RowProps {
  name: string;
  icon: string;
  how: string;
  steps?: string[];
  anim?: string;
  amount?: string;
  done: boolean;
  onToggle: () => void;
}

/** 一行动作：左边的小图点开看示范，右边整块点一下打卡。 */
function Row({ name, icon, how, steps = [], anim, amount: amountText, done, onToggle }: RowProps) {
  const [showDemo, setShowDemo] = useState(false);
  const animation = anim ? ANIMATIONS[anim] : undefined;
  return (
    <li className={`drill${done ? ' is-done' : ''}`}>
      <button type="button" className="drill-demo" aria-label={`看${name}怎么做`} onClick={() => setShowDemo(true)}>
        {animation ? (
          <Figure anim={animation} t={animation.steps?.[0]?.t ?? animation.poster ?? 0} className="drill-figure" />
        ) : (
          <span className="drill-emoji" aria-hidden="true">{icon}</span>
        )}
        <span className="drill-play" aria-hidden="true">▶</span>
      </button>
      <button type="button" className="drill-main" aria-pressed={done} onClick={onToggle}>
        <span className="drill-text">
          <span className="drill-name">
            {name}
            {amountText && <span className="drill-amount">{amountText}</span>}
          </span>
          <span className="drill-how">{how}</span>
        </span>
        <span className="check" aria-hidden="true">{done ? '✓' : ''}</span>
      </button>
      {showDemo && (
        <DrillDemo
          name={name}
          icon={icon}
          how={how}
          steps={steps}
          done={done}
          onToggle={onToggle}
          onClose={() => setShowDemo(false)}
          {...(anim === undefined ? {} : { anim })}
          {...(amountText === undefined ? {} : { amount: amountText })}
        />
      )}
    </li>
  );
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
                return (
                  <Row
                    key={drill.id}
                    name={drill.name}
                    icon={drill.icon}
                    how={drill.how}
                    steps={drill.steps}
                    amount={amount(recorded ?? drill.target, drill.unit)}
                    done={recorded !== undefined}
                    onToggle={() => onChange(toggleDrill(state, dateKey, drill))}
                    {...(drill.anim === undefined ? {} : { anim: drill.anim })}
                  />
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
            <Row
              name={game.name}
              icon={game.icon}
              how={game.how}
              done={day.game === game.id}
              onToggle={() => onChange(toggleGame(state, dateKey, game.id))}
            />
          </ul>
        ) : (
          <p className="rest">今天没有安排游戏，自由玩或者休息。</p>
        )}
      </section>
    </div>
  );
}
