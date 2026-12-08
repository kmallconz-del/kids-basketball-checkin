import { useCallback, useEffect, useState } from 'react';
import planRaw from '../data/training-plan.yaml?raw';
import { toKey } from './dates';
import { loadPlan } from './plan';
import { ParentPage } from './ParentPage';
import type { AppState } from './records';
import { loadState, saveState } from './storage';
import { TodayPage } from './TodayPage';
import { WeekPage } from './WeekPage';

const plan = loadPlan(planRaw);

type Tab = 'today' | 'week' | 'parent';
const TABS: { id: Tab; icon: string; label: string }[] = [
  { id: 'today', icon: '🏀', label: '今天' },
  { id: 'week', icon: '⭐', label: '这一周' },
  { id: 'parent', icon: '👪', label: '家长' },
];

export function App() {
  const [tab, setTab] = useState<Tab>('today');
  const [state, setState] = useState<AppState>(loadState);
  const [saveFailed, setSaveFailed] = useState(false);
  const [today, setToday] = useState(() => toKey(new Date()));

  const update = useCallback((next: AppState) => {
    setState(next);
    setSaveFailed(!saveState(next));
  }, []);

  // APP 一直开着过了半夜，或者从后台切回来时，把“今天”更新到新的一天。
  useEffect(() => {
    const refresh = () => setToday(toKey(new Date()));
    const timer = window.setInterval(refresh, 60_000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);

  return (
    <div className="app">
      {saveFailed && (
        <p className="save-warning" role="alert">
          记录没能保存到这台设备上，关掉页面后会丢失。请检查浏览器是否处于无痕模式。
        </p>
      )}
      {tab === 'today' && <TodayPage plan={plan} state={state} today={today} onChange={update} />}
      {tab === 'week' && <WeekPage plan={plan} state={state} today={today} />}
      {tab === 'parent' && <ParentPage plan={plan} state={state} today={today} onChange={update} />}

      <nav className="tabs" aria-label="页面">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`tab${t.id === tab ? ' is-on' : ''}`}
            aria-current={t.id === tab ? 'page' : undefined}
            onClick={() => {
              setTab(t.id);
              window.scrollTo(0, 0);
            }}
          >
            <span className="tab-icon" aria-hidden="true">{t.icon}</span>
            <span>{t.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
