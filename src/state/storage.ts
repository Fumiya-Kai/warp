import type { AppData } from '../types';
import { initialProgress } from '../engine/warpEngine';

// =====================================================================
// 永続化レイヤー（localStorage）。
// 将来 API / DB に差し替えやすいよう、読み書きをここに集約する。
// =====================================================================

const STORAGE_KEY = 'warp.appData.v1';

export function defaultAppData(): AppData {
  return {
    survey: null,
    normalProgress: initialProgress(),
    record: {
      answerLogs: [],
      sessions: [],
      studyDates: [],
      totalStudyMs: 0,
    },
    onboarded: false,
  };
}

export function loadAppData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultAppData();
    const parsed = JSON.parse(raw) as Partial<AppData>;
    // 後方互換のため既定値とマージ
    const base = defaultAppData();
    return {
      ...base,
      ...parsed,
      normalProgress: { ...base.normalProgress, ...parsed.normalProgress },
      record: { ...base.record, ...parsed.record },
    };
  } catch {
    return defaultAppData();
  }
}

export function saveAppData(data: AppData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // 容量超過などは握りつぶす（学習継続を優先）
  }
}

export function clearAppData(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* noop */
  }
}
