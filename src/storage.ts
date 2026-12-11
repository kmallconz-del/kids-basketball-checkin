import { EMPTY_STATE, normalizeState, type AppState } from './records';

const KEY = 'kids-basketball-checkin/v1';

/** 记录只存在这台设备的浏览器里，不联网。 */
export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? normalizeState(JSON.parse(raw)) : EMPTY_STATE;
  } catch {
    return EMPTY_STATE;
  }
}

/** 存不进去（比如隐私模式或空间满了）时返回 false，由界面提示。 */
export function saveState(state: AppState): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
